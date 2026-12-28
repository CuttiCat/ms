import assert from "node:assert/strict"
import { test } from "node:test"
import { formatLong } from "#/formatting/formatters/long.ts"
import { intervals } from "#/parsing/lexis/intervals.ts"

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
