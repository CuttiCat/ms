import type { DeepReadonly } from "@cutticat/types"
import type { Node } from "./syntax/types.js"

/**
 * Evaluates an AST (abstract syntax tree) value in milliseconds.
 *
 * Recursively traverses the tree and computes the final duration value.
 * Supports all node types: durations, unary operations (plus, minus),
 * and binary operations (addition, subtraction).
 *
 * @param node - Root AST node to evaluate
 * @returns Duration value in milliseconds
 *
 * @example
 * ```typescript
 * // Simple duration
 * compute({ type: "duration", value: 1000 }) // 1000
 *
 * // Unary negation
 * compute({
 *   type: "neg",
 *   operand: { type: "duration", value: 300_000 }
 * }) // -300_000
 *
 * // Binary addition
 * compute({
 *   type: "sum",
 *   left: { type: "duration", value: 36_000_000 },
 *   right: { type: "duration", value: 300_000 }
 * }) // 36_300_000
 * ```
 */
export function compute(node: DeepReadonly<Node>): number {
  switch (node.type) {
    case "duration":
      return node.value

    case "pos":
      return compute(node.operand)

    case "neg":
      return -compute(node.operand)

    case "sum":
      return compute(node.left) + compute(node.right)

    case "sub":
      return compute(node.left) - compute(node.right)
  }
}
