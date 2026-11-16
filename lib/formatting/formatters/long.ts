import { intervals } from "#/parsing/lexis/intervals.ts"

/**
 * Formats milliseconds into a long string format.
 *
 * Uses full interval names separated by spaces.
 * Shows only non-zero components in order from largest to smallest.
 * Uses correct singular/plural forms.
 *
 * @param ms - Number of milliseconds to format
 * @returns String in the format "1 year 1 day 1 hour 2 minutes 3 seconds", or "0 milliseconds" if the value is zero
 *
 * @example
 * ```typescript
 * formatLong(36_300_000) // "10 hours 5 minutes"
 * formatLong(5_445_000) // "1 hour 30 minutes 45 seconds"
 * formatLong(0) // "0 milliseconds"
 * formatLong(-300_000) // "-5 minutes"
 * ```
 */
export function formatLong(ms: number): string {
  // Special cases

  if (!Number.isFinite(ms)) return String(ms)
  if (ms === 0) return "0 milliseconds"

  // Calculations

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  const parts: string[] = []

  for (const intervalKey of Object.keys(intervals) as (keyof typeof intervals)[]) {
    const interval = intervals[intervalKey]
    const count = Math.floor(remaining / interval.multiplier)

    if (count > 0) {
      // Determine the correct form: singular or plural
      let form: string

      if (count === 1) {
        // For singular, use the second-to-last form from the array
        // Usually the full singular form (e.g. "hour" in ["h", "hr", "hrs", "hour", "hours"])
        // If there is no second-to-last, use the last without 's' or the first form
        if (interval.names.length >= 2) {
          const candidate = interval.names[interval.names.length - 2]!
          form = candidate.endsWith("s")
            ? (interval.names[interval.names.length - 3] ?? candidate)
            : candidate
        } else {
          form = interval.names[0]!
        }
      } else {
        // For plural, use the last form (usually with 's')
        const fullName = interval.names[interval.names.length - 1]!
        form = fullName.endsWith("s") ? fullName : `${fullName}s`
      }

      parts.push(`${count} ${form}`)
      remaining %= interval.multiplier
    }
  }

  if (parts.length === 0) return "0 milliseconds"

  const result = parts.join(" ")
  return isNegative ? `-${result}` : result
}
