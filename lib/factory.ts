import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { defaultFormatterRegistry } from "./formatting/registry.ts"
import type {
  DefaultFormatterRegistry,
  EmptyFormatterOptions,
  Formatter,
  FormatterOptionsOf,
  FormatterRegistry,
} from "./formatting/types.ts"
import { parse } from "./parsing/parsing.ts"

// Types

/**
 * Type of default formatter keys.
 *
 * Includes all keys from the default formatter registry:
 * "short", "long", "iso", "colon", "number".
 */
export type DefaultFormatterKeys = keyof DefaultFormatterRegistry

/**
 * Registry object accepted by {@link createMs}.
 *
 * Each value must be a {@link Formatter}. Option shapes are taken from the
 * actual functions, not from {@link FormatterRegistry}.
 *
 * @template Formatters - Map of formatter keys to formatter functions
 */
export type CreateMsFormatters<Formatters> = {
  [K in keyof Formatters]: Formatter
}

type FormatterKey<Formatters> = Extract<keyof Formatters, string>

/**
 * Options for creating an `ms` function instance.
 *
 * @template Formatters - Registry of formatter functions
 * @template DefaultFormat - Default formatter key when `format` is omitted
 *
 * @property formatters - Registry of formatters for converting milliseconds to strings.
 * @property defaultFormat - Default format for formatting numbers.
 *
 * @example
 * ```typescript
 * const customMs = createMs({
 *   formatters: {
 *     custom: (ms) => `${ms}ms`,
 *     short: formatShort,
 *   },
 *   defaultFormat: "custom",
 * })
 * ```
 */
export type CreateMsOptions<
  Formatters extends CreateMsFormatters<Formatters> = DefaultFormatterRegistry,
  DefaultFormat extends FormatterKey<Formatters> = FormatterKey<Formatters>,
> = FullyUndefinable<{
  formatters: Formatters
  defaultFormat: DefaultFormat
}>

/**
 * Options for formatting milliseconds.
 *
 * `format` selects a formatter. Remaining fields are that formatter's options,
 * inferred from its second parameter. When `K` is omitted, the type is a
 * discriminated union over every key in `Formatters`.
 *
 * @template Formatters - Registry of formatter functions
 * @template K - Formatter key (defaults to every key in `Formatters`)
 *
 * @example
 * ```typescript
 * ms(3600000, { format: "long" }) // "1 hour"
 * ms(3600000, { format: "iso" }) // "PT1H"
 * ms(123.5, { precision: 1 }) // "123.5ms"
 * ```
 */
export type MsFormatOptions<
  Formatters extends CreateMsFormatters<Formatters> = DefaultFormatterRegistry,
  K extends FormatterKey<Formatters> = FormatterKey<Formatters>,
> =
  K extends FormatterKey<Formatters>
    ? FullyUndefinable<{ format: K }> & FormatterOptionsOf<Formatters[K]>
    : never

/**
 * Type of the `ms` function for working with time intervals.
 *
 * The function accepts either a number (milliseconds) for formatting,
 * or a string to parse into milliseconds.
 *
 * Numeric calls take {@link MsFormatOptions} for a single formatter key `K`.
 * `K` defaults to `DefaultFormat`, so omitted `format` uses that formatter's
 * options. Passing `{ format: "iso" }` infers `K` as `"iso"` and drops
 * `precision`.
 *
 * @template Formatters - Registry of formatter functions
 * @template DefaultFormat - Formatter used when `format` is omitted
 *
 * @example
 * ```typescript
 * ms("10h + 5min") // 36300000
 * ms(36300000) // "10h 5m"
 * ms(36300000, { format: "long" }) // "10 hours 5 minutes"
 * ms(123.5, { precision: 1 }) // "123.5ms"
 * ```
 */
export type Ms<
  Formatters extends CreateMsFormatters<Formatters> = DefaultFormatterRegistry,
  DefaultFormat extends FormatterKey<Formatters> = FormatterKey<Formatters>,
> = {
  (input: string, options?: undefined): number
  <K extends FormatterKey<Formatters> = DefaultFormat>(
    input: number,
    options?: MsFormatOptions<Formatters, K>
  ): string
}

// Constants

/**
 * Default format for formatting milliseconds.
 *
 * Uses the "short" format (e.g. "10h 5m").
 */
export const defaultMsFormat = "short"

// Functions

/**
 * Creates an `ms` function instance with default settings.
 *
 * Uses all default formatters and the "short" format.
 *
 * @returns An `ms` function with default settings.
 *
 * @example
 * ```typescript
 * const ms = createMs()
 * ms("10h") // 36000000
 * ms(36000000) // "10h"
 * ```
 */
export function createMs(): Ms<DefaultFormatterRegistry, "short">

/**
 * Creates an `ms` function instance with automatic type inference from the formatters object.
 *
 * Formatter keys and option shapes are inferred from `formatters`. `defaultFormat`
 * is the formatter used when `format` is omitted on a numeric call.
 *
 * @template Formatters - Type of the formatters object.
 * @template DefaultFormat - Default formatter key.
 *
 * @param options - Options for creating an `ms` function instance.
 *
 * @returns An `ms` function with types inferred from the formatters object.
 *
 * @example
 * ```typescript
 * const customMs = createMs({
 *   formatters: {
 *     format1: (ms) => `format1:${ms}`,
 *     format2: (ms) => `format2:${ms}`,
 *   },
 *   defaultFormat: "format1",
 * })
 *
 * customMs(1000, { format: "format1" }) // "format1:1000"
 * customMs(1000, { format: "format2" }) // "format2:1000"
 * ```
 */
export function createMs<
  Formatters extends CreateMsFormatters<Formatters> = DefaultFormatterRegistry,
  DefaultFormat extends FormatterKey<Formatters> = FormatterKey<Formatters>,
>(options: DeepReadonly<CreateMsOptions<Formatters, DefaultFormat>>): Ms<Formatters, DefaultFormat>

export function createMs<
  Formatters extends CreateMsFormatters<Formatters> = DefaultFormatterRegistry,
  DefaultFormat extends FormatterKey<Formatters> = FormatterKey<Formatters>,
>({
  formatters = defaultFormatterRegistry as unknown as Formatters,
  defaultFormat = defaultMsFormat as unknown as DefaultFormat,
}: DeepReadonly<CreateMsOptions<Formatters, DefaultFormat>> = {}): Ms<Formatters, DefaultFormat> {
  const registry = formatters as Formatters

  const ms: Ms<Formatters, DefaultFormat> = ((
    input: number | string,
    options?: MsFormatOptions<Formatters>
  ): number | string => {
    switch (typeof input) {
      case "number": {
        // Validate numeric input
        if (!Number.isFinite(input))
          throw new Error(
            `Invalid number: ${input}. Expected finite number, got ${Number.isNaN(input) ? "NaN" : input === Number.POSITIVE_INFINITY ? "Infinity" : "-Infinity"}`
          )

        const { format: formatKey, ...formatterOptions } = options ?? {}
        const format = (formatKey ?? defaultFormat) as FormatterKey<Formatters>
        const formatter = registry[format]

        if (formatter == null) throw new Error(`Formatter not found: ${format}`)

        return formatter(input, formatterOptions as never)
      }

      case "string":
        return parse(input)

      default:
        throw new Error(`Invalid input type: ${typeof input}`)
    }
  }) as Ms<Formatters, DefaultFormat>

  return ms
}

export type {
  DefaultFormatterRegistry,
  EmptyFormatterOptions,
  Formatter as DurationFormatter,
  FormatterOptionsOf,
  FormatterRegistry,
}
