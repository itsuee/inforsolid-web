export async function parseApiResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const rawText = await res.text();
  const trimmed = rawText.trim();

  let parsed: Record<string, unknown> | null = null;
  if (
    contentType.includes('application/json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[')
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

export async function postApiJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseApiResponse<T>(res);
}
