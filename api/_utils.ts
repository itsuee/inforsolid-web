import type { IncomingMessage, ServerResponse } from 'node:http';

export type ApiRequest = IncomingMessage & {
  body?: unknown;
};

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    if (!req.body.trim()) return {};
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      const err = new Error('Format JSON permintaan tidak valid.') as Error & { status?: number };
      err.status = 400;
      throw err;
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    const err = new Error('Format JSON permintaan tidak valid.') as Error & { status?: number };
    err.status = 400;
    throw err;
  }
}

export function extractErrorDetails(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object') {
    const e = err as {
      status?: number;
      statusCode?: number;
      code?: number | string;
      name?: string;
      message?: string;
      error?: { code?: number; message?: string; status?: string };
    };

    let status =
      typeof e.status === 'number' && e.status >= 400
        ? e.status
        : typeof e.statusCode === 'number' && e.statusCode >= 400
          ? e.statusCode
          : typeof e.code === 'number' && e.code >= 400
            ? e.code
            : 500;
    let message = e.message || 'Terjadi kesalahan pada server.';

    if (e.error) {
      if (typeof e.error.code === 'number' && e.error.code >= 400) {
        status = e.error.code;
      }
      if (e.error.message) {
        message = e.error.message;
      }
    }

    const trimmed = message.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as {
          error?: { code?: number; message?: string; status?: string };
        };
        if (parsed.error) {
          if (typeof parsed.error.code === 'number' && parsed.error.code >= 400) {
            status = parsed.error.code;
          }
          if (parsed.error.status === 'UNAVAILABLE' || status === 503) {
            message =
              'Layanan AI sedang sibuk setelah beberapa percobaan otomatis. Silakan coba klik ulang beberapa detik lagi.';
          } else if (parsed.error.status === 'RESOURCE_EXHAUSTED' || status === 429) {
            status = 429;
            message =
              'Batas permintaan AI sementara tercapai. Tunggu beberapa detik lalu coba lagi.';
          } else if (parsed.error.message) {
            message = parsed.error.message;
          }
        }
      } catch {
        // keep original message
      }
    }

    const lower = message.toLowerCase();
    if (
      status === 503 ||
      lower.includes('unavailable') ||
      lower.includes('high demand') ||
      lower.includes('overloaded')
    ) {
      status = 503;
      message =
        'Layanan AI sedang sibuk setelah beberapa percobaan otomatis. Silakan coba klik ulang beberapa detik lagi.';
    } else if (status === 429 || lower.includes('resource_exhausted') || lower.includes('rate limit')) {
      status = 429;
      message = 'Batas permintaan AI sementara tercapai. Tunggu beberapa detik lalu coba lagi.';
    } else if (
      status === 408 ||
      status === 504 ||
      e.name === 'AbortError' ||
      lower.includes('deadline_exceeded') ||
      lower.includes('timeout')
    ) {
      status = 504;
      message = 'Waktu tunggu respons AI habis. Silakan coba kirim ulang permintaan.';
    } else if (status === 400 && lower.includes('api_key_invalid')) {
      message = 'GEMINI_API_KEY tidak valid. Periksa kembali nilai GEMINI_API_KEY di Secrets / Environment Variables.';
    }

    return { status, message };
  }
  return { status: 500, message: 'Terjadi kesalahan yang tidak diketahui.' };
}
