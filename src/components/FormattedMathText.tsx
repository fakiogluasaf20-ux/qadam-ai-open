import React from 'react';

/**
 * Normalizes raw text with LaTeX/math escapes into clean Unicode and readable mathematical notation.
 * Converts \alpha -> α, \beta -> β, \Delta -> Δ, x^2 -> x², \cdot -> ·, \frac{a}{b} -> (a / b), etc.
 */
export function formatMathFormulas(text: string): string {
  if (!text) return '';

  let res = text;

  // 1. Remove raw LaTeX delimiters like $$ ... $$ or $ ... $ or \[ ... \] or \( ... \)
  res = res.replace(/\$\$(.*?)\$\$/gs, '$1');
  res = res.replace(/\\\[(.*?)\\\]/gs, '$1');
  res = res.replace(/\\\((.*?)\\\)/gs, '$1');
  res = res.replace(/\$([^\$\n]+)\$/g, '$1');

  // 2. Common LaTeX math symbols to Unicode
  const greekAndMathMap: Record<string, string> = {
    '\\alpha': 'α',
    '\\beta': 'β',
    '\\gamma': 'γ',
    '\\delta': 'δ',
    '\\epsilon': 'ε',
    '\\varepsilon': 'ε',
    '\\zeta': 'ζ',
    '\\eta': 'η',
    '\\theta': 'θ',
    '\\vartheta': 'θ',
    '\\iota': 'ι',
    '\\kappa': 'κ',
    '\\lambda': 'λ',
    '\\mu': 'μ',
    '\\nu': 'ν',
    '\\xi': 'ξ',
    '\\pi': 'π',
    '\\rho': 'ρ',
    '\\sigma': 'σ',
    '\\tau': 'τ',
    '\\upsilon': 'υ',
    '\\phi': 'φ',
    '\\varphi': 'φ',
    '\\chi': 'χ',
    '\\psi': 'ψ',
    '\\omega': 'ω',

    '\\Gamma': 'Γ',
    '\\Delta': 'Δ',
    '\\Theta': 'Θ',
    '\\Lambda': 'Λ',
    '\\Xi': 'Ξ',
    '\\Pi': 'Π',
    '\\Sigma': 'Σ',
    '\\Upsilon': 'Υ',
    '\\Phi': 'Φ',
    '\\Psi': 'Ψ',
    '\\Omega': 'Ω',

    '\\cdot': '·',
    '\\times': '×',
    '\\div': '÷',
    '\\pm': '±',
    '\\mp': '∓',
    '\\approx': '≈',
    '\\neq': '≠',
    '\\le': '≤',
    '\\leq': '≤',
    '\\ge': '≥',
    '\\geq': '≥',
    '\\infty': '∞',
    '\\sqrt': '√',
    '\\to': '→',
    '\\rightarrow': '→',
    '\\leftarrow': '←',
    '\\Rightarrow': '⇒',
    '\\Leftarrow': '⇐',
    '\\Leftrightarrow': '⇔',
    '\\forall': '∀',
    '\\exists': '∃',
    '\\in': '∈',
    '\\notin': '∉',
    '\\subset': '⊂',
    '\\supset': '⊃',
    '\\cup': '∪',
    '\\cap': '∩',
    '\\degree': '°',
    '\\circ': '°',
    '\\nabla': '∇',
    '\\partial': '∂',
    '\\int': '∫',
    '\\sum': '∑',
    '\\prod': '∏',
  };

  // Replace \frac{a}{b} -> (a / b)
  res = res.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1 / $2)');
  // Replace nested or repeated \frac
  res = res.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1 / $2)');

  // Replace \sqrt{x} -> √(x)
  res = res.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');

  // Replace \text{...} -> ...
  res = res.replace(/\\text\{([^{}]+)\}/g, '$1');
  res = res.replace(/\\mathrm\{([^{}]+)\}/g, '$1');
  res = res.replace(/\\mathbf\{([^{}]+)\}/g, '$1');

  // Replace Greek letters and math operators
  for (const [latex, unicode] of Object.entries(greekAndMathMap)) {
    // Regex matching the command not followed immediately by letters
    const escaped = latex.replace(/\\/g, '\\\\');
    res = res.replace(new RegExp(`${escaped}(?![a-zA-Z])`, 'g'), unicode);
  }

  // Common superscripts ^2, ^3, ^0, ^1, etc.
  const superscriptMap: Record<string, string> = {
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
    '+': '⁺',
    '-': '⁻',
    'n': 'ⁿ',
    'x': 'ˣ',
  };

  res = res.replace(/\^\{([0-9\+\-nx]+)\}/g, (_, p1) => {
    return p1.split('').map((c: string) => superscriptMap[c] || c).join('');
  });
  res = res.replace(/\^([0-9nx])/g, (_, p1) => superscriptMap[p1] || `^${p1}`);

  // Common subscripts _0, _1, _2, _x
  const subscriptMap: Record<string, string> = {
    '0': '₀',
    '1': '₁',
    '2': '₂',
    '3': '₃',
    '4': '₄',
    '5': '₅',
    '6': '₆',
    '7': '₇',
    '8': '₈',
    '9': '₉',
    'a': 'ₐ',
    'e': 'ₑ',
    'i': 'ᵢ',
    'j': 'ⱼ',
    'k': 'ₖ',
    'm': 'ₘ',
    'n': 'ₙ',
    'p': 'ₚ',
    'r': 'ᵣ',
    's': 'ₛ',
    't': 'ₜ',
    'u': 'ᵤ',
    'v': 'ᵥ',
    'x': 'ₓ',
  };

  res = res.replace(/_\{([0-9aeijkmnprstuvx]+)\}/g, (_, p1) => {
    return p1.split('').map((c: string) => subscriptMap[c] || c).join('');
  });
  res = res.replace(/_([0-9aeijkmnprstuvx])/g, (_, p1) => subscriptMap[p1] || `_${p1}`);

  return res;
}

interface FormattedTextProps {
  content: string;
  className?: string;
}

/**
 * Beautifully renders AI generated text:
 * - Parses Markdown headers (###, ##, #)
 * - Converts raw LaTeX & Greek formulas into crisp Unicode (α, β, γ, ², ³, Δ, √)
 * - Renders bullet points and bold text
 * - Formats formulas and calculations with enhanced readability
 */
export const FormattedMathText: React.FC<FormattedTextProps> = ({ content, className = '' }) => {
  if (!content) return null;

  const cleaned = formatMathFormulas(content);
  const lines = cleaned.split('\n');

  return (
    <div className={`space-y-2 text-slate-800 leading-relaxed ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={idx} className="h-2" />;
        }

        // Horizontal divider ---
        if (trimmed === '---' || trimmed === '***') {
          return <hr key={idx} className="my-3 border-slate-200" />;
        }

        // Headers
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-sm font-extrabold text-slate-900 mt-3 mb-1 text-indigo-950 flex items-center gap-1.5">
              {renderInlineStyles(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-base font-extrabold text-slate-900 mt-4 mb-1.5 text-indigo-900">
              {renderInlineStyles(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={idx} className="text-lg font-black text-slate-950 mt-4 mb-2">
              {renderInlineStyles(trimmed.slice(2))}
            </h2>
          );
        }

        // Bullet list item
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')) {
          const itemText = trimmed.replace(/^[-*•]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-indigo-600 font-bold mt-1 text-xs">•</span>
              <div className="flex-1 text-xs sm:text-sm">{renderInlineStyles(itemText)}</div>
            </div>
          );
        }

        // Numbered item (e.g., 1. or 2.)
        const numMatch = trimmed.match(/^(\d+[\.\)])\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="font-bold text-indigo-600 text-xs mt-0.5">{numMatch[1]}</span>
              <div className="flex-1 text-xs sm:text-sm">{renderInlineStyles(numMatch[2])}</div>
            </div>
          );
        }

        // Formula callout block (if line contains math equal sign and symbols, or starts with formula)
        const isStandaloneFormula = /^[a-zA-Zа-яА-ЯёЁα-ωΑ-ΩΔ_₀-₉⁰-⁹\s·×÷\+\-\*\/=><≤≥≈√\(\)\^\.,]+$/.test(trimmed) &&
          trimmed.includes('=') &&
          trimmed.length < 90 &&
          !trimmed.includes(' ');

        if (isStandaloneFormula) {
          return (
            <div
              key={idx}
              className="my-2 px-4 py-2 bg-indigo-50/70 border border-indigo-200/80 rounded-xl text-center font-mono font-bold text-indigo-900 text-xs sm:text-sm tracking-wide shadow-xs"
            >
              {trimmed}
            </div>
          );
        }

        // Standard text line
        return (
          <p key={idx} className="text-xs sm:text-sm">
            {renderInlineStyles(trimmed)}
          </p>
        );
      })}
    </div>
  );
};

/**
 * Handles inline Markdown: **bold**, *italic*, and `code/formula` inline
 */
function renderInlineStyles(text: string): React.ReactNode {
  // Split on bold, italic, code
  const tokens: React.ReactNode[] = [];
  let remaining = text;
  let keyCounter = 0;

  while (remaining.length > 0) {
    // 1. Bold: **text**
    const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
    // 2. Inline code: `text`
    const codeMatch = remaining.match(/`([^`]+)`/);
    // 3. Italic: *text* (excluding **)
    const italicMatch = remaining.match(/(?<!\*)\*([^*]+)\*(?!\*)/);

    // Find earliest match
    let earliestMatch: { type: 'bold' | 'code' | 'italic'; index: number; length: number; content: string } | null = null;

    if (boldMatch && boldMatch.index !== undefined) {
      earliestMatch = {
        type: 'bold',
        index: boldMatch.index,
        length: boldMatch[0].length,
        content: boldMatch[1],
      };
    }

    if (codeMatch && codeMatch.index !== undefined) {
      if (!earliestMatch || codeMatch.index < earliestMatch.index) {
        earliestMatch = {
          type: 'code',
          index: codeMatch.index,
          length: codeMatch[0].length,
          content: codeMatch[1],
        };
      }
    }

    if (italicMatch && italicMatch.index !== undefined) {
      if (!earliestMatch || italicMatch.index < earliestMatch.index) {
        earliestMatch = {
          type: 'italic',
          index: italicMatch.index,
          length: italicMatch[0].length,
          content: italicMatch[1],
        };
      }
    }

    if (!earliestMatch) {
      tokens.push(<span key={keyCounter++}>{remaining}</span>);
      break;
    }

    // Push text before match
    if (earliestMatch.index > 0) {
      tokens.push(<span key={keyCounter++}>{remaining.slice(0, earliestMatch.index)}</span>);
    }

    // Push matched styled element
    if (earliestMatch.type === 'bold') {
      tokens.push(
        <strong key={keyCounter++} className="font-extrabold text-slate-900">
          {earliestMatch.content}
        </strong>
      );
    } else if (earliestMatch.type === 'code') {
      tokens.push(
        <code
          key={keyCounter++}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900 font-mono text-xs font-semibold"
        >
          {earliestMatch.content}
        </code>
      );
    } else if (earliestMatch.type === 'italic') {
      tokens.push(
        <em key={keyCounter++} className="italic text-slate-700">
          {earliestMatch.content}
        </em>
      );
    }

    remaining = remaining.slice(earliestMatch.index + earliestMatch.length);
  }

  return tokens;
}
