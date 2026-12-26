import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { CategoryRecord, PublishStatus, SectionRecord } from '../../shared/types.ts';
import { authFetch } from '../../lib/firebase.ts';
import { slugifyClient } from '../../lib/router.ts';
import { detectAntlers } from '../../lib/antlers.ts';
import { SectionPreview } from '../../components/SectionPreview.tsx';
import { CodeViewer } from '../../components/CodeViewer.tsx';

interface AdminSectionEditorProps {
  sectionId?: number | null;
  navigate: (to: string) => void;
  onMutated: () => Promise<void>;
}

export function AdminSectionEditor({
  sectionId = null,
  navigate,
  onMutated,
}: AdminSectionEditorProps) {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(sectionId));
  const [editorView, setEditorView] = useState<'write' | 'highlight'>('write');

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number>(0);
  const [htmlCode, setHtmlCode] = useState(
    `<section class="container mx-auto px-5 py-14">\n    <h2 class="heading-32-semibold text-primary-3">Section Heading</h2>\n    <p class="paragraph-15 text-slate-600 mt-3 max-w-2xl">\n        Replace this markup with your HTML, Tailwind CSS, or Statamic Antlers template.\n    </p>\n</section>`,
  );
  const [previewMockData, setPreviewMockData] = useState('');
  const [previewImage, setPreviewImage] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<PublishStatus>('published');

  const hasAntlers = useMemo(() => detectAntlers(htmlCode), [htmlCode]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const catRes = await authFetch('/api/admin/categories');
        if (!catRes.ok) throw new Error('Failed to load categories.');
        const catData = (await catRes.json()) as { categories: CategoryRecord[] };
        if (!active) return;
        setCategories(catData.categories);

        if (sectionId) {
          const secRes = await authFetch('/api/admin/sections');
          if (!secRes.ok) throw new Error('Failed to load section details.');
          const secData = (await secRes.json()) as { sections: SectionRecord[] };
          const found = secData.sections.find((s) => s.id === sectionId);
          if (!found) {
            setError('Section not found.');
            return;
          }
          setName(found.name);
          setSlug(found.slug);
          setDescription(found.description);
          setCategoryId(found.categoryId);
          setHtmlCode(found.htmlCode);
          setPreviewMockData(found.previewMockData ?? '');
          setPreviewImage(found.previewImage ?? '');
          setIsFeatured(found.isFeatured);
          setStatus(found.status);
          setSlugTouched(true);
        } else if (catData.categories.length > 0) {
          setCategoryId(catData.categories[0].id);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load editor.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [sectionId]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugifyClient(value));
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (previewMockData.trim()) {
      try {
        const parsed = JSON.parse(previewMockData);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          setError('Preview mock data must be a valid JSON object.');
          setSaving(false);
          return;
        }
      } catch {
        setError('Preview mock data contains invalid JSON syntax.');
        setSaving(false);
        return;
      }
    }

    try {
      const payload = {
        name: name.trim(),
        slug: slugifyClient(slug || name),
        description: description.trim(),
        categoryId,
        htmlCode,
        previewMockData: previewMockData.trim() || null,
        previewImage: previewImage.trim() || null,
        isFeatured,
        status,
      };
      const url = sectionId
        ? `/api/admin/sections/${sectionId}`
        : '/api/admin/sections';
      const method = sectionId ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Failed to save section.');
        return;
      }
      await onMutated();
      navigate('/admin-panel/sections');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-96 rounded-xl border border-slate-200 bg-white animate-pulse" />
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="heading-24-semibold text-primary-3">
            {sectionId ? 'Edit Section' : 'Add Section'}
          </h1>
          <p className="paragraph-14 text-slate-600 mt-0.5">
            Source code is stored verbatim without altering HTML or Statamic Antlers syntax.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin-panel/sections')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 paragraph-14-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-primary-3 px-5 py-2 paragraph-14-semibold text-white hover:bg-primary-4 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Section'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 paragraph-14 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6 items-start">
        {/* Left: Metadata & Code Editor */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="heading-16-semibold text-primary-3">Section Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Section Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Breadcrumb Hero with Image"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Slug
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="breadcrumb-hero-with-image"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-xs focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block paragraph-14-semibold text-slate-800 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe where this section works best and what template syntax it uses."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 focus:border-inalum-blue-1 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Category
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 bg-white focus:border-inalum-blue-1 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Publication Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value === 'draft' ? 'draft' : 'published')
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 bg-white focus:border-inalum-blue-1 focus:outline-none"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Preview Image (optional)
                </label>
                <input
                  type="text"
                  value={previewImage}
                  onChange={(e) => setPreviewImage(e.target.value)}
                  placeholder="/src/assets/images/..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2.5 pt-5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-inalum-blue-1"
                />
                <span className="paragraph-14 text-slate-700">
                  Feature on homepage
                </span>
              </label>
            </div>
          </div>

          {/* Code Editor */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="heading-16-semibold text-primary-3">
                  HTML Source Code
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Detected format: {hasAntlers ? 'HTML + Statamic Antlers' : 'HTML + Tailwind CSS'}
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditorView('write')}
                  className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                    editorView === 'write'
                      ? 'bg-white text-primary-3 border border-slate-200'
                      : 'text-slate-600'
                  }`}
                >
                  Edit Source
                </button>
                <button
                  type="button"
                  onClick={() => setEditorView('highlight')}
                  className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                    editorView === 'highlight'
                      ? 'bg-white text-primary-3 border border-slate-200'
                      : 'text-slate-600'
                  }`}
                >
                  Highlighted View
                </button>
              </div>
            </div>

            {editorView === 'write' ? (
              <textarea
                required
                rows={16}
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                spellCheck={false}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-[13px] leading-6 text-slate-100 focus:border-inalum-blue-1 focus:outline-none"
              />
            ) : (
              <CodeViewer
                code={htmlCode}
                languageLabel={hasAntlers ? 'HTML · Statamic Antlers' : 'HTML · Tailwind CSS'}
                maxHeightClass="max-h-[420px]"
              />
            )}

            {hasAntlers && (
              <div className="pt-2">
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Preview Mock Data (JSON, optional)
                </label>
                <p className="text-xs text-slate-500 mb-2">
                  Used strictly to render Antlers variables inside the isolated preview. Source code above is never modified.
                </p>
                <textarea
                  rows={6}
                  value={previewMockData}
                  onChange={(e) => setPreviewMockData(e.target.value)}
                  spellCheck={false}
                  placeholder={'{\n  "headers_hero": "Sample Headline",\n  "description_hero": "Sample supporting text"\n}'}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-800 focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Preview */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="heading-16-semibold text-primary-3 mb-1">Live Preview</h2>
          <p className="text-xs text-slate-500 mb-4">
            Rendered safely inside a sandboxed iframe using your Tailwind CSS v4 tokens.
          </p>
          <SectionPreview
            htmlCode={htmlCode}
            previewMockData={previewMockData}
            title={name || 'Section live preview'}
            heightClass="h-[520px]"
          />
        </div>
      </div>
    </form>
  );
}
