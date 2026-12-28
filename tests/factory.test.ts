import assert from "node:assert/strict"
import { test } from "node:test"
import {
  createMs,
  type EmptyFormatterOptions,
  type FormatterOptionsOf,
  type MsFormatOptions,
} from "#/factory.ts"
import type { FormatShortOptions } from "#/formatting/formatters/short.ts"
import type { DefaultFormatterRegistry } from "#/formatting/types.ts"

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

  // TypeScript should verify that format exists
  assert.strictEqual(customMs(1000, { format: "format1" }), "format1:1000")
  assert.strictEqual(customMs(1000, { format: "format2" }), "format2:1000")
})

test("createMs forwards options to formatters without the format key", () => {
  const customMs = createMs({
    formatters: {
      inspect: (_ms: number, options?: { precision?: number }) => JSON.stringify(options ?? {}),
    },
    defaultFormat: "inspect",
  })

  assert.strictEqual(customMs(1, { format: "inspect", precision: 2 }), '{"precision":2}')
  assert.strictEqual(customMs(1), "{}")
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

test("createMs types options per formatter", () => {
  const isoMs = createMs({ defaultFormat: "iso" })
  assert.strictEqual(isoMs(3_600_000), "PT1H")
  // @ts-expect-error — iso has no precision
  isoMs(123.5, { precision: 1 })

  const labeled = createMs({
    formatters: {
      labeled: (n: number, options?: { unit?: string | undefined }) =>
        `${n}${options?.unit ?? "ms"}`,
    },
    defaultFormat: "labeled",
  })

  assert.strictEqual(labeled(100, { unit: "ms" }), "100ms")
  // @ts-expect-error — labeled does not take precision
  labeled(100, { precision: 1 })
})

export type FactoryTypeCases = [
  Expect<FormatterOptionsOf<DefaultFormatterRegistry["short"]>, FormatShortOptions>,
  Expect<FormatterOptionsOf<DefaultFormatterRegistry["iso"]>, EmptyFormatterOptions>,
  Expect<MsFormatOptions<DefaultFormatterRegistry, "short">["precision"], number | undefined>,
]

type Expect<Actual extends Expected, Expected> = Actual
