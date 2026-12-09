import React, { useMemo } from 'react';
import katex from 'katex';
import { parseFormulaItems, segmentRichMath } from '../utils/mathFormat';

interface MathRendererProps {
  latex?: string;
  displayMode?: boolean;
  className?: string;
}

/**
 * Safely renders LaTeX formulas using KaTeX without raw untrusted HTML risks.
 */
export const MathRenderer: React.FC<MathRendererProps> = ({
  latex,
  displayMode = false,
  className = '',
}) => {
  const html = useMemo(() => {
    if (!latex || latex.trim() === '') return '';
    const cleaned = latex.trim().replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '');
    try {
      return katex.renderToString(cleaned, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex, displayMode]);

  if (!latex || !html) return null;

  return (
    <span
      className={`inline-block max-w-full align-middle ${displayMode ? 'block w-full overflow-x-auto py-0.5' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface RichMathTextProps {
  text?: string;
  className?: string;
}

/**
 * Splits prose containing $...$, $$...$$, \(...\), \[...\], or unwrapped LaTeX commands/matrices
 * and renders math segments cleanly with KaTeX.
 */
export const RichMathText: React.FC<RichMathTextProps> = ({ text = '', className = '' }) => {
  const segments = useMemo(() => segmentRichMath(text), [text]);

  if (!text) return null;

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'text') {
          return <React.Fragment key={i}>{seg.content}</React.Fragment>;
        }
        return (
          <MathRenderer
            key={i}
            latex={seg.content}
            displayMode={seg.type === 'block'}
            className={seg.type === 'block' ? 'my-1.5' : 'mx-0.5'}
          />
        );
      })}
    </span>
  );
};

interface FormulaDisplayProps {
  formula: string;
}

/**
 * Smart renderer for `keyFormula` strips: renders LaTeX formulas (matrices, vectors, derivatives)
 * with KaTeX symbols while keeping programming syntax (C++/Python) in crisp monospace.
 */
export const FormulaDisplay: React.FC<FormulaDisplayProps> = ({ formula }) => {
  const items = useMemo(() => parseFormulaItems(formula), [formula]);

  if (items.length === 0) return null;

  const hasMath = items.some((item) => item.kind === 'math' || item.kind === 'rich');

  if (!hasMath) {
    return (
      <div className="overflow-x-auto rounded-lg border border-hairline bg-surface px-3 py-2 font-mono text-xs text-ink">
        {formula}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 overflow-x-auto rounded-lg border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink">
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && (
            <span className="select-none text-faint" aria-hidden="true">
              ·
            </span>
          )}
          {item.kind === 'math' ? (
            <MathRenderer
              latex={item.content}
              displayMode={item.content.includes('\\begin{')}
            />
          ) : item.kind === 'rich' ? (
            <RichMathText text={item.content} className="text-xs sm:text-sm" />
          ) : (
            <code className="font-mono text-xs text-ink">{item.content}</code>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
