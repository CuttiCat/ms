import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { defaultFormatterRegistry, type FormatterRegistry } from "./formatting/registry.js"
import { parse } from "./parsing/parsing.js"

// Types

/**
 * Type of default formatter keys.
 *
 * Includes all keys from the default formatter registry:
 * "short", "long", "iso", "colon", "number".
 */
export type DefaultFormatterKeys = keyof typeof defaultFormatterRegistry

/**
 * Options for creating an `ms` function instance.
 *
 * @template FormatterKeys - Type of formatter keys (defaults to DefaultFormatterKeys).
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
export type CreateMsOptions<FormatterKeys extends string = DefaultFormatterKeys> =
  FullyUndefinable<{
    formatters: FormatterRegistry<FormatterKeys>
    defaultFormat: FormatterKeys
  }>

/**
 * Options for formatting milliseconds.
 *
 * @template FormatterKeys - Type of formatter keys (defaults to DefaultFormatterKeys).
 *
 * @property format - Formatter key to use when formatting.
 *
 * @example
 * ```typescript
 * ms(3600000, { format: "long" }) // "1 hour"
 * ms(3600000, { format: "iso" }) // "PT1H"
 * ```
 */
export type MsFormatOptions<FormatterKeys extends string = DefaultFormatterKeys> =
  FullyUndefinable<{
    format: FormatterKeys
  }>

/**
 * Type of the `ms` function for working with time intervals.
 *
 * The function accepts either a number (milliseconds) for formatting,
 * or a string to parse into milliseconds.
 *
 * @template FormatterKeys - Type of formatter keys (defaults to DefaultFormatterKeys).
 *
 * @param input - A number (milliseconds) to format, or a string to parse.
 * @param options - Formatting options (used only for numeric input).
 *
 * @returns If the input is a number, returns a formatted string.
 *          If the input is a string, returns a number (milliseconds).
 *
 * @example
 * ```typescript
 * // Parse a string into milliseconds
 * ms("10h + 5min") // 36300000
 *
 * // Format milliseconds into a string
 * ms(36300000) // "10h 5m"
 * ms(36300000, { format: "long" }) // "10 hours 5 minutes"
 * ```
 */
export type Ms<FormatterKeys extends string = DefaultFormatterKeys> = <T extends number | string>(
  input: T,
  options?: T extends number ? MsFormatOptions<FormatterKeys> : undefined
) => T extends number ? string : number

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
export function createMs(): Ms

/**
 * Creates an `ms` function instance with the specified options.
 *
 * @template FormatterKeys - Type of formatter keys.
 *
 * @param options - Options for creating an `ms` function instance.
 *
 * @returns An `ms` function with custom settings.
 *
 * @example
 * ```typescript
 * const customMs = createMs({
 *   formatters: {
 *     custom: (ms) => `${ms}ms`,
 *   },
 *   defaultFormat: "custom",
 * })
 *
 * customMs(1000) // "1000ms"
 * ```
 */
export function createMs<FormatterKeys extends string = DefaultFormatterKeys>(
  options: DeepReadonly<CreateMsOptions<FormatterKeys>>
): Ms<FormatterKeys>

/**
 * Creates an `ms` function instance with automatic type inference from the formatters object.
 *
 * Formatter key types are automatically inferred from the provided `formatters` object.
 *
 * @template Formatters - Type of the formatters object (defaults to defaultFormatterRegistry).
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
 * // TypeScript automatically infers "format1" | "format2"
 * customMs(1000, { format: "format1" }) // "format1:1000"
 * customMs(1000, { format: "format2" }) // "format2:1000"
 * ```
 */
export function createMs<
  Formatters extends FormatterRegistry<string> = typeof defaultFormatterRegistry,
>(
  options?: DeepReadonly<{
    formatters?: Formatters
    defaultFormat?: keyof Formatters & string
  }>
): Ms<Extract<keyof Formatters, string>>

export function createMs<
  Formatters extends FormatterRegistry<string> = typeof defaultFormatterRegistry,
>({
  formatters = defaultFormatterRegistry as unknown as Formatters,
  defaultFormat = defaultMsFormat,
}: DeepReadonly<{
  formatters?: Formatters
  defaultFormat?: keyof Formatters & string
}> = {}): Ms<Extract<keyof Formatters, string>> {
  type FormatterKeys = Extract<keyof Formatters, string>

  return <T extends number | string>(
    input: T,
    options?: T extends number ? MsFormatOptions<FormatterKeys> : undefined
  ): T extends number ? string : number => {
    switch (typeof input) {
      case "number": {
        // Validate numeric input
        if (!Number.isFinite(input))
          throw new Error(
            `Invalid number: ${input}. Expected finite number, got ${Number.isNaN(input) ? "NaN" : input === Number.POSITIVE_INFINITY ? "Infinity" : "-Infinity"}`
          )

        const format = (options?.format ?? defaultFormat) as FormatterKeys
        const formatter = formatters[format]

        if (formatter == null) throw new Error(`Formatter not found: ${format}`)

        return formatter(input) as T extends number ? string : number
      }

      case "string":
        return parse(input) as T extends number ? string : number

      default:
        throw new Error(`Invalid input type: ${typeof input}`)
    }
  }
}
