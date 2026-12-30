import { afterEach, describe, expect, it, vi } from "vitest";
import { parseMDTG } from "../../src/index.js";

describe("parseMDTG()", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ["12115530Zaug24", new Date(Date.UTC(2024, 7, 12, 11, 55, 30))],
    ["12115530Aaug24", new Date(Date.UTC(2024, 7, 12, 10, 55, 30))],
    ["12115530mAUG24", new Date(Date.UTC(2024, 7, 11, 23, 55, 30))],
    ["121155Zaug24", new Date(Date.UTC(2024, 7, 12, 11, 55))],
  ])("parses %s", (value, expected) => {
    expect(parseMDTG(value)).toEqual(expected);
  });

  it.each([
    ["jan", 0],
    ["feb", 1],
    ["mar", 2],
    ["apr", 3],
    ["may", 4],
    ["jun", 5],
    ["jul", 6],
    ["aug", 7],
    ["sep", 8],
    ["oct", 9],
    ["nov", 10],
    ["dec", 11],
  ])("parses month %s", (monthName, month) => {
    expect(parseMDTG(`151234Z${monthName}24`)).toEqual(new Date(Date.UTC(2024, month, 15, 12, 34)));
    expect(parseMDTG(`15123456Z${monthName}24`)).toEqual(
      new Date(Date.UTC(2024, month, 15, 12, 34, 56)),
    );
  });

  it("parses short form using the current month and year", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2024, 7, 12, 11, 55)));

    expect(parseMDTG("121155Z")).toEqual(new Date(Date.UTC(2024, 7, 12, 11, 55)));
  });

  it("parses short form using an explicit reference date", () => {
    expect(
      parseMDTG("121155Z", {
        referenceDate: new Date(Date.UTC(2024, 6, 1)),
      }),
    ).toEqual(new Date(Date.UTC(2024, 6, 12, 11, 55)));
  });

  it("validates the reference date for short form", () => {
    expect(() => parseMDTG("121155Z", { referenceDate: new Date("invalid") })).toThrow(TypeError);
  });

  it.each([
    ["121155z", new Date(Date.UTC(2024, 7, 12, 11, 55))],
    ["121355M", new Date(Date.UTC(2024, 7, 12, 1, 55))],
    ["121355L", new Date(Date.UTC(2024, 7, 12, 2, 55))],
    ["121355K", new Date(Date.UTC(2024, 7, 12, 3, 55))],
    ["121355J", new Date(2024, 7, 12, 13, 55)],
    ["121355I", new Date(Date.UTC(2024, 7, 12, 4, 55))],
    ["121355H", new Date(Date.UTC(2024, 7, 12, 5, 55))],
    ["121355G", new Date(Date.UTC(2024, 7, 12, 6, 55))],
    ["121355F", new Date(Date.UTC(2024, 7, 12, 7, 55))],
    ["121355E", new Date(Date.UTC(2024, 7, 12, 8, 55))],
    ["121355D", new Date(Date.UTC(2024, 7, 12, 9, 55))],
    ["121355C", new Date(Date.UTC(2024, 7, 12, 10, 55))],
    ["121355B", new Date(Date.UTC(2024, 7, 12, 11, 55))],
    ["121355A", new Date(Date.UTC(2024, 7, 12, 12, 55))],
    ["121355Z", new Date(Date.UTC(2024, 7, 12, 13, 55))],
    ["121355N", new Date(Date.UTC(2024, 7, 12, 14, 55))],
    ["121355O", new Date(Date.UTC(2024, 7, 12, 15, 55))],
    ["121355P", new Date(Date.UTC(2024, 7, 12, 16, 55))],
    ["121355Q", new Date(Date.UTC(2024, 7, 12, 17, 55))],
    ["121355R", new Date(Date.UTC(2024, 7, 12, 18, 55))],
    ["121355S", new Date(Date.UTC(2024, 7, 12, 19, 55))],
    ["121355T", new Date(Date.UTC(2024, 7, 12, 20, 55))],
    ["121355U", new Date(Date.UTC(2024, 7, 12, 21, 55))],
    ["121355V", new Date(Date.UTC(2024, 7, 12, 22, 55))],
    ["121355W", new Date(Date.UTC(2024, 7, 12, 23, 55))],
    ["121355X", new Date(Date.UTC(2024, 7, 13, 0, 55))],
    ["121355Y", new Date(Date.UTC(2024, 7, 13, 1, 55))],
  ])("parses short form %s with its timezone offset", (value, expected) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2024, 7, 12)));

    expect(parseMDTG(value)).toEqual(expected);
  });

  it("parses J using the host's local time", () => {
    expect(parseMDTG("121355Jaug24")).toEqual(new Date(2024, 7, 12, 13, 55));
  });

  it.each(["121155", "abcdefg", "12115530Zfoo24", "12115530!aug24", ""])(
    "rejects invalid input %s",
    (value) => {
      expect(() => parseMDTG(value)).toThrow();
    },
  );

  it.each(["290223Zfeb23", "310424Zapr24", "121560Z", "12115560Zfeb24"])(
    "rejects invalid calendar or time input %s",
    (value) => {
      expect(() => parseMDTG(value)).toThrow(new RangeError("Invalid MDTG date or time"));
    },
  );

  it("includes invalid input in the parse error", () => {
    expect(() => parseMDTG("invalid")).toThrow(new Error('Invalid MDTG string "invalid"'));
  });
});

describe.skipIf(!globalThis.Temporal)("parseMDTG() - native Temporal API", () => {
  it.each([
    ["12115530Zaug24", "2024-08-12T11:55:30Z"],
    ["12115530Aaug24", "2024-08-12T10:55:30Z"],
    ["12115530mAUG24", "2024-08-11T23:55:30Z"],
    ["121155Zaug24", "2024-08-12T11:55:00Z"],
  ])("parses %s as Temporal.Instant", (value, expected) => {
    const result = parseMDTG(value);

    expect(Temporal.Instant.fromEpochMilliseconds(result.getTime())).toEqual(
      Temporal.Instant.from(expected),
    );
  });
});
