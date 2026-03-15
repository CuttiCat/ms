import { tokenize } from "./lexis/tokenization.js"
import { analyze } from "./syntax/analysis.js"
import { compute } from "./computation.js"

/**
 * Парсит строку с временными интервалами и вычисляет результат в миллисекундах.
 *
 * Выполняет полный цикл парсинга:
 * 1. Токенизация входной строки
 * 2. Построение AST (абстрактного синтаксического дерева)
 * 3. Вычисление результата
 *
 * @param input - Входная строка для парсинга (например, "10h + 5min", "1:30:45", "-5min")
 * @returns Значение длительности в миллисекундах
 * @throws {Error} Если входная строка некорректна или содержит неожиданные токены
 *
 * @example
 * ```typescript
 * parse("10h + 5min") // 36_300_000 (10 часов + 5 минут в миллисекундах)
 * parse("1:30:45") // 5_445_000 (1 час 30 минут 45 секунд)
 * parse("-5min") // -300_000 (отрицательные 5 минут)
 * parse("1000") // 1000 (1000 миллисекунд)
 * ```
 */
export function parse(input: string): number {
  const tokens = tokenize(input)
  const ast = analyze(tokens)

  return compute(ast)
}
