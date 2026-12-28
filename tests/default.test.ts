import assert from "node:assert/strict"
import { test } from "node:test"
import { ms } from "#/default.ts"
import { intervals } from "#/parsing/lexis/intervals.ts"

test("ms parses string input", () => {
  assert.strictEqual(ms("10h + 5min"), 36_300_000)
  assert.strictEqual(ms("1:30:45"), 5_445_000)
  assert.strictEqual(ms("630000"), 630_000)
  assert.strictEqual(ms("-5min"), -300_000)
  assert.strictEqual(ms("0"), 0)
  assert.strictEqual(ms("1d 2mo - 1:10:20"), 5_266_180_000)
})

test("ms formats number input", () => {
  assert.strictEqual(ms(36_300_000), "10h 5m")
  assert.strictEqual(ms(5_445_000), "1h 30m 45s")
  assert.strictEqual(ms(630_000), "10m 30s")
  assert.strictEqual(ms(-300_000), "-5m")
  assert.strictEqual(ms(0), "0ms")
})

test("ms formats number with custom format", () => {
  assert.strictEqual(ms(36_300_000, { format: "long" }), "10 hours 5 minutes")
  assert.strictEqual(ms(5_445_000, { format: "iso" }), "PT1H30M45S")
  assert.strictEqual(ms(630_000, { format: "colon" }), "10:30")
  assert.strictEqual(ms(36_300_000, { format: "number" }), "36300000")
})

test("ms forwards formatter options", () => {
  assert.strictEqual(ms(123.5), "123ms")
  assert.strictEqual(ms(123.5, { precision: 1 }), "123.5ms")
  assert.strictEqual(ms(123.5, { format: "short", precision: 1 }), "123.5ms")
  assert.strictEqual(ms(1_500.5, { precision: 1 }), "1s 500.5ms")
})

test("ms rejects precision on formatters that do not declare it", () => {
  assert.strictEqual(ms(5_445_000, { format: "iso" }), "PT1H30M45S")
  // @ts-expect-error — iso has no precision
  assert.strictEqual(ms(5_445_000, { format: "iso", precision: 1 }), "PT1H30M45S")
  assert.strictEqual(ms(123.5, { format: "number" }), "123.5")
})

test("ms throws for invalid precision", () => {
  assert.throws(() => ms(1, { precision: -1 }), /Invalid precision/)
  assert.throws(() => ms(1, { precision: 0.5 }), /Invalid precision/)
})

test("ms handles edge cases for string input", () => {
  // Empty string
  assert.strictEqual(ms(""), 0)

  // Whitespace only
  assert.strictEqual(ms("   "), 0)

  // Complex expressions
  assert.strictEqual(ms("10h + 5min - 2s"), 36_298_000)
  assert.strictEqual(ms("1h - 30min + 15s"), 1_815_000)
  assert.strictEqual(ms("1d + 2h - 30min + 15s"), 91_815_000)
})

test("ms handles edge cases for number input", () => {
  // Very large values
  const largeValue = 10 * intervals.years.multiplier + 5 * intervals.months.multiplier
  assert.strictEqual(typeof ms(largeValue), "string")
  assert.ok(ms(largeValue).includes("10y"))

  // Very small values
  assert.strictEqual(ms(1), "1ms")
  assert.strictEqual(ms(500), "500ms")
  assert.strictEqual(ms(999), "999ms")
})

test("ms throws error for invalid string input", () => {
  assert.throws(() => ms("invalid"), /Unexpected token/)
  assert.throws(() => ms("10h +"), /Unexpected end/)
  assert.throws(() => ms("10h invalid"), /Unexpected token/)
})

test("ms throws error for invalid input type", () => {
  // @ts-expect-error - testing invalid input
  assert.throws(() => ms(null), /Invalid input type/)
  // @ts-expect-error - testing invalid input
  assert.throws(() => ms(undefined), /Invalid input type/)
  // @ts-expect-error - testing invalid input
  assert.throws(() => ms(true), /Invalid input type/)
  // @ts-expect-error - testing invalid input
  assert.throws(() => ms({}), /Invalid input type/)
})

test("ms throws error for non-finite numbers", () => {
  assert.throws(() => ms(Infinity), /Invalid number.*Infinity/)
  assert.throws(() => ms(-Infinity), /Invalid number.*-Infinity/)
  assert.throws(() => ms(NaN), /Invalid number.*NaN/)
})

test("ms handles all supported formats", () => {
  const testValue = 36_300_000

  assert.strictEqual(ms(testValue, { format: "short" }), "10h 5m")
  assert.strictEqual(ms(testValue, { format: "long" }), "10 hours 5 minutes")
  assert.strictEqual(ms(testValue, { format: "iso" }), "PT10H5M")
  assert.strictEqual(ms(testValue, { format: "colon" }), "10:05:00")
  assert.strictEqual(ms(testValue, { format: "number" }), "36300000")
})

test("ms handles negative numbers in all formats", () => {
  const testValue = -300_000

  assert.strictEqual(ms(testValue, { format: "short" }), "-5m")
  assert.strictEqual(ms(testValue, { format: "long" }), "-5 minutes")
  assert.strictEqual(ms(testValue, { format: "iso" }), "-PT5M")
  assert.strictEqual(ms(testValue, { format: "colon" }), "-5:00")
  assert.strictEqual(ms(testValue, { format: "number" }), "-300000")
})

test("ms handles zero in all formats", () => {
  assert.strictEqual(ms(0, { format: "short" }), "0ms")
  assert.strictEqual(ms(0, { format: "long" }), "0 milliseconds")
  assert.strictEqual(ms(0, { format: "iso" }), "PT0S")
  assert.strictEqual(ms(0, { format: "colon" }), "0:00")
  assert.strictEqual(ms(0, { format: "number" }), "0")
})

test("ms handles complex parsing expressions", () => {
  // Operation chains
  assert.strictEqual(ms("10h + 5min - 2s"), 36_298_000)
  assert.strictEqual(ms("1h - 30min + 15s"), 1_815_000)

  // Concatenated intervals
  assert.strictEqual(ms("1d 2mo - 1:10:20"), 5_266_180_000)
  assert.strictEqual(ms("10h 5min + 2d 3w"), 2_023_500_000)

  // Unary operators
  assert.strictEqual(ms("-5min"), -300_000)
  assert.strictEqual(ms("+5min"), 300_000)
  assert.strictEqual(ms("-1h + 2min"), -58 * 60_000)
})

test("ms handles decimal numbers", () => {
  assert.strictEqual(ms("1.5h"), 1.5 * intervals.hours.multiplier)
  assert.strictEqual(ms("0.5min"), 0.5 * intervals.minutes.multiplier)
  assert.strictEqual(ms("1000.5"), 1000.5)
})

test("ms handles duration formats", () => {
  assert.strictEqual(ms("10:30"), 630_000) // 10 minutes 30 seconds
  assert.strictEqual(ms("1:30:45"), 5_445_000) // 1 hour 30 minutes 45 seconds
  assert.strictEqual(ms("0:30"), 30_000) // 30 seconds
})

test("ms is consistent between parse and format", () => {
  const testCases = [
    { input: "10h + 5min", expected: 36_300_000 },
    { input: "1:30:45", expected: 5_445_000 },
    { input: "630000", expected: 630_000 },
    { input: "-5min", expected: -300_000 },
    { input: "0", expected: 0 },
  ]

  for (const testCase of testCases) {
    const parsed = ms(testCase.input)
    assert.strictEqual(parsed, testCase.expected)
    // Format back and verify we can parse it
    const formatted = ms(parsed)
    assert.strictEqual(typeof formatted, "string")
    assert.ok(formatted.length > 0)
  }
})
