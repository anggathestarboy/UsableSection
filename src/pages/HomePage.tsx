import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { CategoryRecord, SectionRecord } from '../shared/types.ts';
import { SectionCard } from '../components/SectionCard.tsx';

interface HomePageProps {
  categories: CategoryRecord[];
  navigate: (to: string) => void;
}

export function HomePage({ categories, navigate }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState<SectionRecord[]>([]);
  const [latest, setLatest] = useState<SectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [featRes, latestRes] = await Promise.all([
          fetch('/api/sections?featured=true&limit=4'),
          fetch('/api/sections?limit=4'),
        ]);
        if (!featRes.ok || !latestRes.ok) {
          throw new Error('Unable to load library sections.');
        }
        const featData = (await featRes.json()) as { sections: SectionRecord[] };
        const latestData = (await latestRes.json()) as { sections: SectionRecord[] };
        if (active) {
          setFeatured(featData.sections);
          setLatest(latestData.sections);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load data.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/sections?search=${encodeURIComponent(q)}` : '/sections');
  };

  const totalSections = categories.reduce(
    (sum, cat) => sum + (cat.sectionCount ?? 0),
    0,
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="container mx-auto px-5 xl:px-0 py-14 lg:py-20">
          <div className="max-w-3xl">
            <p className="paragraph-14-semibold text-inalum-blue-1">
              HTML · Tailwind CSS v4 · Statamic Antlers
            </p>
            <h1 className="heading-48-semibold text-primary-3 mt-3 max-w-2xl [text-wrap:balance]">
              Ready-to-copy website sections for developers
            </h1>
            <p className="paragraph-16 text-slate-600 mt-4 max-w-2xl">
              Preview every section live across Desktop, Tablet, and Mobile viewports, switch straight to source code, and copy clean HTML or Statamic Antlers markup.
            </p>

            <form onSubmit={handleSearch} className="mt-7 flex flex-col sm:flex-row gap-3 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hero, navbar, pricing, antlers..."
                  aria-label="Search sections"
                  className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2.5 paragraph-14 text-slate-900 placeholder:text-slate-400 focus:border-inalum-blue-1 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-3 px-5 py-2.5 paragraph-14-semibold text-white hover:bg-primary-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Sections
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 paragraph-14 text-slate-600">
              <span>
                <strong className="font-semibold text-primary-3 tabular-nums">
                  {categories.length}
                </strong>{' '}
                categories
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>
                <strong className="font-semibold text-primary-3 tabular-nums">
                  {totalSections}
                </strong>{' '}
                published sections
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Zero JSX dependencies</span>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="container mx-auto px-5 xl:px-0 mt-8">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 paragraph-14 text-red-700">
            {error}
          </div>
        </div>
      )}

      {/* Categories Directory */}
      <section className="container mx-auto px-5 xl:px-0 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="heading-28-semibold text-primary-3">Browse by Category</h2>
            <p className="paragraph-15 text-slate-600 mt-1">
              Dynamic collections stored in PostgreSQL and managed from the admin panel.
            </p>
          </div>
          <a
            href="/categories"
            onClick={(e) => {
              e.preventDefault();
              navigate('/categories');
            }}
            className="inline-flex items-center gap-1 paragraph-14-semibold text-inalum-blue-1 hover:text-inalum-blue-2 whitespace-nowrap"
          >
            All categories
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`/categories/${cat.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/categories/${cat.slug}`);
              }}
              className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:bg-slate-50/50 transition-colors flex flex-col justify-between"
            >
              <div>
                <h3 className="heading-16-semibold text-primary-3 group-hover:text-inalum-blue-1 transition-colors">
                  {cat.name}
                </h3>
                <p className="paragraph-14 text-slate-600 mt-1.5 line-clamp-2">
                  {cat.description || 'Reusable website sections and templates.'}
                </p>
              </div>
              <p className="mt-4 text-xs text-slate-500 tabular-nums">
                {cat.sectionCount ?? 0}{' '}
                {(cat.sectionCount ?? 0) === 1 ? 'section' : 'sections'}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Featured Sections */}
      <section className="container mx-auto px-5 xl:px-0 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="heading-28-semibold text-primary-3">Featured Sections</h2>
            <p className="paragraph-15 text-slate-600 mt-1">
              Selected templates ready to drop into static HTML or Statamic projects.
            </p>
          </div>
          <a
            href="/sections"
            onClick={(e) => {
              e.preventDefault();
              navigate('/sections');
            }}
            className="inline-flex items-center gap-1 paragraph-14-semibold text-inalum-blue-1 hover:text-inalum-blue-2 whitespace-nowrap"
          >
            View all sections
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {loading ? (
          <div className="space-y-8 mt-8">
            {[1, 2].map((i) => (
              <div key={i} className="h-[460px] rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <p className="mt-8 paragraph-15 text-slate-600">
            No featured sections published yet.
          </p>
        ) : (
          <div className="space-y-12 mt-8">
            {featured.map((sec) => (
              <SectionCard key={sec.id} section={sec} navigate={navigate} />
            ))}
          </div>
        )}
      </section>

      {/* Latest Sections */}
      <section className="container mx-auto px-5 xl:px-0 pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="heading-28-semibold text-primary-3">Latest Additions</h2>
            <p className="paragraph-15 text-slate-600 mt-1">
              Recently added and updated components synced live from the database.
            </p>
          </div>
          <a
            href="/sections"
            onClick={(e) => {
              e.preventDefault();
              navigate('/sections');
            }}
            className="inline-flex items-center gap-1 paragraph-14-semibold text-inalum-blue-1 hover:text-inalum-blue-2 whitespace-nowrap"
          >
            Browse archive
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {loading ? (
          <div className="space-y-8 mt-8">
            {[1, 2].map((i) => (
              <div key={i} className="h-[460px] rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : latest.length === 0 ? (
          <p className="mt-8 paragraph-15 text-slate-600">
            No sections have been published yet.
          </p>
        ) : (
          <div className="space-y-12 mt-8">
            {latest.map((sec) => (
              <SectionCard key={sec.id} section={sec} navigate={navigate} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
