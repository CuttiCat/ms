import assert from "node:assert/strict"
import { test } from "node:test"
import { intervals } from "#/parsing/lexis/intervals.ts"
import { tokenize } from "#/parsing/lexis/tokenization.ts"
import type { Token } from "#/parsing/lexis/types.ts"

/**
 * Compares tokens, ignoring the location field.
 */
function assertTokensEqual(actual: Token[], expected: Token[]): void {
  const normalize = (tokens: Token[]) =>
    tokens.map(token => {
      const { location, ...rest } = token
      return rest
    })
  assert.deepStrictEqual(normalize(actual), normalize(expected))
}

test("tokenize parses number tokens", () => {
  assertTokensEqual(tokenize("123"), [{ type: "number", value: 123 }])
  assertTokensEqual(tokenize("0"), [{ type: "number", value: 0 }])
  assertTokensEqual(tokenize("42"), [{ type: "number", value: 42 }])
})

test("tokenize parses decimal numbers", () => {
  assertTokensEqual(tokenize("123.456"), [{ type: "number", value: 123.456 }])
  assertTokensEqual(tokenize("0.5"), [{ type: "number", value: 0.5 }])
  assertTokensEqual(tokenize(".42"), [{ type: "number", value: 0.42 }])
})

test("tokenize parses scientific notation numbers", () => {
  assertTokensEqual(tokenize("12e3"), [{ type: "number", value: 12000 }])
  assertTokensEqual(tokenize("12e+3"), [{ type: "number", value: 12000 }])
  assertTokensEqual(tokenize("12e-3"), [{ type: "number", value: 0.012 }])
  assertTokensEqual(tokenize("1.5e2"), [{ type: "number", value: 150 }])
})

test("tokenize parses operator tokens", () => {
  assertTokensEqual(tokenize("+"), [{ type: "operator", operator: "+" }])
  assertTokensEqual(tokenize("-"), [{ type: "operator", operator: "-" }])
})

test("tokenize parses interval name tokens", () => {
  // Years
  assertTokensEqual(tokenize("y"), [{ type: "interval", multiplier: intervals.years.multiplier }])
  assertTokensEqual(tokenize("yr"), [{ type: "interval", multiplier: intervals.years.multiplier }])
  assertTokensEqual(tokenize("year"), [
    { type: "interval", multiplier: intervals.years.multiplier },
  ])

  // Months
  assertTokensEqual(tokenize("mo"), [{ type: "interval", multiplier: intervals.months.multiplier }])
  assertTokensEqual(tokenize("month"), [
    { type: "interval", multiplier: intervals.months.multiplier },
  ])

  // Weeks
  assertTokensEqual(tokenize("w"), [{ type: "interval", multiplier: intervals.weeks.multiplier }])
  assertTokensEqual(tokenize("week"), [
    { type: "interval", multiplier: intervals.weeks.multiplier },
  ])

  // Days
  assertTokensEqual(tokenize("d"), [{ type: "interval", multiplier: intervals.days.multiplier }])
  assertTokensEqual(tokenize("day"), [{ type: "interval", multiplier: intervals.days.multiplier }])

  // Hours
  assertTokensEqual(tokenize("h"), [{ type: "interval", multiplier: intervals.hours.multiplier }])
  assertTokensEqual(tokenize("hour"), [
    { type: "interval", multiplier: intervals.hours.multiplier },
  ])

  // Minutes
  assertTokensEqual(tokenize("min"), [
    { type: "interval", multiplier: intervals.minutes.multiplier },
  ])
  assertTokensEqual(tokenize("minute"), [
    { type: "interval", multiplier: intervals.minutes.multiplier },
  ])

  // Seconds
  assertTokensEqual(tokenize("s"), [{ type: "interval", multiplier: intervals.seconds.multiplier }])
  assertTokensEqual(tokenize("second"), [
    { type: "interval", multiplier: intervals.seconds.multiplier },
  ])

  // Milliseconds
  assertTokensEqual(tokenize("ms"), [
    { type: "interval", multiplier: intervals.milliseconds.multiplier },
  ])
  assertTokensEqual(tokenize("millisecond"), [
    { type: "interval", multiplier: intervals.milliseconds.multiplier },
  ])
})

test("tokenize parses duration tokens", () => {
  assertTokensEqual(tokenize("10:00"), [
    { type: "duration", value: 10 * intervals.minutes.multiplier },
  ])

  assertTokensEqual(tokenize("10:30"), [
    {
      type: "duration",
      value: 10 * intervals.minutes.multiplier + 30 * intervals.seconds.multiplier,
    },
  ])

  assertTokensEqual(tokenize("10:30:45"), [
    {
      type: "duration",
      value:
        10 * intervals.hours.multiplier +
        30 * intervals.minutes.multiplier +
        45 * intervals.seconds.multiplier,
    },
  ])

  assertTokensEqual(tokenize("1.5:2.5:3.5"), [
    {
      type: "duration",
      value:
        1.5 * intervals.hours.multiplier +
        2.5 * intervals.minutes.multiplier +
        3.5 * intervals.seconds.multiplier,
    },
  ])
})

test("tokenize ignores whitespace tokens", () => {
  assert.deepStrictEqual(tokenize(" "), [])
  assert.deepStrictEqual(tokenize("  "), [])
  assert.deepStrictEqual(tokenize("\t"), [])
  assert.deepStrictEqual(tokenize("\n"), [])
  assert.deepStrictEqual(tokenize("\r\n"), [])
})

test("tokenize throws error for invalid input", () => {
  assert.throws(() => tokenize("invalid"))
  assert.throws(() => tokenize("abc123"))
  assert.throws(() => tokenize("!@#"))
})

test("tokenize handles edge cases for numbers", () => {
  assertTokensEqual(tokenize("0.0"), [{ type: "number", value: 0 }])
  assertTokensEqual(tokenize("00"), [{ type: "number", value: 0 }])
  assertTokensEqual(tokenize("000.000"), [{ type: "number", value: 0 }])
})

test("tokenize handles complex duration formats", () => {
  assertTokensEqual(tokenize("1.5:2.5"), [
    {
      type: "duration",
      value: 1.5 * intervals.minutes.multiplier + 2.5 * intervals.seconds.multiplier,
    },
  ])

  assertTokensEqual(tokenize("10.5:30.5:45.5"), [
    {
      type: "duration",
      value:
        10.5 * intervals.hours.multiplier +
        30.5 * intervals.minutes.multiplier +
        45.5 * intervals.seconds.multiplier,
    },
  ])
})

test("tokenize prioritizes patterns correctly", () => {
  assertTokensEqual(tokenize("10"), [{ type: "number", value: 10 }])
  assertTokensEqual(tokenize("10:00"), [
    { type: "duration", value: 10 * intervals.minutes.multiplier },
  ])
})

test("tokenize parses multiple tokens", () => {
  // Number + operator + number
  assertTokensEqual(tokenize("10+20"), [
    { type: "number", value: 10 },
    { type: "operator", operator: "+" },
    { type: "number", value: 20 },
  ])

  assertTokensEqual(tokenize("5-3"), [
    { type: "number", value: 5 },
    { type: "operator", operator: "-" },
    { type: "number", value: 3 },
  ])

  // Number + interval
  assertTokensEqual(tokenize("10h"), [
    { type: "number", value: 10 },
    { type: "interval", multiplier: intervals.hours.multiplier },
  ])

  assertTokensEqual(tokenize("5min"), [
    { type: "number", value: 5 },
    { type: "interval", multiplier: intervals.minutes.multiplier },
  ])

  // Multiple numbers with intervals
  assertTokensEqual(tokenize("1h2min3s"), [
    { type: "number", value: 1 },
    { type: "interval", multiplier: intervals.hours.multiplier },
    { type: "number", value: 2 },
    { type: "interval", multiplier: intervals.minutes.multiplier },
    { type: "number", value: 3 },
    { type: "interval", multiplier: intervals.seconds.multiplier },
  ])

  // Duration + operator + duration
  assertTokensEqual(tokenize("10:00+5:30"), [
    { type: "duration", value: 10 * intervals.minutes.multiplier },
    { type: "operator", operator: "+" },
    {
      type: "duration",
      value: 5 * intervals.minutes.multiplier + 30 * intervals.seconds.multiplier,
    },
  ])

  // Number + operator + duration
  assertTokensEqual(tokenize("5+10:30"), [
    { type: "number", value: 5 },
    { type: "operator", operator: "+" },
    {
      type: "duration",
      value: 10 * intervals.minutes.multiplier + 30 * intervals.seconds.multiplier,
    },
  ])

  // Complex expression
  assertTokensEqual(tokenize("1h+2min-30s"), [
    { type: "number", value: 1 },
    { type: "interval", multiplier: intervals.hours.multiplier },
    { type: "operator", operator: "+" },
    { type: "number", value: 2 },
    { type: "interval", multiplier: intervals.minutes.multiplier },
    { type: "operator", operator: "-" },
    { type: "number", value: 30 },
    { type: "interval", multiplier: intervals.seconds.multiplier },
  ])
})

test("tokenize handles whitespace between tokens", () => {
  // Whitespace between numbers and operators
  assertTokensEqual(tokenize("10 + 20"), [
    { type: "number", value: 10 },
    { type: "operator", operator: "+" },
    { type: "number", value: 20 },
  ])

  assertTokensEqual(tokenize("5 - 3"), [
    { type: "number", value: 5 },
    { type: "operator", operator: "-" },
    { type: "number", value: 3 },
  ])

  // Whitespace between number and interval
  assertTokensEqual(tokenize("10 h"), [
    { type: "number", value: 10 },
    { type: "interval", multiplier: intervals.hours.multiplier },
  ])

  assertTokensEqual(tokenize("5 min"), [
    { type: "number", value: 5 },
    { type: "interval", multiplier: intervals.minutes.multiplier },
  ])

  // Multiple spaces
  assertTokensEqual(tokenize("1 h + 2 min - 30 s"), [
    { type: "number", value: 1 },
    { type: "interval", multiplier: intervals.hours.multiplier },
    { type: "operator", operator: "+" },
    { type: "number", value: 2 },
    { type: "interval", multiplier: intervals.minutes.multiplier },
    { type: "operator", operator: "-" },
    { type: "number", value: 30 },
    { type: "interval", multiplier: intervals.seconds.multiplier },
  ])

  // Whitespace around duration
  assertTokensEqual(tokenize("10:00 + 5:30"), [
    { type: "duration", value: 10 * intervals.minutes.multiplier },
    { type: "operator", operator: "+" },
    {
      type: "duration",
      value: 5 * intervals.minutes.multiplier + 30 * intervals.seconds.multiplier,
    },
  ])

  // Mixed whitespace types
  assertTokensEqual(tokenize("10\t+\n20"), [
    { type: "number", value: 10 },
    { type: "operator", operator: "+" },
    { type: "number", value: 20 },
  ])
})

test("tokenize handles decimal numbers with operators", () => {
  assertTokensEqual(tokenize("1.5+2.5"), [
    { type: "number", value: 1.5 },
    { type: "operator", operator: "+" },
    { type: "number", value: 2.5 },
  ])

  assertTokensEqual(tokenize("0.5-0.2"), [
    { type: "number", value: 0.5 },
    { type: "operator", operator: "-" },
    { type: "number", value: 0.2 },
  ])

  assertTokensEqual(tokenize("1.5h+2.5min"), [
    { type: "number", value: 1.5 },
    { type: "interval", multiplier: intervals.hours.multiplier },
    { type: "operator", operator: "+" },
    { type: "number", value: 2.5 },
    { type: "interval", multiplier: intervals.minutes.multiplier },
  ])
})

test("tokenize handles scientific notation with operators", () => {
  assertTokensEqual(tokenize("12e3+5e2"), [
    { type: "number", value: 12000 },
    { type: "operator", operator: "+" },
    { type: "number", value: 500 },
  ])

  assertTokensEqual(tokenize("1.5e2-0.5e1"), [
    { type: "number", value: 150 },
    { type: "operator", operator: "-" },
    { type: "number", value: 5 },
  ])
})
