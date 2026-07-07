/**
 * Node for unary positive sign.
 *
 * Represents applying a unary plus operator to an expression.
 *
 * @example
 * ```typescript
 * // "+5min"
 * const node: PosNode = {
 *   type: "pos",
 *   operand: { type: "duration", value: 300_000 }
 * }
 * ```
 */
export type PosNode = {
  /** Node type — positive */
  type: "pos"
  /** Operand */
  operand: ExprNode
}

/**
 * Node for unary negation.
 *
 * Represents applying a unary minus operator to an expression.
 *
 * @example
 * ```typescript
 * // "-5min"
 * const node: NegNode = {
 *   type: "neg",
 *   operand: { type: "duration", value: 300_000 }
 * }
 * ```
 */
export type NegNode = {
  /** Node type — unary negation */
  type: "neg"
  /** Operand to which negation is applied */
  operand: ExprNode
}

/**
 * Node for binary addition.
 *
 * Represents adding two expressions.
 *
 * @example
 * ```typescript
 * // "10h + 5min"
 * const node: SumNode = {
 *   type: "sum",
 *   left: { type: "duration", value: 36_000_000 },
 *   right: { type: "duration", value: 300_000 }
 * }
 * ```
 */
export type SumNode = {
  /** Node type — addition */
  type: "sum"
  /** Left operand */
  left: ExprNode
  /** Right operand */
  right: ExprNode
}

/**
 * Node for binary subtraction.
 *
 * Represents subtracting one expression from another.
 *
 * @example
 * ```typescript
 * // "10h - 5min"
 * const node: SubNode = {
 *   type: "sub",
 *   left: { type: "duration", value: 36_000_000 },
 *   right: { type: "duration", value: 300_000 }
 * }
 * ```
 */
export type SubNode = {
  /** Node type — subtraction */
  type: "sub"
  /** Left operand (minuend) */
  left: ExprNode
  /** Right operand (subtrahend) */
  right: ExprNode
}

/**
 * Node for a duration.
 *
 * Represents a duration value in milliseconds.
 * May be obtained from:
 * - A number with an interval: `10h`, `5min`, `30s`
 * - A number without an interval (treated as milliseconds): `1000`
 * - A duration in time format: `10:30`, `1:30:45`
 *
 * @example
 * ```typescript
 * // "10h"
 * const node1: DurationNode = { type: "duration", value: 36_000_000 }
 *
 * // "1000" (1000 milliseconds)
 * const node2: DurationNode = { type: "duration", value: 1000 }
 *
 * // "10:30" (10 minutes 30 seconds)
 * const node3: DurationNode = { type: "duration", value: 630_000 }
 * ```
 */
export type DurationNode = {
  /** Node type — duration */
  type: "duration"
  /** Duration value in milliseconds */
  value: number
}

/**
 * Expression node.
 *
 * Represents any expression in the AST: unary operations, binary operations, or a duration.
 */
export type ExprNode = PosNode | NegNode | SumNode | SubNode | DurationNode

/**
 * Root AST node.
 *
 * In the current implementation, equivalent to ExprNode, but may be extended in the future
 * to support other node types (e.g. parentheses, functions, etc.).
 */
export type Node = ExprNode
