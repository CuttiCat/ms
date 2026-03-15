import { intervals } from "./intervals.js"
import { operators, type Operator } from "./operators.js"
import type { Token, TokenLocation } from "./types.js"

/**
 * Регулярное выражение для парсинга чисел.
 * Поддерживает:
 * - Целые числа: `123`
 * - Десятичные дроби: `123.456`, `.42`
 * - Научную нотацию: `12e3`, `12e+3`, `12e-3`, `1.5e2`
 */
const rawNumberPattern = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e(?:\\+|-)?\\d+)?"
const numberPatternName = "number"
const numberPattern = `(?<${numberPatternName}>${rawNumberPattern})`

/**
 * Регулярное выражение для парсинга названий интервалов.
 * Использует negative lookbehind/lookahead для предотвращения частичных совпадений
 * (например, чтобы "ms" не совпадало внутри "milliseconds").
 */
const rawIntervalNamePattern = Object.values(intervals)
  .flatMap(interval => interval.names)
  .map(name => `(?:(?<![a-z])${name}(?![a-z]))`)
  .join("|")
const intervalNamePatternName = "intervalName"
const intervalNamePattern = `(?<${intervalNamePatternName}>${rawIntervalNamePattern})`

/**
 * Регулярное выражение для парсинга операторов.
 * Поддерживает: `+`, `-`
 */
const rawOperatorPattern = `[${operators.map(op => `\\${op}`).join("")}]`
const operatorPatternName = "operator"
const operatorPattern = `(?<${operatorPatternName}>${rawOperatorPattern})`

/**
 * Регулярное выражение для парсинга длительности в формате времени.
 * Поддерживает форматы:
 * - MM:SS: `10:30` (10 минут 30 секунд)
 * - HH:MM:SS: `1:30:45` (1 час 30 минут 45 секунд)
 * - С десятичными дробями: `1.5:2.5:3.5`
 */
const rawDurationPattern = `${rawNumberPattern}:${rawNumberPattern}(?::${rawNumberPattern})?`
const durationPatternName = "duration"
const durationPattern = `(?<${durationPatternName}>${rawDurationPattern})`

/**
 * Регулярное выражение для парсинга пробельных символов.
 * Пробелы игнорируются в результате токенизации.
 */
const rawWhitespacePattern = "\\s+"
const whitespacePatternName = "whitespace"
const whitespacePattern = `(?<${whitespacePatternName}>${rawWhitespacePattern})`

/**
 * Объединенное регулярное выражение для всех типов токенов.
 * Порядок важен: более специфичные паттерны (duration) должны идти первыми,
 * чтобы избежать неправильного распознавания (например, "10:00" должно быть
 * duration, а не number + operator + number).
 */
const pattern = [
  durationPattern,
  numberPattern,
  intervalNamePattern,
  operatorPattern,
  whitespacePattern,
].join("|")

/**
 * Скомпилированное регулярное выражение с флагами:
 * - `i`: case-insensitive (регистронезависимый поиск)
 * - `y`: sticky (поиск начинается с позиции lastIndex)
 */
const regex = new RegExp(pattern, "iy")

/**
 * Токенизирует входную строку, разбивая её на последовательность токенов.
 *
 * Функция использует итеративный подход с sticky regex для последовательного
 * парсинга строки слева направо. Каждый найденный токен добавляется в результирующий
 * массив, пробельные символы игнорируются.
 *
 * @param input - Входная строка для токенизации
 * @returns Массив токенов, представляющих структурированное содержимое строки
 * @throws {Error} Если в строке обнаружен неожиданный символ или токен
 *
 * @example
 * ```typescript
 * // Простые токены
 * tokenize("10") // [{ type: "number", value: 10 }]
 * tokenize("h") // [{ type: "interval", multiplier: intervals.hours.multiplier }]
 * tokenize("+") // [{ type: "operator", operator: "+" }]
 *
 * // Комбинации токенов
 * tokenize("10h") // [{ type: "number", value: 10 }, { type: "interval", multiplier: intervals.hours.multiplier }]
 * tokenize("10 + 20") // [{ type: "number", value: 10 }, { type: "operator", operator: "+" }, { type: "number", value: 20 }]
 *
 * // Длительность
 * tokenize("10:30") // [{ type: "duration", value: 630_000 }] // 10 минут 30 секунд
 * tokenize("1:30:45") // [{ type: "duration", value: 5_445_000 }] // 1 час 30 минут 45 секунд
 *
 * // Сложные выражения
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

  // Итеративно парсим строку слева направо
  while (index < input.length) {
    // Устанавливаем начальную позицию для sticky regex
    regex.lastIndex = index

    const match = regex.exec(input)

    // Проверяем, что совпадение найдено и начинается с текущей позиции
    if (!match || match.index !== index)
      throw new Error(`Unexpected token at position ${index}: "${input.slice(index)}"`)

    const groups = match.groups ?? {}

    // Обрабатываем найденный токен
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

          // Проверяем валидность числа (regex должен гарантировать, но проверяем на всякий случай)
          if (Number.isNaN(numValue)) throw new Error(`Invalid number: ${value}`)

          tokens.push({
            location: getLocation(match),
            type: "number",
            value: numValue,
          })

          break
        }

        case intervalNamePatternName: {
          // Находим соответствующий интервал по названию
          // Порядок в intervals важен для разрешения конфликтов (например, "m" для месяцев и минут)
          // Используем find() с первым совпадением, поэтому более специфичные интервалы должны идти первыми
          const interval = Object.values(intervals).find(i => i.names.includes(value))

          if (interval == null) {
            // Это не должно произойти, так как regex уже проверил валидность названия
            // Но добавляем проверку для лучшей диагностики ошибок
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
          // Парсим длительность в формате MM:SS или HH:MM:SS
          const splittedValue = value.split(":").map(Number)

          // Проверяем, что все значения валидны (не NaN)
          if (splittedValue.some(v => Number.isNaN(v)))
            throw new Error(`Invalid duration format: ${value}`)

          // Если 3 части - это HH:MM:SS, иначе MM:SS (добавляем 0 для часов)
          const [hours = 0, minutes = 0, seconds = 0] =
            splittedValue.length === 3 ? splittedValue : [0, ...splittedValue]

          // Преобразуем в миллисекунды используя multipliers из intervals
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
          // Пробельные символы игнорируются
          break

        default:
          throw new Error(`Invalid token group: ${key}`)
      }

      // Обрабатываем только первое найденное совпадение
      break
    }

    // Перемещаемся к следующей позиции после обработанного токена
    index += match[0].length
  }

  return tokens

  /**
   * Создает объект местоположения токена в исходной строке.
   *
   * @param match - Результат совпадения регулярного выражения
   * @returns Объект TokenLocation с информацией о местоположении токена
   */
  function getLocation(match: RegExpMatchArray): TokenLocation {
    return {
      source: input,
      index,
      length: match[0].length,
    }
  }
}
