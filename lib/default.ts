import { createMs, type Ms } from "./factory.ts"
import type { DefaultFormatterRegistry } from "./formatting/types.ts"

/**
 * Default function for working with time intervals.
 *
 * Provides a convenient API for:
 * - Parsing string time interval representations into milliseconds
 * - Formatting milliseconds into various string formats
 *
 * **String parsing:**
 * - Supports intervals: `y`, `yr`, `yrs`, `mo`, `mos`, `w`, `wk`, `wks`, `d`, `h`, `hr`, `hrs`, `m`, `min`, `mins`, `s`, `sec`, `secs`, `ms`, `msec`, `msecs`
 * - Supports operations: addition (`+`), subtraction (`-`), unary plus/minus
 * - Supports duration formats: `MM:SS`, `HH:MM:SS`
 * - Numbers without an interval are interpreted as milliseconds
 *
 * **Number formatting:**
 * - Uses the "short" format by default (e.g. "10h 5m")
 * - Available formats: "short", "long", "iso", "colon", "number"
 * - Extra options besides `format` are forwarded to the formatter (`precision` for `short`)
 *
 * @param input - A number (milliseconds) to format, or a string to parse.
 * @param options - Formatting options (used only for numeric input).
 *
 * @returns If the input is a number, returns a formatted string.
 *          If the input is a string, returns a number (milliseconds).
 *
 * @throws {Error} If the provided number is not finite (NaN, Infinity, -Infinity).
 * @throws {Error} If `precision` is not a non-negative integer.
 * @throws {Error} If the specified formatter is not found in the registry.
 * @throws {Error} If the input type is neither a number nor a string.
 * @throws {Error} If the string cannot be parsed (unexpected token, unexpected end of string).
 *
 * @example
 * ```typescript
 * import { ms } from "@cutticat/ms"
 *
 * // Parse strings into milliseconds
 * ms("10h + 5min") // 36300000
 * ms("1:30:45") // 5445000
 * ms("1d 2mo - 1:10:20") // 5266180000
 * ms("-5min") // -300000
 *
 * // Format milliseconds into strings
 * ms(36300000) // "10h 5m"
 * ms(36300000, { format: "long" }) // "10 hours 5 minutes"
 * ms(36300000, { format: "iso" }) // "PT10H5M"
 * ms(36300000, { format: "colon" }) // "10:05:00"
 * ms(36300000, { format: "number" }) // "36300000"
 * ms(123.5, { precision: 1 }) // "123.5ms"
 * ```
 */
export const ms: Ms<DefaultFormatterRegistry, "short"> = createMs()
