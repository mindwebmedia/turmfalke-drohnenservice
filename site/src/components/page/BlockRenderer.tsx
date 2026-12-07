import type { Block, Page, PageIndex } from '@/content/types';
import { ArticleBodyBlock } from '@/components/blocks/ArticleBodyBlock';
import { BenefitsBlock } from '@/components/blocks/BenefitsBlock';
import { CalculatorBlock } from '@/components/blocks/CalculatorBlock';
import { CompareBlock } from '@/components/blocks/CompareBlock';
import { ContactBlock } from '@/components/blocks/ContactBlock';
import { CtaBlock } from '@/components/blocks/CtaBlock';
import { DeliverablesBlock } from '@/components/blocks/DeliverablesBlock';
import { ExamplesBlock } from '@/components/blocks/ExamplesBlock';
import { FaqBlock } from '@/components/blocks/FaqBlock';
import { FunnelBlock } from '@/components/blocks/FunnelBlock';
import { LegalTextBlock } from '@/components/blocks/LegalTextBlock';
import { LinksBlock } from '@/components/blocks/LinksBlock';
import { PageListBlock } from '@/components/blocks/PageListBlock';
import { PriceTableBlock } from '@/components/blocks/PriceTableBlock';
import { PricingBlock } from '@/components/blocks/PricingBlock';
import { ProblemBlock } from '@/components/blocks/ProblemBlock';
import { ProcessBlock } from '@/components/blocks/ProcessBlock';
import { PromiseBlock } from '@/components/blocks/PromiseBlock';
import { RichTextBlock } from '@/components/blocks/RichTextBlock';
import { ServiceAreaBlock } from '@/components/blocks/ServiceAreaBlock';
import { StatsBlock } from '@/components/blocks/StatsBlock';
import { TeamBlock } from '@/components/blocks/TeamBlock';
import { TechBlock } from '@/components/blocks/TechBlock';
import { TrustBlock } from '@/components/blocks/TrustBlock';
import { UseCasesBlock } from '@/components/blocks/UseCasesBlock';
import { ViewerBlock } from '@/components/blocks/ViewerBlock';

interface BlockRendererProps {
  block: Block;
  page: Page;
  index: PageIndex;
  /** true beim letzten Block der Seite (Abschlussblock). */
  last: boolean;
  /** true: Rechner direkt nach einem Preisblock. Er steht zugeklappt, damit nur ein Block groß bleibt. */
  collapsed?: boolean;
}

/**
 * Ordnet jedem Blocktyp aus dem Schema seine Komponente zu.
 * Neuer Block: Schema ergänzen (src/content/schema.ts), Komponente anlegen, hier eintragen.
 * TypeScript meldet einen Fehler, solange ein Blocktyp hier fehlt.
 */
export function BlockRenderer({ block, page, index, last, collapsed = false }: BlockRendererProps) {
  switch (block.type) {
    case 'trust':
      return <TrustBlock block={block} />;
    case 'problem':
      return <ProblemBlock block={block} />;
    case 'benefits':
      return <BenefitsBlock block={block} />;
    case 'deliverables':
      return <DeliverablesBlock block={block} />;
    case 'process':
      return <ProcessBlock block={block} />;
    case 'pricing':
      return <PricingBlock block={block} />;
    case 'compare':
      return <CompareBlock block={block} />;
    case 'useCases':
      return <UseCasesBlock block={block} index={index} />;
    case 'tech':
      return <TechBlock block={block} />;
    case 'faq':
      return <FaqBlock block={block} />;
    case 'cta':
      return <CtaBlock block={block} final={last} />;
    case 'richText':
      return <RichTextBlock block={block} />;
    case 'links':
      return <LinksBlock block={block} page={page} index={index} />;
    case 'stats':
      return <StatsBlock block={block} />;
    case 'promise':
      return <PromiseBlock block={block} />;
    case 'viewer':
      return <ViewerBlock block={block} />;
    case 'calculator':
      return <CalculatorBlock block={block} collapsed={collapsed} />;
    case 'funnel':
      return <FunnelBlock block={block} />;
    case 'contact':
      return <ContactBlock block={block} />;
    case 'team':
      return <TeamBlock block={block} />;
    case 'legalText':
      return <LegalTextBlock block={block} />;
    case 'articleBody':
      return <ArticleBodyBlock block={block} />;
    case 'pageList':
      return <PageListBlock block={block} index={index} />;
    case 'serviceArea':
      return <ServiceAreaBlock block={block} index={index} />;
    case 'examples':
      return <ExamplesBlock block={block} />;
    case 'priceTable':
      return <PriceTableBlock block={block} />;
    default: {
      const unknown: never = block;
      return unknown;
    }
  }
}
