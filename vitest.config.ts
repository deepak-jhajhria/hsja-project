import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: [
      "components/shared/**/*.test.{ts,tsx}",
      "components/shared/**/*.spec.{ts,tsx}",
      "components/admin/**/*.test.{ts,tsx}",
      "lib/client/**/*.test.{ts,tsx}",
      "tests/security/**/*.test.{ts,tsx}",
    ],
    exclude: ["tests/e2e/**", "node_modules/**", ".next/**"],
    restoreMocks: true,
    clearMocks: true,
  },
});
