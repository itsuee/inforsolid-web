import type { ServerResponse } from 'node:http';
import { generateStudyTopic } from '../_gemini.js';
import { extractErrorDetails, readJsonBody, sendJson, type ApiRequest } from '../_utils.js';

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const { topicQuery, modeFocus, attachmentContext } = body;
    if (typeof topicQuery !== 'string' || topicQuery.trim().length < 2 || topicQuery.length > 300) {
      sendJson(res, 400, { error: 'Topik materi harus diisi (2–300 karakter).' });
      return;
    }
    const data = await generateStudyTopic({
      topicQuery: topicQuery.trim(),
      modeFocus: typeof modeFocus === 'string' ? modeFocus : undefined,
      attachmentContext: typeof attachmentContext === 'string' ? attachmentContext : undefined,
    });
    sendJson(res, 200, data);
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    sendJson(res, status, { error: message });
  }
}
