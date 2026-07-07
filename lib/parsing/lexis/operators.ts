/**
 * List of supported operators for working with time intervals.
 *
 * Currently only arithmetic addition and subtraction are supported.
 */
export const operators = ["+", "-"] as const

/**
 * Operator type.
 *
 * Represents one of the supported operators from the {@link operators} list.
 */
export type Operator = (typeof operators)[number]
