import { createRequire } from 'node:module';
import { defineConfig } from 'vitest/config';
import { WxtVitest } from 'wxt/testing';

const require = createRequire(import.meta.url);

// `WxtVitest()` supplies `fakeBrowser`, the in-memory extension API the storage
// suite runs against. It is wired here rather than in the extension package
// because every test in this workspace lives in this package. As in `wxt.config`,
// WXT rewrites a bare `storage` in any file of the graph, workspace libraries
// included, so the specifier it injects is pointed at the real module.
export default defineConfig({
  plugins: [WxtVitest()],
  resolve: {
    alias: [{ find: 'wxt/utils/storage', replacement: require.resolve('wxt/utils/storage') }],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
