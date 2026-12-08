import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  chatWithTutor,
  generateMoreCalculationExamples,
  generateStudyTopic,
  reviewStudentCode,
  solveLensaProblem,
} from './api/_gemini.ts';

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function extractErrorDetails(err: unknown): { status: number; message: string } {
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

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') });
  });

  app.post('/api/study/generate', async (req: Request, res: Response) => {
    try {
      const { topicQuery, modeFocus, attachmentContext } = req.body ?? {};
      if (typeof topicQuery !== 'string' || topicQuery.trim().length < 2 || topicQuery.length > 300) {
        res.status(400).json({ error: 'Topik materi harus diisi (2–300 karakter).' });
        return;
      }
      const data = await generateStudyTopic({
        topicQuery: topicQuery.trim(),
        modeFocus: typeof modeFocus === 'string' ? modeFocus : undefined,
        attachmentContext: typeof attachmentContext === 'string' ? attachmentContext : undefined,
      });
      res.json(data);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/study/more-examples', async (req: Request, res: Response) => {
    try {
      const { topicTitle, existingTitles } = req.body ?? {};
      if (typeof topicTitle !== 'string' || topicTitle.trim().length < 2) {
        res.status(400).json({ error: 'Judul topik tidak valid.' });
        return;
      }
      const safeTitles = Array.isArray(existingTitles)
        ? existingTitles.filter((t): t is string => typeof t === 'string').slice(0, 10)
        : [];
      const examples = await generateMoreCalculationExamples(topicTitle.trim(), safeTitles);
      res.json({ examples });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/study/code-review', async (req: Request, res: Response) => {
    try {
      const { topicTitle, challengePrompt, studentCodeOrAnswer, language, expectedAnswer } = req.body ?? {};
      if (
        typeof topicTitle !== 'string' ||
        typeof challengePrompt !== 'string' ||
        typeof studentCodeOrAnswer !== 'string' ||
        studentCodeOrAnswer.trim().length === 0
      ) {
        res.status(400).json({ error: 'Kode atau jawaban tidak boleh kosong.' });
        return;
      }
      const review = await reviewStudentCode({
        topicTitle: topicTitle.slice(0, 200),
        challengePrompt: challengePrompt.slice(0, 1000),
        studentCodeOrAnswer: studentCodeOrAnswer.slice(0, 5000),
        language: typeof language === 'string' ? language : 'cpp',
        expectedAnswer: typeof expectedAnswer === 'string' ? expectedAnswer.slice(0, 500) : undefined,
      });
      res.json(review);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/lensa/solve', async (req: Request, res: Response) => {
    try {
      const { questionText, imageBase64, mimeType } = req.body ?? {};
      const hasText = typeof questionText === 'string' && questionText.trim().length > 0;
      const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 0;

      if (!hasText && !hasImage) {
        res.status(400).json({ error: 'Unggah foto soal atau tuliskan teks soal terlebih dahulu.' });
        return;
      }

      if (hasImage && (!mimeType || !ALLOWED_IMAGE_MIMES.has(String(mimeType)))) {
        res.status(400).json({ error: 'Format gambar harus PNG, JPG, atau WEBP.' });
        return;
      }

      const solution = await solveLensaProblem({
        questionText: hasText ? questionText.trim().slice(0, 4000) : undefined,
        imageBase64: hasImage ? imageBase64 : undefined,
        mimeType: hasImage ? String(mimeType) : undefined,
      });
      res.json(solution);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const { history, message } = req.body ?? {};
      if (typeof message !== 'string' || message.trim().length === 0 || message.length > 3000) {
        res.status(400).json({ error: 'Pesan harus diisi (maksimal 3000 karakter).' });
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
      res.json(result);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
