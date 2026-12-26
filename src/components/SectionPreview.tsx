import { useEffect, useMemo, useState } from 'react';
import { Monitor, Smartphone, Tablet, Info } from 'lucide-react';
import { renderPreviewHtml } from '../lib/antlers.ts';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';
export type AntlersPreviewMode = 'mock' | 'placeholders';

let cachedStylesheetCss: string | null = null;

function collectCompiledCss(): string {
  if (cachedStylesheetCss !== null) return cachedStylesheetCss;
  const parts: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = sheet.cssRules;
      for (const rule of Array.from(rules)) {
        parts.push(rule.cssText);
      }
    } catch {
      // Cross-origin stylesheets (like Google Fonts) are linked directly in srcDoc.
    }
  }
  const combined = parts.join('\n');
  if (combined.length > 0) {
    cachedStylesheetCss = combined;
  }
  return combined;
}

export const VIEWPORT_WIDTH_CLASS: Record<PreviewViewport, string> = {
  desktop: 'w-full',
  tablet: 'w-[768px] max-w-full border-x border-slate-200',
  mobile: 'w-[390px] max-w-full border-x border-slate-200',
};

function estimatePreviewHeight(
  htmlCode: string,
  viewport: PreviewViewport,
  overrideHeightClass?: string,
): string {
  if (overrideHeightClass) return overrideHeightClass;
  const lower = htmlCode.toLowerCase();
  if (lower.includes('<header') && !lower.includes('<section') && !lower.includes('<form')) {
    return 'h-[120px]';
  }
  if (lower.includes('<footer')) {
    return viewport === 'mobile' ? 'h-[520px]' : 'h-[320px]';
  }
  if (lower.includes('<form')) {
    return viewport === 'mobile' ? 'h-[620px]' : 'h-[540px]';
  }
  if (lower.includes('grid-cols-1 md:grid-cols-3')) {
    return viewport === 'mobile' ? 'h-[760px]' : viewport === 'tablet' ? 'h-[560px]' : 'h-[480px]';
  }
  if (lower.includes('max-w-sm')) {
    return 'h-[520px]';
  }
  return viewport === 'mobile' ? 'h-[620px]' : viewport === 'tablet' ? 'h-[520px]' : 'h-[460px]';
}

interface SectionPreviewProps {
  htmlCode: string;
  previewMockData?: string | null;
  title?: string;
  heightClass?: string;
  compact?: boolean;
  showControls?: boolean;
  showAntlersNote?: boolean;
  viewport?: PreviewViewport;
  onViewportChange?: (viewport: PreviewViewport) => void;
  antlersMode?: AntlersPreviewMode;
  onAntlersModeChange?: (mode: AntlersPreviewMode) => void;
  defaultViewport?: PreviewViewport;
  framed?: boolean;
}

export function SectionPreview({
  htmlCode,
  previewMockData = null,
  title = 'Section preview',
  heightClass,
  compact = false,
  showControls = true,
  showAntlersNote = true,
  viewport: controlledViewport,
  onViewportChange,
  antlersMode: controlledAntlersMode,
  onAntlersModeChange,
  defaultViewport = 'desktop',
  framed = true,
}: SectionPreviewProps) {
  const [internalViewport, setInternalViewport] = useState<PreviewViewport>(defaultViewport);
  const [internalAntlersMode, setInternalAntlersMode] = useState<AntlersPreviewMode>('mock');
  const [compiledCss, setCompiledCss] = useState<string>(() => collectCompiledCss());

  const viewport = controlledViewport ?? internalViewport;
  const setViewport = (next: PreviewViewport) => {
    if (onViewportChange) {
      onViewportChange(next);
    } else {
      setInternalViewport(next);
    }
  };

  const antlersMode = controlledAntlersMode ?? internalAntlersMode;
  const setAntlersMode = (next: AntlersPreviewMode) => {
    if (onAntlersModeChange) {
      onAntlersModeChange(next);
    } else {
      setInternalAntlersMode(next);
    }
  };

  useEffect(() => {
    if (!compiledCss) {
      const id = window.requestAnimationFrame(() => {
        setCompiledCss(collectCompiledCss());
      });
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [compiledCss]);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const previewResult = useMemo(
    () => renderPreviewHtml(htmlCode, previewMockData, antlersMode, origin),
    [htmlCode, previewMockData, antlersMode, origin],
  );

  const resolvedHeightClass = estimatePreviewHeight(htmlCode, viewport, heightClass);

  const srcDoc = useMemo(() => {
    const isNarrowCard =
      htmlCode.includes('max-w-sm') || htmlCode.includes('max-w-md');
    const bodyPad = compact
      ? 'padding: 20px;'
      : isNarrowCard
        ? 'padding: 28px 16px;'
        : 'padding: 0;';
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>${compiledCss}</style>
    <style>
      html, body {
        margin: 0;
        ${bodyPad}
        background: #ffffff;
        color: #0f172a;
        font-family: "Open Sans", sans-serif;
        overflow-x: hidden;
      }
      a { cursor: pointer; }
      img { max-width: 100%; }
    </style>
  </head>
  <body>${previewResult.html}</body>
</html>`;
  }, [compiledCss, previewResult.html, compact]);

  const frameContent = (
    <div
      className={`${
        framed ? 'rounded-xl border border-slate-200' : ''
      } bg-slate-100/80 overflow-hidden flex justify-center`}
    >
      <div
        className={`bg-white transition-[width] duration-200 ${VIEWPORT_WIDTH_CLASS[viewport]}`}
      >
        <iframe
          title={title}
          sandbox=""
          srcDoc={srcDoc}
          className={`w-full block border-0 bg-white ${resolvedHeightClass}`}
          loading="lazy"
        />
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          {previewResult.isAntlers ? (
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setAntlersMode('mock')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  antlersMode === 'mock'
                    ? 'bg-white text-primary-3 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent'
                }`}
              >
                Mock Data Preview
              </button>
              <button
                type="button"
                onClick={() => setAntlersMode('placeholders')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  antlersMode === 'placeholders'
                    ? 'bg-white text-primary-3 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 border border-transparent'
                }`}
              >
                Raw Template Tags
              </button>
            </div>
          ) : (
            <div className="text-xs text-slate-500">Live rendered HTML preview</div>
          )}

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-white text-primary-3 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 border border-transparent'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                viewport === 'tablet'
                  ? 'bg-white text-primary-3 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 border border-transparent'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              Tablet
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-white text-primary-3 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 border border-transparent'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile
            </button>
          </div>
        </div>
      )}

      {frameContent}

      {showAntlersNote && previewResult.isAntlers && (
        <div className="mt-2.5 flex items-start gap-2 text-xs text-slate-600">
          <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-inalum-blue-1" />
          <p>
            {antlersMode === 'mock'
              ? previewResult.hasUnresolved
                ? 'This template uses Statamic Antlers syntax. Known variables are rendered with sample data and remaining tags are shown as safe bracketed placeholders; source code stays untouched.'
                : 'This template uses Statamic Antlers syntax. Sample data is used strictly for isolated preview; the stored source code remains unchanged.'
              : 'Showing raw Antlers placeholders in safe preview mode without executing template logic.'}
          </p>
        </div>
      )}
    </div>
  );
}
