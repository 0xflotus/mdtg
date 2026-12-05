import { afterEach, describe, expect, it, vi } from "vitest";
import { formatMDTG } from "../../src/index.js";

describe("formatMDTG()", () => {
  const date = new Date(Date.UTC(2024, 7, 12, 11, 55, 30));

  it.each([
    [{ form: "short" }, "121155Z"],
    [{ form: "standard" }, "121155Zaug24"],
    [{ form: "extended" }, "12115530Zaug24"],
    [{}, "12115530Zaug24"],
    [{ timezone: "A" }, "12125530Aaug24"],
    [{ timezone: "?" }, "12115530Zaug24"],
    [{ timezone: null }, "12115530Zaug24"],
    [{ timezone: 0 }, "12115530Zaug24"],
    [{ timezone: {} }, "12115530Zaug24"],
    [{ form: "unknown" }, "12115530Zaug24"],
    [{ form: "short", timezone: "Y" }, "112355Y"],
    [{ form: "short", timezone: "y" }, "112355Y"],
    [{ timezone: "K" }, "12215530Kaug24"],
    [{ timezone: "L" }, "12225530Laug24"],
    [{ timezone: "M" }, "12235530Maug24"],
  ])("formats %o as %s", (options, expected) => {
    expect(formatMDTG(date, options)).toBe(expected);
  });

  it("formats J using the host's local time", () => {
    const localDate = new Date(2024, 7, 12, 11, 55, 30);

    expect(formatMDTG(localDate, { timezone: "J" })).toBe("12115530Jaug24");
  });

  it("uses the current date by default", () => {
    const now = new Date();
    const expected = `${String(now.getUTCDate()).padStart(2, "0")}${String(
      now.getUTCHours(),
    ).padStart(2, "0")}${String(now.getUTCMinutes()).padStart(2, "0")}Z`;

    expect(formatMDTG(undefined, { form: "short" })).toBe(expected);
  });

  it.each(["2024", 123, {}, new Date("invalid")])("rejects %s as a date", (invalidDate) => {
    expect(() => formatMDTG(invalidDate)).toThrow(new TypeError("Expected a valid Date object"));
  });

  it("formats every month name", () => {
    const months = [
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

    for (const [month, name] of months.entries()) {
      const date = new Date(Date.UTC(2024, month, 15, 12, 34, 56));

      expect(formatMDTG(date, { form: "standard" })).toBe(`151234Z${name}24`);
      expect(formatMDTG(date, { form: "extended" })).toBe(`15123456Z${name}24`);
    }
  });
});

describe("invalid MDTG formatting", () => {
  const date = new Date(Date.UTC(2024, 7, 12, 11, 55, 30));

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects an invalid short MDTG built from the date", () => {
    vi.spyOn(Date.prototype, "getUTCDate").mockReturnValue(100);

    expect(() => formatMDTG(date, { form: "short" })).toThrow(
      new Error("Failed to build short MDTG"),
    );
  });

  it("rejects an invalid extended MDTG built from the date", () => {
    vi.spyOn(Date.prototype, "getUTCSeconds").mockReturnValue(100);

    expect(() => formatMDTG(date)).toThrow(new Error("Failed to build extended MDTG"));
  });

  it("rejects an invalid standard MDTG built from the date", () => {
    vi.spyOn(Date.prototype, "getUTCMonth").mockReturnValue(12);

    expect(() => formatMDTG(date, { form: "standard" })).toThrow(
      new Error("Failed to build standard MDTG"),
    );
  });
});

describe("date boundaries", () => {
  it.each([
    [new Date(Date.UTC(2000, 0, 1)), { form: "standard" }, "010000Zjan00"],
    [new Date(Date.UTC(2099, 11, 31)), { form: "standard" }, "310000Zdec99"],
    [new Date(Date.UTC(2001, 11, 31, 23, 59)), { form: "standard", timezone: "A" }, "010059Ajan02"],
    [new Date(Date.UTC(2002, 0, 1)), { form: "standard", timezone: "Y" }, "311200Ydec01"],
    [new Date(Date.UTC(2024, 7, 31, 23, 30)), { form: "standard", timezone: "A" }, "010030Asep24"],
    [new Date(Date.UTC(2024, 1, 29, 12)), { form: "standard" }, "291200Zfeb24"],
    [new Date(Date.UTC(2100, 0, 1)), { form: "standard", timezone: "Y" }, "311200Ydec99"],
  ])("formats %s correctly", (date, options, expected) => {
    expect(formatMDTG(date, options)).toBe(expected);
  });

  it.each([
    [new Date(Date.UTC(1999, 11, 31)), { form: "standard" }],
    [new Date(Date.UTC(2100, 0, 1)), { form: "standard" }],
    [new Date(Date.UTC(1999, 11, 31)), {}],
    [new Date(Date.UTC(2100, 0, 1)), {}],
  ])("rejects years outside 2000–2099 in year-bearing formats", (date, options) => {
    expect(() => formatMDTG(date, options)).toThrow(
      new RangeError("MDTG year must be between 2000 and 2099"),
    );
  });

  it("allows years outside 2000–2099 in the short form", () => {
    expect(formatMDTG(new Date(Date.UTC(2100, 0, 1)), { form: "short" })).toBe("010000Z");
  });
});
