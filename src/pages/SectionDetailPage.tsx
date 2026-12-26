import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Code2,
  Eye,
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Copy,
  Check,
} from 'lucide-react';
import type { SectionRecord } from '../shared/types.ts';
import { formatShortDate } from '../lib/router.ts';
import {
  SectionPreview,
  type AntlersPreviewMode,
  type PreviewViewport,
} from '../components/SectionPreview.tsx';
import { CodeViewer } from '../components/CodeViewer.tsx';

interface SectionDetailPageProps {
  slug: string;
  navigate: (to: string) => void;
}

export function SectionDetailPage({ slug, navigate }: SectionDetailPageProps) {
  const [section, setSection] = useState<SectionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [antlersMode, setAntlersMode] = useState<AntlersPreviewMode>('mock');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetch(`/api/sections/${encodeURIComponent(slug)}`);
        if (res.status === 404) {
          if (active) setNotFound(true);
          return;
        }
        if (!res.ok) throw new Error('Failed to load section.');
        const data = (await res.json()) as { section: SectionRecord };
        if (active) setSection(data.section);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleCopy = async () => {
    if (!section) return;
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

  if (loading) {
    return (
      <div className="container mx-auto px-5 xl:px-0 py-12 space-y-6">
        <div className="h-8 w-72 rounded bg-slate-100 animate-pulse" />
        <div className="h-[460px] rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
      </div>
    );
  }

  if (notFound || !section) {
    return (
      <div className="container mx-auto px-5 xl:px-0 py-16 text-center">
        <h1 className="heading-28-semibold text-primary-3">Section not found</h1>
        <p className="paragraph-15 text-slate-600 mt-2">
          This section may have been moved or unpublished.
        </p>
        <button
          type="button"
          onClick={() => navigate('/sections')}
          className="mt-6 rounded-lg bg-primary-3 px-5 py-2.5 paragraph-14-semibold text-white hover:bg-primary-4 cursor-pointer"
        >
          Browse Sections
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-5 xl:px-0 py-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="hover:text-primary-3"
        >
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5" />
        {section.categorySlug && (
          <>
            <a
              href={`/categories/${section.categorySlug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/categories/${section.categorySlug}`);
              }}
              className="hover:text-primary-3"
            >
              {section.categoryName}
            </a>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-primary-3 font-medium">{section.name}</span>
      </nav>

      <div className="mt-5 pb-6 border-b border-slate-200 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>{section.categoryName ?? 'General'}</span>
          <span aria-hidden="true">·</span>
          <span>{section.hasAntlers ? 'HTML + Tailwind + Statamic Antlers' : 'HTML + Tailwind CSS'}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Updated {formatShortDate(section.updatedAt)}</span>
        </div>
        <h1 className="heading-36-semibold text-primary-3 mt-2">{section.name}</h1>
        <p className="paragraph-16 text-slate-600 mt-2">{section.description}</p>
      </div>

      {/* Unified Preview / Code Block */}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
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
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70">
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
                  Copy Code
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setActiveTab('preview');
                setViewport('desktop');
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'preview' && viewport === 'desktop'
                  ? 'bg-white text-primary-3 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('preview');
                setViewport('tablet');
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'preview' && viewport === 'tablet'
                  ? 'bg-white text-primary-3 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              Tablet
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('preview');
                setViewport('mobile');
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'preview' && viewport === 'mobile'
                  ? 'bg-white text-primary-3 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile
            </button>
          </div>
        </div>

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
          <CodeViewer
            code={section.htmlCode}
            languageLabel={section.hasAntlers ? 'HTML · Statamic Antlers' : 'HTML · Tailwind CSS'}
            maxHeightClass="max-h-[640px]"
            borderless
          />
        )}
      </div>

      {/* Full Source Code Reference Below */}
      <div className="mt-10">
        <h2 className="heading-20-semibold text-primary-3 mb-1">Source Code</h2>
        <p className="paragraph-14 text-slate-600 mb-3">
          {section.hasAntlers
            ? 'Exact HTML and Statamic Antlers template stored in the database.'
            : 'Exact HTML and Tailwind CSS markup ready to copy into your project.'}
        </p>
        <CodeViewer
          code={section.htmlCode}
          languageLabel={section.hasAntlers ? 'HTML · Statamic Antlers' : 'HTML · Tailwind CSS'}
        />
      </div>

      <div className="mt-12 pt-6 border-t border-slate-200">
        <a
          href="/sections"
          onClick={(e) => {
            e.preventDefault();
            navigate('/sections');
          }}
          className="inline-flex items-center gap-2 paragraph-14-semibold text-primary-3 hover:text-inalum-blue-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all sections
        </a>
      </div>
    </div>
  );
}
