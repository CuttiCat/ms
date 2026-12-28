import assert from "node:assert/strict"
import { test } from "node:test"
import {
  formatColon,
  formatIso,
  formatLong,
  formatNumber,
  formatShort,
} from "#/formatting/formatters/index.ts"
import { intervals } from "#/parsing/lexis/intervals.ts"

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

test("all formats handle non-finite values", () => {
  const formatters = [formatShort, formatLong, formatIso, formatColon, formatNumber]

  for (const format of formatters) {
    assert.strictEqual(format(Number.POSITIVE_INFINITY), "Infinity")
    assert.strictEqual(format(Number.NEGATIVE_INFINITY), "-Infinity")
    assert.strictEqual(format(Number.NaN), "NaN")
  }
})
