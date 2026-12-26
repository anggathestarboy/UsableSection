import { useEffect, useState, useCallback } from 'react';

export function usePathname() {
  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));

  useEffect(() => {
    const handlePop = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const targetUrl = new URL(to, window.location.origin);
    if (options?.replace) {
      window.history.replaceState({}, '', targetUrl.pathname + targetUrl.search);
    } else {
      window.history.pushState({}, '', targetUrl.pathname + targetUrl.search);
    }
    setLocationState({
      pathname: targetUrl.pathname,
      search: targetUrl.search,
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return {
    pathname: locationState.pathname,
    search: locationState.search,
    navigate,
  };
}

export function slugifyClient(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
