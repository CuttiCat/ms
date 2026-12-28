import assert from "node:assert/strict"
import { test } from "node:test"
import { formatColon } from "#/formatting/formatters/colon.ts"
import { intervals } from "#/parsing/lexis/intervals.ts"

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

test("formatColon formats complex combinations", () => {
  const value =
    2 * intervals.days.multiplier +
    3 * intervals.hours.multiplier +
    4 * intervals.minutes.multiplier +
    5 * intervals.seconds.multiplier
  assert.strictEqual(formatColon(value), "2:03:04:05")
})
