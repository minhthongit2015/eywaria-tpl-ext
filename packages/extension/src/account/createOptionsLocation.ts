import { createSignal, onCleanup } from 'solid-js';
import type { OptionsLocation } from './OptionsLocation.js';

/**
 * The options page's own router, which is a fragment: `options.html#/account/profile`. The extension
 * serves one HTML file and has no server to answer a path, so the path rides after `#` and the query
 * (`?account=<slot>`) stays on the page, where the several-accounts registry keeps the account the
 * page acts as.
 *
 * Moving pushes a history entry, so Back returns to the page the person came from.
 */
export function createOptionsLocation(): OptionsLocation {
  const read = (): string => window.location.hash.slice(1) || '/';
  const [pathname, setPathname] = createSignal(read());
  const sync = (): void => {
    setPathname(read());
  };
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
  onCleanup(() => {
    window.removeEventListener('hashchange', sync);
    window.removeEventListener('popstate', sync);
  });
  return {
    pathname,
    navigate: (href) => {
      const target = new URL(href, 'https://extension.invalid');
      window.history.pushState(
        window.history.state,
        '',
        `${window.location.pathname}${target.search}#${target.pathname}`,
      );
      sync();
    },
  };
}
