import { formatColon, formatIso, formatLong, formatNumber, formatShort } from "./formatters.js"

/**
 * Formatter registry type.
 *
 * Maps formatter keys to functions that convert milliseconds to a string.
 *
 * @template T - String keys of formatters (e.g. "short" | "long" | "iso")
 */
export type FormatterRegistry<T extends string = string> = Record<T, (ms: number) => string>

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
} satisfies FormatterRegistry
