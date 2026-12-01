import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Pruebas unitarias (Vitest + Testing Library), según la guía oficial de Next 16.
 * Ojo: Vitest no soporta Server Components async; esos se prueban con E2E (Playwright).
 */
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/unit/**/*.test.{ts,tsx}", "**/*.test.{ts,tsx}"],
    exclude: ["node_modules", "e2e", ".next", "api"],
    coverage: {
      provider: "v8",
      include: ["lib/**", "store/**", "components/**"],
      exclude: ["lib/api/**", "**/*.d.ts"],
      reporter: ["text", "html"],
      // el CI falla si la cobertura baja del 80 %
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
