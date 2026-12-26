import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase.ts';
import { usePathname } from './lib/router.ts';
import type { AdminUser, CategoryRecord } from './shared/types.ts';
import { PublicLayout } from './components/PublicLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { SectionsPage } from './pages/SectionsPage.tsx';
import { CategoriesPage } from './pages/CategoriesPage.tsx';
import { CategoryDetailPage } from './pages/CategoryDetailPage.tsx';
import { SectionDetailPage } from './pages/SectionDetailPage.tsx';
import { AdminLayout } from './pages/admin/AdminLayout.tsx';
import { AdminDashboard } from './pages/admin/AdminDashboard.tsx';
import { AdminCategories } from './pages/admin/AdminCategories.tsx';
import { AdminSections } from './pages/admin/AdminSections.tsx';
import { AdminSectionEditor } from './pages/admin/AdminSectionEditor.tsx';

export default function App() {
  const { pathname, search, navigate } = usePathname();
  const [publicCategories, setPublicCategories] = useState<CategoryRecord[]>([]);

  const [authLoading, setAuthLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadPublicCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories');
      if (!res.ok) return;
      const data = (await res.json()) as { categories: CategoryRecord[] };
      setPublicCategories(data.categories);
    } catch {
      // Public pages surface their own fetch states cleanly.
    }
  }, []);

  const syncAuthSession = useCallback(async () => {
    await auth.authStateReady();
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      setAdminUser(null);
      setAuthError(null);
      setAuthLoading(false);
      return;
    }
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setAdminUser(null);
        setAuthError('Unable to verify your administrator session.');
        return;
      }
      const data = (await res.json()) as { user: AdminUser };
      setAdminUser(data.user);
      setAuthError(null);
    } catch {
      setAdminUser(null);
      setAuthError('Authentication verification failed.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicCategories();
  }, [loadPublicCategories]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, () => {
      syncAuthSession();
    });
    return () => unsubscribe();
  }, [syncAuthSession]);

  // --- ADMIN PANEL ROUTES ---
  if (pathname.startsWith('/admin-panel')) {
    const editMatch = pathname.match(/^\/admin-panel\/sections\/(\d+)\/edit\/?$/);
    if (editMatch) {
      return (
        <AdminLayout
          pathname={pathname}
          navigate={navigate}
          authLoading={authLoading}
          adminUser={adminUser}
          authError={authError}
          onRefreshAuth={syncAuthSession}
          breadcrumb="Edit Section"
        >
          <AdminSectionEditor
            sectionId={Number(editMatch[1])}
            navigate={navigate}
            onMutated={loadPublicCategories}
          />
        </AdminLayout>
      );
    }

    if (pathname === '/admin-panel/sections/new') {
      return (
        <AdminLayout
          pathname={pathname}
          navigate={navigate}
          authLoading={authLoading}
          adminUser={adminUser}
          authError={authError}
          onRefreshAuth={syncAuthSession}
          breadcrumb="New Section"
        >
          <AdminSectionEditor
            navigate={navigate}
            onMutated={loadPublicCategories}
          />
        </AdminLayout>
      );
    }

    if (pathname === '/admin-panel/sections') {
      return (
        <AdminLayout
          pathname={pathname}
          navigate={navigate}
          authLoading={authLoading}
          adminUser={adminUser}
          authError={authError}
          onRefreshAuth={syncAuthSession}
          breadcrumb="Sections"
        >
          <AdminSections
            navigate={navigate}
            onMutated={loadPublicCategories}
          />
        </AdminLayout>
      );
    }

    if (pathname === '/admin-panel/categories') {
      return (
        <AdminLayout
          pathname={pathname}
          navigate={navigate}
          authLoading={authLoading}
          adminUser={adminUser}
          authError={authError}
          onRefreshAuth={syncAuthSession}
          breadcrumb="Categories"
        >
          <AdminCategories onMutated={loadPublicCategories} />
        </AdminLayout>
      );
    }

    return (
      <AdminLayout
        pathname={pathname}
        navigate={navigate}
        authLoading={authLoading}
        adminUser={adminUser}
        authError={authError}
        onRefreshAuth={syncAuthSession}
        breadcrumb="Dashboard"
      >
        <AdminDashboard navigate={navigate} />
      </AdminLayout>
    );
  }

  // --- PUBLIC WEBSITE ROUTES ---
  const params = new URLSearchParams(search);
  const categoryDetailMatch = pathname.match(/^\/categories\/([^/]+)\/?$/);
  const sectionDetailMatch = pathname.match(/^\/sections\/([^/]+)\/?$/);

  let content = <HomePage categories={publicCategories} navigate={navigate} />;

  if (pathname === '/sections') {
    content = (
      <SectionsPage
        categories={publicCategories}
        initialSearch={params.get('search') ?? ''}
        initialCategory={params.get('category') ?? ''}
        navigate={navigate}
      />
    );
  } else if (pathname === '/categories') {
    content = (
      <CategoriesPage categories={publicCategories} navigate={navigate} />
    );
  } else if (categoryDetailMatch) {
    content = (
      <CategoryDetailPage
        slug={decodeURIComponent(categoryDetailMatch[1])}
        navigate={navigate}
      />
    );
  } else if (sectionDetailMatch) {
    content = (
      <SectionDetailPage
        slug={decodeURIComponent(sectionDetailMatch[1])}
        navigate={navigate}
      />
    );
  }

  return (
    <PublicLayout
      pathname={pathname}
      navigate={navigate}
      categories={publicCategories}
    >
      {content}
    </PublicLayout>
  );
}
