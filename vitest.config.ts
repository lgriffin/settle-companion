// The trusted suite: what `npm test` runs and what decides a merge.
// history/ is left out on purpose. It holds the first slice, including tests
// that are meant to fail; `npm run first-slice` runs those.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", "history/**", "**/*.quarantine.test.ts"],
  },
});
