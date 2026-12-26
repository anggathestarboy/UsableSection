import { ArrowRight } from 'lucide-react';
import type { CategoryRecord } from '../shared/types.ts';

interface CategoriesPageProps {
  categories: CategoryRecord[];
  navigate: (to: string) => void;
}

export function CategoriesPage({ categories, navigate }: CategoriesPageProps) {
  return (
    <div className="container mx-auto px-5 xl:px-0 py-12">
      <div className="max-w-2xl pb-6 border-b border-slate-200">
        <h1 className="heading-36-semibold text-primary-3">Categories</h1>
        <p className="paragraph-16 text-slate-600 mt-2">
          Explore every published category maintained inside the database. Add or edit categories anytime from the admin panel.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
          <p className="paragraph-15 text-slate-600">No published categories available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`/categories/${cat.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/categories/${cat.slug}`);
              }}
              className="group rounded-xl border border-slate-200 bg-white p-6 hover:border-slate-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <h2 className="heading-20-semibold text-primary-3 group-hover:text-inalum-blue-1 transition-colors">
                  {cat.name}
                </h2>
                <p className="paragraph-14 text-slate-600 mt-2">
                  {cat.description || 'Reusable website sections built with Tailwind CSS.'}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="tabular-nums">
                  {cat.sectionCount ?? 0}{' '}
                  {(cat.sectionCount ?? 0) === 1 ? 'section' : 'sections'}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-primary-3 group-hover:text-inalum-blue-1">
                  Open
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
