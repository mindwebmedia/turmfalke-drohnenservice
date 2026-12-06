'use client';

/**
 * Navigation der Next Hülle. Parameter der Anfragestrecke stehen in der Adresse (?leistung=...).
 * useRouteParams und useSetRouteParams nutzen useSearchParams: Komponenten, die sie verwenden,
 * stehen in <Suspense>, damit die Seite statisch bleibt.
 */
import { useCallback, useMemo } from 'react';
import { usePathname as useNextPathname, useRouter, useSearchParams } from 'next/navigation';
import { buildHref } from '@/content/routes';
import type { NavigateOptions, NavigationModule, RouteParams } from '../contract';

export const usePathname: NavigationModule['usePathname'] = () => useNextPathname() ?? '/';

export const useRouteParams: NavigationModule['useRouteParams'] = () => {
  const searchParams = useSearchParams();
  return useMemo<RouteParams>(() => Object.fromEntries(searchParams?.entries() ?? []), [searchParams]);
};

export const useNavigate: NavigationModule['useNavigate'] = () => {
  const router = useRouter();
  return useCallback(
    (path: string, options?: NavigateOptions) => {
      const href = buildHref(path, options?.params, options?.anchor);
      if (options?.replace) router.replace(href);
      else router.push(href);
    },
    [router],
  );
};

export const useSetRouteParams: NavigationModule['useSetRouteParams'] = () => {
  const router = useRouter();
  const pathname = useNextPathname() ?? '/';
  const searchParams = useSearchParams();
  return useCallback(
    (params: Record<string, string | undefined>) => {
      const merged: Record<string, string | undefined> = { ...Object.fromEntries(searchParams?.entries() ?? []), ...params };
      router.replace(buildHref(pathname, merged), { scroll: false });
    },
    [router, pathname, searchParams],
  );
};
