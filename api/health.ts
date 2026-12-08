import type { ServerResponse } from 'node:http';
import { sendJson, type ApiRequest } from './_utils.js';

export default function handler(req: ApiRequest, res: ServerResponse): void {
  if (req.method && req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  sendJson(res, 200, {
    ok: true,
    hasGeminiKey: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    ),
  });
}
