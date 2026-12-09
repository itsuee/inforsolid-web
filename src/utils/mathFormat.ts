export type RichSegment =
  | { type: 'text'; content: string }
  | { type: 'inline'; content: string }
  | { type: 'block'; content: string };

export type FormulaItem =
  | { kind: 'math'; content: string }
  | { kind: 'rich'; content: string }
  | { kind: 'code'; content: string };

const CODE_SYNTAX_PATTERN =
  /\b(int|double|float|char|bool|void|return|if|else|for|while|nullptr|cout|printf|def|const|let|var|sizeof)\b|\/\/|;\s*$/;

const LATEX_COMMAND_PATTERN =
  /\\(?:times|cdot|div|pm|mp|frac|dfrac|sqrt|begin|end|det|sin|cos|tan|log|ln|lim|sum|prod|int|infty|theta|alpha|beta|gamma|delta|lambda|pi|sigma|omega|oplus|otimes|overline|underline|vec|mathbf|mathbb|mathcal|text|left|right|leq|geq|neq|approx|equiv|implies|iff|to|rightarrow|leftarrow|forall|exists|in|notin|subset|cup|cap|partial|nabla)\b/;

const EXPLICIT_MATH_DELIM_PATTERN = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/;

/**
 * Splits prose containing $...$, $$...$$, \(...\), \[...\], or unwrapped LaTeX environments
 * (like \begin{vmatrix}...\end{vmatrix} or standalone LaTeX operators) into safe KaTeX segments.
 */
export function segmentRichMath(text: string): RichSegment[] {
  if (!text) return [];

  // Normalize \( ... \) and \[ ... \] into $...$ / $$...$$ for uniform parsing
  let normalized = text
    .replace(/\\\[([\s\S]+?)\\\]/g, (_m, inner: string) => `$$${inner}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_m, inner: string) => `$${inner}$`);

  // Wrap unwrapped \begin{env}...\end{env} blocks (optionally preceded by `det ` or `\det `) in $$...$$
  normalized = normalized.replace(
    /(^|[^$])((?:\\?det\s*)?\\begin\{([a-zA-Z*]+)\}[\s\S]*?\\end\{\3\})/g,
    (_m, lead: string, body: string) => `${lead}$$${body.replace(/^det\s+/, '\\det ')}$$`
  );

  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  const segments: RichSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      pushProseWithFallbackSymbols(segments, normalized.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'block', content: token.slice(2, -2).trim() });
    } else {
      segments.push({ type: 'inline', content: token.slice(1, -1).trim() });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    pushProseWithFallbackSymbols(segments, normalized.slice(lastIndex));
  }

  return segments;
}

/**
 * Converts stray un-delimited LaTeX symbols that sometimes leak into prose (e.g. \times, \overline{A})
 * into crisp inline KaTeX tokens without touching ordinary text.
 */
function pushProseWithFallbackSymbols(segments: RichSegment[], rawProse: string): void {
  if (!rawProse) return;
  const fallbackRegex =
    /(\\(?:overline|vec|mathbf|mathbb|sqrt)\{[^{}]+\}|\\frac\{[^{}]+\}\{[^{}]+\}|\\(?:times|cdot|oplus|otimes|leq|geq|neq|approx|equiv|implies|iff|rightarrow|leftarrow|infty|theta|alpha|beta|gamma|delta|lambda|pi|sigma|omega|pm|partial|nabla)\b)/g;

  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = fallbackRegex.exec(rawProse)) !== null) {
    if (m.index > last) {
      segments.push({ type: 'text', content: rawProse.slice(last, m.index) });
    }
    segments.push({ type: 'inline', content: m[0] });
    last = fallbackRegex.lastIndex;
  }
  if (last < rawProse.length) {
    segments.push({ type: 'text', content: rawProse.slice(last) });
  }
}

function formatPlainMathWords(expr: string): string {
  return expr
    .trim()
    .replace(/^\$\$|\$\$$/g, '')
    .replace(/^\$|\$$/g, '')
    .replace(/\bdet\s+(?=\\begin\{|[A-Za-z([\\])/g, '\\det ')
    .replace(/^([A-Za-z][A-Za-z ]{1,18})\s*=/, (_m, word: string) =>
      word.trim().length > 2 ? `\\text{${word.trim()}} =` : `${word.trim()} =`
    )
    .replace(/\b([A-Za-z])\s*x\s*([A-Za-z])\b/g, '$1 \\times $2');
}

/**
 * Classifies a `keyFormula` string (or multi-formula string separated by wide `   |   ` pipes)
 * into KaTeX math blocks, rich inline text, or monospace programming code.
 */
export function parseFormulaItems(rawFormula: string): FormulaItem[] {
  const trimmed = rawFormula.trim();
  if (!trimmed) return [];

  // Only split on wide multi-space separators ("   |   ") so absolute value bars like |A \times B| stay intact
  const parts = trimmed
    .split(/\s{2,}\|\s{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.map((part): FormulaItem => {
    if (CODE_SYNTAX_PATTERN.test(part) && !LATEX_COMMAND_PATTERN.test(part)) {
      return { kind: 'code', content: part };
    }

    if (EXPLICIT_MATH_DELIM_PATTERN.test(part)) {
      const stripped = part.trim();
      const singleMath =
        (stripped.startsWith('$$') && stripped.endsWith('$$') && stripped.indexOf('$$', 2) === stripped.length - 2) ||
        (stripped.startsWith('$') && stripped.endsWith('$') && stripped.indexOf('$', 1) === stripped.length - 1);
      if (singleMath) {
        return {
          kind: 'math',
          content: stripped.replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '').trim(),
        };
      }
      return { kind: 'rich', content: part };
    }

    if (
      LATEX_COMMAND_PATTERN.test(part) ||
      /[⊕·×÷±≤≥≠≈∞θλπαβ∑∫√²³⁻¹]/.test(part) ||
      /[A-Za-z0-9_)\]]\s*\^\s*[A-Za-z0-9({-]/.test(part)
    ) {
      const latex = formatPlainMathWords(
        part
          .replace(/×/g, ' \\times ')
          .replace(/·/g, ' \\cdot ')
          .replace(/⊕/g, ' \\oplus ')
          .replace(/∞/g, ' \\infty ')
          .replace(/²/g, '^2')
          .replace(/³/g, '^3')
          .replace(/⁻¹/g, '^{-1}')
      );
      return { kind: 'math', content: latex };
    }

    return { kind: 'code', content: part };
  });
}
