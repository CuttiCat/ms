import { tokenize } from "./lexis/tokenization.ts"
import { analyze } from "./syntax/analysis.ts"
import { compute } from "./computation.ts"

/**
 * Parses a string with time intervals and computes the result in milliseconds.
 *
 * Performs the full parsing pipeline:
 * 1. Tokenize the input string
 * 2. Build an AST (abstract syntax tree)
 * 3. Evaluate the result
 *
 * @param input - Input string to parse (e.g. "10h + 5min", "1:30:45", "-5min")
 * @returns Duration value in milliseconds
 * @throws {Error} If the input string is invalid or contains unexpected tokens
 *
 * @example
 * ```typescript
 * parse("10h + 5min") // 36_300_000 (10 hours + 5 minutes in milliseconds)
 * parse("1:30:45") // 5_445_000 (1 hour 30 minutes 45 seconds)
 * parse("-5min") // -300_000 (negative 5 minutes)
 * parse("1000") // 1000 (1000 milliseconds)
 * ```
 */
export function parse(input: string): number {
  const tokens = tokenize(input)
  const ast = analyze(tokens)

  return compute(ast)
}
