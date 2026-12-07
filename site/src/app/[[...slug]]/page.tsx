import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { siteConfig } from '@config';
import { getPage, getPageIndex, getRouteSlugs } from '@shell/content';
import { visualManifest } from '@shell/visuals';
import { PageView } from '@/components/page/PageView';
import { buildJsonLd, serializeJsonLd } from '@/seo/jsonld';
import { buildSeo } from '@/seo/metadata';

/**
 * Einzige Seitenroute der Next Hülle. Jede Datei unter content/pages wird zu einer statischen Seite.
 * dynamicParams = false: unbekannte Adressen liefern die Fehlerseite, es wird nichts zur Laufzeit gerendert.
 */
export const dynamicParams = false;

interface RouteProps {
  params: Promise<{ slug?: string[] }>;
}

export function generateStaticParams(): { slug: string[] }[] {
  return getRouteSlugs().map((slug) => ({ slug: slug === '' ? [] : slug.split('/') }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage((slug ?? []).join('/'));
  if (!page || page.type === 'notFound') return {};
  const seo = buildSeo(page, visualManifest);
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: seo.path },
    robots: seo.noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: seo.type,
      title: seo.title,
      description: seo.description,
      url: seo.path,
      siteName: siteConfig.brand.name,
      locale: siteConfig.locale.replace('-', '_'),
      ...(seo.image ? { images: [seo.image] } : {}),
      ...(seo.type === 'article' ? { publishedTime: seo.publishedAt, modifiedTime: seo.updatedAt ?? seo.publishedAt } : {}),
    },
    twitter: {
      card: seo.image ? 'summary_large_image' : 'summary',
      title: seo.title,
      description: seo.description,
      ...(seo.image ? { images: [{ url: seo.image.url, alt: seo.image.alt }] } : {}),
    },
  };
}

export default async function Page({ params }: RouteProps) {
  const { slug } = await params;
  const page = getPage((slug ?? []).join('/'));
  if (!page || page.type === 'notFound') notFound();
  const index = getPageIndex();
  const jsonLd = buildJsonLd(page, index, visualManifest);
  return (
    <>
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} /> : null}
      <PageView page={page} index={index} />
    </>
  );
}
