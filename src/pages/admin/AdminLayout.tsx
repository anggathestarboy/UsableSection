import { useState, type ReactNode } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Layers,
  LogOut,
  ArrowUpRight,
  Menu,
  X,
  Lock,
} from 'lucide-react';
import type { AdminUser } from '../../shared/types.ts';
import { logOut, signInWithGoogle } from '../../lib/firebase.ts';

interface AdminLayoutProps {
  pathname: string;
  navigate: (to: string) => void;
  authLoading: boolean;
  adminUser: AdminUser | null;
  authError: string | null;
  onRefreshAuth: () => Promise<void>;
  breadcrumb: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

export function AdminLayout({
  pathname,
  navigate,
  authLoading,
  adminUser,
  authError,
  onRefreshAuth,
  breadcrumb,
  headerAction,
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setLoginError(null);
    try {
      await signInWithGoogle();
      await onRefreshAuth();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setLoginError(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await logOut();
    await onRefreshAuth();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="rounded-xl border border-slate-200 bg-white px-8 py-6 text-center">
          <p className="paragraph-14 text-slate-600">Checking administrator session...</p>
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-2 text-primary-3">
            <Lock className="w-5 h-5 text-inalum-blue-1" />
            <span className="heading-16-bold">Usable Section</span>
          </div>
          <h1 className="heading-24-semibold text-primary-3 mt-4">
            Administrator Sign In
          </h1>
          <p className="paragraph-14 text-slate-600 mt-2">
            Sign in with your verified Google account to manage categories, HTML templates, and Statamic Antlers sections.
          </p>

          {(loginError || authError) && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {loginError || authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={signingIn}
            className="mt-6 w-full inline-flex items-center justify-center rounded-lg bg-primary-3 px-4 py-2.5 paragraph-14-semibold text-white hover:bg-primary-4 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-3 w-full inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 paragraph-14-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Return to Public Library
          </button>
        </div>
      </div>
    );
  }

  if (adminUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8">
          <h1 className="heading-24-semibold text-primary-3">Access Restricted</h1>
          <p className="paragraph-14 text-slate-600 mt-2">
            Signed in as <strong className="font-semibold text-slate-900">{adminUser.email}</strong>, which does not currently hold administrator permissions.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-lg bg-primary-3 px-4 py-2.5 paragraph-14-semibold text-white hover:bg-primary-4 cursor-pointer"
            >
              Sign out &amp; switch account
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 paragraph-14-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Return to Public Library
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: 'Dashboard', href: '/admin-panel', icon: LayoutDashboard, exact: true },
    { label: 'Categories', href: '/admin-panel/categories', icon: FolderKanban, exact: false },
    { label: 'Sections', href: '/admin-panel/sections', icon: Layers, exact: false },
  ];

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setSidebarOpen(false);
    navigate(href);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-primary-3 text-slate-100 border-r border-primary-4">
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <a
            href="/admin-panel"
            onClick={(e) => handleNav(e, '/admin-panel')}
            className="heading-16-bold text-white whitespace-nowrap"
          >
            Usable Section
          </a>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNav(e, item.href)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 paragraph-14-medium transition-colors ${
                  active
                    ? 'bg-inalum-blue-1 text-white'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10 transition-colors"
          >
            <span>View Public Site</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <div className="px-3 py-2 rounded-lg bg-white/5">
            <p className="text-xs font-medium text-white truncate">
              {adminUser.displayName || adminUser.email}
            </p>
            <p className="text-[11px] text-slate-300 truncate">{adminUser.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-primary-3 text-slate-100 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="heading-16-bold text-white">Usable Section</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-slate-200 hover:text-white cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNav(e, item.href)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 paragraph-14-medium ${
                      active ? 'bg-inalum-blue-1 text-white' : 'text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </a>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-5 lg:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline">Admin Panel</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-primary-3 truncate">{breadcrumb}</span>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-3">{headerAction}</div>
        </header>

        <main className="flex-1 p-5 lg:p-8 min-w-0">{children}</main>
      </div>
    </div>
  );
}
