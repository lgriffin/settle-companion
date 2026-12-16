// Runs the exhibits under history/. Used only by tools/history/show.ts
// (`npm run first-slice` and `npm run mirror-test`), never by `npm test`.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL("..", import.meta.url)),
    include: ["history/**/*.test.ts"],
  },
});
