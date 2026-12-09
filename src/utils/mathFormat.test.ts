import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFormulaItems, segmentRichMath } from './mathFormat';

test('segmentRichMath parses inline $...$ and block $$...$$ math cleanly', () => {
  const segments = segmentRichMath(
    'Pada vektor $\\mathbb{R}^3$, definisi turunan adalah $$f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}$$ selesai.'
  );
  assert.deepEqual(segments, [
    { type: 'text', content: 'Pada vektor ' },
    { type: 'inline', content: '\\mathbb{R}^3' },
    { type: 'text', content: ', definisi turunan adalah ' },
    { type: 'block', content: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}" },
    { type: 'text', content: ' selesai.' },
  ]);
});

test('segmentRichMath normalizes \\(...\\), \\[...\\], and unwrapped matrices with det', () => {
  const segments = segmentRichMath(
    'Gunakan \\(A \\oplus B\\) lalu det \\begin{vmatrix} i & j \\\\ a & b \\end{vmatrix}'
  );
  assert.equal(segments.some((s) => s.type === 'inline' && s.content === 'A \\oplus B'), true);
  assert.equal(
    segments.some(
      (s) => s.type === 'block' && s.content.includes('\\det \\begin{vmatrix} i & j \\\\ a & b \\end{vmatrix}')
    ),
    true
  );
});

test('segmentRichMath catches stray unwrapped LaTeX commands without touching normal text', () => {
  const segments = segmentRichMath('Hasil A \\times B tegak lurus dan negasi \\overline{A} berlaku.');
  assert.equal(segments.some((s) => s.type === 'inline' && s.content === '\\times'), true);
  assert.equal(segments.some((s) => s.type === 'inline' && s.content === '\\overline{A}'), true);
});

test('parseFormulaItems keeps Cross Product formulas & magnitude bars as KaTeX math', () => {
  assert.deepEqual(parseFormulaItems('A \\times B = - (B \\times A)'), [
    { kind: 'math', content: 'A \\times B = - (B \\times A)' },
  ]);

  assert.deepEqual(
    parseFormulaItems('det \\begin{vmatrix} i & j & k \\\\ a1 & a2 & a3 \\\\ b1 & b2 & b3 \\end{vmatrix}'),
    [
      {
        kind: 'math',
        content: '\\det \\begin{vmatrix} i & j & k \\\\ a1 & a2 & a3 \\\\ b1 & b2 & b3 \\end{vmatrix}',
      },
    ]
  );

  // Magnitude bars |A \times B| must NOT be split into separate formulas
  assert.deepEqual(parseFormulaItems('Area = 0.5 |A \\times B|'), [
    { kind: 'math', content: '\\text{Area} = 0.5 |A \\times B|' },
  ]);
});

test('parseFormulaItems splits multi-formula strings on wide pipes and keeps C++ code monospace', () => {
  const mathMulti = parseFormulaItems(
    '\\overline{A \\cdot B} = \\overline{A} + \\overline{B}   |   A + \\overline{A} \\cdot B = A + B'
  );
  assert.deepEqual(mathMulti, [
    { kind: 'math', content: '\\overline{A \\cdot B} = \\overline{A} + \\overline{B}' },
    { kind: 'math', content: 'A + \\overline{A} \\cdot B = A + B' },
  ]);

  const cppMulti = parseFormulaItems('int *p = &x;   |   *(arr + i) == arr[i]');
  assert.deepEqual(cppMulti, [
    { kind: 'code', content: 'int *p = &x;' },
    { kind: 'code', content: '*(arr + i) == arr[i]' },
  ]);
});
