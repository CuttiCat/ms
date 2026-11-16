import { intervals } from "#/parsing/lexis/intervals.ts"

/**
 * Formats milliseconds into a colon-separated format.
 *
 * Format: days:hours:minutes:seconds (DD:HH:MM:SS)
 * If there are no days, uses hours:minutes:seconds (HH:MM:SS)
 * If there are no hours, uses minutes:seconds (MM:SS)
 *
 * @param ms - Number of milliseconds to format
 * @returns String in the format "1:01:02:03", "01:02:03", or "02:03"
 *
 * @example
 * ```typescript
 * formatColon(36_300_000) // "10:05:00"
 * formatColon(5_445_000) // "1:30:45"
 * formatColon(630_000) // "10:30"
 * formatColon(0) // "0:00"
 * formatColon(-300_000) // "-5:00"
 * ```
 */
export function formatColon(ms: number): string {
  // Special cases

  if (!Number.isFinite(ms)) return String(ms)

  // Calculations

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  const days = Math.floor(remaining / intervals.days.multiplier)
  remaining %= intervals.days.multiplier

  const hours = Math.floor(remaining / intervals.hours.multiplier)
  remaining %= intervals.hours.multiplier

  const minutes = Math.floor(remaining / intervals.minutes.multiplier)
  remaining %= intervals.minutes.multiplier

  const seconds = Math.floor(remaining / intervals.seconds.multiplier)

  const parts: number[] = []

  // If there are days, show the full D:HH:MM:SS format
  if (days > 0) parts.push(days, hours, minutes, seconds)
  // If there are hours, show HH:MM:SS format
  else if (hours > 0) parts.push(hours, minutes, seconds)
  // Otherwise show MM:SS format
  else parts.push(minutes, seconds)

  // Format with leading zeros for all components except the first
  const formatted = parts
    .map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, "0")))
    .join(":")

  return isNegative ? `-${formatted}` : formatted
}
