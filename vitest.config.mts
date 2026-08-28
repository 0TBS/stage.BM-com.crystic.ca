import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    // Playwright specs live under tests/e2e and are run by `npm run test:e2e`;
    // vitest would try to execute them and fail on the missing fixtures.
    include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"],
  },
});
