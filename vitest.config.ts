// The trusted suite: what `npm test` runs and what decides a merge.
// history/ is left out on purpose. It holds the first slice and the mirror
// test, including tests that are meant to fail; `npm run first-slice` and
// `npm run mirror-test` run those. Quarantined files (Chapter 8) are left out
// of the trusted suite too.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", "history/**", ".stryker-tmp/**", "**/*.quarantine.test.ts"],
  },
});
