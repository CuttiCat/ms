import {
  formatColon,
  formatIso,
  formatLong,
  formatNumber,
  formatShort,
} from "./formatters/index.js"

/**
 * Default formatter registry.
 *
 * Contains formats: short, long, iso, colon, number.
 */
export const defaultFormatterRegistry = {
  short: formatShort,
  long: formatLong,
  iso: formatIso,
  colon: formatColon,
  number: formatNumber,
} as const
