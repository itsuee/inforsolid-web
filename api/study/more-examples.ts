import type { ServerResponse } from 'node:http';
import { generateMoreCalculationExamples } from '../_gemini.js';
import { extractErrorDetails, readJsonBody, sendJson, type ApiRequest } from '../_utils.js';

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const { topicTitle, existingTitles } = body;
    if (typeof topicTitle !== 'string' || topicTitle.trim().length < 2) {
      sendJson(res, 400, { error: 'Judul topik tidak valid.' });
      return;
    }
    const safeTitles = Array.isArray(existingTitles)
      ? existingTitles.filter((t): t is string => typeof t === 'string').slice(0, 10)
      : [];
    const examples = await generateMoreCalculationExamples(topicTitle.trim(), safeTitles);
    sendJson(res, 200, { examples });
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    sendJson(res, status, { error: message });
  }
}
