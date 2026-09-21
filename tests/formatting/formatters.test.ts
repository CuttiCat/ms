import assert from "node:assert"
import { test } from "node:test"
import { formatColon, formatIso, formatLong, formatShort } from "@/formatting/formatters.js"
import { intervals } from "@/parsing/lexis/intervals.js"

test("formatShort formats basic intervals", () => {
  assert.strictEqual(formatShort(intervals.years.multiplier), "1y")
  assert.strictEqual(formatShort(intervals.months.multiplier), "1mo")
  assert.strictEqual(formatShort(intervals.weeks.multiplier), "1w")
  assert.strictEqual(formatShort(intervals.days.multiplier), "1d")
  assert.strictEqual(formatShort(intervals.hours.multiplier), "1h")
  assert.strictEqual(formatShort(intervals.minutes.multiplier), "1m")
  assert.strictEqual(formatShort(intervals.seconds.multiplier), "1s")
  assert.strictEqual(formatShort(intervals.milliseconds.multiplier), "1ms")
})

test("formatShort formats multiple intervals", () => {
  assert.strictEqual(formatShort(36_300_000), "10h 5m")
  assert.strictEqual(formatShort(5_445_000), "1h 30m 45s")
  assert.strictEqual(formatShort(630_000), "10m 30s")
  assert.strictEqual(formatShort(86_400_000 + 3_600_000 + 120_000 + 3_000), "1d 1h 2m 3s")
})

test("formatShort handles zero", () => {
  assert.strictEqual(formatShort(0), "0ms")
})

test("formatShort handles negative values", () => {
  assert.strictEqual(formatShort(-300_000), "-5m")
  assert.strictEqual(formatShort(-36_300_000), "-10h 5m")
  assert.strictEqual(formatShort(-5_445_000), "-1h 30m 45s")
})

test("formatShort formats large values", () => {
  const largeValue =
    intervals.years.multiplier +
    intervals.months.multiplier +
    intervals.weeks.multiplier +
    intervals.days.multiplier +
    intervals.hours.multiplier +
    intervals.minutes.multiplier +
    intervals.seconds.multiplier
  assert.strictEqual(formatShort(largeValue), "1y 1mo 1w 1d 1h 1m 1s")
})

test("formatShort formats decimal milliseconds", () => {
  assert.strictEqual(formatShort(1_500), "1s 500ms")
  assert.strictEqual(formatShort(500), "500ms")
})

test("formatShort truncates fractional milliseconds by default", () => {
  assert.strictEqual(formatShort(123.5), "123ms")
  assert.strictEqual(formatShort(0.4), "0ms")
  assert.strictEqual(formatShort(1_500.5), "1s 500ms")
})

test("formatShort respects precision for leftover milliseconds", () => {
  assert.strictEqual(formatShort(123.5, { precision: 1 }), "123.5ms")
  assert.strictEqual(formatShort(123, { precision: 1 }), "123.0ms")
  assert.strictEqual(formatShort(0.4, { precision: 1 }), "0.4ms")
  assert.strictEqual(formatShort(0.04, { precision: 1 }), "0.0ms")
  assert.strictEqual(formatShort(123.456, { precision: 2 }), "123.46ms")
  assert.strictEqual(formatShort(1_500.5, { precision: 1 }), "1s 500.5ms")
  assert.strictEqual(formatShort(999.95, { precision: 1 }), "1000.0ms")
  assert.strictEqual(formatShort(0.05, { precision: 1 }), "0.1ms")
})

test("formatShort with precision 0 matches the default", () => {
  assert.strictEqual(formatShort(123.5, { precision: 0 }), formatShort(123.5))
  assert.strictEqual(formatShort(0.4, { precision: 0 }), "0ms")
})

test("formatShort handles negative values with precision", () => {
  assert.strictEqual(formatShort(-123.5, { precision: 1 }), "-123.5ms")
  assert.strictEqual(formatShort(-1_500.5, { precision: 1 }), "-1s 500.5ms")
  assert.strictEqual(formatShort(-0.04, { precision: 1 }), "-0.0ms")
})

test("formatShort throws for invalid precision", () => {
  assert.throws(() => formatShort(1, { precision: -1 }), /Invalid precision/)
  assert.throws(() => formatShort(1, { precision: 1.5 }), /Invalid precision/)
  assert.throws(() => formatShort(1, { precision: Number.NaN }), /Invalid precision/)
})

test("formatLong formats basic intervals", () => {
  assert.strictEqual(formatLong(intervals.years.multiplier), "1 year")
  assert.strictEqual(formatLong(intervals.months.multiplier), "1 month")
  assert.strictEqual(formatLong(intervals.weeks.multiplier), "1 week")
  assert.strictEqual(formatLong(intervals.days.multiplier), "1 day")
  assert.strictEqual(formatLong(intervals.hours.multiplier), "1 hour")
  assert.strictEqual(formatLong(intervals.minutes.multiplier), "1 minute")
  assert.strictEqual(formatLong(intervals.seconds.multiplier), "1 second")
  assert.strictEqual(formatLong(intervals.milliseconds.multiplier), "1 millisecond")
})

test("formatLong formats plural forms", () => {
  assert.strictEqual(formatLong(2 * intervals.years.multiplier), "2 years")
  assert.strictEqual(formatLong(2 * intervals.months.multiplier), "2 months")
  assert.strictEqual(formatLong(2 * intervals.weeks.multiplier), "2 weeks")
  assert.strictEqual(formatLong(2 * intervals.days.multiplier), "2 days")
  assert.strictEqual(formatLong(2 * intervals.hours.multiplier), "2 hours")
  assert.strictEqual(formatLong(2 * intervals.minutes.multiplier), "2 minutes")
  assert.strictEqual(formatLong(2 * intervals.seconds.multiplier), "2 seconds")
  assert.strictEqual(formatLong(2 * intervals.milliseconds.multiplier), "2 milliseconds")
})

test("formatLong formats multiple intervals", () => {
  assert.strictEqual(formatLong(36_300_000), "10 hours 5 minutes")
  assert.strictEqual(formatLong(5_445_000), "1 hour 30 minutes 45 seconds")
  assert.strictEqual(formatLong(630_000), "10 minutes 30 seconds")
  assert.strictEqual(
    formatLong(86_400_000 + 3_600_000 + 120_000 + 3_000),
    "1 day 1 hour 2 minutes 3 seconds"
  )
})

test("formatLong handles zero", () => {
  assert.strictEqual(formatLong(0), "0 milliseconds")
})

test("formatLong handles negative values", () => {
  assert.strictEqual(formatLong(-300_000), "-5 minutes")
  assert.strictEqual(formatLong(-36_300_000), "-10 hours 5 minutes")
  assert.strictEqual(formatLong(-5_445_000), "-1 hour 30 minutes 45 seconds")
})

test("formatLong formats large values", () => {
  const largeValue =
    intervals.years.multiplier +
    intervals.months.multiplier +
    intervals.weeks.multiplier +
    intervals.days.multiplier +
    intervals.hours.multiplier +
    intervals.minutes.multiplier +
    intervals.seconds.multiplier
  assert.strictEqual(formatLong(largeValue), "1 year 1 month 1 week 1 day 1 hour 1 minute 1 second")
})

test("formatLong handles singular and plural correctly", () => {
  assert.strictEqual(formatLong(1 * intervals.hours.multiplier), "1 hour")
  assert.strictEqual(formatLong(2 * intervals.hours.multiplier), "2 hours")
  assert.strictEqual(formatLong(1 * intervals.minutes.multiplier), "1 minute")
  assert.strictEqual(formatLong(2 * intervals.minutes.multiplier), "2 minutes")
  assert.strictEqual(formatLong(1 * intervals.seconds.multiplier), "1 second")
  assert.strictEqual(formatLong(2 * intervals.seconds.multiplier), "2 seconds")
})

test("formatIso formats basic intervals", () => {
  assert.strictEqual(formatIso(intervals.years.multiplier), "P1YT0S")
  assert.strictEqual(formatIso(intervals.months.multiplier), "P1MT0S")
  assert.strictEqual(formatIso(intervals.days.multiplier), "P1DT0S")
  assert.strictEqual(formatIso(intervals.hours.multiplier), "PT1H")
  assert.strictEqual(formatIso(intervals.minutes.multiplier), "PT1M")
  assert.strictEqual(formatIso(intervals.seconds.multiplier), "PT1S")
})

test("formatIso formats time-only durations", () => {
  assert.strictEqual(formatIso(36_300_000), "PT10H5M")
  assert.strictEqual(formatIso(5_445_000), "PT1H30M45S")
  assert.strictEqual(formatIso(630_000), "PT10M30S")
  assert.strictEqual(formatIso(3_000), "PT3S")
})

test("formatIso formats date-only durations", () => {
  assert.strictEqual(formatIso(intervals.years.multiplier), "P1YT0S")
  assert.strictEqual(formatIso(intervals.months.multiplier), "P1MT0S")
  assert.strictEqual(formatIso(intervals.days.multiplier), "P1DT0S")
  assert.strictEqual(
    formatIso(intervals.years.multiplier + intervals.months.multiplier),
    "P1Y1MT0S"
  )
})

test("formatIso formats combined date and time", () => {
  const value =
    intervals.days.multiplier +
    intervals.hours.multiplier +
    intervals.minutes.multiplier +
    intervals.seconds.multiplier
  assert.strictEqual(formatIso(value), "P1DT1H1M1S")

  const value2 =
    intervals.years.multiplier +
    intervals.months.multiplier +
    intervals.days.multiplier +
    intervals.hours.multiplier
  assert.strictEqual(formatIso(value2), "P1Y1M1DT1H")
})

test("formatIso handles zero", () => {
  assert.strictEqual(formatIso(0), "PT0S")
})

test("formatIso handles negative values", () => {
  assert.strictEqual(formatIso(-300_000), "-PT5M")
  assert.strictEqual(formatIso(-36_300_000), "-PT10H5M")
  assert.strictEqual(formatIso(-5_445_000), "-PT1H30M45S")
  assert.strictEqual(formatIso(-intervals.days.multiplier), "-P1DT0S")
})

test("formatIso formats large values", () => {
  const largeValue =
    intervals.years.multiplier +
    intervals.months.multiplier +
    intervals.days.multiplier +
    intervals.hours.multiplier +
    intervals.minutes.multiplier +
    intervals.seconds.multiplier
  assert.strictEqual(formatIso(largeValue), "P1Y1M1DT1H1M1S")
})

test("formatColon formats minutes and seconds", () => {
  assert.strictEqual(formatColon(630_000), "10:30")
  assert.strictEqual(formatColon(120_000), "2:00")
  assert.strictEqual(formatColon(3_000), "0:03")
  assert.strictEqual(formatColon(0), "0:00")
})

test("formatColon formats hours, minutes and seconds", () => {
  assert.strictEqual(formatColon(5_445_000), "1:30:45")
  assert.strictEqual(formatColon(36_300_000), "10:05:00")
  assert.strictEqual(formatColon(3_600_000), "1:00:00")
})

test("formatColon formats days, hours, minutes and seconds", () => {
  const value =
    intervals.days.multiplier +
    intervals.hours.multiplier +
    intervals.minutes.multiplier +
    intervals.seconds.multiplier
  assert.strictEqual(formatColon(value), "1:01:01:01")

  const value2 =
    2 * intervals.days.multiplier +
    3 * intervals.hours.multiplier +
    5 * intervals.minutes.multiplier +
    7 * intervals.seconds.multiplier
  assert.strictEqual(formatColon(value2), "2:03:05:07")
})

test("formatColon handles zero", () => {
  assert.strictEqual(formatColon(0), "0:00")
})

test("formatColon handles negative values", () => {
  assert.strictEqual(formatColon(-300_000), "-5:00")
  assert.strictEqual(formatColon(-36_300_000), "-10:05:00")
  assert.strictEqual(formatColon(-5_445_000), "-1:30:45")
  assert.strictEqual(formatColon(-630_000), "-10:30")
})

test("formatColon pads with leading zeros", () => {
  assert.strictEqual(formatColon(3_000), "0:03")
  assert.strictEqual(formatColon(63_000), "1:03")
  assert.strictEqual(formatColon(3_663_000), "1:01:03")
  assert.strictEqual(formatColon(90_063_000), "1:01:01:03")
})

test("formatColon adapts format based on largest component", () => {
  // Minutes and seconds only
  assert.strictEqual(formatColon(630_000), "10:30")
  assert.strictEqual(formatColon(120_000), "2:00")

  // Hours, minutes, and seconds
  assert.strictEqual(formatColon(3_600_000), "1:00:00")
  assert.strictEqual(formatColon(5_445_000), "1:30:45")

  // Days, hours, minutes, and seconds
  assert.strictEqual(formatColon(86_400_000), "1:00:00:00")
  assert.strictEqual(formatColon(86_400_000 + 3_600_000 + 120_000 + 3_000), "1:01:02:03")
})

test("formatShort handles edge cases", () => {
  // Very small values
  assert.strictEqual(formatShort(1), "1ms")
  assert.strictEqual(formatShort(500), "500ms")

  // Very large values
  const veryLarge = 2 * intervals.years.multiplier + 3 * intervals.months.multiplier
  assert.strictEqual(formatShort(veryLarge), "2y 3mo")

  // Milliseconds only
  assert.strictEqual(formatShort(999), "999ms")
})

test("formatLong handles edge cases", () => {
  // Very small values
  assert.strictEqual(formatLong(1), "1 millisecond")
  assert.strictEqual(formatLong(500), "500 milliseconds")

  // Very large values
  const veryLarge = 2 * intervals.years.multiplier + 3 * intervals.months.multiplier
  assert.strictEqual(formatLong(veryLarge), "2 years 3 months")

  // Milliseconds only
  assert.strictEqual(formatLong(999), "999 milliseconds")
})

test("formatIso handles edge cases", () => {
  // Seconds only
  assert.strictEqual(formatIso(3_000), "PT3S")
  assert.strictEqual(formatIso(1_000), "PT1S")

  // Date only, no time
  assert.strictEqual(
    formatIso(intervals.years.multiplier + intervals.months.multiplier),
    "P1Y1MT0S"
  )

  // Time only, no date
  assert.strictEqual(formatIso(intervals.hours.multiplier + intervals.minutes.multiplier), "PT1H1M")
})

test("formatColon handles edge cases", () => {
  // Seconds only (less than a minute)
  assert.strictEqual(formatColon(30_000), "0:30")
  assert.strictEqual(formatColon(59_000), "0:59")

  // Minutes only (less than an hour)
  assert.strictEqual(formatColon(120_000), "2:00")

  // Hours only (less than a day)
  assert.strictEqual(formatColon(72_000_000), "20:00:00")

  // Many days
  assert.strictEqual(formatColon(5 * intervals.days.multiplier), "5:00:00:00")
})

test("formatShort formats complex combinations", () => {
  const value =
    2 * intervals.years.multiplier +
    3 * intervals.months.multiplier +
    1 * intervals.weeks.multiplier +
    4 * intervals.days.multiplier +
    5 * intervals.hours.multiplier +
    6 * intervals.minutes.multiplier +
    7 * intervals.seconds.multiplier
  assert.strictEqual(formatShort(value), "2y 3mo 1w 4d 5h 6m 7s")
})

test("formatLong formats complex combinations", () => {
  const value =
    2 * intervals.years.multiplier +
    3 * intervals.months.multiplier +
    1 * intervals.weeks.multiplier +
    4 * intervals.days.multiplier +
    5 * intervals.hours.multiplier +
    6 * intervals.minutes.multiplier +
    7 * intervals.seconds.multiplier
  assert.strictEqual(
    formatLong(value),
    "2 years 3 months 1 week 4 days 5 hours 6 minutes 7 seconds"
  )
})

test("formatIso formats complex combinations", () => {
  const value =
    intervals.years.multiplier +
    intervals.months.multiplier +
    intervals.days.multiplier +
    intervals.hours.multiplier +
    intervals.minutes.multiplier +
    intervals.seconds.multiplier
  assert.strictEqual(formatIso(value), "P1Y1M1DT1H1M1S")
})

test("formatColon formats complex combinations", () => {
  const value =
    2 * intervals.days.multiplier +
    3 * intervals.hours.multiplier +
    4 * intervals.minutes.multiplier +
    5 * intervals.seconds.multiplier
  assert.strictEqual(formatColon(value), "2:03:04:05")
})

test("all formats handle very large values", () => {
  const veryLarge = 10 * intervals.years.multiplier + 5 * intervals.months.multiplier

  assert.strictEqual(formatShort(veryLarge), "10y 5mo")
  assert.strictEqual(formatLong(veryLarge), "10 years 5 months")
  assert.strictEqual(formatIso(veryLarge), "P10Y5MT0S")
  assert.strictEqual(formatColon(veryLarge), "3800:00:00:00")
})

test("all formats handle very small values", () => {
  const verySmall = 500

  assert.strictEqual(formatShort(verySmall), "500ms")
  assert.strictEqual(formatLong(verySmall), "500 milliseconds")
  assert.strictEqual(formatIso(verySmall), "PT0S")
  assert.strictEqual(formatColon(verySmall), "0:00")
})

test("all formats are consistent for same input", () => {
  const testCases = [
    {
      ms: 36_300_000,
      short: "10h 5m",
      long: "10 hours 5 minutes",
      iso: "PT10H5M",
      colon: "10:05:00",
    },
    {
      ms: 5_445_000,
      short: "1h 30m 45s",
      long: "1 hour 30 minutes 45 seconds",
      iso: "PT1H30M45S",
      colon: "1:30:45",
    },
    {
      ms: 630_000,
      short: "10m 30s",
      long: "10 minutes 30 seconds",
      iso: "PT10M30S",
      colon: "10:30",
    },
    { ms: 0, short: "0ms", long: "0 milliseconds", iso: "PT0S", colon: "0:00" },
    { ms: -300_000, short: "-5m", long: "-5 minutes", iso: "-PT5M", colon: "-5:00" },
  ]

  for (const testCase of testCases) {
    assert.strictEqual(formatShort(testCase.ms), testCase.short)
    assert.strictEqual(formatLong(testCase.ms), testCase.long)
    assert.strictEqual(formatIso(testCase.ms), testCase.iso)
    assert.strictEqual(formatColon(testCase.ms), testCase.colon)
  }
})
