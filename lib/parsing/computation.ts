import type { DeepReadonly } from "@cutticat/types"
import type { Node } from "./syntax/types.js"

/**
 * Вычисляет значение AST (абстрактного синтаксического дерева) в миллисекундах.
 *
 * Рекурсивно обходит дерево и вычисляет итоговое значение длительности.
 * Поддерживает все типы узлов: длительности, унарные операции (плюс, минус),
 * бинарные операции (сложение, вычитание).
 *
 * @param node - Корневой узел AST для вычисления
 * @returns Значение длительности в миллисекундах
 *
 * @example
 * ```typescript
 * // Простая длительность
 * compute({ type: "duration", value: 1000 }) // 1000
 *
 * // Унарное отрицание
 * compute({
 *   type: "neg",
 *   operand: { type: "duration", value: 300_000 }
 * }) // -300_000
 *
 * // Бинарное сложение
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
