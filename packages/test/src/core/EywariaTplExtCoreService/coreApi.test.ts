import { beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import { EywariaTplExtCoreService } from '@eywaria-tpl-ext/core';

describe('EywariaTplExtCoreService', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it('should answer ping so a connected server can prove the extension is alive', () => {
    expect(new EywariaTplExtCoreService().ping()).toBe('pong');
  });

  it('should read and write the enabled flag through extension storage', async () => {
    const core = new EywariaTplExtCoreService();

    await expect(core.isEnabled()).resolves.toBe(true);

    await core.setEnabled(false);

    await expect(core.isEnabled()).resolves.toBe(false);
  });

  it('should increment the persisted count by exactly one and return the new value', async () => {
    const core = new EywariaTplExtCoreService();

    await expect(core.increment()).resolves.toBe(1);
    await expect(core.increment()).resolves.toBe(2);
    await expect(core.getCount()).resolves.toBe(2);
  });

  it('should report the boot time, the naming context, and live storage state', async () => {
    const core = new EywariaTplExtCoreService('2026-01-01T00:00:00.000Z');
    core.setRuntime('popup');
    await core.increment();

    await expect(core.getRuntimeSnapshot()).resolves.toEqual({
      loadedAt: '2026-01-01T00:00:00.000Z',
      runtime: 'popup',
      enabled: true,
      count: 1,
    });
  });
});
