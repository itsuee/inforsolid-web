import type { ServerResponse } from 'node:http';
import { reviewStudentCode } from '../_gemini.js';
import { extractErrorDetails, readJsonBody, sendJson, type ApiRequest } from '../_utils.js';

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const { topicTitle, challengePrompt, studentCodeOrAnswer, language, expectedAnswer } = body;
    if (
      typeof topicTitle !== 'string' ||
      typeof challengePrompt !== 'string' ||
      typeof studentCodeOrAnswer !== 'string' ||
      studentCodeOrAnswer.trim().length === 0
    ) {
      sendJson(res, 400, { error: 'Kode atau jawaban tidak boleh kosong.' });
      return;
    }
    const review = await reviewStudentCode({
      topicTitle: topicTitle.slice(0, 200),
      challengePrompt: challengePrompt.slice(0, 1000),
      studentCodeOrAnswer: studentCodeOrAnswer.slice(0, 5000),
      language: typeof language === 'string' ? language : 'cpp',
      expectedAnswer: typeof expectedAnswer === 'string' ? expectedAnswer.slice(0, 500) : undefined,
    });
    sendJson(res, 200, review);
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    sendJson(res, status, { error: message });
  }
}
