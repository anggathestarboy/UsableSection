import { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { CategoryRecord, SectionRecord } from '../../shared/types.ts';
import { authFetch } from '../../lib/firebase.ts';
import { formatShortDate } from '../../lib/router.ts';

interface AdminSectionsProps {
  navigate: (to: string) => void;
  onMutated: () => Promise<void>;
}

export function AdminSections({ navigate, onMutated }: AdminSectionsProps) {
  const [sections, setSections] = useState<SectionRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SectionRecord | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter) params.set('category', categoryFilter);

      const [secRes, catRes] = await Promise.all([
        authFetch(`/api/admin/sections?${params.toString()}`),
        authFetch('/api/admin/categories'),
      ]);
      if (!secRes.ok || !catRes.ok) {
        throw new Error('Failed to load sections.');
      }
      const secData = (await secRes.json()) as { sections: SectionRecord[] };
      const catData = (await catRes.json()) as { categories: CategoryRecord[] };
      setSections(secData.sections);
      setCategories(catData.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch sections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(loadData, 150);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    try {
      const res = await authFetch(`/api/admin/sections/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? 'Failed to delete section.');
      } else {
        await loadData();
        await onMutated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="heading-24-semibold text-primary-3">Section Management</h1>
          <p className="paragraph-14 text-slate-600 mt-0.5">
            Create, edit, preview, and publish HTML or Statamic Antlers sections directly to the live site.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin-panel/sections/new')}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-3 px-4 py-2 paragraph-14-semibold text-white hover:bg-primary-4 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Section
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sections..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2 paragraph-14 focus:border-inalum-blue-1 focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 paragraph-14 focus:border-inalum-blue-1 focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 paragraph-14 text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center paragraph-14 text-slate-500">
            Loading sections...
          </div>
        ) : sections.length === 0 ? (
          <div className="p-10 text-center">
            <p className="paragraph-15 text-slate-600">No sections match your filter.</p>
            <button
              type="button"
              onClick={() => navigate('/admin-panel/sections/new')}
              className="mt-4 rounded-lg bg-primary-3 px-4 py-2 paragraph-14-semibold text-white cursor-pointer"
            >
              Add First Section
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 font-medium">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Template</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Updated</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 paragraph-14">
                {sections.map((sec) => (
                  <tr key={sec.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="font-medium text-primary-3">{sec.name}</div>
                      <div className="font-mono text-xs text-slate-500">{sec.slug}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {sec.categoryName ?? '-'}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600">
                      {sec.hasAntlers ? 'HTML + Antlers' : 'HTML + Tailwind'}
                      {sec.isFeatured ? ' · Featured' : ''}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          sec.status === 'published'
                            ? 'text-inalum-green-3 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        {sec.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatShortDate(sec.updatedAt)}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {sec.status === 'published' && (
                          <button
                            type="button"
                            onClick={() => navigate(`/sections/${sec.slug}`)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                            title="View public page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/admin-panel/sections/${sec.id}/edit`)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sec)}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="heading-18-semibold text-primary-3">Delete Section</h2>
            <p className="paragraph-14 text-slate-600 mt-2">
              Remove <strong className="font-semibold text-slate-900">{deleteTarget.name}</strong> from the library permanently?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 paragraph-14-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 paragraph-14-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
