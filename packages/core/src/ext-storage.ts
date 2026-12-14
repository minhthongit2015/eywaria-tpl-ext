import { browser } from 'wxt/browser';

// Named `extStorage` (not `storage`) to avoid colliding with WXT's own built-in `storage`
// global (see `.wxt/types/imports.d.ts` -> `const storage: typeof import('wxt/utils/storage').storage`),
// which is auto-imported into every file inside a WXT project's `srcDir`. This package lives
// outside the extension's `srcDir`, but the name is kept for consistency with the rest of the
// template and to avoid surprising collisions if this module is ever re-exported into that scope.
const KEYS = {
  enabled: 'ext_enabled',
  count: 'ext_count',
} as const;

export const extStorage = {
  async getEnabled(): Promise<boolean> {
    const result = await browser.storage.local.get<Record<string, boolean>>(KEYS.enabled);
    return result[KEYS.enabled] ?? true;
  },

  async setEnabled(value: boolean): Promise<void> {
    await browser.storage.local.set({ [KEYS.enabled]: value });
  },

  async getCount(): Promise<number> {
    const result = await browser.storage.local.get<Record<string, number>>(KEYS.count);
    return result[KEYS.count] ?? 0;
  },

  async setCount(value: number): Promise<void> {
    await browser.storage.local.set({ [KEYS.count]: value });
  },
};
