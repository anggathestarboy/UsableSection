import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { CategoryRecord, SectionRecord } from '../shared/types.ts';
import { SectionCard } from '../components/SectionCard.tsx';

interface CategoryDetailPageProps {
  slug: string;
  navigate: (to: string) => void;
}

export function CategoryDetailPage({ slug, navigate }: CategoryDetailPageProps) {
  const [category, setCategory] = useState<CategoryRecord | null>(null);
  const [sections, setSections] = useState<SectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetch(`/api/categories/${encodeURIComponent(slug)}`);
        if (res.status === 404) {
          if (active) setNotFound(true);
          return;
        }
        if (!res.ok) throw new Error('Failed to load category.');
        const data = (await res.json()) as {
          category: CategoryRecord;
          sections: SectionRecord[];
        };
        if (active) {
          setCategory(data.category);
          setSections(data.sections);
        }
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

  if (loading) {
    return (
      <div className="container mx-auto px-5 xl:px-0 py-12">
        <div className="h-10 w-64 rounded bg-slate-100 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[340px] rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (notFound || !category) {
    return (
      <div className="container mx-auto px-5 xl:px-0 py-16 text-center">
        <h1 className="heading-28-semibold text-primary-3">Category not found</h1>
        <p className="paragraph-15 text-slate-600 mt-2">
          This category may have been renamed or set to draft.
        </p>
        <button
          type="button"
          onClick={() => navigate('/categories')}
          className="mt-6 rounded-lg bg-primary-3 px-5 py-2.5 paragraph-14-semibold text-white hover:bg-primary-4 cursor-pointer"
        >
          Back to Categories
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-5 xl:px-0 py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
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
        <a
          href="/categories"
          onClick={(e) => {
            e.preventDefault();
            navigate('/categories');
          }}
          className="hover:text-primary-3"
        >
          Categories
        </a>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-primary-3 font-medium">{category.name}</span>
      </nav>

      <div className="mt-4 pb-6 border-b border-slate-200 max-w-3xl">
        <h1 className="heading-36-semibold text-primary-3">{category.name}</h1>
        <p className="paragraph-16 text-slate-600 mt-2">
          {category.description || 'Published website sections in this category.'}
        </p>
        <p className="mt-3 text-xs text-slate-500 tabular-nums">
          {sections.length} {sections.length === 1 ? 'section' : 'sections'} available
        </p>
      </div>

      {sections.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
          <h2 className="heading-18-semibold text-primary-3">No sections in this category yet</h2>
          <p className="paragraph-14 text-slate-600 mt-1">
            Add a published section under {category.name} from the Admin Panel to see it appear here immediately.
          </p>
          <button
            type="button"
            onClick={() => navigate('/sections')}
            className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 paragraph-14-semibold text-primary-3 hover:bg-slate-100 cursor-pointer"
          >
            Browse All Sections
          </button>
        </div>
      ) : (
        <div className="space-y-12 mt-8">
          {sections.map((sec) => (
            <SectionCard key={sec.id} section={sec} navigate={navigate} />
          ))}
        </div>
      )}
    </div>
  );
}
