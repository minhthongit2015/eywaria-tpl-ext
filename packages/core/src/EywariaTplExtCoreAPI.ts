/** Which extension context the snapshot was taken in. */
export type ExtensionRuntime = 'background' | 'popup' | 'options' | 'content';

/** What the extension reports about itself when the Eywaria server asks. */
export interface EywariaTplExtRuntimeSnapshot {
  loadedAt: string;
  runtime: ExtensionRuntime;
  enabled: boolean;
  count: number;
}

/**
 * Every renderer-independent capability this extension owns, as one contract.
 *
 * The popup, the options page, and the background script all reach product
 * behaviour through the exported instance of this interface, and the Eywarian
 * API exposes that same instance under its `core` branch — so the server sees
 * the state the extension actually has.
 */
export interface EywariaTplExtCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  isEnabled(): Promise<boolean>;
  setEnabled(value: boolean): Promise<void>;
  /** @eywariaEffect read */
  getCount(): Promise<number>;
  increment(): Promise<number>;
  /** @eywariaEffect read */
  getRuntimeSnapshot(): Promise<EywariaTplExtRuntimeSnapshot>;
}
