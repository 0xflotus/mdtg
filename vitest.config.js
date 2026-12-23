import { defineConfig } from "vitest/config";
import AlphabeticalSequencer from "./test/alphabetical-sequencer.js";

export default defineConfig({
  test: {
    benchmark: {
      include: ["**/*.bench.js"],
    },
    coverage: {
      exclude: ["**/*.d.ts", "**/index.js", "**/test/**"],
      include: ["src/**/*.js"],
      thresholds: {
        branches: 80,
        functions: 90,
        lines: 90,
        statements: 90,
      },
    },
    fileParallelism: false,
    hideSkippedTests: false,
    isolate: false,
    passWithNoTests: false,
    projects: [
      {
        test: {
          include: ["test/spec/**/*.test.js"],
          name: "unit",
          sequence: {
            groupOrder: 0,
          },
        },
      },
      {
        test: {
          include: ["test/integration/**/*.test.js"],
          name: "integration",
          sequence: {
            groupOrder: 1,
          },
        },
      },
      {
        test: {
          include: ["test/features/**/*.test.js"],
          name: "behavior",
          sequence: {
            groupOrder: 2,
          },
        },
      },
      {
        test: {
          include: ["test/property.test.js"],
          name: "property",
          sequence: {
            groupOrder: 3,
          },
          testTimeout: 20_000,
        },
      },
    ],
    reporters: ["verbose"],
    sequence: {
      sequencer: AlphabeticalSequencer,
    },
    slowTestThreshold: 2_000,
  },
});
