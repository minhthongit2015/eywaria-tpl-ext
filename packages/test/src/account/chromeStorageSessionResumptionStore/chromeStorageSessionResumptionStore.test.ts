import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import { chromeStorageSessionResumptionStore as store } from '../../../../extension/src/account/chromeStorageSessionResumptionStore';

/**
 * The session-resumption store of the extension: one entry per scope in `chrome.storage.local` and, apart from it,
 * the install's device id of the scope, which `fakeBrowser` stands in for here. What the port promises (`SessionResumptionStore`): `get` answers nothing
 * for a scope that holds nothing and for content it cannot read, `set` replaces the whole entry and throws
 * when it cannot keep it, `remove` is idempotent, and scopes never touch one another.
 */
describe('chromeStorageSessionResumptionStore', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    vi.restoreAllMocks();
  });

  it('keeps an entry and reads it back, with the pending exchange when there is one', async () => {
    await store.set('app.slot-1', { credential: 'rsm1.family.secret', deviceId: 'device-1' });
    await expect(store.get('app.slot-1')).resolves.toEqual({
      credential: 'rsm1.family.secret',
      deviceId: 'device-1',
    });

    await store.set('app.slot-1', {
      credential: 'rsm1.family.next',
      deviceId: 'device-1',
      pendingOperationId: 'op-1',
    });
    await expect(store.get('app.slot-1')).resolves.toEqual({
      credential: 'rsm1.family.next',
      deviceId: 'device-1',
      pendingOperationId: 'op-1',
    });
  });

  it('answers nothing for a scope that holds nothing', async () => {
    await expect(store.get('app.slot-9')).resolves.toBeUndefined();
  });

  it('answers nothing, and does not throw, for content it did not write', async () => {
    await fakeBrowser.storage.local.set({
      'eywaria.session-resumption.app.slot-1': { credential: 42 },
    });
    await expect(store.get('app.slot-1')).resolves.toBeUndefined();
    await fakeBrowser.storage.local.set({ 'eywaria.session-resumption.app.slot-1': 'text' });
    await expect(store.get('app.slot-1')).resolves.toBeUndefined();
  });

  it('keeps scopes apart: removing one account leaves the others', async () => {
    await store.set('app.slot-1', { credential: 'rsm1.a.a', deviceId: 'd1' });
    await store.set('app.slot-2', { credential: 'rsm1.b.b', deviceId: 'd2' });

    await store.remove('app.slot-1');

    await expect(store.get('app.slot-1')).resolves.toBeUndefined();
    await expect(store.get('app.slot-2')).resolves.toMatchObject({ deviceId: 'd2' });
  });

  it('removes idempotently', async () => {
    await expect(store.remove('app.never-written')).resolves.toBeUndefined();
  });

  it('throws a typed client error when the browser refuses the write, so the flow stops', async () => {
    vi.spyOn(fakeBrowser.storage.local, 'set').mockRejectedValue(new Error('QUOTA_BYTES exceeded'));
    await expect(
      store.set('app.slot-1', { credential: 'rsm1.a.a', deviceId: 'd1' }),
    ).rejects.toMatchObject({
      name: 'SessionResumptionClientError',
      code: 'SESSION_RESUMPTION_STORE_WRITE_FAILED',
    });
  });

  it('keeps the install id apart from the credential, so a sign-out leaves it', async () => {
    await store.writeDeviceId?.('app.slot-1', 'install-id-1');
    await store.set('app.slot-1', { credential: 'rsm1.a.a', deviceId: 'install-id-1' });

    await store.remove('app.slot-1');

    await expect(store.get('app.slot-1')).resolves.toBeUndefined();
    await expect(store.readDeviceId?.('app.slot-1')).resolves.toBe('install-id-1');
  });

  it('answers no install id for a scope that has none, or whose content is not an id, and keeps scopes apart', async () => {
    await expect(store.readDeviceId?.('app.slot-9')).resolves.toBeUndefined();
    await fakeBrowser.storage.local.set({
      'eywaria.session-resumption-device.app.slot-1': { id: 1 },
    });
    await expect(store.readDeviceId?.('app.slot-1')).resolves.toBeUndefined();
    await store.writeDeviceId?.('app.slot-2', 'install-id-2');
    await expect(store.readDeviceId?.('app.slot-1')).resolves.toBeUndefined();
    await expect(store.readDeviceId?.('app.slot-2')).resolves.toBe('install-id-2');
  });

  it('answers no install id, and does not throw, when the browser cannot be read', async () => {
    vi.spyOn(fakeBrowser.storage.local, 'get').mockRejectedValue(
      new Error('storage is unavailable'),
    );
    await expect(store.readDeviceId?.('app.slot-1')).resolves.toBeUndefined();
  });

  it('throws a typed client error when the browser refuses to keep the install id', async () => {
    vi.spyOn(fakeBrowser.storage.local, 'set').mockRejectedValue(new Error('QUOTA_BYTES exceeded'));
    await expect(store.writeDeviceId?.('app.slot-1', 'install-id-1')).rejects.toMatchObject({
      name: 'SessionResumptionClientError',
      code: 'SESSION_RESUMPTION_STORE_WRITE_FAILED',
    });
  });
});
