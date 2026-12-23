import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3000/mdtg/";

export default defineConfig({
  fullyParallel: false,

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
      },
    },
  ],

  reporter: "list",
  testDir: "./e2e",

  use: {
    baseURL,
    trace: "retain-on-failure",
  },
});
