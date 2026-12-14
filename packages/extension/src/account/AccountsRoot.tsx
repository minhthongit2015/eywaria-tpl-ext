import { MultiAccountApp } from '@eywaria-libs/ui-integrations/account-menu';
import type { BrowserSolidJSClientHost } from '@eywaria/eywaria-client-solidjs';
import { eywariaTplExtEywarianDef } from '@eywaria-tpl-ext/eywarian';
import type { JSX } from 'solid-js';
import { chromeStorageSessionResumptionStore } from './chromeStorageSessionResumptionStore.js';
import { LOCAL_TENANT } from './LOCAL_TENANT.js';
import type { OptionsLocation } from './OptionsLocation.js';

/**
 * Several accounts at once, for one extension page (the popup, the options page): one client per
 * signed-in account of this browser (switch, add another, sign out one or all, remembered across
 * reloads), each with this extension's definition registered. The storage namespace is the extension's
 * own id, because storage is shared by every page of an origin.
 *
 * `sessionRequired={false}`: the extension works with no account and no server, so the mount only
 * provides the accounts and the menu's context and never holds the page behind a session. The account
 * pages are `AccountPagesRoute`, which the options page draws where its address names one.
 *
 * The options page's router is a fragment (`#/account/profile`), not a history router, so `location` is
 * handed to the mount as `pathname` and `onNavigate` instead of going through `AccountsRouterBridge`:
 * the mount's fallback (`openAddress`) writes a path to the history, which an extension page has no
 * server to answer, and a bridge would add a second source of the path beside the one the page already
 * owns. The location is created above the accounts provider, so unlike a router it survives the re-key
 * that making an account active causes. The popup has no account pages (it opens them in the options
 * page) and passes no `location`.
 *
 * `sessionResumption`: an extension page is cross-site to the server and loses the session cookie, so each
 * account's credential is kept in `chrome.storage.local` (`chromeStorageSessionResumptionStore`) and a browser
 * restart no longer signs the person out. The server issues one only to the extension's registered origin
 * (`chrome-extension://<id>`, known once the extension is packaged - see the README, Accounts); until then it
 * refuses and the page behaves as without resumption.
 *
 * The host arrives as a prop, already resolved: the entrypoint awaits it (`loadBrowserClientHost`)
 * before it renders, because a SolidJS provider cannot await and the page must not use top-level await.
 */
export function AccountsRoot(props: {
  readonly host: BrowserSolidJSClientHost;
  readonly location?: OptionsLocation;
  readonly children: JSX.Element;
}): JSX.Element {
  return (
    <MultiAccountApp
      host={props.host}
      definition={eywariaTplExtEywarianDef}
      clientId={eywariaTplExtEywarianDef.id}
      tenant={LOCAL_TENANT}
      sessionRequired={false}
      sessionResumption={{ store: chromeStorageSessionResumptionStore }}
      checkingLabel="Checking your session..."
      pathname={props.location?.pathname()}
      onNavigate={props.location?.navigate}
    >
      {props.children}
    </MultiAccountApp>
  );
}
