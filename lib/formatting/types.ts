/**
 * Converts milliseconds to a display string.
 *
 * A second argument is optional. Its shape is inferred from each function in a
 * registry, not from a shared options bag.
 */
export type Formatter = (ms: number, options?: never) => string

declare const emptyFormatterOptionsBrand: unique symbol

/**
 * Options object of a formatter that takes no second argument.
 *
 * Intersects cleanly with `{ format?: K }` without wiping `format` the way
 * `Record<string, never>` would.
 */
export type EmptyFormatterOptions = {
  [emptyFormatterOptionsBrand]?: never
}

/**
 * Options object accepted by a formatter function.
 *
 * One-parameter formatters resolve to {@link EmptyFormatterOptions}. Optional
 * second parameters keep their declared shape, minus `undefined`.
 *
 * @template F - Formatter function
 */
export type FormatterOptionsOf<F> = F extends (ms: number, options?: infer O) => string
  ? unknown extends O
    ? EmptyFormatterOptions
    : [O] extends [never]
      ? EmptyFormatterOptions
      : Exclude<O, undefined>
  : EmptyFormatterOptions

/**
 * Formatter registry type.
 *
 * Constraint for a map of formatter keys to functions. Do not annotate a
 * registry with this type — that would erase each function's option parameter.
 *
 * @template T - String keys of formatters (e.g. "short" | "long" | "iso")
 */
export type FormatterRegistry<T extends string = string> = Record<T, Formatter>

/**
 * Inferred type of the default formatter registry, including each formatter's
 * option parameter.
 */
export type DefaultFormatterRegistry = typeof import("./registry.ts").defaultFormatterRegistry
