import { intervals } from "../parsing/lexis/intervals.js"

/**
 * Formats milliseconds into a short string format.
 *
 * Uses short interval names separated by spaces.
 * Shows only non-zero components in order from largest to smallest.
 *
 * @param ms - Number of milliseconds to format
 * @returns String in the format "1y 1d 1h 2m 3s", or "0ms" if the value is zero
 *
 * @example
 * ```typescript
 * formatShort(36_300_000) // "10h 5m"
 * formatShort(5_445_000) // "1h 30m 45s"
 * formatShort(0) // "0ms"
 * formatShort(-300_000) // "-5m"
 * ```
 */
export function formatShort(ms: number): string {
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  if (ms === 0) return "0ms"

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  const parts: string[] = []

  // Order matters: from largest to smallest
  const intervalOrder: Array<keyof typeof intervals> = [
    "years",
    "months",
    "weeks",
    "days",
    "hours",
    "minutes",
    "seconds",
    "milliseconds",
  ]

  for (const intervalKey of intervalOrder) {
    const interval = intervals[intervalKey]
    const count = Math.floor(remaining / interval.multiplier)

    if (count > 0) {
      // Use the first short name from the array
      const shortName = interval.names[0]!
      parts.push(`${count}${shortName}`)
      remaining %= interval.multiplier
    }
  }

  if (parts.length === 0) return "0ms"

  const result = parts.join(" ")
  return isNegative ? `-${result}` : result
}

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
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  if (ms === 0) return "0 milliseconds"

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  const parts: string[] = []

  // Order matters: from largest to smallest
  const intervalOrder: Array<keyof typeof intervals> = [
    "years",
    "months",
    "weeks",
    "days",
    "hours",
    "minutes",
    "seconds",
    "milliseconds",
  ]

  for (const intervalKey of intervalOrder) {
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

/**
 * Formats milliseconds into ISO 8601 Duration format.
 *
 * Uses the ISO 8601 standard for representing durations:
 * P[n]Y[n]M[n]DT[n]H[n]M[n]S or P[n]W
 * where P denotes period and T separates date and time.
 *
 * @param ms - Number of milliseconds to format
 * @returns String in ISO 8601 format, e.g. "P1Y1D1H2M3S" or "PT1H30M45S"
 *
 * @example
 * ```typescript
 * formatIso(36_300_000) // "PT10H5M"
 * formatIso(5_445_000) // "PT1H30M45S"
 * formatIso(0) // "PT0S"
 * formatIso(-300_000) // "-PT5M"
 * ```
 */
export function formatIso(ms: number): string {
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  if (ms === 0) return "PT0S"

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  // Compute all components
  const years = Math.floor(remaining / intervals.years.multiplier)
  remaining %= intervals.years.multiplier

  const months = Math.floor(remaining / intervals.months.multiplier)
  remaining %= intervals.months.multiplier

  const days = Math.floor(remaining / intervals.days.multiplier)
  remaining %= intervals.days.multiplier

  const hours = Math.floor(remaining / intervals.hours.multiplier)
  remaining %= intervals.hours.multiplier

  const minutes = Math.floor(remaining / intervals.minutes.multiplier)
  remaining %= intervals.minutes.multiplier

  const seconds = Math.floor(remaining / intervals.seconds.multiplier)

  // Build date and time parts
  const dateParts: string[] = []
  const timeParts: string[] = []

  if (years > 0) dateParts.push(`${years}Y`)
  if (months > 0) dateParts.push(`${months}M`)
  if (days > 0) dateParts.push(`${days}D`)
  if (hours > 0) timeParts.push(`${hours}H`)
  if (minutes > 0) timeParts.push(`${minutes}M`)
  if (seconds > 0 || (dateParts.length === 0 && timeParts.length === 0))
    timeParts.push(`${seconds}S`)

  // Build result: P + date + T + time
  let result = "P"

  if (dateParts.length > 0) result += dateParts.join("")
  if (timeParts.length > 0) result += `T${timeParts.join("")}`
  // If there is neither date nor time, add T0S
  else result += "T0S"

  return isNegative ? `-${result}` : result
}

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
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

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
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  return String(ms)
}
