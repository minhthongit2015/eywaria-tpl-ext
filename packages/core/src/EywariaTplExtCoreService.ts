import { extStorage } from './ext-storage.js';
import type {
  EywariaTplExtCoreAPI,
  EywariaTplExtRuntimeSnapshot,
  ExtensionRuntime,
} from './EywariaTplExtCoreAPI.js';

/**
 * The one owner of the extension's product behaviour.
 *
 * `extension storage` is the store; this class is the contract over it, so the
 * popup and the Eywaria server call the same methods instead of each reaching
 * into `browser.storage` with their own key names.
 */
export class EywariaTplExtCoreService implements EywariaTplExtCoreAPI {
  readonly #loadedAt: string;
  #runtime: ExtensionRuntime = 'background';

  constructor(loadedAt: string = new Date().toISOString()) {
    this.#loadedAt = loadedAt;
  }

  /** Named by whichever context boots first, so a snapshot says where it came from. */
  setRuntime(runtime: ExtensionRuntime): void {
    this.#runtime = runtime;
  }

  ping(): string {
    return 'pong';
  }

  isEnabled(): Promise<boolean> {
    return extStorage.getEnabled();
  }

  async setEnabled(value: boolean): Promise<void> {
    await extStorage.setEnabled(value);
  }

  getCount(): Promise<number> {
    return extStorage.getCount();
  }

  async increment(): Promise<number> {
    const next = (await extStorage.getCount()) + 1;
    await extStorage.setCount(next);
    return next;
  }

  async getRuntimeSnapshot(): Promise<EywariaTplExtRuntimeSnapshot> {
    const [enabled, count] = await Promise.all([extStorage.getEnabled(), extStorage.getCount()]);
    return { loadedAt: this.#loadedAt, runtime: this.#runtime, enabled, count };
  }
}

/**
 * The one instance every extension context shares. Extension contexts are
 * separate JavaScript realms, so each gets its own object — what they share is
 * the store underneath it, which is why the state lives in `browser.storage`
 * and not in a field here.
 */
export const eywariaTplExtCoreAPI = new EywariaTplExtCoreService();
