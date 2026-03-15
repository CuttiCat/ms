import { intervals } from "../parsing/lexis/intervals.js"

/**
 * Форматирует миллисекунды в короткий строковый формат.
 *
 * Использует короткие названия интервалов, разделенные пробелами.
 * Показывает только ненулевые компоненты в порядке от больших к меньшим.
 *
 * @param ms - Количество миллисекунд для форматирования
 * @returns Строка в формате "1y 1d 1h 2m 3s" или "0ms" если значение равно нулю
 *
 * @example
 * ```typescript
 * formatShort(36_300_000) // "10h 5m"
 * formatShort(5_445_000) // "1h 30m 45s"
 * formatShort(0) // "0ms"
 * formatShort(-300_000) // "-5m"
 * ```
 */
export function formatShort(ms: number): string {
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  if (ms === 0) return "0ms"

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  const parts: string[] = []

  // Порядок важен: от больших к меньшим
  const intervalOrder: Array<keyof typeof intervals> = [
    "years",
    "months",
    "weeks",
    "days",
    "hours",
    "minutes",
    "seconds",
    "milliseconds",
  ]

  for (const intervalKey of intervalOrder) {
    const interval = intervals[intervalKey]
    const count = Math.floor(remaining / interval.multiplier)

    if (count > 0) {
      // Используем первое короткое название из массива
      const shortName = interval.names[0]!
      parts.push(`${count}${shortName}`)
      remaining %= interval.multiplier
    }
  }

  if (parts.length === 0) return "0ms"

  const result = parts.join(" ")
  return isNegative ? `-${result}` : result
}

/**
 * Форматирует миллисекунды в длинный строковый формат.
 *
 * Использует полные названия интервалов, разделенные пробелами.
 * Показывает только ненулевые компоненты в порядке от больших к меньшим.
 * Использует правильные формы множественного числа.
 *
 * @param ms - Количество миллисекунд для форматирования
 * @returns Строка в формате "1 year 1 day 1 hour 2 minutes 3 seconds" или "0 milliseconds" если значение равно нулю
 *
 * @example
 * ```typescript
 * formatLong(36_300_000) // "10 hours 5 minutes"
 * formatLong(5_445_000) // "1 hour 30 minutes 45 seconds"
 * formatLong(0) // "0 milliseconds"
 * formatLong(-300_000) // "-5 minutes"
 * ```
 */
export function formatLong(ms: number): string {
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  if (ms === 0) return "0 milliseconds"

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  const parts: string[] = []

  // Порядок важен: от больших к меньшим
  const intervalOrder: Array<keyof typeof intervals> = [
    "years",
    "months",
    "weeks",
    "days",
    "hours",
    "minutes",
    "seconds",
    "milliseconds",
  ]

  for (const intervalKey of intervalOrder) {
    const interval = intervals[intervalKey]
    const count = Math.floor(remaining / interval.multiplier)

    if (count > 0) {
      // Определяем правильную форму: единственное или множественное число
      let form: string

      if (count === 1) {
        // Для единственного числа используем предпоследнюю форму из массива
        // Обычно это полная форма единственного числа (например, "hour" в ["h", "hr", "hrs", "hour", "hours"])
        // Если предпоследней нет, используем последнюю без 's' или первую форму
        if (interval.names.length >= 2) {
          const candidate = interval.names[interval.names.length - 2]!
          form = candidate.endsWith("s")
            ? (interval.names[interval.names.length - 3] ?? candidate)
            : candidate
        } else {
          form = interval.names[0]!
        }
      } else {
        // Для множественного числа используем последнюю форму (обычно с 's')
        const fullName = interval.names[interval.names.length - 1]!
        form = fullName.endsWith("s") ? fullName : `${fullName}s`
      }

      parts.push(`${count} ${form}`)
      remaining %= interval.multiplier
    }
  }

  if (parts.length === 0) return "0 milliseconds"

  const result = parts.join(" ")
  return isNegative ? `-${result}` : result
}

/**
 * Форматирует миллисекунды в формат ISO 8601 Duration.
 *
 * Использует стандарт ISO 8601 для представления длительности:
 * P[n]Y[n]M[n]DT[n]H[n]M[n]S или P[n]W
 * где P обозначает период, T разделяет дату и время.
 *
 * @param ms - Количество миллисекунд для форматирования
 * @returns Строка в формате ISO 8601, например "P1Y1D1H2M3S" или "PT1H30M45S"
 *
 * @example
 * ```typescript
 * formatIso(36_300_000) // "PT10H5M"
 * formatIso(5_445_000) // "PT1H30M45S"
 * formatIso(0) // "PT0S"
 * formatIso(-300_000) // "-PT5M"
 * ```
 */
export function formatIso(ms: number): string {
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  if (ms === 0) return "PT0S"

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  // Вычисляем все компоненты
  const years = Math.floor(remaining / intervals.years.multiplier)
  remaining %= intervals.years.multiplier

  const months = Math.floor(remaining / intervals.months.multiplier)
  remaining %= intervals.months.multiplier

  const days = Math.floor(remaining / intervals.days.multiplier)
  remaining %= intervals.days.multiplier

  const hours = Math.floor(remaining / intervals.hours.multiplier)
  remaining %= intervals.hours.multiplier

  const minutes = Math.floor(remaining / intervals.minutes.multiplier)
  remaining %= intervals.minutes.multiplier

  const seconds = Math.floor(remaining / intervals.seconds.multiplier)

  // Формируем части даты и времени
  const dateParts: string[] = []
  const timeParts: string[] = []

  if (years > 0) dateParts.push(`${years}Y`)
  if (months > 0) dateParts.push(`${months}M`)
  if (days > 0) dateParts.push(`${days}D`)
  if (hours > 0) timeParts.push(`${hours}H`)
  if (minutes > 0) timeParts.push(`${minutes}M`)
  if (seconds > 0 || (dateParts.length === 0 && timeParts.length === 0))
    timeParts.push(`${seconds}S`)

  // Формируем результат: P + дата + T + время
  let result = "P"

  if (dateParts.length > 0) result += dateParts.join("")
  if (timeParts.length > 0) result += `T${timeParts.join("")}`
  // Если нет ни даты, ни времени, добавляем T0S
  else result += "T0S"

  return isNegative ? `-${result}` : result
}

/**
 * Форматирует миллисекунды в формат с двоеточиями.
 *
 * Формат: дни:часы:минуты:секунды (DD:HH:MM:SS)
 * Если дней нет, используется формат часы:минуты:секунды (HH:MM:SS)
 * Если часов нет, используется формат минуты:секунды (MM:SS)
 *
 * @param ms - Количество миллисекунд для форматирования
 * @returns Строка в формате "1:01:02:03" или "01:02:03" или "02:03"
 *
 * @example
 * ```typescript
 * formatColon(36_300_000) // "10:05:00"
 * formatColon(5_445_000) // "1:30:45"
 * formatColon(630_000) // "10:30"
 * formatColon(0) // "0:00"
 * formatColon(-300_000) // "-5:00"
 * ```
 */
export function formatColon(ms: number): string {
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  const isNegative = ms < 0
  let remaining = Math.abs(ms)

  const days = Math.floor(remaining / intervals.days.multiplier)
  remaining %= intervals.days.multiplier

  const hours = Math.floor(remaining / intervals.hours.multiplier)
  remaining %= intervals.hours.multiplier

  const minutes = Math.floor(remaining / intervals.minutes.multiplier)
  remaining %= intervals.minutes.multiplier

  const seconds = Math.floor(remaining / intervals.seconds.multiplier)

  const parts: number[] = []

  // Если есть дни, показываем полный формат D:HH:MM:SS
  if (days > 0) parts.push(days, hours, minutes, seconds)
  // Если есть часы, показываем формат HH:MM:SS
  else if (hours > 0) parts.push(hours, minutes, seconds)
  // Иначе показываем формат MM:SS
  else parts.push(minutes, seconds)

  // Форматируем с ведущими нулями для всех компонентов кроме первого
  const formatted = parts
    .map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, "0")))
    .join(":")

  return isNegative ? `-${formatted}` : formatted
}

/**
 * Форматирует миллисекунды в строковое представление числа.
 *
 * Возвращает число как строку без разделителей.
 * Для Infinity, -Infinity и NaN возвращает соответствующие строки.
 *
 * @param ms - Количество миллисекунд для форматирования
 * @returns Строка с числом (например, "36300000")
 *
 * @example
 * ```typescript
 * formatNumber(36_300_000) // "36300000"
 * formatNumber(5_445_000) // "5445000"
 * formatNumber(0) // "0"
 * formatNumber(-300_000) // "-300000"
 * formatNumber(Infinity) // "Infinity"
 * ```
 */
export function formatNumber(ms: number): string {
  if (!Number.isFinite(ms)) {
    if (ms === Number.POSITIVE_INFINITY) return "Infinity"
    if (ms === Number.NEGATIVE_INFINITY) return "-Infinity"
    return "NaN"
  }

  return String(ms)
}
