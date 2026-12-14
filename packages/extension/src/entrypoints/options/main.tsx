import { render } from 'solid-js/web';
import { AppProvider } from '@eywaria-libs/ui-prebuilt/infrastructure';
import { loadBrowserClientHost } from '@eywaria-tpl-ext/client';
import { AccountsRoot, createOptionsLocation } from '../../account/index.js';
import { OptionsApp } from './App.jsx';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

// The accounts provider wraps the whole options page, which is also where the
// shared account pages are shown (`#/account/*`). The page's fragment location
// is created inside the render root and above the provider, so it outlives the
// re-key an account switch causes. The host is awaited here, not at module
// scope, so the page never needs top-level await.
void loadBrowserClientHost().then((host) => {
  render(() => {
    const location = createOptionsLocation();
    return (
      <AppProvider colorMode="system">
        <AccountsRoot host={host} location={location}>
          <OptionsApp location={location} />
        </AccountsRoot>
      </AppProvider>
    );
  }, root);
});
