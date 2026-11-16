import { intervals } from "#/parsing/lexis/intervals.ts"

/**
 * Formats milliseconds into ISO 8601 Duration format.
 *
 * Uses the ISO 8601 calendar duration form P[n]Y[n]M[n]DT[n]H[n]M[n]S,
 * where P denotes period and T separates date and time. Weeks are counted as
 * days. Fractional seconds are dropped.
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
  // Special cases

  if (!Number.isFinite(ms)) return String(ms)
  if (ms === 0) return "PT0S"

  // Calculations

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
