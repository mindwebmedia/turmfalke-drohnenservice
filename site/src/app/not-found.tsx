import type { Metadata } from 'next';
import { getPage, getPageIndex } from '@shell/content';
import { plainText } from '@/content/inline';
import { PageView } from '@/components/page/PageView';

/** Fehlerseite 404. Der Text steht in content/pages/404.json. */
export function generateMetadata(): Metadata {
  const page = getPage('404');
  return {
    title: { absolute: page ? plainText(page.seo.title) : 'Seite nicht gefunden' },
    robots: { index: false, follow: false },
  };
}

export default function NotFound() {
  const page = getPage('404');
  if (!page) {
    return (
      <div className="mx-auto max-w-page px-gutter py-section">
        <h1 className="text-h1">Diese Seite gibt es nicht</h1>
      </div>
    );
  }
  return <PageView page={page} index={getPageIndex()} />;
}
