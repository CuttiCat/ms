import assert from "node:assert/strict"
import { test } from "node:test"
import { formatIso } from "#/formatting/formatters/iso.ts"
import { intervals } from "#/parsing/lexis/intervals.ts"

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
