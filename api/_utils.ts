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
    return req.body.trim() ? (JSON.parse(req.body) as Record<string, unknown>) : {};
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

export function extractErrorDetails(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object') {
    const e = err as { status?: number; message?: string };
    let status = typeof e.status === 'number' && e.status >= 400 ? e.status : 500;
    let message = e.message || 'Terjadi kesalahan pada server.';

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
              'Layanan AI sedang sibuk (antrean tinggi sementara). Silakan coba klik ulang beberapa detik lagi.';
          } else if (parsed.error.message) {
            message = parsed.error.message;
          }
        }
      } catch {
        // keep original message
      }
    }

    return { status, message };
  }
  return { status: 500, message: 'Terjadi kesalahan yang tidak diketahui.' };
}
