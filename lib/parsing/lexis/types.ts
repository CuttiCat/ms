import type { Operator } from "./operators.ts"

/**
 * Token location in the source string.
 *
 * Used for error diagnostics and displaying context during parsing.
 */
export type TokenLocation = {
  /** Source string */
  source: string
  /** Start index of the token in the source string */
  index: number
  /** Length of the token in the source string */
  length: number
}

/**
 * Base token type.
 *
 * Represents the basic properties of a token.
 */
export type TokenBase = {
  location?: TokenLocation | undefined
}

/**
 * Operator token.
 *
 * Represents an arithmetic operator in a tokenized string.
 *
 * @example
 * ```typescript
 * const token: OperatorToken = { type: "operator", operator: "+" }
 * ```
 */
export type OperatorToken = TokenBase & {
  /** Token type — operator */
  type: "operator"
  /** Operator value (e.g. "+" or "-") */
  operator: Operator
}

/**
 * Number token.
 *
 * Represents a numeric value in a tokenized string.
 * Supports integers, decimal fractions, and scientific notation.
 *
 * @example
 * ```typescript
 * // Integer
 * const token1: NumberToken = { type: "number", value: 123 }
 *
 * // Decimal number
 * const token2: NumberToken = { type: "number", value: 123.456 }
 *
 * // Scientific notation
 * const token3: NumberToken = { type: "number", value: 12000 } // from "12e3"
 * ```
 */
export type NumberToken = TokenBase & {
  /** Token type — number */
  type: "number"
  /** Numeric value of the token */
  value: number
}

/**
 * Time interval name token.
 *
 * Represents a time unit (year, month, week, day, hour, minute, second, millisecond)
 * in a tokenized string.
 *
 * @example
 * ```typescript
 * const token: IntervalToken = {
 *   type: "interval",
 *   multiplier: intervals.hours.multiplier // 3_600_000 (1 hour in milliseconds)
 * }
 * ```
 */
export type IntervalToken = TokenBase & {
  /** Token type — interval */
  type: "interval"
  /** Interval definition with names and multiplier */
  multiplier: number
}

/**
 * Duration token in time format.
 *
 * Represents a duration in MM:SS or HH:MM:SS format.
 * The value is stored in milliseconds.
 *
 * @example
 * ```typescript
 * // "10:30" (10 minutes 30 seconds)
 * const token1: DurationToken = {
 *   type: "duration",
 *   value: 10 * 60_000 + 30 * 1_000 // 630_000 ms
 * }
 *
 * // "1:30:45" (1 hour 30 minutes 45 seconds)
 * const token2: DurationToken = {
 *   type: "duration",
 *   value: 1 * 3_600_000 + 30 * 60_000 + 45 * 1_000 // 5_445_000 ms
 * }
 * ```
 */
export type DurationToken = TokenBase & {
  /** Token type — duration */
  type: "duration"
  /** Duration value in milliseconds */
  value: number
}

/**
 * Union type of all possible tokens.
 *
 * Used to represent the result of string tokenization.
 *
 * @example
 * ```typescript
 * const tokens: Token[] = [
 *   { type: "number", value: 10 },
 *   { type: "interval", multiplier: intervals.hours.multiplier },
 *   { type: "operator", operator: "+" },
 *   { type: "duration", value: 300_000 }
 * ]
 * ```
 */
export type Token = DurationToken | IntervalToken | NumberToken | OperatorToken

/**
 * Token type (discriminant for determining the specific token type).
 *
 * Used for type checking in switch-case or if-else constructs.
 *
 * @example
 * ```typescript
 * function processToken(token: Token) {
 *   switch (token.type) {
 *     case "number":
 *       return token.value
 *     case "operator":
 *       return token.operator
 *     // ...
 *   }
 * }
 * ```
 */
export type TokenType = Token["type"]
