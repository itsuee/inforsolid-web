import assert from 'node:assert/strict';
import test from 'node:test';
import {
  callWithRetryAndFallback,
  coalesceInFlight,
  extractJsonPayload,
  FALLBACK_MODEL,
  isTransientGeminiError,
  normalizeStudyTopic,
  PRIMARY_MODEL,
} from './_gemini.ts';

test('extractJsonPayload strips markdown fences and surrounding prose', () => {
  const fenced = 'Berikut jawabannya:\n```json\n{"ok":true,"count":2}\n```\nSemoga membantu!';
  assert.equal(extractJsonPayload(fenced, '{}'), '{"ok":true,"count":2}');
  assert.equal(extractJsonPayload('   ', '{}'), '{}');
});

test('isTransientGeminiError identifies retryable queue/network errors and skips invalid key errors', () => {
  assert.equal(isTransientGeminiError({ status: 503, message: 'UNAVAILABLE' }), true);
  assert.equal(isTransientGeminiError({ status: 429, message: 'RESOURCE_EXHAUSTED' }), true);
  assert.equal(isTransientGeminiError(new SyntaxError('Unexpected end of JSON')), true);
  assert.equal(isTransientGeminiError({ status: 400, message: 'API_KEY_INVALID' }), false);
  assert.equal(isTransientGeminiError({ status: 403, message: 'PERMISSION_DENIED' }), false);
});

test('callWithRetryAndFallback seamlessly falls back from primary 503 to flash-lite model', async () => {
  const seenModels: string[] = [];
  const result = await callWithRetryAndFallback(
    async ({ model }) => {
      seenModels.push(model);
      if (model === PRIMARY_MODEL) {
        const err = new Error('{"error":{"code":503,"status":"UNAVAILABLE"}}') as Error & {
          status?: number;
        };
        err.status = 503;
        throw err;
      }
      return { modelUsed: model, ok: true };
    },
    [
      { model: PRIMARY_MODEL, useThinking: true, timeoutMs: 2000, delayBeforeMs: 0 },
      { model: FALLBACK_MODEL, useThinking: false, timeoutMs: 2000, delayBeforeMs: 0 },
    ],
    async () => {}
  );

  assert.deepEqual(seenModels, [PRIMARY_MODEL, FALLBACK_MODEL]);
  assert.equal(result.modelUsed, FALLBACK_MODEL);
  assert.equal(result.ok, true);
});

test('callWithRetryAndFallback fails immediately on non-transient 403 error', async () => {
  let attempts = 0;
  await assert.rejects(
    () =>
      callWithRetryAndFallback(
        async () => {
          attempts += 1;
          const err = new Error('PERMISSION_DENIED') as Error & { status?: number };
          err.status = 403;
          throw err;
        },
        [
          { model: PRIMARY_MODEL, useThinking: true, timeoutMs: 2000, delayBeforeMs: 0 },
          { model: FALLBACK_MODEL, useThinking: false, timeoutMs: 2000, delayBeforeMs: 0 },
        ],
        async () => {}
      ),
    /PERMISSION_DENIED/
  );
  assert.equal(attempts, 1);
});

test('coalesceInFlight deduplicates concurrent identical requests', async () => {
  let executions = 0;
  const run = () =>
    coalesceInFlight('same-key', async () => {
      executions += 1;
      await new Promise((r) => setTimeout(r, 15));
      return { value: 42 };
    });

  const [a, b, c] = await Promise.all([run(), run(), run()]);
  assert.equal(executions, 1);
  assert.deepEqual(a, { value: 42 });
  assert.deepEqual(b, { value: 42 });
  assert.deepEqual(c, { value: 42 });
});

test('normalizeStudyTopic guards missing arrays and clamps activeLine and weightPercent', () => {
  const normalized = normalizeStudyTopic(
    {
      title: 'Binary Search',
      codeStudio: {
        cppCode: 'int a = 1;\nreturn a;',
        traceSteps: [{ stepIndex: 0, activeLine: 99, explanation: 'step' }],
      },
      prediksiUas: {
        kisiKisi: [
          {
            id: 'k1',
            subtopic: 'Divide & Conquer',
            priority: 'UnknownPriority',
            weightPercent: 250,
            notes: 'note',
          },
        ],
      },
    },
    'Binary Search'
  );

  assert.equal(normalized.codeStudio.traceSteps[0]?.activeLine, 2);
  assert.equal(normalized.prediksiUas.kisiKisi[0]?.priority, 'Konsep Kunci');
  assert.equal(normalized.prediksiUas.kisiKisi[0]?.weightPercent, 100);
  assert.deepEqual(normalized.keyTakeaways, []);
  assert.equal(normalized.conceptMap.title, 'Binary Search');
});
