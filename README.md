# Browser Extension Template

A cross-browser extension (WXT + SolidJS), scaffolded as a five-package Eywarian workspace.

```
pnpm install
pnpm dev        # Chrome dev mode
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
```

## ⚠️ Unverified: WXT inside the Pandora workspace

This template's package split has never been exercised with a real `wxt dev` / `wxt build` run.
WXT is opinionated about project layout, and two things here are non-standard:

1. **WXT owns one directory tree.** `wxt.config.ts` and `src/entrypoints/` are kept colocated in
   `packages/extension` for exactly that reason, and `srcDir: 'src'` still resolves relative to
   that package. This should behave like a single-package WXT project — but it has not been run.
2. **The workspace packages ship raw TypeScript.** `main`/`types` point at `src/index.ts`, so
   WXT's Vite bundler must treat them as source rather than pre-bundling them. If `wxt dev`
   cannot resolve `@eywaria-tpl-ext/core`, look at `optimizeDeps.exclude` and
   `resolve.dedupe` in `packages/extension/wxt.config.ts` first.

Run the install/build/test pipeline before relying on this template.

## The two structural decisions

### 1. The extension state is not in the popup

`@eywaria-tpl-ext/core` owns it: `extStorage` is the typed store over
`browser.storage.local`, and `EywariaTplExtCoreService` is the contract over that store. The
popup, the options page, the background script, and the Eywaria server all call the same methods
instead of each reaching into storage with their own key names.

Extension contexts are separate JavaScript realms, so each one constructs its own service object —
what they share is the store underneath it. That is why the state lives in `browser.storage` and
not in a field.

### 2. Generic UI has exactly one owner, and it is not this template

Every control comes from `@eywaria-libs/ui-library`, and the theme boundary is `AppProvider` from
`@eywaria-libs/ui-prebuilt/infrastructure` (which composes the colour-mode shell and `CssBaseline`).
There is no local widget package: a `StatusBadge` that only picked a label and a colour for `Chip`
was a second owner of a generic control, and the mapping belongs at the call site.

## Packages

| Package | Owns |
| --- | --- |
| `extension` | The deployable extension: WXT entrypoints, manifest generation, and browser-runtime wiring |
| `core` | Storage, messaging, and the single exported `eywariaTplExtCoreAPI` instance |
| `eywarian` | `defineEywarian` and the API proxy that exposes `core` to the Eywaria server |
| `client` | The shared client host each extension context asks for clients (`loadBrowserClientHost`) |
| `test` | Every test in the workspace; no production package ships its own |

**The standing connection lives in the background script.** It is the only context with a lifetime
long enough to hold one, and it asks the shared client host (`loadBrowserClientHost`) for the default
account's client. The popup and the options page open a connection of their own for as long as they
are open, through the accounts provider (see Accounts below), because the account menu and the
account pages need the signed-in session on their own page.

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package.

`packages/core` imports `browser` explicitly from `wxt/browser`: WXT's auto-imported `browser`
global exists only inside the extension package's `srcDir`. For the same reason the storage export
is named `extStorage`, not `storage` — WXT auto-imports a `storage` global of its own.

## Firefox and packaging

```bash
pnpm --filter @eywaria-tpl-ext/extension dev:firefox
pnpm --filter @eywaria-tpl-ext/extension build:firefox
pnpm zip     # or: --filter … zip:firefox
```

## Extension icons

Replace the placeholders in `packages/extension/public/`: `icon-16.png`, `icon-48.png`,
`icon-128.png`.

## Adding an entrypoint

WXT auto-discovers them from `packages/extension/src/entrypoints/` — `background.ts`, `content.ts`,
`popup/`, `options/`, `sidepanel/`, `devtools/`. Anything the entrypoint needs that is not
browser-runtime wiring belongs in `packages/core` instead.

## Accounts

Several accounts can be signed in at once, through the one shared implementation: the sign-in,
register, forgot and reset password, verify email, confirm email change, profile and provider-return
pages are the account kit's (`@eywaria-libs/ui-integrations`), never a flow of this template's own.
The wiring is `packages/extension/src/account/`:

| Where | What it does |
| --- | --- |
| `popup/main.tsx`, `options/main.tsx` | Mount `AccountsRoot` (the shared `MultiAccountApp` with `sessionRequired={false}`, storage namespace = the client id) |
| The options page, `#/account/*` | Shows the account pages in place of the settings (`AccountPagesRoute`, over `createOptionsLocation`) |
| The popup and the options page header | `AccountEntry`: the router bridge (`AccountsRouterBridge`), the account menu (Profile, Sign out, Add account) or a Sign in button when signed out |

The popup is too small for a form, so its account entry opens the options page on the page it needs
(`openAccountPage`). An extension page is served from a `chrome-extension://` (or `moz-extension://`)
origin, which the server never accepts as a mail-link return origin (https, or http on loopback, only);
so this template registers no origins, and the three mail-link pages (verify email, reset password,
confirm email change) complete only on a web delivery of this eywarian id, whose origin you then list
in `eywaria.registration.json`. Signing in with a password needs no mail and works here as is. The
extension stays fully usable with no account and no server: the entry is a button, never a gate
(`account-access.json` records this as `optional`).

### Staying signed in (session resumption)

This shell's webview is cross-site to the server, so the `SameSite=Strict` session cookie is neither stored nor sent and a session is lost on reload or relaunch. The account kit can keep it with a rotating, device- and app-bound credential (`sessionResumption` prop of `AccountsRoot` / `MultiAccountApp`; design and security analysis: eywaria `technical-docs/architecture/session-resumption-for-native-shells.md`). What this shell must supply:

- A `SessionResumptionStore` (`@eywaria/eywaria-client-core`: `get`, `set`, `remove`, async) over `chrome.storage.local` (the only store an extension has; `chrome.storage.session` is memory only and loses the credential at browser exit).
- There is no OS-protected store: the credential is readable by anyone with the browser profile on disk. Say so to the operator and keep `accounts.resumption.idle-seconds` short for such an app.
- The app's registration (`eywaria.registration.json`) must list the exact origin the webview runs from; the server issues a credential only to an origin the app registered, never to a server-own or same-site origin.
- The background service worker or the side panel runs the store; the content scripts never see the credential.
- Nothing to supply for the sign-out: signing out of an account removes only that account's credential, and the server ends its family.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is an **app** eywarian: an
application people use. It holds no key — a bundle is not a place a secret can live — and reaches
the system only through a person who signs in to it, never further than that person. Its eywarian
id is the id its definition declares (`eywarian:<id>`), and it is the `clientId` its sign-in names.

It is declared in `eywaria.registration.json` at this project's root, with the origins its dev
server is reached at — set `eywarianId` to its definition's id and the origins to its ports when you
rename it. A native app (Capacitor, Tauri) lists its webview's origins; one with no browser origin
lists none.

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url>` signed in with your own key, or
  register it on the console's Eywarians page.

A sign-in from an origin it does not list is refused `EYWARIAN_ORIGIN_REFUSED`.

**Who can register: `"users": "owner-reach"`.** The manifest entry admits only the accounts its owner can reach: a person who registers on their own is refused at sign-in, and the sign-in and register pages ask the server whether registration is open for this app's `clientId`, so they show no Register link and the register form says it is closed. That is the right start for an app still being built, and nobody can sign up to it by accident. To let anyone create an account, set `"users": "any"` on the entry and run the `apply` above; the Register link, the form and the social "create account" buttons then appear with no change to the code.

**Staying signed in (session resumption).** An extension page is cross-site to the Eywaria server, which neither stores nor sends the `SameSite=Strict` session cookie there, so without help a browser restart signs the person out. The accounts mount is given `sessionResumption={{ store: chromeStorageSessionResumptionStore }}` (`account/AccountsRoot.tsx`): each account's rotating credential is kept in `chrome.storage.local`, which is isolated from web pages and other extensions and survives a restart. It is not an OS-protected store - there is none in an extension - so anyone who can read the browser profile on disk can read it; keep `accounts.resumption.idle-seconds` short for an app whose people share a profile. The store also keeps the install's device id (`readDeviceId` / `writeDeviceId`, under a key of its own so a sign-out leaves it): the server issues a credential only to the device the sign-in named, and without a kept id each browser start would be a new device. The server issues a credential only to the extension's registered origin, `chrome-extension://<id>` (or `moz-extension://<id>`), and the id exists only once the extension is packaged (pin it with a `key` in the manifest, or take the one the store assigns): add it to `origins` of `eywaria.registration.json` then. Until then the server refuses, the page behaves as without resumption, and `account-access.json` says so (`resumptionOrigin: "after-packaging"`). The model and the per-shell table: `eywaria/technical-docs/architecture/session-resumption-for-native-shells.md`.

## Users, permissions and data from Eywaria

Eywaria is its user system; it writes none of it. Every call is decided as the signed-in person AND
this app's layer, and the server refuses whatever they do not hold — so hiding a control the person
lacks (in a SolidJS app, `useCaller()` and `useEywarianAccess(id)` from
`@eywaria/eywaria-client-solidjs`) is a convenience, not the protection. Its tables come from its store:
`(await eywaria.store()).table(name, spec)` is the signed-in person's own; data every user shares
is in the app's, `eywaria.store({ for: 'app' })`. People see their access on every eywarian at the Eywaria console's
`/account/access`. The guide, with worked examples:
`eywaria/technical-docs/best-practices/eywarian-authoring.md` in the Pandora container.
