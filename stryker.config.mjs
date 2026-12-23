import { defineConfig } from "@systemfsoftware/stryker-js/config";

export default defineConfig({
  coverageAnalysis: "perTest",
  mutate: ["src/**/*.js", "!src/**/index.js"],
  plugins: ["@systemfsoftware/stryker-js-vitest-runner"],
  reporters: ["html", "clear-text", "progress"],
  testRunner: "vitest",
  thresholds: {
    break: 80,
    high: 90,
    low: 80,
  },
});
