import React, { useMemo } from 'react';
import katex from 'katex';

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
      className={`inline-block max-w-full align-middle ${displayMode ? 'block w-full overflow-x-auto' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface RichMathTextProps {
  text: string;
  className?: string;
}

/**
 * Splits prose containing inline $...$ or block $$...$$ LaTeX delimiters and renders safely with KaTeX.
 */
export const RichMathText: React.FC<RichMathTextProps> = ({ text, className = '' }) => {
  const segments = useMemo(() => {
    const parts: Array<{ type: 'text' | 'block' | 'inline'; content: string }> = [];
    const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
      }
      const token = match[0];
      if (token.startsWith('$$') && token.endsWith('$$')) {
        parts.push({ type: 'block', content: token.slice(2, -2) });
      } else {
        parts.push({ type: 'inline', content: token.slice(1, -1) });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push({ type: 'text', content: text.slice(lastIndex) });
    }
    return parts;
  }, [text]);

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
            className="mx-0.5"
          />
        );
      })}
    </span>
  );
};
