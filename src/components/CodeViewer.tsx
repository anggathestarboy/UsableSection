import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenizeHtmlAntlers, type TokenType } from '../lib/highlighter.ts';

const TOKEN_CLASSES: Record<TokenType, string> = {
  plain: 'text-slate-200',
  tag: 'text-sky-400',
  attrName: 'text-teal-300',
  attrValue: 'text-amber-200',
  antlers: 'text-lime-300 font-medium',
  comment: 'text-slate-500 italic',
  punctuation: 'text-slate-400',
};

interface CodeViewerProps {
  code: string;
  languageLabel?: string;
  maxHeightClass?: string;
  borderless?: boolean;
}

export function CodeViewer({
  code,
  languageLabel = 'HTML · Tailwind CSS',
  maxHeightClass = 'max-h-[560px]',
  borderless = false,
}: CodeViewerProps) {
  const [copied, setCopied] = useState(false);

  const tokens = useMemo(() => tokenizeHtmlAntlers(code), [code]);
  const lineCount = useMemo(() => code.split('\n').length, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy via temporary textarea
      const area = document.createElement('textarea');
      area.value = code;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className={
        borderless
          ? 'bg-slate-950 overflow-hidden'
          : 'rounded-xl border border-slate-200 bg-slate-950 overflow-hidden'
      }
    >
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <span>{languageLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{lineCount} lines</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-lime-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Code
            </>
          )}
        </button>
      </div>
      <div className={`overflow-auto ${maxHeightClass}`}>
        <pre className="p-4 text-[13px] leading-6 font-mono text-slate-200 whitespace-pre">
          <code>
            {tokens.map((token, idx) => (
              <span key={idx} className={TOKEN_CLASSES[token.type]}>
                {token.value}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
