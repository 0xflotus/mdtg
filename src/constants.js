export const MONTHS = [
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

export const OFFSETS = Object.freeze({
  A: -1,
  B: -2,
  C: -3,
  D: -4,
  E: -5,
  F: -6,
  G: -7,
  H: -8,
  I: -9,
  K: -10,
  L: -11,
  M: -12,
  N: 1,
  O: 2,
  P: 3,
  Q: 4,
  R: 5,
  S: 6,
  T: 7,
  U: 8,
  V: 9,
  W: 10,
  X: 11,
  Y: 12,
  Z: 0,
});

export const SHORT_FORMAT_REGEX = /^[0-9]{6}[A-Z]$/i;
export const STANDARD_FORMAT_REGEX =
  /^[0-9]{6}[A-Z](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[0-9]{2}$/i;
export const EXTENDED_FORMAT_REGEX =
  /^[0-9]{8}[A-Z](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[0-9]{2}$/i;

export const FORM = Object.freeze({
  SHORT: "short",
  STANDARD: "standard",
});
