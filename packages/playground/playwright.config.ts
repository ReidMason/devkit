import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 4199);
const outDir = "node_modules/.cache/e2e-site";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  outputDir: "node_modules/.cache/e2e-results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: 3,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],
  webServer: {
    command: `pnpm exec vite build --logLevel error --outDir ${outDir} && pnpm exec vite preview --outDir ${outDir} --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
  },
});
