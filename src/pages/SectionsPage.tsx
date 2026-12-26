import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import type { CategoryRecord, SectionRecord } from '../shared/types.ts';
import { SectionCard } from '../components/SectionCard.tsx';

interface SectionsPageProps {
  categories: CategoryRecord[];
  initialSearch: string;
  initialCategory?: string;
  navigate: (to: string) => void;
}

export function SectionsPage({
  categories,
  initialSearch,
  initialCategory = '',
  navigate,
}: SectionsPageProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sections, setSections] = useState<SectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchTerm(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (selectedCategory) params.set('category', selectedCategory);
        if (searchTerm.trim()) params.set('search', searchTerm.trim());
        const res = await fetch(`/api/sections?${params.toString()}`);
        if (!res.ok) throw new Error('Failed to load sections.');
        const data = (await res.json()) as { sections: SectionRecord[] };
        if (active) setSections(data.sections);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to fetch sections.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchTerm, selectedCategory]);

  return (
    <div className="container mx-auto px-5 xl:px-0 py-12">
      <div className="max-w-2xl">
        <h1 className="heading-36-semibold text-primary-3">All Sections</h1>
        <p className="paragraph-16 text-slate-600 mt-2">
          Search and filter HTML, Tailwind CSS v4, and Statamic Antlers components directly from the library.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-b border-slate-200 pb-6">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by name, description, or category..."
            aria-label="Filter sections"
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2.5 paragraph-14 text-slate-900 placeholder:text-slate-400 focus:border-inalum-blue-1 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === ''
                ? 'bg-primary-3 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-primary-3 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 paragraph-14 text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 text-xs text-slate-500 tabular-nums">
        {loading ? 'Loading sections...' : `${sections.length} ${sections.length === 1 ? 'section' : 'sections'} found`}
      </div>

      {loading ? (
        <div className="space-y-10 mt-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[460px] rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
          ))}
        </div>
      ) : sections.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
          <h2 className="heading-18-semibold text-primary-3">No matching sections</h2>
          <p className="paragraph-14 text-slate-600 mt-1">
            Try clearing your search query or choosing a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
            }}
            className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 paragraph-14-semibold text-primary-3 hover:bg-slate-100 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-12 mt-6">
          {sections.map((sec) => (
            <SectionCard key={sec.id} section={sec} navigate={navigate} />
          ))}
        </div>
      )}
    </div>
  );
}
