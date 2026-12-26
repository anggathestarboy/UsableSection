import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import type { CategoryRecord } from '../shared/types.ts';

interface PublicLayoutProps {
  pathname: string;
  navigate: (to: string) => void;
  categories?: CategoryRecord[];
  children: ReactNode;
}

export function PublicLayout({
  pathname,
  navigate,
  categories = [],
  children,
}: PublicLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'Sections', href: '/sections' },
    { label: 'Categories', href: '/categories' },
  ];

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="container mx-auto px-5 xl:px-0 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="heading-18-bold text-primary-3 tracking-tight whitespace-nowrap shrink-0"
          >
            Usable Section
          </a>

          <nav className="hidden md:flex items-center gap-6 paragraph-14-medium text-slate-600">
            {navItems.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-primary-3 border-inalum-blue-1'
                      : 'border-transparent hover:text-primary-3'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <a
              href="/sections"
              onClick={(e) => handleLink(e, '/sections')}
              className="inline-flex items-center justify-center rounded-lg bg-primary-3 px-4 py-2 paragraph-14-semibold text-white hover:bg-primary-4 transition-colors whitespace-nowrap shrink-0"
            >
              Explore Library
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className="block py-2 paragraph-15-medium text-slate-700 hover:text-primary-3"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/sections"
              onClick={(e) => handleLink(e, '/sections')}
              className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-primary-3 px-4 py-2.5 paragraph-14-semibold text-white"
            >
              Explore Library
            </a>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50 mt-20">
        <div className="container mx-auto px-5 xl:px-0 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <a
                href="/"
                onClick={(e) => handleLink(e, '/')}
                className="heading-18-bold text-primary-3"
              >
                Usable Section
              </a>
              <p className="paragraph-14 text-slate-600 mt-3 max-w-md">
                Copy-ready HTML, Tailwind CSS v4, and Statamic Antlers sections built for fast integration and long-term maintainability.
              </p>
            </div>

            <div>
              <h3 className="heading-12-semibold text-slate-900">Popular Categories</h3>
              <ul className="mt-3 space-y-2 paragraph-14 text-slate-600">
                {categories.slice(0, 5).map((cat) => (
                  <li key={cat.id}>
                    <a
                      href={`/categories/${cat.slug}`}
                      onClick={(e) => handleLink(e, `/categories/${cat.slug}`)}
                      className="hover:text-primary-3 transition-colors"
                    >
                      {cat.name}
                    </a>
                  </li>
                ))}
                {categories.length === 0 && (
                  <li>
                    <a
                      href="/categories"
                      onClick={(e) => handleLink(e, '/categories')}
                      className="hover:text-primary-3 transition-colors"
                    >
                      All Categories
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="heading-12-semibold text-slate-900">Platform</h3>
              <ul className="mt-3 space-y-2 paragraph-14 text-slate-600">
                <li>
                  <a
                    href="/sections"
                    onClick={(e) => handleLink(e, '/sections')}
                    className="hover:text-primary-3 transition-colors"
                  >
                    Browse Sections
                  </a>
                </li>
                <li>
                  <a
                    href="/categories"
                    onClick={(e) => handleLink(e, '/categories')}
                    className="hover:text-primary-3 transition-colors"
                  >
                    Category Index
                  </a>
                </li>
                <li>
                  <a
                    href="/admin-panel"
                    onClick={(e) => handleLink(e, '/admin-panel')}
                    className="hover:text-primary-3 transition-colors"
                  >
                    Admin Panel
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 paragraph-14 text-slate-500">
            <p>© {new Date().getFullYear()} Usable Section. All rights reserved.</p>
            <p>HTML · Tailwind CSS v4 · Statamic Antlers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
