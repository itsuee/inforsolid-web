import assert from 'node:assert/strict';
import test from 'node:test';
import { parseApiResponse } from './apiClient.ts';

test('parseApiResponse parses valid 200 JSON responses', async () => {
  const res = new Response(JSON.stringify({ isCorrect: true, feedback: 'Bagus', hint: '-' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await parseApiResponse<{ isCorrect: boolean; feedback: string }>(res);
  assert.equal(data.isCorrect, true);
  assert.equal(data.feedback, 'Bagus');
});

test('parseApiResponse converts plain-text 404 Vercel error into friendly message without JSON SyntaxError', async () => {
  const res = new Response('The page could not be found\n\nNOT_FOUND', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
  await assert.rejects(
    () => parseApiResponse(res),
    (err: unknown) => {
      assert.ok(err instanceof Error);
      assert.match(err.message, /404/);
      assert.doesNotMatch(err.message, /Unexpected token/);
      return true;
    }
  );
});

test('parseApiResponse detects HTML SPA rewrite response on HTTP 200', async () => {
  const res = new Response('<!doctype html><html><body>SPA</body></html>', {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
  await assert.rejects(
    () => parseApiResponse(res),
    (err: unknown) => {
      assert.ok(err instanceof Error);
      assert.match(err.message, /HTML/);
      assert.match(err.message, /vercel\.json/);
      return true;
    }
  );
});

test('parseApiResponse preserves structured backend JSON error message', async () => {
  const res = new Response(JSON.stringify({ error: 'GEMINI_API_KEY belum dikonfigurasi.' }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  });
  await assert.rejects(
    () => parseApiResponse(res),
    /GEMINI_API_KEY belum dikonfigurasi\./
  );
});
