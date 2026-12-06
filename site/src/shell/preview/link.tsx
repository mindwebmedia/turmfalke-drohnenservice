import { parseHref, pathToHash } from '@/content/routes';
import type { AppLinkProps } from '../contract';
import { navigate, scrollToAnchor } from './router';

/**
 * AppLink der Vorschau. Interne Ziele werden zu Hash Links (#leistungen--pv-thermografie),
 * die Startseite hat keinen Hash Namen. Parameter und Anker gehen als App State mit.
 * Anker auf derselben Seite ändern den Hash nicht: sie sind hier Buttons, die zur Stelle springen.
 */
export function AppLink({ href, children, onClick, ...rest }: AppLinkProps) {
  const target = parseHref(href);

  if (target.kind === 'internal') {
    return (
      <a
        {...rest}
        href={`#${pathToHash(target.path)}`}
        data-anchor={target.anchor}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          navigate(target.path, { params: target.params, ...(target.anchor ? { anchor: target.anchor } : {}) });
        }}
      >
        {children}
      </a>
    );
  }

  if (target.kind === 'anchor') {
    // Sprung auf derselben Seite. In der Vorschau gehört der Hash der Navigation,
    // deshalb ist das hier ein Button und kein Link mit #anker.
    return (
      <button
        type="button"
        className={rest.className}
        aria-label={rest['aria-label']}
        data-anchor={target.anchor}
        onClick={(event) => {
          (onClick as ((event: unknown) => void) | undefined)?.(event);
          if (event.defaultPrevented) return;
          scrollToAnchor(target.anchor);
        }}
      >
        {children}
      </button>
    );
  }

  if (target.kind === 'external') {
    return (
      <a {...rest} href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }

  if (target.kind === 'invalid') {
    return <span className={rest.className}>{children}</span>;
  }

  return (
    <a {...rest} href={href} onClick={onClick}>
      {children}
    </a>
  );
}
