import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type { CategoryRecord, PublishStatus } from '../../shared/types.ts';
import { authFetch } from '../../lib/firebase.ts';
import { slugifyClient, formatShortDate } from '../../lib/router.ts';

interface AdminCategoriesProps {
  onMutated: () => Promise<void>;
}

interface FormState {
  id: number | null;
  name: string;
  slug: string;
  description: string;
  status: PublishStatus;
}

const EMPTY_FORM: FormState = {
  id: null,
  name: '',
  slug: '',
  description: '',
  status: 'published',
};

export function AdminCategories({ onMutated }: AdminCategoriesProps) {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/categories');
      if (!res.ok) throw new Error('Failed to load categories.');
      const data = (await res.json()) as { categories: CategoryRecord[] };
      setCategories(data.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryRecord) => {
    setForm({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      status: cat.status,
    });
    setSlugTouched(true);
    setFormError(null);
    setModalOpen(true);
  };

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugifyClient(value),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        name: form.name.trim(),
        slug: slugifyClient(form.slug || form.name),
        description: form.description.trim(),
        status: form.status,
      };
      const url = form.id
        ? `/api/admin/categories/${form.id}`
        : '/api/admin/categories';
      const method = form.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ?? 'Failed to save category.');
        return;
      }
      setModalOpen(false);
      await loadCategories();
      await onMutated();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    try {
      const res = await authFetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not delete category.');
      } else {
        await loadCategories();
        await onMutated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="heading-24-semibold text-primary-3">Category Management</h1>
          <p className="paragraph-14 text-slate-600 mt-0.5">
            All categories on the public website are dynamically served from this table.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-3 px-4 py-2 paragraph-14-semibold text-white hover:bg-primary-4 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 paragraph-14 text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center paragraph-14 text-slate-500">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center">
            <p className="paragraph-15 text-slate-600">No categories yet.</p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 rounded-lg bg-primary-3 px-4 py-2 paragraph-14-semibold text-white cursor-pointer"
            >
              Create First Category
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 font-medium">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Slug</th>
                  <th className="px-5 py-3 text-right">Sections</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Updated</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 paragraph-14">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-medium text-primary-3">
                      {cat.name}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">
                      {cat.slug}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-700">
                      {cat.sectionCount ?? 0}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          cat.status === 'published'
                            ? 'text-inalum-green-3 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        {cat.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatShortDate(cat.updatedAt)}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="heading-18-semibold text-primary-3">
                {form.id ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-500 hover:text-slate-900 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {formError}
                </div>
              )}
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Hero Sections"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Slug (unique)
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                  placeholder="hero-sections"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-xs focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Short description of what sections belong here."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
              <div>
                <label className="block paragraph-14-semibold text-slate-800 mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      status: e.target.value === 'draft' ? 'draft' : 'published',
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 paragraph-14 bg-white focus:border-inalum-blue-1 focus:outline-none"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 paragraph-14-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-primary-3 px-5 py-2 paragraph-14-semibold text-white hover:bg-primary-4 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="heading-18-semibold text-primary-3">Delete Category</h2>
            <p className="paragraph-14 text-slate-600 mt-2">
              Are you sure you want to delete <strong className="font-semibold text-slate-900">{deleteTarget.name}</strong>? Categories that still contain sections cannot be removed.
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
