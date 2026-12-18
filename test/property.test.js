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
import { formatMDTG, isValidMDTG, parseMDTG } from "../src/index.js";

const TIMEZONES = [..."ABCDEFGHIKLMNOPQRSTUVWXYZ"];
const MONTH_NAMES = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

const ARBITRARY_DATE = date({
  min: new Date(Date.UTC(2001, 0, 2)),
  max: new Date(Date.UTC(2098, 10, 30, 23, 59, 59, 999)),
  noInvalidDate: true,
});

const SHORT_FORM_PARTS = record({
  year: integer({ min: 2000, max: 2099 }),
  month: integer({ min: 0, max: 11 }),
  day: integer({ min: 3, max: 26 }),
  hours: integer({ min: 0, max: 23 }),
  minutes: integer({ min: 0, max: 59 }),
  seconds: integer({ min: 0, max: 59 }),
  milliseconds: integer({ min: 0, max: 999 }),
  timezone: constantFrom(...TIMEZONES),
});

const REFERENCE_DATE_PARTS = record({
  referenceYear: integer({ min: 2000, max: 2099 }),
  referenceMonth: integer({ min: 0, max: 11 }),
  day: integer({ min: 1, max: 28 }),
  hours: integer({ min: 0, max: 23 }),
  minutes: integer({ min: 0, max: 59 }),
});

const STANDARD_FORMAT_PARTS = record({
  year: integer({ min: 2000, max: 2099 }),
  month: integer({ min: 1, max: 12 }),
  day: integer({ min: 0, max: 32 }),
  hours: integer({ min: 0, max: 25 }),
  minutes: integer({ min: 0, max: 65 }),
});

const ROUND_TRIP_OPTIONS = {
  numRuns: 100_000,
  plugins: [interruptAfterTimeLimit(10_000, { failOnInterrupt: true })],
  endOnFailure: true,
};

const EDGE_CASE_OPTIONS = {
  numRuns: 10_000,
  endOnFailure: true,
};

const pad = (value) => String(value).padStart(2, "0");

const truncateMilliseconds = (value) => {
  const result = new Date(value);
  result.setUTCMilliseconds(0);
  return result;
};

const truncateSeconds = (value) => {
  const result = new Date(value);
  result.setUTCSeconds(0, 0);
  return result;
};

describe("MDTG format/parse round trips", () => {
  it("preserves the date and time to second precision in extended form", async () => {
    await assert(
      property(ARBITRARY_DATE, constantFrom(...TIMEZONES), (originalDate, timezone) => {
        const expectedDate = truncateMilliseconds(originalDate);

        const formatted = formatMDTG(originalDate, { timezone });
        const parsed = parseMDTG(formatted);

        expect(parsed).toEqual(expectedDate);
      }),
      ROUND_TRIP_OPTIONS,
    );
  });

  it("preserves the date and time to minute precision in standard form", async () => {
    await assert(
      property(ARBITRARY_DATE, constantFrom(...TIMEZONES), (originalDate, timezone) => {
        const expectedDate = truncateSeconds(originalDate);

        const formatted = formatMDTG(originalDate, {
          form: "standard",
          timezone,
        });
        const parsed = parseMDTG(formatted);

        expect(parsed).toEqual(expectedDate);
      }),
      ROUND_TRIP_OPTIONS,
    );
  });

  it("preserves the date and time to minute precision in short form", async () => {
    await assert(
      property(SHORT_FORM_PARTS, (parts) => {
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

        const expectedDate = truncateSeconds(originalDate);

        const formatted = formatMDTG(originalDate, {
          form: "short",
          timezone: parts.timezone,
        });

        const parsed = parseMDTG(formatted, {
          referenceDate: originalDate,
        });

        expect(parsed).toEqual(expectedDate);
      }),
      ROUND_TRIP_OPTIONS,
    );
  });
});

describe("Additional MDTG edge cases", () => {
  it("matches independent validation for arbitrary standard-format calendar and time fields", async () => {
    await assert(
      property(STANDARD_FORMAT_PARTS, (parts) => {
        const value = `${pad(parts.day)}${pad(parts.hours)}${pad(parts.minutes)}Z${
          MONTH_NAMES[parts.month - 1]
        }${String(parts.year).slice(-2)}`;
        const candidate = new Date(0);
        candidate.setUTCFullYear(parts.year, parts.month - 1, parts.day);
        candidate.setUTCHours(parts.hours, parts.minutes, 0, 0);
        const expectedValid =
          candidate.getUTCFullYear() === parts.year &&
          candidate.getUTCMonth() === parts.month - 1 &&
          candidate.getUTCDate() === parts.day &&
          candidate.getUTCHours() === parts.hours &&
          candidate.getUTCMinutes() === parts.minutes;

        expect(isValidMDTG(value)).toBe(expectedValid);
        if (expectedValid) {
          expect(parseMDTG(value)).toEqual(candidate);
        } else {
          expect(() => parseMDTG(value)).toThrow(RangeError);
        }
      }),
      EDGE_CASE_OPTIONS,
    );
  });

  it("uses the reference date for all fields omitted by short format", async () => {
    await assert(
      property(REFERENCE_DATE_PARTS, (parts) => {
        const referenceDate = new Date(
          Date.UTC(parts.referenceYear, parts.referenceMonth, 15, 12, 34, 56, 789),
        );
        const value = `${pad(parts.day)}${pad(parts.hours)}${pad(parts.minutes)}Z`;
        const parsed = parseMDTG(value, { referenceDate });

        expect(parsed.getUTCFullYear()).toBe(parts.referenceYear);
        expect(parsed.getUTCMonth()).toBe(parts.referenceMonth);
        expect(parsed.getUTCDate()).toBe(parts.day);
        expect(parsed.getUTCHours()).toBe(parts.hours);
        expect(parsed.getUTCMinutes()).toBe(parts.minutes);
        expect(parsed.getUTCSeconds()).toBe(0);
        expect(parsed.getUTCMilliseconds()).toBe(0);
      }),
      EDGE_CASE_OPTIONS,
    );
  });

  it("truncates milliseconds consistently in every valid extended-form date", async () => {
    await assert(
      property(ARBITRARY_DATE, integer({ min: 0, max: 999 }), (originalDate, milliseconds) => {
        const dateWithMilliseconds = new Date(originalDate);
        dateWithMilliseconds.setUTCMilliseconds(milliseconds);
        const formatted = formatMDTG(dateWithMilliseconds, {
          form: "extended",
          timezone: "Z",
        });
        const parsed = parseMDTG(formatted);
        const expected = truncateMilliseconds(dateWithMilliseconds);

        expect(parsed).toEqual(expected);
      }),
      EDGE_CASE_OPTIONS,
    );
  });
});
