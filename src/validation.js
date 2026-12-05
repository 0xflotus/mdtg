import {
  EXTENDED_FORMAT_REGEX,
  OFFSETS,
  SHORT_FORMAT_REGEX,
  STANDARD_FORMAT_REGEX,
} from "./constants.js";

export const isShortFormat = (value) => typeof value === "string" && SHORT_FORMAT_REGEX.test(value);

export const isStandardFormat = (value) =>
  typeof value === "string" && STANDARD_FORMAT_REGEX.test(value);

export const isExtendedFormat = (value) =>
  typeof value === "string" && EXTENDED_FORMAT_REGEX.test(value);

export const isMDTG = (value) =>
  isShortFormat(value) || isStandardFormat(value) || isExtendedFormat(value);

export const validateDate = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError("Expected a valid Date object");
  }
};

export const validateTimezone = (timezone) => {
  if (typeof timezone !== "string") return "Z";

  const key = timezone.toUpperCase();
  return key === "J" || key in OFFSETS ? key : "Z";
};

export const validateDateTime = ({ year, month, day, hours, minutes, seconds }) => {
  const candidate = new Date(0);
  candidate.setUTCFullYear(year, month, day);
  candidate.setUTCHours(hours, minutes, seconds ?? 0, 0);

  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month ||
    candidate.getUTCDate() !== day ||
    candidate.getUTCHours() !== hours ||
    candidate.getUTCMinutes() !== minutes ||
    candidate.getUTCSeconds() !== (seconds ?? 0)
  ) {
    throw new RangeError("Invalid MDTG date or time");
  }
};
