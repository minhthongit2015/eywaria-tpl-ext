import { createRequire } from 'node:module';
import { eywariaLibrarySourceAliases } from '@eywaria-libs/eywarian-vite';
import { getUiLibraryAliases } from '@eywaria-libs/ui-library/aliases';
import { getUiPrebuiltAliases } from '@eywaria-libs/ui-prebuilt/aliases';
import { defineConfig } from 'wxt';

const require = createRequire(import.meta.url);
/** Absolute, because a bare specifier in an alias resolves to a duplicate module. */
const wxtStorageModule = require.resolve('wxt/utils/storage');
/**
 * Solid must resolve to this package's copy from everywhere in the graph.
 *
 * Eywaria packages are consumed as raw source from their own tree, where
 * `solid-js` is not linked, so a bare specifier there resolves to nothing -
 * and where it does resolve, a second copy owns its own reactive graph and the
 * extension renders once and then stops updating.
 */
const solidAliases = [
  { find: /^solid-js$/, replacement: require.resolve('solid-js') },
  { find: /^solid-js\/web$/, replacement: require.resolve('solid-js/web') },
  { find: /^solid-js\/store$/, replacement: require.resolve('solid-js/store') },
];

// KNOWN RISK (unverified - see repo README "WXT + pnpm monorepo caveat"): this config, and the
// `src/entrypoints/` it points at, are kept colocated in this same package on purpose, since WXT
// expects to own the whole directory tree it builds from. `srcDir`/`root` were NOT changed as
// part of this restructuring and have NOT been exercised via `wxt dev`/`wxt build` - do that
// before relying on this package.
export default defineConfig({
  // WXT's auto-import plugin still rewrites a bare `storage` identifier in the
  // build graph even with `imports: false`, and it reaches workspace
  // dependencies this extension only consumes. Pointing the injected specifier
  // at the real module makes that rewrite harmless instead of fatal.
  vite: () => ({
    resolve: {
      alias: [
        { find: 'wxt/utils/storage', replacement: wxtStorageModule },
        ...solidAliases,
        // The workspace libraries are bundled from their source, by package name: a production build otherwise takes
        // the `import` branch of each `exports` map and reads a `dist/` that is not built (as the SPA template does).
        ...eywariaLibrarySourceAliases(undefined, import.meta.url),
        ...Object.entries({ ...getUiLibraryAliases(), ...getUiPrebuiltAliases() }).map(
          ([find, replacement]) => ({
            find,
            replacement,
          }),
        ),
        // Plain `{ find, replacement }` entries: WXT carries its own copy of Vite, whose `Alias` type is not the one
        // the helper returns.
      ].map(({ find, replacement }) => ({ find, replacement })),
    },
  }),
  srcDir: 'src',
  // Auto-imports off. WXT injects globals such as `storage` by rewriting any
  // file in the build graph - including workspace dependencies it does not own.
  // `@eywaria/eywaria-client-core` has its own `storage` binding, and the
  // injected `import ... from 'wxt/utils/storage'` cannot resolve from there,
  // so the build failed inside a package this extension only consumes. Every
  // entrypoint here imports what it uses instead.
  imports: false,
  modules: ['@wxt-dev/module-solid'],
  manifest: {
    name: 'Browser Extension Template',
    description: 'A cross-browser extension built with WXT + SolidJS',
    permissions: ['storage', 'activeTab'],
  },
});
