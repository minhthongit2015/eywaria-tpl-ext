import { render } from 'solid-js/web';
import { AppProvider } from '@eywaria-libs/ui-prebuilt/infrastructure';
import { loadBrowserClientHost } from '@eywaria-tpl-ext/client';
import { AccountsRoot } from '../../account/index.js';
import { PopupApp } from './App.jsx';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

// `AppProvider` is the shared theme boundary: it composes the colour-mode shell
// and `CssBaseline`. Mounting a bare `ThemeProvider` here would be a second,
// thinner copy of that boundary — and one that never follows the reader's
// system appearance.
//
// The accounts provider sits inside it and around the popup: one client per
// signed-in account of this browser, opened while the popup is. The host is
// awaited here, not at module scope, so the page never needs top-level await.
void loadBrowserClientHost().then((host) => {
  render(
    () => (
      <AppProvider colorMode="system">
        <AccountsRoot host={host}>
          <PopupApp />
        </AccountsRoot>
      </AppProvider>
    ),
    root,
  );
});
