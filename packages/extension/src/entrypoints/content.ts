import type { Messages } from '@eywaria-tpl-ext/core';
import { browser } from 'wxt/browser';
import { defineContentScript } from 'wxt/utils/define-content-script';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  main() {
    console.log('Content script loaded on:', window.location.href);

    // Example: listen for messages from background/popup, typed via the shared Messages contract
    browser.runtime.onMessage.addListener((message: { type: keyof Messages }) => {
      console.log('Content script received message:', message);
    });
  },
});
