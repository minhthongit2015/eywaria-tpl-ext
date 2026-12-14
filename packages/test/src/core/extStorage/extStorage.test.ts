import { beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import { extStorage } from '@eywaria-tpl-ext/core';

describe('extStorage', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it('getEnabled defaults to true when nothing is stored', async () => {
    await expect(extStorage.getEnabled()).resolves.toBe(true);
  });

  it('setEnabled persists the value and getEnabled reflects it', async () => {
    await extStorage.setEnabled(false);

    await expect(extStorage.getEnabled()).resolves.toBe(false);
  });

  it('getCount defaults to 0 when nothing is stored', async () => {
    await expect(extStorage.getCount()).resolves.toBe(0);
  });

  it('setCount persists the value and getCount reflects it', async () => {
    await extStorage.setCount(5);

    await expect(extStorage.getCount()).resolves.toBe(5);
  });
});
