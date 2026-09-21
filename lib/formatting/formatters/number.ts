/**
 * Formats milliseconds into a numeric string representation.
 *
 * Returns the number as a string without separators.
 * For Infinity, -Infinity, and NaN, returns the corresponding strings.
 *
 * @param ms - Number of milliseconds to format
 * @returns String with the number (e.g. "36300000")
 *
 * @example
 * ```typescript
 * formatNumber(36_300_000) // "36300000"
 * formatNumber(5_445_000) // "5445000"
 * formatNumber(0) // "0"
 * formatNumber(-300_000) // "-300000"
 * formatNumber(Infinity) // "Infinity"
 * ```
 */
export function formatNumber(ms: number): string {
  return String(ms)
}
