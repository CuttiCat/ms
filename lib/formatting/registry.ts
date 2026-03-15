import { formatColon, formatIso, formatLong, formatNumber, formatShort } from "./formatters.js"

/**
 * Тип реестра форматтеров.
 *
 * Сопоставляет ключи форматтеров с функциями преобразования миллисекунд в строку.
 *
 * @template T - Строковые ключи форматтеров (например, "short" | "long" | "iso")
 */
export type FormatterRegistry<T extends string = string> = Record<T, (ms: number) => string>

/**
 * Реестр форматтеров по умолчанию.
 *
 * Содержит форматы: short, long, iso, colon, number.
 */
export const defaultFormatterRegistry = {
  short: formatShort,
  long: formatLong,
  iso: formatIso,
  colon: formatColon,
  number: formatNumber,
} satisfies FormatterRegistry
