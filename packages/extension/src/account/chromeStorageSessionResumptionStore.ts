import {
  SessionResumptionClientError,
  SessionResumptionClientErrorCode,
  type SessionResumptionStore,
  type StoredSessionResumption,
} from '@eywaria/eywaria-client-core';
import { browser } from 'wxt/browser';

const KEY_PREFIX = 'eywaria.session-resumption.';
/** Apart from the credential's key, so `remove` leaves the install's id: a sign-out ends a credential, not the install. */
const DEVICE_KEY_PREFIX = 'eywaria.session-resumption-device.';

/** What an entry must hold to be read back; anything else is content this store did not write. */
function readEntry(value: unknown): StoredSessionResumption | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { credential, deviceId, pendingOperationId } = value as Record<string, unknown>;
  if (typeof credential !== 'string' || typeof deviceId !== 'string') return undefined;
  if (pendingOperationId !== undefined && typeof pendingOperationId !== 'string') return undefined;
  return pendingOperationId === undefined
    ? { credential, deviceId }
    : { credential, deviceId, pendingOperationId };
}

/**
 * Where this extension keeps the credential that reopens a person's sign-in after the browser restarts
 * (the `SessionResumptionStore` port of the account kit): `chrome.storage.local`.
 *
 * An extension page is cross-site to the Eywaria server, so the session cookie is neither stored nor sent
 * and a restart signs the person out unless something keeps a rotating credential. There is no OS-protected
 * store in an extension, so this is the best there is, and it is honest about what it is: isolated from web
 * pages and from other extensions, readable by this extension's own scripts and by anyone who can read the
 * browser profile on disk. Unlike `chrome.storage.session` it survives a restart, which is the point. A
 * credential kept this way is good for the server's resumption lifetime (14 days idle by default): keep
 * `accounts.resumption.idle-seconds` short for an app whose people share a profile.
 *
 * `get` answers nothing for an entry it cannot read (a start with nothing to resume, never a crash); `set`
 * throws when the browser refuses the write, so the flow stops before it sends anything it could not undo;
 * `remove` is idempotent. One entry per scope, which the accounts provider makes `<namespace>.<account slot>`.
 *
 * The install's device id (`readDeviceId` / `writeDeviceId`) lives in the same area under a key of its own: the server
 * issues a credential only to a session whose sign-in named the credential's device, so the id must exist before
 * any credential, be the one every sign-in of the scope carries, and outlive a sign-out. Without it each browser
 * start would be a new device to the server. It is not a secret.
 */
export const chromeStorageSessionResumptionStore: SessionResumptionStore = {
  async get(scope) {
    try {
      const key = `${KEY_PREFIX}${scope}`;
      const found = await browser.storage.local.get<Record<string, unknown>>(key);
      return readEntry(found[key]);
    } catch {
      return undefined;
    }
  },

  async set(scope, value) {
    try {
      await browser.storage.local.set({ [`${KEY_PREFIX}${scope}`]: value });
    } catch (cause) {
      throw new SessionResumptionClientError(
        SessionResumptionClientErrorCode.STORE_WRITE_FAILED,
        'chrome.storage.local refused the write: the sign-in credential was not kept',
        { cause },
      );
    }
  },

  async remove(scope) {
    await browser.storage.local.remove(`${KEY_PREFIX}${scope}`);
  },

  async readDeviceId(scope) {
    try {
      const key = `${DEVICE_KEY_PREFIX}${scope}`;
      const found = await browser.storage.local.get<Record<string, unknown>>(key);
      const id = found[key];
      return typeof id === 'string' ? id : undefined;
    } catch {
      return undefined;
    }
  },

  async writeDeviceId(scope, deviceId) {
    try {
      await browser.storage.local.set({ [`${DEVICE_KEY_PREFIX}${scope}`]: deviceId });
    } catch (cause) {
      throw new SessionResumptionClientError(
        SessionResumptionClientErrorCode.STORE_WRITE_FAILED,
        'chrome.storage.local refused the write: the install id was not kept',
        { cause },
      );
    }
  },
};
