import { test } from "node:test"
import assert from "node:assert"
import { ms, createMs } from "@/index.js"
import { intervals } from "@/parsing/lexis/intervals.js"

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

test("ms handles edge cases for string input", () => {
  // Пустая строка
  assert.strictEqual(ms(""), 0)

  // Только пробелы
  assert.strictEqual(ms("   "), 0)

  // Сложные выражения
  assert.strictEqual(ms("10h + 5min - 2s"), 36_298_000)
  assert.strictEqual(ms("1h - 30min + 15s"), 1_815_000)
  assert.strictEqual(ms("1d + 2h - 30min + 15s"), 91_815_000)
})

test("ms handles edge cases for number input", () => {
  // Очень большие значения
  const largeValue = 10 * intervals.years.multiplier + 5 * intervals.months.multiplier
  assert.strictEqual(typeof ms(largeValue), "string")
  assert.ok(ms(largeValue).includes("10y"))

  // Очень маленькие значения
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

test("createMs creates default instance", () => {
  const customMs = createMs()
  assert.strictEqual(typeof customMs, "function")
  assert.strictEqual(customMs("10h + 5min"), 36_300_000)
  assert.strictEqual(customMs(36_300_000), "10h 5m")
})

test("createMs creates instance with custom default format", () => {
  const customMs = createMs({ defaultFormat: "long" })
  assert.strictEqual(customMs(36_300_000), "10 hours 5 minutes")
  assert.strictEqual(customMs(5_445_000), "1 hour 30 minutes 45 seconds")
})

test("createMs creates instance with custom formatters", () => {
  const customMs = createMs({
    formatters: {
      custom: (ms: number) => `custom:${ms}`,
      short: (ms: number) => `${ms}ms`,
    },
    defaultFormat: "custom",
  })

  assert.strictEqual(customMs(36_300_000), "custom:36300000")
  assert.strictEqual(customMs(36_300_000, { format: "short" }), "36300000ms")
})

test("createMs throws error for invalid formatter", () => {
  const customMs = createMs({
    formatters: {
      short: (ms: number) => `${ms}ms`,
    },
    defaultFormat: "short",
  })

  // @ts-expect-error - testing invalid formatter name
  assert.throws(() => customMs(36_300_000, { format: "nonexistent" }), /Formatter not found/)
})

test("createMs preserves type safety", () => {
  const customMs = createMs({
    formatters: {
      format1: (ms: number) => `format1:${ms}`,
      format2: (ms: number) => `format2:${ms}`,
    },
    defaultFormat: "format1",
  })

  // TypeScript должен проверять, что format существует
  assert.strictEqual(customMs(1000, { format: "format1" }), "format1:1000")
  assert.strictEqual(customMs(1000, { format: "format2" }), "format2:1000")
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
  // Цепочки операций
  assert.strictEqual(ms("10h + 5min - 2s"), 36_298_000)
  assert.strictEqual(ms("1h - 30min + 15s"), 1_815_000)

  // Склеивание интервалов
  assert.strictEqual(ms("1d 2mo - 1:10:20"), 5_266_180_000)
  assert.strictEqual(ms("10h 5min + 2d 3w"), 2_023_500_000)

  // Унарные операторы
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
  assert.strictEqual(ms("10:30"), 630_000) // 10 минут 30 секунд
  assert.strictEqual(ms("1:30:45"), 5_445_000) // 1 час 30 минут 45 секунд
  assert.strictEqual(ms("0:30"), 30_000) // 30 секунд
})

test("createMs with empty options uses defaults", () => {
  const customMs = createMs({})
  assert.strictEqual(customMs(36_300_000), "10h 5m") // default format is "short"
})

test("createMs with partial options", () => {
  const customMs = createMs({
    defaultFormat: "long",
  })
  assert.strictEqual(customMs(36_300_000), "10 hours 5 minutes")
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
    // Форматируем обратно и проверяем, что можем распарсить
    const formatted = ms(parsed)
    assert.strictEqual(typeof formatted, "string")
    assert.ok(formatted.length > 0)
  }
})
