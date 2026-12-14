import { browser } from 'wxt/browser';

/**
 * The address of the options page showing `href`, a path of the account pages such as
 * `/account/profile?account=<slot>`. The options page is one HTML file, so the path rides in the
 * fragment (`options.html?account=<slot>#/account/profile`) and the query stays the page's own: the
 * several-accounts registry reads and rewrites the account in the page's query, never in a fragment.
 */
export function optionsPageUrlOf(href: string): string {
  const target = new URL(href, 'https://extension.invalid');
  return `${browser.runtime.getURL('/options.html')}${target.search}#${target.pathname}`;
}
