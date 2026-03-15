/**
 * Узел для унарного положительного знака.
 *
 * Представляет применение унарного оператора плюс к выражению.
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
  /** Тип узла - положительный */
  type: "pos"
  /** Операнд */
  operand: ExprNode
}

/**
 * Узел для унарного отрицания.
 *
 * Представляет применение унарного оператора минус к выражению.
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
  /** Тип узла - унарное отрицание */
  type: "neg"
  /** Операнд, к которому применяется отрицание */
  operand: ExprNode
}

/**
 * Узел для бинарного сложения.
 *
 * Представляет сложение двух выражений.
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
  /** Тип узла - сложение */
  type: "sum"
  /** Левый операнд */
  left: ExprNode
  /** Правый операнд */
  right: ExprNode
}

/**
 * Узел для бинарного вычитания.
 *
 * Представляет вычитание одного выражения из другого.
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
  /** Тип узла - вычитание */
  type: "sub"
  /** Левый операнд (уменьшаемое) */
  left: ExprNode
  /** Правый операнд (вычитаемое) */
  right: ExprNode
}

/**
 * Узел для длительности.
 *
 * Представляет значение длительности в миллисекундах.
 * Может быть получено из:
 * - Числа с интервалом: `10h`, `5min`, `30s`
 * - Числа без интервала (считается миллисекундами): `1000`
 * - Длительности в формате времени: `10:30`, `1:30:45`
 *
 * @example
 * ```typescript
 * // "10h"
 * const node1: DurationNode = { type: "duration", value: 36_000_000 }
 *
 * // "1000" (1000 миллисекунд)
 * const node2: DurationNode = { type: "duration", value: 1000 }
 *
 * // "10:30" (10 минут 30 секунд)
 * const node3: DurationNode = { type: "duration", value: 630_000 }
 * ```
 */
export type DurationNode = {
  /** Тип узла - длительность */
  type: "duration"
  /** Значение длительности в миллисекундах */
  value: number
}

/**
 * Узел выражения.
 *
 * Представляет любое выражение в AST: унарные операции, бинарные операции или длительность.
 */
export type ExprNode = PosNode | NegNode | SumNode | SubNode | DurationNode

/**
 * Корневой узел AST.
 *
 * В текущей реализации совпадает с ExprNode, но может быть расширен в будущем
 * для поддержки других типов узлов (например, скобок, функций и т.д.).
 */
export type Node = ExprNode
