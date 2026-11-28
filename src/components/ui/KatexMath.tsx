import katex from 'katex';
import { useMemo } from 'react';

interface KatexMathProps {
  formula: string;
  block?: boolean;
  className?: string;
}

export function KatexMath({ formula, block = false, className = '' }: KatexMathProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, {
        displayMode: block,
        throwOnError: false,
        strict: false
      });
    } catch {
      return formula;
    }
  }, [formula, block]);

  if (block) {
    return (
      <div
        className={`overflow-x-auto py-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
