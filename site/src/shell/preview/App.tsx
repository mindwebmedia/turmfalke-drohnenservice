import { useEffect, useLayoutEffect } from 'react';
import { siteConfig } from '@config';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { PageView } from '@/components/page/PageView';
import { plainText } from '@/content/inline';
import { pathToSlug } from '@/content/routes';
import { getPage, pageIndex } from './content';
import { scrollToAnchor, useRoute } from './router';

/** Single Page App der Vorschau: wählt die Seite über den Hash und zeigt sie mit denselben Komponenten wie die Next Hülle. */
export function App() {
  const route = useRoute();
  const page = getPage(pathToSlug(route.path)) ?? getPage('404');

  useEffect(() => {
    document.title = page ? plainText(page.seo.title) : siteConfig.brand.name;
  }, [page]);

  // Vor dem Zeichnen nach oben: so sehen Komponenten wie die feste Leiste nie die alte Scrollposition.
  useLayoutEffect(() => {
    if (!route.anchor) window.scrollTo(0, 0);
  }, [route.key, route.anchor]);

  useEffect(() => {
    if (route.anchor) scrollToAnchor(route.anchor);
    else if (route.key > 0) document.getElementById('inhalt')?.focus({ preventScroll: true });
  }, [route.key, route.anchor]);

  return <SiteLayout>{page ? <PageView key={page.slug} page={page} index={pageIndex} /> : null}</SiteLayout>;
}
