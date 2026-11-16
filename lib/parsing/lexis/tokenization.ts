import { intervals } from "./intervals.ts"
import { operators, type Operator } from "./operators.ts"
import type { Token, TokenLocation } from "./types.ts"

/**
 * Regular expression for parsing numbers.
 * Supports:
 * - Integers: `123`
 * - Decimal fractions: `123.456`, `.42`
 * - Scientific notation: `12e3`, `12e+3`, `12e-3`, `1.5e2`
 */
const rawNumberPattern = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e(?:\\+|-)?\\d+)?"
const numberPatternName = "number"
const numberPattern = `(?<${numberPatternName}>${rawNumberPattern})`

/**
 * Regular expression for parsing interval names.
 * Uses negative lookbehind/lookahead to prevent partial matches
 * (e.g. so "ms" does not match inside "milliseconds").
 */
const rawIntervalNamePattern = Object.values(intervals)
  .flatMap(interval => interval.names)
  .map(name => `(?:(?<![a-z])${name}(?![a-z]))`)
  .join("|")
const intervalNamePatternName = "intervalName"
const intervalNamePattern = `(?<${intervalNamePatternName}>${rawIntervalNamePattern})`

/**
 * Regular expression for parsing operators.
 * Supports: `+`, `-`
 */
const rawOperatorPattern = `[${operators.map(op => `\\${op}`).join("")}]`
const operatorPatternName = "operator"
const operatorPattern = `(?<${operatorPatternName}>${rawOperatorPattern})`

/**
 * Regular expression for parsing durations in time format.
 * Supports formats:
 * - MM:SS: `10:30` (10 minutes 30 seconds)
 * - HH:MM:SS: `1:30:45` (1 hour 30 minutes 45 seconds)
 * - With decimal fractions: `1.5:2.5:3.5`
 */
const rawDurationPattern = `${rawNumberPattern}:${rawNumberPattern}(?::${rawNumberPattern})?`
const durationPatternName = "duration"
const durationPattern = `(?<${durationPatternName}>${rawDurationPattern})`

/**
 * Regular expression for parsing whitespace characters.
 * Whitespace is ignored in the tokenization result.
 */
const rawWhitespacePattern = "\\s+"
const whitespacePatternName = "whitespace"
const whitespacePattern = `(?<${whitespacePatternName}>${rawWhitespacePattern})`

/**
 * Combined regular expression for all token types.
 * Order matters: more specific patterns (duration) must come first
 * to avoid incorrect recognition (e.g. "10:00" should be
 * duration, not number + operator + number).
 */
const pattern = [
  durationPattern,
  numberPattern,
  intervalNamePattern,
  operatorPattern,
  whitespacePattern,
].join("|")

/**
 * Compiled regular expression with flags:
 * - `i`: case-insensitive
 * - `y`: sticky (search starts at lastIndex position)
 */
const regex = new RegExp(pattern, "iy")

/**
 * Tokenizes an input string, splitting it into a sequence of tokens.
 *
 * Uses an iterative approach with a sticky regex to parse the string
 * sequentially from left to right. Each found token is added to the result
 * array; whitespace characters are ignored.
 *
 * @param input - Input string to tokenize
 * @returns Array of tokens representing the structured content of the string
 * @throws {Error} If an unexpected character or token is found in the string
 *
 * @example
 * ```typescript
 * // Simple tokens
 * tokenize("10") // [{ type: "number", value: 10 }]
 * tokenize("h") // [{ type: "interval", multiplier: intervals.hours.multiplier }]
 * tokenize("+") // [{ type: "operator", operator: "+" }]
 *
 * // Token combinations
 * tokenize("10h") // [{ type: "number", value: 10 }, { type: "interval", multiplier: intervals.hours.multiplier }]
 * tokenize("10 + 20") // [{ type: "number", value: 10 }, { type: "operator", operator: "+" }, { type: "number", value: 20 }]
 *
 * // Duration
 * tokenize("10:30") // [{ type: "duration", value: 630_000 }] // 10 minutes 30 seconds
 * tokenize("1:30:45") // [{ type: "duration", value: 5_445_000 }] // 1 hour 30 minutes 45 seconds
 *
 * // Complex expressions
 * tokenize("1h + 2min - 30s")
 * // [
 * //   { type: "number", value: 1 }, { type: "interval", multiplier: intervals.hours.multiplier },
 * //   { type: "operator", operator: "+" },
 * //   { type: "number", value: 2 }, { type: "interval", multiplier: intervals.minutes.multiplier },
 * //   { type: "operator", operator: "-" },
 * //   { type: "number", value: 30 }, { type: "interval", multiplier: intervals.seconds.multiplier }
 * // ]
 * ```
 */
export function tokenize(input: string): Token[] {
  const tokens: Token[] = []
  let index = 0

  // Iteratively parse the string from left to right
  while (index < input.length) {
    // Set the starting position for the sticky regex
    regex.lastIndex = index

    const match = regex.exec(input)

    // Verify that a match was found and starts at the current position
    if (!match || match.index !== index)
      throw new Error(`Unexpected token at position ${index}: "${input.slice(index)}"`)

    const groups = match.groups ?? {}

    // Process the found token
    for (const [key, value] of Object.entries(groups)) {
      if (value == null) continue

      switch (key) {
        case operatorPatternName:
          tokens.push({
            location: getLocation(match),
            type: "operator",
            operator: value as Operator,
          })
          break

        case numberPatternName: {
          const numValue = Number(value)

          // Validate the number (regex should guarantee this, but check just in case)
          if (Number.isNaN(numValue)) throw new Error(`Invalid number: ${value}`)

          tokens.push({
            location: getLocation(match),
            type: "number",
            value: numValue,
          })

          break
        }

        case intervalNamePatternName: {
          // Find the matching interval by name
          // Order in intervals matters for resolving conflicts (e.g. "m" for months and minutes)
          // Uses find() with first match, so more specific intervals must come first
          const interval = Object.values(intervals).find(i => i.names.includes(value))

          if (interval == null) {
            // This should not happen, as the regex already validated the name
            // But we add a check for better error diagnostics
            throw new Error(`Interval not found for name: ${value}`)
          }

          tokens.push({
            location: getLocation(match),
            type: "interval",
            multiplier: interval.multiplier,
          })

          break
        }

        case durationPatternName: {
          // Parse duration in MM:SS or HH:MM:SS format
          const splittedValue = value.split(":").map(Number)

          // Verify that all values are valid (not NaN)
          if (splittedValue.some(v => Number.isNaN(v)))
            throw new Error(`Invalid duration format: ${value}`)

          // If 3 parts — HH:MM:SS, otherwise MM:SS (add 0 for hours)
          const [hours = 0, minutes = 0, seconds = 0] =
            splittedValue.length === 3 ? splittedValue : [0, ...splittedValue]

          // Convert to milliseconds using multipliers from intervals
          const parsedValue =
            hours * intervals.hours.multiplier +
            minutes * intervals.minutes.multiplier +
            seconds * intervals.seconds.multiplier

          tokens.push({
            location: getLocation(match),
            type: "duration",
            value: parsedValue,
          })

          break
        }

        case whitespacePatternName:
          // Whitespace is ignored
          break

        default:
          throw new Error(`Invalid token group: ${key}`)
      }

      // Process only the first matched group
      break
    }

    // Move to the next position after the processed token
    index += match[0].length
  }

  return tokens

  /**
   * Creates a token location object in the source string.
   *
   * @param match - Regular expression match result
   * @returns TokenLocation object with token location information
   */
  function getLocation(match: RegExpMatchArray): TokenLocation {
    return {
      source: input,
      index,
      length: match[0].length,
    }
  }
}
