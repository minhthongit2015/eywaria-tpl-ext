/**
 * The account surface of this extension: several accounts at once (`AccountsRoot`, the shared
 * `MultiAccountApp` with no session required), the options page's fragment location
 * (`createOptionsLocation`), the account entry of every page (`AccountEntry`) and the way the popup
 * reaches the pages (`openAccountPage`). The account pages are the shared `AccountPagesRoute`, drawn by
 * the options page where its address names one. All of it is the shared kit -
 * `@eywaria/eywaria-client-solidjs` and `@eywaria-libs/ui-integrations` - wired to this extension's id
 * and tenant; none of it is a flow of its own.
 */
export { AccountEntry } from './AccountEntry.js';
export { AccountsRoot } from './AccountsRoot.js';
export { chromeStorageSessionResumptionStore } from './chromeStorageSessionResumptionStore.js';
export { createOptionsLocation } from './createOptionsLocation.js';
export { openAccountPage } from './openAccountPage.js';
export type { OptionsLocation } from './OptionsLocation.js';
