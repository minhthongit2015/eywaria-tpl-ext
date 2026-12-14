import { eywariaTplExtCoreAPI, type Messages } from '@eywaria-tpl-ext/core';
import { loadBrowserClientHost } from '@eywaria-tpl-ext/client';
import { eywariaTplExtEywarianDef } from '@eywaria-tpl-ext/eywarian';
import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/utils/define-background';

type IncomingMessage = { type: keyof Messages };

export default defineBackground(() => {
  console.log('Background script loaded');

  eywariaTplExtCoreAPI.setRuntime('background');

  // The background context is the only one with a lifetime long enough to hold
  // a standing connection, so it asks the shared host for the default account's
  // client. It has no page, so there is no account menu or sign-in here: the
  // popup and the options page own those (`src/account`), and the background
  // only follows the default account they sign in. A failure is logged and
  // dropped: an extension that cannot reach the server must still work locally.
  void loadBrowserClientHost()
    .then((host) => host.bootstrap(eywariaTplExtEywarianDef))
    .catch((error: unknown) => {
      console.warn('[eywaria-tpl-ext] running without an Eywaria connection', error);
    });

  // Listen for extension icon click
  browser.action.onClicked.addListener(async (tab) => {
    if (tab.id) {
      console.log('Extension icon clicked on tab:', tab.id);
    }
  });

  // Listen for messages from the popup/options pages, typed via the shared Messages contract
  browser.runtime.onMessage.addListener((message: IncomingMessage, sender, sendResponse) => {
    if (message.type === 'get-active-tab') {
      browser.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
        const response: Messages['get-active-tab'] = {
          title: tab?.title,
          url: tab?.url,
        };
        sendResponse(response);
      });
      return true; // Keep the message channel open for the async sendResponse above
    }

    return false;
  });
});
