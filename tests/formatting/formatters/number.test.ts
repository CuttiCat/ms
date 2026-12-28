import assert from "node:assert/strict"
import { test } from "node:test"
import { formatNumber } from "#/formatting/formatters/number.ts"

test("formatNumber formats milliseconds as a numeric string", () => {
  assert.strictEqual(formatNumber(36_300_000), "36300000")
  assert.strictEqual(formatNumber(5_445_000), "5445000")
  assert.strictEqual(formatNumber(0), "0")
  assert.strictEqual(formatNumber(-300_000), "-300000")
  assert.strictEqual(formatNumber(123.5), "123.5")
})

test("formatNumber handles non-finite values", () => {
  assert.strictEqual(formatNumber(Number.POSITIVE_INFINITY), "Infinity")
  assert.strictEqual(formatNumber(Number.NEGATIVE_INFINITY), "-Infinity")
  assert.strictEqual(formatNumber(Number.NaN), "NaN")
})
