import type { Operator } from "./operators.js"

/**
 * Местоположение токена в исходной строке.
 *
 * Используется для диагностики ошибок и отображения контекста при парсинге.
 */
export type TokenLocation = {
  /** Исходная строка */
  source: string
  /** Индекс начала токена в исходной строке */
  index: number
  /** Длина токена в исходной строке */
  length: number
}

/**
 * Базовый тип токена.
 *
 * Представляет базовые свойства токена.
 */
export type TokenBase = {
  location?: TokenLocation | undefined
}

/**
 * Токен для оператора.
 *
 * Представляет арифметический оператор в токенизированной строке.
 *
 * @example
 * ```typescript
 * const token: OperatorToken = { type: "operator", operator: "+" }
 * ```
 */
export type OperatorToken = TokenBase & {
  /** Тип токена - оператор */
  type: "operator"
  /** Значение оператора (например, "+" или "-") */
  operator: Operator
}

/**
 * Токен для числа.
 *
 * Представляет числовое значение в токенизированной строке.
 * Поддерживает целые числа, десятичные дроби и научную нотацию.
 *
 * @example
 * ```typescript
 * // Целое число
 * const token1: NumberToken = { type: "number", value: 123 }
 *
 * // Десятичное число
 * const token2: NumberToken = { type: "number", value: 123.456 }
 *
 * // Научная нотация
 * const token3: NumberToken = { type: "number", value: 12000 } // из "12e3"
 * ```
 */
export type NumberToken = TokenBase & {
  /** Тип токена - число */
  type: "number"
  /** Числовое значение токена */
  value: number
}

/**
 * Токен для названия интервала времени.
 *
 * Представляет единицу времени (год, месяц, неделя, день, час, минута, секунда, миллисекунда)
 * в токенизированной строке.
 *
 * @example
 * ```typescript
 * const token: IntervalToken = {
 *   type: "interval",
 *   multiplier: intervals.hours.multiplier // 3_600_000 (1 час в миллисекундах)
 * }
 * ```
 */
export type IntervalToken = TokenBase & {
  /** Тип токена - интервал */
  type: "interval"
  /** Определение интервала с названиями и множителем */
  multiplier: number
}

/**
 * Токен для длительности в формате времени.
 *
 * Представляет длительность в формате MM:SS или HH:MM:SS.
 * Значение хранится в миллисекундах.
 *
 * @example
 * ```typescript
 * // "10:30" (10 минут 30 секунд)
 * const token1: DurationToken = {
 *   type: "duration",
 *   value: 10 * 60_000 + 30 * 1_000 // 630_000 мс
 * }
 *
 * // "1:30:45" (1 час 30 минут 45 секунд)
 * const token2: DurationToken = {
 *   type: "duration",
 *   value: 1 * 3_600_000 + 30 * 60_000 + 45 * 1_000 // 5_445_000 мс
 * }
 * ```
 */
export type DurationToken = TokenBase & {
  /** Тип токена - длительность */
  type: "duration"
  /** Значение длительности в миллисекундах */
  value: number
}

/**
 * Объединенный тип всех возможных токенов.
 *
 * Используется для представления результата токенизации строки.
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
 * Тип токена (дискриминант для определения конкретного типа токена).
 *
 * Используется для проверки типа токена в switch-case или if-else конструкциях.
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
