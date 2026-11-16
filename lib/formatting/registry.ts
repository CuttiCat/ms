import {
  formatColon,
  formatIso,
  formatLong,
  formatNumber,
  formatShort,
} from "./formatters/index.ts"

/**
 * Default formatter registry.
 *
 * Contains formats: short, long, iso, colon, number.
 */
export const defaultFormatterRegistry: {
  readonly short: typeof formatShort
  readonly long: typeof formatLong
  readonly iso: typeof formatIso
  readonly colon: typeof formatColon
  readonly number: typeof formatNumber
} = {
  short: formatShort,
  long: formatLong,
  iso: formatIso,
  colon: formatColon,
  number: formatNumber,
} as const
