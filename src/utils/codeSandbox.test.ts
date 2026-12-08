import test from 'node:test';
import assert from 'node:assert/strict';
import { checkChallengeAnswer, normalizeCodeOutput } from './codeSandbox';

test('normalizeCodeOutput trims trailing spaces and blank lines', () => {
  assert.equal(normalizeCodeOutput('  10 \r\n\r\n 20  '), '10\n20');
});

test('checkChallengeAnswer compares normalized multi-line answers case-insensitively', () => {
  assert.equal(checkChallengeAnswer('  25 \n 42 ', '25\n42'), true);
  assert.equal(checkChallengeAnswer('', '25'), false);
  assert.equal(checkChallengeAnswer('24', '25'), false);
});
