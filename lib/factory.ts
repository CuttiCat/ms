import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { defaultFormatterRegistry, type FormatterRegistry } from "./formatting/registry.js"
import { parse } from "./parsing/parsing.js"

// Types

/**
 * Тип ключей форматтеров по умолчанию.
 *
 * Включает все ключи из реестра форматтеров по умолчанию:
 * "short", "long", "iso", "colon", "number".
 */
export type DefaultFormatterKeys = keyof typeof defaultFormatterRegistry

/**
 * Опции для создания экземпляра функции `ms`.
 *
 * @template FormatterKeys - Тип ключей форматтеров (по умолчанию используется DefaultFormatterKeys).
 *
 * @property formatters - Реестр форматтеров для преобразования миллисекунд в строки.
 * @property defaultFormat - Формат по умолчанию для форматирования чисел.
 *
 * @example
 * ```typescript
 * const customMs = createMs({
 *   formatters: {
 *     custom: (ms) => `${ms}ms`,
 *     short: formatShort,
 *   },
 *   defaultFormat: "custom",
 * })
 * ```
 */
export type CreateMsOptions<FormatterKeys extends string = DefaultFormatterKeys> =
  FullyUndefinable<{
    formatters: FormatterRegistry<FormatterKeys>
    defaultFormat: FormatterKeys
  }>

/**
 * Опции для форматирования миллисекунд.
 *
 * @template FormatterKeys - Тип ключей форматтеров (по умолчанию используется DefaultFormatterKeys).
 *
 * @property format - Ключ форматтера для использования при форматировании.
 *
 * @example
 * ```typescript
 * ms(3600000, { format: "long" }) // "1 hour"
 * ms(3600000, { format: "iso" }) // "PT1H"
 * ```
 */
export type MsFormatOptions<FormatterKeys extends string = DefaultFormatterKeys> =
  FullyUndefinable<{
    format: FormatterKeys
  }>

/**
 * Тип функции `ms` для работы с временными интервалами.
 *
 * Функция может принимать либо число (миллисекунды) для форматирования,
 * либо строку для парсинга в миллисекунды.
 *
 * @template FormatterKeys - Тип ключей форматтеров (по умолчанию используется DefaultFormatterKeys).
 *
 * @param input - Число (миллисекунды) для форматирования или строка для парсинга.
 * @param options - Опции форматирования (используются только для числового ввода).
 *
 * @returns Если входное значение - число, возвращает отформатированную строку.
 *          Если входное значение - строка, возвращает число (миллисекунды).
 *
 * @example
 * ```typescript
 * // Парсинг строки в миллисекунды
 * ms("10h + 5min") // 36300000
 *
 * // Форматирование миллисекунд в строку
 * ms(36300000) // "10h 5m"
 * ms(36300000, { format: "long" }) // "10 hours 5 minutes"
 * ```
 */
export type Ms<FormatterKeys extends string = DefaultFormatterKeys> = <T extends number | string>(
  input: T,
  options?: T extends number ? MsFormatOptions<FormatterKeys> : undefined
) => T extends number ? string : number

// Constants

/**
 * Формат по умолчанию для форматирования миллисекунд.
 *
 * Используется формат "short" (например, "10h 5m").
 */
export const defaultMsFormat = "short"

// Functions

/**
 * Создает экземпляр функции `ms` с настройками по умолчанию.
 *
 * Использует все форматтеры по умолчанию и формат "short".
 *
 * @returns Функция `ms` с настройками по умолчанию.
 *
 * @example
 * ```typescript
 * const ms = createMs()
 * ms("10h") // 36000000
 * ms(36000000) // "10h"
 * ```
 */
export function createMs(): Ms

/**
 * Создает экземпляр функции `ms` с указанными опциями.
 *
 * @template FormatterKeys - Тип ключей форматтеров.
 *
 * @param options - Опции для создания экземпляра функции `ms`.
 *
 * @returns Функция `ms` с кастомными настройками.
 *
 * @example
 * ```typescript
 * const customMs = createMs({
 *   formatters: {
 *     custom: (ms) => `${ms}ms`,
 *   },
 *   defaultFormat: "custom",
 * })
 *
 * customMs(1000) // "1000ms"
 * ```
 */
export function createMs<FormatterKeys extends string = DefaultFormatterKeys>(
  options: DeepReadonly<CreateMsOptions<FormatterKeys>>
): Ms<FormatterKeys>

/**
 * Создает экземпляр функции `ms` с автоматическим выводом типов из объекта форматтеров.
 *
 * Типы ключей форматтеров автоматически выводятся из переданного объекта `formatters`.
 *
 * @template Formatters - Тип объекта форматтеров (по умолчанию используется defaultFormatterRegistry).
 *
 * @param options - Опции для создания экземпляра функции `ms`.
 *
 * @returns Функция `ms` с типами, выведенными из объекта форматтеров.
 *
 * @example
 * ```typescript
 * const customMs = createMs({
 *   formatters: {
 *     format1: (ms) => `format1:${ms}`,
 *     format2: (ms) => `format2:${ms}`,
 *   },
 *   defaultFormat: "format1",
 * })
 *
 * // TypeScript автоматически выводит типы "format1" | "format2"
 * customMs(1000, { format: "format1" }) // "format1:1000"
 * customMs(1000, { format: "format2" }) // "format2:1000"
 * ```
 */
export function createMs<
  Formatters extends FormatterRegistry<string> = typeof defaultFormatterRegistry,
>(
  options?: DeepReadonly<{
    formatters?: Formatters
    defaultFormat?: keyof Formatters & string
  }>
): Ms<Extract<keyof Formatters, string>>

export function createMs<
  Formatters extends FormatterRegistry<string> = typeof defaultFormatterRegistry,
>({
  formatters = defaultFormatterRegistry as unknown as Formatters,
  defaultFormat = defaultMsFormat,
}: DeepReadonly<{
  formatters?: Formatters
  defaultFormat?: keyof Formatters & string
}> = {}): Ms<Extract<keyof Formatters, string>> {
  type FormatterKeys = Extract<keyof Formatters, string>

  return <T extends number | string>(
    input: T,
    options?: T extends number ? MsFormatOptions<FormatterKeys> : undefined
  ): T extends number ? string : number => {
    switch (typeof input) {
      case "number": {
        // Валидация числового ввода
        if (!Number.isFinite(input))
          throw new Error(
            `Invalid number: ${input}. Expected finite number, got ${Number.isNaN(input) ? "NaN" : input === Number.POSITIVE_INFINITY ? "Infinity" : "-Infinity"}`
          )

        const format = (options?.format ?? defaultFormat) as FormatterKeys
        const formatter = formatters[format]

        if (formatter == null) throw new Error(`Formatter not found: ${format}`)

        return formatter(input) as T extends number ? string : number
      }

      case "string":
        return parse(input) as T extends number ? string : number

      default:
        throw new Error(`Invalid input type: ${typeof input}`)
    }
  }
}
