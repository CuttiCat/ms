import assert from "node:assert/strict"
import { test } from "node:test"
import { formatShort } from "#/formatting/formatters/short.ts"
import { intervals } from "#/parsing/lexis/intervals.ts"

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
