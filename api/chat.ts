import type { ServerResponse } from 'node:http';
import { chatWithTutor } from './_gemini.js';
import { extractErrorDetails, readJsonBody, sendJson, type ApiRequest } from './_utils.js';

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const { history, message } = body;
    if (typeof message !== 'string' || message.trim().length === 0 || message.length > 3000) {
      sendJson(res, 400, { error: 'Pesan harus diisi (maksimal 3000 karakter).' });
      return;
    }
    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (m): m is { role: 'user' | 'assistant'; text: string } =>
              Boolean(m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string')
          )
          .slice(-10)
      : [];
    const result = await chatWithTutor({
      history: safeHistory,
      message: message.trim(),
    });
    sendJson(res, 200, result);
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    sendJson(res, status, { error: message });
  }
}
