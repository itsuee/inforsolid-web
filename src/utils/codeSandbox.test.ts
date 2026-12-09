import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkChallengeAnswer,
  normalizeCodeOutput,
  tokenizeCodeLine,
} from './codeSandbox.ts';

test('normalizeCodeOutput trims trailing spaces and blank lines', () => {
  assert.equal(normalizeCodeOutput('  10 \r\n\r\n 20  '), '10\n20');
});

test('checkChallengeAnswer compares normalized multi-line answers case-insensitively', () => {
  assert.equal(checkChallengeAnswer('  25 \n 42 ', '25\n42'), true);
  assert.equal(checkChallengeAnswer('', '25'), false);
  assert.equal(checkChallengeAnswer('24', '25'), false);
});

test('checkChallengeAnswer tolerates minor code spacing and trailing semicolons', () => {
  assert.equal(checkChallengeAnswer('*p=10', '*p = 10;'), true);
  assert.equal(checkChallengeAnswer('arr=[8,4]', 'arr = [8, 4]'), true);
  assert.equal(checkChallengeAnswer('*p = 11;', '*p = 10;'), false);
});

test('tokenizeCodeLine keeps keywords inside comments and strings intact', () => {
  const commentLine = tokenizeCodeLine('int x = 5; // pointer ke int x');
  assert.equal(commentLine[0]?.kind, 'keyword');
  assert.equal(commentLine[0]?.text, 'int');
  const last = commentLine[commentLine.length - 1];
  assert.equal(last?.kind, 'comment');
  assert.equal(last?.text, '// pointer ke int x');

  const stringLine = tokenizeCodeLine('cout << "return int" << endl;');
  assert.ok(stringLine.some((t) => t.kind === 'string' && t.text === '"return int"'));
  assert.ok(!stringLine.some((t) => t.kind === 'keyword' && t.text === 'return'));

  const preprocessorLine = tokenizeCodeLine('#include <iostream>');
  assert.ok(preprocessorLine.some((t) => t.kind === 'keyword' && t.text === 'include'));
  assert.ok(!preprocessorLine.some((t) => t.kind === 'comment'));

  const pyComment = tokenizeCodeLine('x = 1 # def print');
  assert.equal(pyComment[pyComment.length - 1]?.kind, 'comment');
});
