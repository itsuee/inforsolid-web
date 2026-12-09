export interface PostApiOptions {
  timeoutMs?: number;
  retries?: number;
  signal?: AbortSignal;
}

const TRANSIENT_STATUSES = new Set([408, 429, 502, 503, 504]);

function isAbortError(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && (err as { name?: string }).name === 'AbortError');
}

function waitMs(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const abortErr = new Error('Permintaan dibatalkan.') as Error & { name: string };
      abortErr.name = 'AbortError';
      reject(abortErr);
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      const abortErr = new Error('Permintaan dibatalkan.') as Error & { name: string };
      abortErr.name = 'AbortError';
      reject(abortErr);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function parseApiResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const rawText = await res.text();
  const trimmed = rawText.trim();

  let parsed: Record<string, unknown> | null = null;
  if (
    trimmed.length > 0 &&
    (contentType.includes('application/json') ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('['))
  ) {
    try {
      parsed = JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    if (parsed && typeof parsed.error === 'string' && parsed.error.trim().length > 0) {
      throw new Error(parsed.error);
    }
    if (res.status === 404) {
      throw new Error(
        'Endpoint API AI tidak ditemukan (404). Pastikan folder /api ter-deploy di server dan GEMINI_API_KEY sudah dikonfigurasi.'
      );
    }
    if (res.status === 503) {
      throw new Error(
        'Layanan AI sedang sibuk sementara. Silakan coba kirim ulang beberapa detik lagi.'
      );
    }
    if (res.status === 504 || res.status === 408) {
      throw new Error(
        'Waktu tunggu respons server AI habis. Coba kirim ulang atau ringkas pertanyaan.'
      );
    }
    throw new Error(
      `Gagal menghubungi layanan AI (HTTP ${res.status}). Periksa konfigurasi server dan GEMINI_API_KEY.`
    );
  }

  if (!parsed) {
    const looksLikeHtml =
      contentType.includes('text/html') ||
      trimmed.startsWith('<!') ||
      trimmed.toLowerCase().startsWith('<html');
    if (looksLikeHtml) {
      throw new Error(
        'Server mengembalikan halaman HTML, bukan endpoint API (/api). Pastikan rewrite SPA tidak menimpa rute /api/* dan redeploy dengan vercel.json terbaru.'
      );
    }
    throw new Error(
      `Respons server bukan JSON yang valid (HTTP ${res.status}). Pastikan endpoint /api berjalan dengan benar.`
    );
  }

  return parsed as T;
}

export async function postApiJson<T>(
  url: string,
  body: unknown,
  options: PostApiOptions = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 45000;
  const maxRetries = options.retries ?? 1;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Koneksi internet terputus. Periksa jaringanmu lalu coba lagi.');
  }

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (options.signal?.aborted) {
      const abortErr = new Error('Permintaan dibatalkan.') as Error & { name: string };
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    if (attempt > 0) {
      await waitMs(450 * attempt + Math.floor(Math.random() * 150), options.signal);
    }

    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    options.signal?.addEventListener('abort', onExternalAbort, { once: true });

    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timer);
      options.signal?.removeEventListener('abort', onExternalAbort);

      if (!res.ok && TRANSIENT_STATUSES.has(res.status) && attempt < maxRetries) {
        lastError = new Error(`Server sementara sibuk (HTTP ${res.status}).`);
        continue;
      }

      return await parseApiResponse<T>(res);
    } catch (err) {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', onExternalAbort);

      if (options.signal?.aborted) {
        throw err;
      }

      if (timedOut) {
        lastError = new Error(
          'Permintaan ke AI melewati batas waktu. Coba kirim ulang sebentar lagi.'
        );
        if (attempt < maxRetries) continue;
        throw lastError;
      }

      // Network error (TypeError: Failed to fetch) is transient and safe to retry once
      const isNetworkFailure = err instanceof TypeError || isAbortError(err);
      if (isNetworkFailure && attempt < maxRetries) {
        lastError = err;
        continue;
      }

      if (err instanceof TypeError) {
        throw new Error('Gagal terhubung ke server AI. Periksa koneksi internetmu lalu coba lagi.');
      }

      throw err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Gagal menghubungi layanan AI setelah beberapa percobaan.');
}
