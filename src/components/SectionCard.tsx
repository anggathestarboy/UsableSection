import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Eye,
  Monitor,
  Smartphone,
  Tablet,
} from 'lucide-react';
import type { SectionRecord } from '../shared/types.ts';
import {
  SectionPreview,
  type AntlersPreviewMode,
  type PreviewViewport,
} from './SectionPreview.tsx';
import { CodeViewer } from './CodeViewer.tsx';

interface SectionCardProps {
  section: SectionRecord;
  navigate: (to: string) => void;
  defaultViewport?: PreviewViewport;
}

export function SectionCard({
  section,
  navigate,
  defaultViewport = 'desktop',
}: SectionCardProps) {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<PreviewViewport>(defaultViewport);
  const [antlersMode, setAntlersMode] = useState<AntlersPreviewMode>('mock');
  const [copied, setCopied] = useState(false);

  const handleOpenDetail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    navigate(`/sections/${section.slug}`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(section.htmlCode);
    } catch {
      const area = document.createElement('textarea');
      area.value = section.htmlCode;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="w-full">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <a
              href={`/categories/${section.categorySlug ?? ''}`}
              onClick={(e) => {
                e.preventDefault();
                if (section.categorySlug) {
                  navigate(`/categories/${section.categorySlug}`);
                }
              }}
              className="hover:text-inalum-blue-1 transition-colors"
            >
              {section.categoryName ?? 'Uncategorized'}
            </a>
            <span aria-hidden="true">·</span>
            <span>{section.hasAntlers ? 'HTML + Antlers' : 'HTML + Tailwind'}</span>
          </div>
          <h3 className="heading-20-semibold text-primary-3 mt-0.5">
            <a
              href={`/sections/${section.slug}`}
              onClick={handleOpenDetail}
              className="hover:text-inalum-blue-1 transition-colors"
            >
              {section.name}
            </a>
          </h3>
        </div>

        <a
          href={`/sections/${section.slug}`}
          onClick={handleOpenDetail}
          className="inline-flex items-center gap-1 paragraph-14-medium text-slate-600 hover:text-primary-3 transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
        >
          Full page
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      {/* HyperUI-Style Block Toolbar + Live Preview / Source Code */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Preview & Code buttons + Antlers mock toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70">
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-white text-primary-3 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'code'
                    ? 'bg-white text-primary-3 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                Code
              </button>
            </div>

            {activeTab === 'preview' && section.hasAntlers && (
              <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70">
                <button
                  type="button"
                  onClick={() => setAntlersMode('mock')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    antlersMode === 'mock'
                      ? 'bg-white text-primary-3 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mock Data
                </button>
                <button
                  type="button"
                  onClick={() => setAntlersMode('placeholders')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    antlersMode === 'placeholders'
                      ? 'bg-white text-primary-3 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Raw Tags
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-inalum-green-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>

          {/* Right: Desktop, Tablet, Mobile viewport toggles */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setActiveTab('preview');
                setViewport('desktop');
              }}
              aria-label="Desktop preview"
              title="Desktop (100%)"
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'preview' && viewport === 'desktop'
                  ? 'bg-white text-primary-3 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('preview');
                setViewport('tablet');
              }}
              aria-label="Tablet preview"
              title="Tablet (768px)"
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'preview' && viewport === 'tablet'
                  ? 'bg-white text-primary-3 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tablet</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('preview');
                setViewport('mobile');
              }}
              aria-label="Mobile preview"
              title="Mobile (390px)"
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'preview' && viewport === 'mobile'
                  ? 'bg-white text-primary-3 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>
        </div>

        {/* Body: Live Code Preview OR Highlighted Source Code */}
        {activeTab === 'preview' ? (
          <SectionPreview
            htmlCode={section.htmlCode}
            previewMockData={section.previewMockData}
            title={section.name}
            viewport={viewport}
            onViewportChange={setViewport}
            antlersMode={antlersMode}
            onAntlersModeChange={setAntlersMode}
            showControls={false}
            showAntlersNote={false}
            framed={false}
          />
        ) : (
          <div className="p-0">
            <CodeViewer
              code={section.htmlCode}
              languageLabel={
                section.hasAntlers ? 'HTML · Statamic Antlers' : 'HTML · Tailwind CSS'
              }
              maxHeightClass="max-h-[480px]"
              borderless
            />
          </div>
        )}
      </div>

      {section.description && (
        <p className="paragraph-14 text-slate-600 mt-2.5 max-w-3xl">
          {section.description}
        </p>
      )}
    </article>
  );
}
