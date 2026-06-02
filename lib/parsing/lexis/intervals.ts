import type { DeepReadonly } from "@cutticat/types"

/**
 * Определение временного интервала.
 *
 * Содержит список допустимых названий интервала и множитель для преобразования
 * в миллисекунды.
 */
export type Interval = {
  /**
   * Массив допустимых названий интервала.
   * Например, для часов: ["h", "hr", "hrs", "hour", "hours"]
   */
  names: string[]
  /**
   * Множитель для преобразования единиц интервала в миллисекунды.
   * Например, для часов: 60 * 60 * 1_000 = 3_600_000 мс
   */
  multiplier: number
}

/**
 * Словарь всех поддерживаемых временных интервалов.
 *
 * Порядок важен: конфликтующие имена (например, "m" для месяцев и минут)
 * должны идти первыми, чтобы при поиске находился правильный интервал.
 *
 * @example
 * ```typescript
 * intervals.hours.multiplier // 3_600_000 (1 час в миллисекундах)
 * intervals.minutes.names // ["m", "min", "mins", "minute", "minutes"]
 * ```
 */
export const intervals = {
  /**
   * Годы.
   * Множитель: 365 дней = 31_536_000_000 мс
   */
  years: {
    names: ["y", "yr", "yrs", "year", "years"] as readonly string[],
    multiplier: 365 * 24 * 60 * 60 * 1000,
  },
  /**
   * Месяцы.
   * Множитель: 30 дней = 2_592_000_000 мс
   */
  months: {
    names: ["mo", "mos", "month", "months"] as readonly string[],
    multiplier: 30 * 24 * 60 * 60 * 1_000,
  },
  /**
   * Недели.
   * Множитель: 7 дней = 604_800_000 мс
   */
  weeks: {
    names: ["w", "wk", "wks", "week", "weeks"] as readonly string[],
    multiplier: 7 * 24 * 60 * 60 * 1_000,
  },
  /**
   * Дни.
   * Множитель: 24 часа = 86_400_000 мс
   */
  days: {
    names: ["d", "day", "days"] as readonly string[],
    multiplier: 24 * 60 * 60 * 1_000,
  },
  /**
   * Часы.
   * Множитель: 60 минут = 3_600_000 мс
   */
  hours: {
    names: ["h", "hr", "hrs", "hour", "hours"] as readonly string[],
    multiplier: 60 * 60 * 1_000,
  },
  /**
   * Минуты.
   * Множитель: 60 секунд = 60_000 мс
   */
  minutes: {
    names: ["m", "min", "mins", "minute", "minutes"] as readonly string[],
    multiplier: 60 * 1_000,
  },
  /**
   * Секунды.
   * Множитель: 1_000 мс
   */
  seconds: {
    names: ["s", "sec", "secs", "second", "seconds"] as readonly string[],
    multiplier: 1_000,
  },
  /**
   * Миллисекунды.
   * Множитель: 1 мс
   */
  milliseconds: {
    names: ["ms", "msec", "msecs", "millisecond", "milliseconds"] as readonly string[],
    multiplier: 1,
  },
} as const satisfies DeepReadonly<Record<string, Interval>>
