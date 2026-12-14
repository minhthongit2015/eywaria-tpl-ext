import { beforeEach, describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { fakeBrowser } from 'wxt/testing';
import { eywariaTplExtCoreAPI } from '@eywaria-tpl-ext/core';
import { eywariaTplExtEywarianAPI, eywariaTplExtEywarianDef } from '@eywaria-tpl-ext/eywarian';

describe('eywariaTplExtEywarian definition', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it('should declare a stable id and a described identity', () => {
    expect(eywariaTplExtEywarianDef.id).toBe(eywarianId('eywaria-tpl-ext'));
    expect(eywariaTplExtEywarianDef.info.name).toBeTruthy();
    expect(eywariaTplExtEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(eywariaTplExtEywarianDef.api).toBe(eywariaTplExtEywarianAPI);
    expect(eywariaTplExtEywarianAPI.core.ping()).toBe('pong');
  });

  it('should change the same stored state the popup reads, not a copy of it', async () => {
    await eywariaTplExtEywarianAPI.core.increment();

    await expect(eywariaTplExtCoreAPI.getCount()).resolves.toBe(1);
  });
});
