import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    // Keep Vitest limited to component/unit tests. Node:test legacy suites and
    // Playwright specs are run by their own runners.
    include: ["components/shared/**/*.test.{ts,tsx}", "components/shared/**/*.spec.{ts,tsx}", "tests/security/**/*.test.{ts,tsx}"],
    exclude: ["tests/e2e/**", "node_modules/**", ".next/**"],
    restoreMocks: true,
    clearMocks: true,
  },
});
