import type { DeepReadonly } from "@cutticat/types"

/**
 * Time interval definition.
 *
 * Contains a list of valid interval names and a multiplier for converting
 * to milliseconds.
 */
export type Interval = {
  /**
   * Array of valid interval names.
   * For example, for hours: ["h", "hr", "hrs", "hour", "hours"]
   */
  names: string[]
  /**
   * Multiplier for converting interval units to milliseconds.
   * For example, for hours: 60 * 60 * 1_000 = 3_600_000 ms
   */
  multiplier: number
}

/**
 * Dictionary of all supported time intervals.
 *
 * Order matters: conflicting names (e.g. "m" for months and minutes)
 * must come first so the correct interval is found during lookup.
 *
 * @example
 * ```typescript
 * intervals.hours.multiplier // 3_600_000 (1 hour in milliseconds)
 * intervals.minutes.names // ["m", "min", "mins", "minute", "minutes"]
 * ```
 */
export const intervals: Readonly<
  Record<
    "years" | "months" | "weeks" | "days" | "hours" | "minutes" | "seconds" | "milliseconds",
    DeepReadonly<Interval>
  >
> = {
  /**
   * Years.
   * Multiplier: 365 days = 31_536_000_000 ms
   */
  years: {
    names: ["y", "yr", "yrs", "year", "years"] as readonly string[],
    multiplier: 365 * 24 * 60 * 60 * 1000,
  },
  /**
   * Months.
   * Multiplier: 30 days = 2_592_000_000 ms
   */
  months: {
    names: ["mo", "mos", "month", "months"] as readonly string[],
    multiplier: 30 * 24 * 60 * 60 * 1_000,
  },
  /**
   * Weeks.
   * Multiplier: 7 days = 604_800_000 ms
   */
  weeks: {
    names: ["w", "wk", "wks", "week", "weeks"] as readonly string[],
    multiplier: 7 * 24 * 60 * 60 * 1_000,
  },
  /**
   * Days.
   * Multiplier: 24 hours = 86_400_000 ms
   */
  days: {
    names: ["d", "day", "days"] as readonly string[],
    multiplier: 24 * 60 * 60 * 1_000,
  },
  /**
   * Hours.
   * Multiplier: 60 minutes = 3_600_000 ms
   */
  hours: {
    names: ["h", "hr", "hrs", "hour", "hours"] as readonly string[],
    multiplier: 60 * 60 * 1_000,
  },
  /**
   * Minutes.
   * Multiplier: 60 seconds = 60_000 ms
   */
  minutes: {
    names: ["m", "min", "mins", "minute", "minutes"] as readonly string[],
    multiplier: 60 * 1_000,
  },
  /**
   * Seconds.
   * Multiplier: 1_000 ms
   */
  seconds: {
    names: ["s", "sec", "secs", "second", "seconds"] as readonly string[],
    multiplier: 1_000,
  },
  /**
   * Milliseconds.
   * Multiplier: 1 ms
   */
  milliseconds: {
    names: ["ms", "msec", "msecs", "millisecond", "milliseconds"] as readonly string[],
    multiplier: 1,
  },
} as const satisfies DeepReadonly<Record<string, Interval>>
