import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  forbidOnly: true,
  fullyParallel: true,
  projects: [
    {
      name: "chromium",
      use: devices["Desktop Chrome"],
    },
    {
      name: "firefox",
      use: devices["Desktop Firefox"],
    },
  ],
  reporter: [
    [
      "html",
      {
        open: "never",
      },
    ],
  ],
  retries: 1,
  snapshotDir: "./e2e/__snapshots__",
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  use: {
    baseURL: `https://www.${process.env.APP_DOMAIN}`,
    ignoreHTTPSErrors: !process.env.CI,
    trace: "on-first-retry",
  },
  workers: 1,
});
