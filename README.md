# MDTG

This package converts `Date` objects to [military date time](https://en.wikipedia.org/wiki/Date-time_group) and vice versa.

### Install

```bash
npm install mdtg
```

### Usage

```js
import { formatMDTG, parseMDTG } from "mdtg";

const date = new Date(Date.UTC(2024, 7, 12, 11, 55, 30));

formatMDTG(date, { form: "short" }); // "121155Z"
formatMDTG(date, { form: "standard" }); // "121155Zaug24"
formatMDTG(date); // "12115530Zaug24" (extended by default)

// A is UTC+1, so local time is one hour ahead of UTC.
const value = formatMDTG(date, { timezone: "A" }); // "12125530Aaug24"
parseMDTG(value).toISOString(); // "2024-08-12T11:55:30.000Z"

// J uses the host's local time; K is UTC+10.
formatMDTG(date, { timezone: "J" }); // time and date in the host's local zone
formatMDTG(date, { timezone: "K" }); // "12215530Kaug24"

parseMDTG("121155Zaug24").toISOString(); // "2024-08-12T11:55:00.000Z"
parseMDTG("121155Z"); // month and year are current UTC month/year
```

## Documentation

For further documentation, please visit [this link](https://0xflotus.github.io/mdtg).

### API

#### `formatMDTG(date, options)`

Converts a valid `Date` to a date-time group. `date` defaults to the current
date. `options.form` is `"short"`, `"standard"`, or `"extended"` (the default).
`options.timezone` accepts military time-zone letters: `A`–`I` are UTC+1
through UTC+9, `J` is the host's local time, `K`–`M` are UTC+10 through UTC+12,
`N`–`Y` are UTC−1 through UTC−12, and `Z` is UTC. Lowercase letters are
accepted and unknown values default to `Z`. Parsing converts the time back to
a `Date`; with `J`, the host's local time zone is used. The `standard` and
`extended` forms throw a `RangeError` if the displayed year (after applying the
timezone) is outside `2000`–`2099`, because those forms encode only two year
digits. The `short` form has no year and is not subject to this limit.

```js
formatMDTG(new Date(Date.UTC(2024, 7, 12, 11, 55, 30)), {
  form: "extended",
  timezone: "A",
});
// "12125530Aaug24"
```

#### `parseMDTG(value, options)`

Parses short (`121155Z`), standard (`121155Zaug24`), and extended
(`12115530Zaug24`) formats into a `Date`. Short values use the current UTC
month and year and have no seconds. Years are interpreted as `2000` through
`2099`.

```js
import { parseMDTG } from "mdtg";

parseMDTG("121155Zaug24").toISOString(); // "2024-08-12T11:55:00.000Z"
parseMDTG("12115530Zaug24").toISOString(); // "2024-08-12T11:55:30.000Z"
parseMDTG("12125530Aaug24").toISOString(); // "2024-08-12T11:55:30.000Z"

parseMDTG("121155Z"); // uses the current UTC month and year

parseMDTG("121155Z", {
  referenceDate: new Date(Date.UTC(2024, 7, 1)),
}); // uses August 2024, independent of the system date
```

Invalid calendar dates and times, such as `310224Zfeb24` or `126155Z`, throw a
`RangeError`. Other invalid values throw an `Error`.

`referenceDate` is an optional valid `Date` used only for short values that omit
the month and year. If omitted, the current UTC month and year are used.

#### Temporal API

`formatTemporalMDTG` and `parseTemporalMDTG` provide a separate API for the
native Temporal objects. They require a runtime with `globalThis.Temporal`
(available by default in Node.js 26 and newer); the existing `Date` API remains
available on older runtimes. Calling either Temporal function when Temporal is
unavailable throws an `Error`.

`formatTemporalMDTG` accepts `Temporal.PlainDate`, `Temporal.PlainDateTime`, or
`Temporal.ZonedDateTime`. A `PlainDate` is formatted at midnight UTC. A
`PlainDateTime` uses the `timezone` option (a military time-zone letter,
defaulting to `Z`) for its wall-clock time. `J` uses the host's local time
zone. A `ZonedDateTime` uses its own wall-clock time and
offset; the offset must be a whole number of hours supported by an MDTG
timezone letter.

```js
import { formatTemporalMDTG, parseTemporalMDTG } from "mdtg";

formatTemporalMDTG(Temporal.PlainDate.from("2024-08-12"));
// "12000000Zaug24"

formatTemporalMDTG(Temporal.PlainDateTime.from("2024-08-12T11:55:30"), {
  timezone: "A",
});
// "12115530Aaug24"

parseTemporalMDTG("121155Aaug24", { type: "zonedDateTime" }).toString();
// "2024-08-12T11:55:00+01:00[+01:00]"

parseTemporalMDTG("121155Zaug24", { type: "plainDate" }).toString();
// "2024-08-12"
```

Parsing requires `type`: `"plainDate"`, `"plainDateTime"`, or
`"zonedDateTime"`. The returned `PlainDate` discards the MDTG time and zone;
`PlainDateTime` retains the wall-clock date/time but discards the zone. A
`ZonedDateTime` uses the fixed offset represented by its MDTG timezone letter,
except for `J`, which uses the host's local time zone. For short values,
`referenceDate` can be a `Temporal.PlainDate`; if omitted, the current UTC
month and year are used. Temporal-specific tests are skipped when the runtime
does not provide `globalThis.Temporal`.

#### Format checks

`isShortFormat`, `isStandardFormat`, and `isExtendedFormat` check whether a string
matches the structure of the corresponding format. `isMDTG` checks whether a
string matches any of the three structures. These checks do not validate
calendar dates or times; use `isValidMDTG` when semantic validity is needed.

```js
import { isShortFormat, isStandardFormat, isExtendedFormat, isMDTG, isValidMDTG } from "mdtg";

isShortFormat("121155Z"); // true
isStandardFormat("121155Zaug24"); // true
isExtendedFormat("12115530Zaug24"); // true
isMDTG("121155Zaug24"); // true
isMDTG("invalid"); // false
isMDTG("310224Zfeb24"); // true: structurally valid
isValidMDTG("310224Zfeb24"); // false: invalid calendar date
```

For short values, `isValidMDTG` also accepts the same optional `referenceDate`
as `parseMDTG`.
