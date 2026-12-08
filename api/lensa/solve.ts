import type { ServerResponse } from 'node:http';
import { solveLensaProblem } from '../_gemini.js';
import { extractErrorDetails, readJsonBody, sendJson, type ApiRequest } from '../_utils.js';

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const { questionText, imageBase64, mimeType } = body;
    const hasText = typeof questionText === 'string' && questionText.trim().length > 0;
    const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 0;

    if (!hasText && !hasImage) {
      sendJson(res, 400, { error: 'Unggah foto soal atau tuliskan teks soal terlebih dahulu.' });
      return;
    }

    if (hasImage && (!mimeType || !ALLOWED_IMAGE_MIMES.has(String(mimeType)))) {
      sendJson(res, 400, { error: 'Format gambar harus PNG, JPG, atau WEBP.' });
      return;
    }

    const solution = await solveLensaProblem({
      questionText: hasText ? questionText.trim().slice(0, 4000) : undefined,
      imageBase64: hasImage ? imageBase64 : undefined,
      mimeType: hasImage ? String(mimeType) : undefined,
    });
    sendJson(res, 200, solution);
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    sendJson(res, status, { error: message });
  }
}
