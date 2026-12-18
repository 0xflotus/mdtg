import {
  assert,
  constantFrom,
  date,
  integer,
  interruptAfterTimeLimit,
  property,
  record,
} from "fast-check";
import { describe, expect, it } from "vitest";
import { formatMDTG, parseMDTG } from "../src/index.js";

const timezones = [..."ABCDEFGHIKLMNOPQRSTUVWXYZ"];

const arbitraryDate = date({
  min: new Date(Date.UTC(2001, 0, 2)),
  max: new Date(Date.UTC(2098, 10, 30, 23, 59, 59, 999)),
  noInvalidDate: true,
});

describe("MDTG format/parse round trips", () => {
  it("preserves the date and time to second precision in extended form", async () => {
    await assert(
      property(arbitraryDate, constantFrom(...timezones), (originalDate, timezone) => {
        const expectedDate = new Date(originalDate);
        expectedDate.setUTCMilliseconds(0);

        const formatted = formatMDTG(originalDate, { timezone });
        const parsed = parseMDTG(formatted);

        expect(parsed).toEqual(expectedDate);
      }),
      {
        verbose: true,
        numRuns: 100000,
        plugins: [interruptAfterTimeLimit(10000)],
        endOnFailure: true,
      },
    );
  });

  it("preserves the date and time to minute precision in standard form", async () => {
    await assert(
      property(arbitraryDate, constantFrom(...timezones), (originalDate, timezone) => {
        const expectedDate = new Date(originalDate);
        expectedDate.setUTCSeconds(0, 0);

        const formatted = formatMDTG(originalDate, {
          form: "standard",
          timezone,
        });
        const parsed = parseMDTG(formatted);

        expect(parsed).toEqual(expectedDate);
      }),
      {
        verbose: true,
        numRuns: 100000,
        plugins: [interruptAfterTimeLimit(10000)],
        endOnFailure: true,
      },
    );
  });

  it("preserves the date and time to minute precision in short form", async () => {
    const shortFormDate = record({
      year: integer({ min: 2000, max: 2099 }),
      month: integer({ min: 0, max: 11 }),
      day: integer({ min: 3, max: 26 }),
      hours: integer({ min: 0, max: 23 }),
      minutes: integer({ min: 0, max: 59 }),
      seconds: integer({ min: 0, max: 59 }),
      milliseconds: integer({ min: 0, max: 999 }),
      timezone: constantFrom(...timezones),
    });

    await assert(
      property(shortFormDate, (parts) => {
        const originalDate = new Date(
          Date.UTC(
            parts.year,
            parts.month,
            parts.day,
            parts.hours,
            parts.minutes,
            parts.seconds,
            parts.milliseconds,
          ),
        );

        const expectedDate = new Date(originalDate);
        expectedDate.setUTCSeconds(0, 0);

        const formatted = formatMDTG(originalDate, {
          form: "short",
          timezone: parts.timezone,
        });

        const parsed = parseMDTG(formatted, {
          referenceDate: originalDate,
        });

        expect(parsed).toEqual(expectedDate);
      }),
      {
        verbose: true,
        numRuns: 100000,
        endOnFailure: true,
        plugins: [interruptAfterTimeLimit(10000)],
      },
    );
  });
});
