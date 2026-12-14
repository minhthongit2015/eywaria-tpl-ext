import { browser } from 'wxt/browser';
import { optionsPageUrlOf } from './optionsPageUrlOf.js';

/** Opens an account page (`/account/sign-in`, `/account/profile`, ...) in a tab of the options page. */
export function openAccountPage(href: string): void {
  void browser.tabs.create({ url: optionsPageUrlOf(href) });
}
