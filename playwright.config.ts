import { defineConfig, devices } from "@playwright/test";

/**
 * Pruebas E2E (Playwright).
 * - Levanta el front solo (`pnpm build && pnpm start` en CI, `pnpm dev` en local).
 * - Los tests marcados con @backend necesitan el API REST corriendo en :4000 con seed.
 *
 *   pnpm exec playwright install chromium   # una sola vez
 *   pnpm test:e2e                            # todo
 *   pnpm test:e2e --grep-invert @backend     # solo lo que no necesita backend
 */
const PORT = 3000;

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
    locale: "es-CO",
    // Solo si E2E_CHROME_PATH está definido (máquinas sin navegador de Playwright).
    launchOptions: process.env.E2E_CHROME_PATH ? { executablePath: process.env.E2E_CHROME_PATH } : {},
  },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"] } }],
  webServer: {
    command: process.env.CI ? "pnpm build && pnpm start" : "pnpm dev",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
