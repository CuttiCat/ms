import type { DeepReadonly } from "@cutticat/types"
import type { Token } from "../lexis/types.js"
import type { DurationNode, ExprNode, Node } from "./types.js"

/**
 * Парсер для преобразования последовательности токенов в AST (абстрактное синтаксическое дерево).
 *
 * Поддерживает:
 * - Бинарные операции сложения и вычитания (цепочки операций неограниченной длины)
 * - Унарные операции плюс (создает PosNode) и минус (создает NegNode)
 * - Числа с интервалами (умножаются на multiplier интервала)
 * - Числа без интервалов (интерпретируются как миллисекунды)
 * - Длительности в формате времени (MM:SS или HH:MM:SS)
 * - Несколько длительностей подряд без операторов (суммируются)
 *
 * @param tokens - Массив токенов для парсинга
 * @returns Корневой узел AST
 * @throws {Error} Если последовательность токенов некорректна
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
 * // "1000" (1000 миллисекунд)
 * const tokens4 = tokenize("1000")
 * const ast4 = analyze(tokens4)
 * // { type: "duration", value: 1000 }
 *
 * // "10h 5min" (несколько длительностей подряд суммируются)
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

  // Проверяем, что все токены были обработаны
  if (index < tokens.length) throwUnexpectedTokenOrEnd(tokens[index])

  return result

  // ============================================================================
  // Parsing functions
  // ============================================================================

  /**
   * Парсит выражение: терм [оператор терм]*
   *
   * Выражение может содержать цепочку бинарных операторов (сложение или вычитание)
   * неограниченной длины. Операции выполняются слева направо (левоассоциативно).
   * Если операторов нет, возвращает терм как есть.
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
   * Парсит терм: [унарный_знак] длительность [длительность ...]
   *
   * Терм может начинаться с унарного знака (плюс или минус).
   * После знака может следовать одна или несколько длительностей подряд
   * (без операторов между ними), которые суммируются.
   */
  function parseTerm(): ExprNode {
    const sign = tryParseSign()

    let node: ExprNode | undefined

    // Парсим одну или несколько длительностей подряд (суммируем их)
    while (true) {
      const duration = tryParseDuration()
      if (duration == null) break
      node = node != null ? { type: "sum", left: node, right: duration } : duration
    }

    if (node == null) throwUnexpectedTokenOrEnd(tokens[index])

    // Применяем унарный знак, если он был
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
   * Пытается распарсить унарный знак (плюс или минус).
   *
   * Если текущий токен является оператором "+" или "-", увеличивает индекс
   * и возвращает соответствующий знак. Иначе возвращает undefined.
   *
   * @returns 1 для "+", -1 для "-", или undefined если знака нет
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
   * Пытается распарсить длительность из текущей позиции.
   *
   * Поддерживает два формата:
   * 1. Готовый duration токен (например, "10:30")
   * 2. Число с опциональным интервалом (например, "10h" или "1000")
   *
   * Если длительность не найдена, возвращает undefined и не изменяет индекс.
   *
   * @returns Узел DurationNode или undefined если длительность не найдена
   */
  function tryParseDuration(): DurationNode | undefined {
    let token = tokens[index]

    if (token == null) return undefined

    switch (token.type) {
      case "duration":
        // Готовая длительность (например, "10:30")
        ++index
        return { type: "duration", value: token.value }

      case "number": {
        // Число с опциональным интервалом
        let value = token.value

        token = tokens[++index]

        // Если следующий токен - интервал, умножаем значение на его множитель
        if (token != null && token.type === "interval") {
          value *= token.multiplier
          ++index
        }
        // Иначе число интерпретируется как миллисекунды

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
   * Выбрасывает ошибку о неожиданном токене или конце последовательности.
   *
   * Если токен передан, вызывает throwUnexpectedToken, иначе throwUnexpectedEnd.
   */
  function throwUnexpectedTokenOrEnd(token?: DeepReadonly<Token> | undefined): never {
    if (token == null) throwUnexpectedEnd()
    else throwUnexpectedToken(token)
  }

  /**
   * Выбрасывает ошибку о неожиданном токене.
   *
   * Формирует сообщение об ошибке, включая тип токена и его значение
   * (если доступна информация о местоположении).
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
   * Выбрасывает ошибку о неожиданном конце последовательности токенов.
   *
   * Используется когда парсер ожидает токен, но последовательность закончилась.
   */
  function throwUnexpectedEnd(): never {
    throw new Error("Unexpected end of tokens while parsing duration")
  }
}
