import { browser } from 'wxt/browser';

export interface Messages {
  'get-status': { enabled: boolean };
  'toggle-feature': { success: boolean };
  'get-active-tab': { title?: string; url?: string };
}

export async function sendMessage<K extends keyof Messages>(
  type: K,
  data?: Record<string, unknown>,
): Promise<Messages[K]> {
  return browser.runtime.sendMessage({ type, ...data });
}
