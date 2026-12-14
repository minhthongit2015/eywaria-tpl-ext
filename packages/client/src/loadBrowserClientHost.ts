import {
  createBrowserSolidJSClientHost,
  type BrowserSolidJSClientHost,
} from '@eywaria/eywaria-client-solidjs';

/**
 * Each extension context's one client host, created on first use rather than at module scope.
 *
 * Every other browser delivery here awaits the host at module scope, because a SolidJS provider
 * cannot await and the transport policy has to be adopted before the first client is configured.
 * This one must not: one importer is a background service worker, and top-level await in a worker
 * that is not loaded as a module is a syntax error - the background script then fails to load at
 * all, which is a far worse failure than the one the module-scope form avoids. The popup and the
 * options page therefore await it before they render, in their entrypoints.
 *
 * Awaiting here keeps the invariant anyway. The policy is adopted inside this call, and no client
 * exists until it resolves.
 *
 * The host does not open a client by itself. In the popup and the options page
 * `BrowserAccountsProvider` (mounted around the page, under `packages/extension/src/account`) asks it
 * for one client per account - the signed-in accounts of this browser, switched, added and signed out
 * from the account menu. The background script asks it for the default account's client.
 */
let pendingClientHost: Promise<BrowserSolidJSClientHost> | undefined;

export function loadBrowserClientHost(): Promise<BrowserSolidJSClientHost> {
  pendingClientHost ??= createBrowserSolidJSClientHost();
  return pendingClientHost;
}
