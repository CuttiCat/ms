import type { FullyUndefinable } from "@cutticat/types"
import { intervals } from "#/parsing/lexis/intervals.ts"

/**
 * Options for {@link formatShort}.
 *
 * @property precision - Decimal places for leftover milliseconds. `0` or omitted truncates toward
 *   zero as before.
 */
export type FormatShortOptions = FullyUndefinable<{
  precision: number
}>

/**
 * Formats milliseconds into a short string format.
 *
 * Uses short interval names separated by spaces.
 * Shows only non-zero components in order from largest to smallest.
 *
 * @param ms - Number of milliseconds to format
 * @param options - Formatting options
 * @returns String in the format "1y 1d 1h 2m 3s", or "0ms" if the value is zero
 *
 * @throws {Error} If `precision` is not a non-negative integer
 *
 * @example
 * ```typescript
 * formatShort(36_300_000) // "10h 5m"
 * formatShort(5_445_000) // "1h 30m 45s"
 * formatShort(0) // "0ms"
 * formatShort(-300_000) // "-5m"
 * formatShort(123.5, { precision: 1 }) // "123.5ms"
 * ```
 */
export function formatShort(ms: number, { precision = 0 }: FormatShortOptions = {}): string {
  // Validation

  if (!Number.isInteger(precision) || precision < 0)
    throw new Error(`Invalid precision: ${precision}. Expected a non-negative integer`)

  // Special cases

  if (!Number.isFinite(ms)) return String(ms)
  if (ms === 0) return "0ms"

  // Calculations

  const isNegative = ms < 0
  let remaining = Math.abs(ms)
  const parts: string[] = []

  for (const intervalKey of Object.keys(intervals) as (keyof typeof intervals)[]) {
    const interval = intervals[intervalKey]
    const shortName = interval.names[0]!

    if (intervalKey === "milliseconds" && precision > 0) {
      if (remaining > 0) parts.push(`${remaining.toFixed(precision)}${shortName}`)
      break
    }

    const count = Math.floor(remaining / interval.multiplier)

    if (count > 0) {
      parts.push(`${count}${shortName}`)
      remaining %= interval.multiplier
    }
  }

  if (parts.length === 0) return "0ms"

  const result = parts.join(" ")
  return isNegative ? `-${result}` : result
}
