import assert from 'node:assert/strict';
import test from 'node:test';
import { parseApiResponse, postApiJson } from './apiClient.ts';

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

test('postApiJson automatically retries transient 503 response and succeeds', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    if (calls === 1) {
      return new Response(JSON.stringify({ error: 'Layanan AI sibuk' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ ok: true, reply: 'Berhasil' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const res = await postApiJson<{ ok: boolean; reply: string }>(
      '/api/chat',
      { message: 'halo' },
      { retries: 1, timeoutMs: 5000 }
    );
    assert.equal(calls, 2);
    assert.equal(res.ok, true);
    assert.equal(res.reply, 'Berhasil');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
