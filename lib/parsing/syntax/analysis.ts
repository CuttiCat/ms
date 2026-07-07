import type { DeepReadonly } from "@cutticat/types"
import type { Token } from "../lexis/types.js"
import type { DurationNode, ExprNode, Node } from "./types.js"

/**
 * Parser for converting a token sequence into an AST (abstract syntax tree).
 *
 * Supports:
 * - Binary addition and subtraction operations (chains of unlimited length)
 * - Unary plus (creates PosNode) and minus (creates NegNode) operations
 * - Numbers with intervals (multiplied by the interval multiplier)
 * - Numbers without intervals (interpreted as milliseconds)
 * - Durations in time format (MM:SS or HH:MM:SS)
 * - Multiple consecutive durations without operators (summed)
 *
 * @param tokens - Array of tokens to parse
 * @returns Root AST node
 * @throws {Error} If the token sequence is invalid
 *
 * @example
 * ```typescript
 * import { tokenize } from "../lexis/tokenization.js"
 * import { analyze } from "./analysis.js"
 *
 * // "10h + 5min"
 * const tokens1 = tokenize("10h + 5min")
 * const ast1 = analyze(tokens1)
 * // { type: "sum", left: { type: "duration", value: 36_000_000 }, right: { type: "duration", value: 300_000 } }
 *
 * // "-5min"
 * const tokens2 = tokenize("-5min")
 * const ast2 = analyze(tokens2)
 * // { type: "neg", operand: { type: "duration", value: 300_000 } }
 *
 * // "+5min"
 * const tokens3 = tokenize("+5min")
 * const ast3 = analyze(tokens3)
 * // { type: "pos", operand: { type: "duration", value: 300_000 } }
 *
 * // "1000" (1000 milliseconds)
 * const tokens4 = tokenize("1000")
 * const ast4 = analyze(tokens4)
 * // { type: "duration", value: 1000 }
 *
 * // "10h 5min" (multiple consecutive durations are summed)
 * const tokens5 = tokenize("10h 5min")
 * const ast5 = analyze(tokens5)
 * // { type: "sum", left: { type: "duration", value: 36_000_000 }, right: { type: "duration", value: 300_000 } }
 * ```
 */
export function analyze(tokens: DeepReadonly<Token[]>): Node {
  if (tokens.length === 0)
    return {
      type: "duration",
      value: 0,
    }

  let index = 0

  const result = parseExpression()

  // Verify that all tokens were consumed
  if (index < tokens.length) throwUnexpectedTokenOrEnd(tokens[index])

  return result

  // ============================================================================
  // Parsing functions
  // ============================================================================

  /**
   * Parses an expression: term [operator term]*
   *
   * An expression may contain a chain of binary operators (addition or subtraction)
   * of unlimited length. Operations are evaluated left to right (left-associative).
   * If there are no operators, returns the term as-is.
   */
  function parseExpression(): ExprNode {
    let node = parseTerm()

    while (true) {
      const sign = tryParseSign()

      if (sign == null) break

      switch (sign) {
        case 1:
          node = { type: "sum", left: node, right: parseTerm() }
          continue

        case -1:
          node = { type: "sub", left: node, right: parseTerm() }
          continue

        default:
          break
      }
    }

    return node
  }

  /**
   * Parses a term: [unary_sign] duration [duration ...]
   *
   * A term may start with a unary sign (plus or minus).
   * After the sign, one or more consecutive durations may follow
   * (without operators between them), which are summed.
   */
  function parseTerm(): ExprNode {
    const sign = tryParseSign()

    let node: ExprNode | undefined

    // Parse one or more consecutive durations (sum them)
    while (true) {
      const duration = tryParseDuration()
      if (duration == null) break
      node = node != null ? { type: "sum", left: node, right: duration } : duration
    }

    if (node == null) throwUnexpectedTokenOrEnd(tokens[index])

    // Apply unary sign if present
    switch (sign) {
      case 1:
        return { type: "pos", operand: node }

      case -1:
        return { type: "neg", operand: node }

      default:
        return node
    }
  }

  /**
   * Attempts to parse a unary sign (plus or minus).
   *
   * If the current token is a "+" or "-" operator, increments the index
   * and returns the corresponding sign. Otherwise returns undefined.
   *
   * @returns 1 for "+", -1 for "-", or undefined if no sign is present
   */
  function tryParseSign(): -1 | 1 | undefined {
    const token = tokens[index]

    if (token?.type !== "operator") return undefined

    switch (token.operator) {
      case "+":
        ++index
        return 1

      case "-":
        ++index
        return -1

      default:
        token.operator satisfies never
        return undefined
    }
  }

  /**
   * Attempts to parse a duration from the current position.
   *
   * Supports two formats:
   * 1. A ready-made duration token (e.g. "10:30")
   * 2. A number with an optional interval (e.g. "10h" or "1000")
   *
   * If no duration is found, returns undefined without changing the index.
   *
   * @returns A DurationNode, or undefined if no duration was found
   */
  function tryParseDuration(): DurationNode | undefined {
    let token = tokens[index]

    if (token == null) return undefined

    switch (token.type) {
      case "duration":
        // Ready-made duration (e.g. "10:30")
        ++index
        return { type: "duration", value: token.value }

      case "number": {
        // Number with optional interval
        let value = token.value

        token = tokens[++index]

        // If the next token is an interval, multiply the value by its multiplier
        if (token != null && token.type === "interval") {
          value *= token.multiplier
          ++index
        }
        // Otherwise the number is interpreted as milliseconds

        return { type: "duration", value }
      }

      default:
        return undefined
    }
  }

  // ============================================================================
  // Error handling functions
  // ============================================================================

  /**
   * Throws an error for an unexpected token or end of sequence.
   *
   * If a token is provided, calls throwUnexpectedToken; otherwise throwUnexpectedEnd.
   */
  function throwUnexpectedTokenOrEnd(token?: DeepReadonly<Token> | undefined): never {
    if (token == null) throwUnexpectedEnd()
    else throwUnexpectedToken(token)
  }

  /**
   * Throws an error for an unexpected token.
   *
   * Builds an error message including the token type and its value
   * (if location information is available).
   */
  function throwUnexpectedToken(token: DeepReadonly<Token>): never {
    let tokenString = `<${token.type}>`

    if (token.location != null)
      tokenString += ` (${JSON.stringify(
        token.location.source.slice(
          token.location.index,
          token.location.index + token.location.length
        )
      )})`

    throw new Error(`Unexpected token: ${tokenString}`)
  }

  /**
   * Throws an error for an unexpected end of the token sequence.
   *
   * Used when the parser expects a token but the sequence has ended.
   */
  function throwUnexpectedEnd(): never {
    throw new Error("Unexpected end of tokens while parsing duration")
  }
}
