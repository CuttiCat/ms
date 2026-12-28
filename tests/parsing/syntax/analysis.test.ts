import assert from "node:assert/strict"
import { test } from "node:test"
import { intervals } from "#/parsing/lexis/intervals.ts"
import { tokenize } from "#/parsing/lexis/tokenization.ts"
import type { Token } from "#/parsing/lexis/types.ts"
import { analyze } from "#/parsing/syntax/analysis.ts"

test("analyze returns zero duration for empty tokens", () => {
  assert.deepStrictEqual(analyze([]), { type: "duration", value: 0 })
})

test("analyze parses simple duration from number without interval", () => {
  const tokens = tokenize("1000")
  assert.deepStrictEqual(analyze(tokens), { type: "duration", value: 1000 })
})

test("analyze parses duration from number with interval", () => {
  const tokens1 = tokenize("10h")
  assert.deepStrictEqual(analyze(tokens1), {
    type: "duration",
    value: 10 * intervals.hours.multiplier,
  })

  const tokens2 = tokenize("5min")
  assert.deepStrictEqual(analyze(tokens2), {
    type: "duration",
    value: 5 * intervals.minutes.multiplier,
  })

  const tokens3 = tokenize("30s")
  assert.deepStrictEqual(analyze(tokens3), {
    type: "duration",
    value: 30 * intervals.seconds.multiplier,
  })
})

test("analyze parses duration from duration token", () => {
  const tokens1 = tokenize("10:30")
  assert.deepStrictEqual(analyze(tokens1), {
    type: "duration",
    value: 10 * intervals.minutes.multiplier + 30 * intervals.seconds.multiplier,
  })

  const tokens2 = tokenize("1:30:45")
  assert.deepStrictEqual(analyze(tokens2), {
    type: "duration",
    value:
      1 * intervals.hours.multiplier +
      30 * intervals.minutes.multiplier +
      45 * intervals.seconds.multiplier,
  })
})

test("analyze parses unary minus", () => {
  const tokens1 = tokenize("-5min")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "neg")
  if (result1.type === "neg") {
    assert.deepStrictEqual(result1.operand, {
      type: "duration",
      value: 5 * intervals.minutes.multiplier,
    })
  }

  const tokens2 = tokenize("-1000")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "neg")
  if (result2.type === "neg") {
    assert.deepStrictEqual(result2.operand, { type: "duration", value: 1000 })
  }
})

test("analyze parses unary plus", () => {
  const tokens1 = tokenize("+5min")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "pos")
  if (result1.type === "pos") {
    assert.deepStrictEqual(result1.operand, {
      type: "duration",
      value: 5 * intervals.minutes.multiplier,
    })
  }

  const tokens2 = tokenize("+1000")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "pos")
  if (result2.type === "pos") {
    assert.deepStrictEqual(result2.operand, { type: "duration", value: 1000 })
  }
})

test("analyze parses binary addition", () => {
  const tokens1 = tokenize("10h + 5min")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "sum")
  if (result1.type === "sum") {
    assert.deepStrictEqual(result1.left, {
      type: "duration",
      value: 10 * intervals.hours.multiplier,
    })
    assert.deepStrictEqual(result1.right, {
      type: "duration",
      value: 5 * intervals.minutes.multiplier,
    })
  }

  const tokens2 = tokenize("1000 + 2000")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sum")
  if (result2.type === "sum") {
    assert.deepStrictEqual(result2.left, { type: "duration", value: 1000 })
    assert.deepStrictEqual(result2.right, { type: "duration", value: 2000 })
  }
})

test("analyze parses binary subtraction", () => {
  const tokens1 = tokenize("10h - 5min")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "sub")
  if (result1.type === "sub") {
    assert.deepStrictEqual(result1.left, {
      type: "duration",
      value: 10 * intervals.hours.multiplier,
    })
    assert.deepStrictEqual(result1.right, {
      type: "duration",
      value: 5 * intervals.minutes.multiplier,
    })
  }

  const tokens2 = tokenize("2000 - 1000")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sub")
  if (result2.type === "sub") {
    assert.deepStrictEqual(result2.left, { type: "duration", value: 2000 })
    assert.deepStrictEqual(result2.right, { type: "duration", value: 1000 })
  }
})

test("analyze parses single binary operation", () => {
  // Parsing a single binary operator
  // "10h + 5min" should be (10h + 5min)
  const tokens = tokenize("10h + 5min")
  const result = analyze(tokens)
  assert.strictEqual(result.type, "sum")

  if (result.type === "sum") {
    assert.deepStrictEqual(result.left, {
      type: "duration",
      value: 10 * intervals.hours.multiplier,
    })
    assert.deepStrictEqual(result.right, {
      type: "duration",
      value: 5 * intervals.minutes.multiplier,
    })
  }
})

test("analyze parses complex expressions with unary operators", () => {
  // "-10h + 5min"
  const tokens1 = tokenize("-10h + 5min")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "sum")
  if (result1.type === "sum") {
    assert.strictEqual(result1.left.type, "neg")
    if (result1.left.type === "neg") {
      assert.deepStrictEqual(result1.left.operand, {
        type: "duration",
        value: 10 * intervals.hours.multiplier,
      })
    }
    assert.deepStrictEqual(result1.right, {
      type: "duration",
      value: 5 * intervals.minutes.multiplier,
    })
  }

  // "10h + -5min"
  const tokens2 = tokenize("10h + -5min")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sum")
  if (result2.type === "sum") {
    assert.deepStrictEqual(result2.left, {
      type: "duration",
      value: 10 * intervals.hours.multiplier,
    })
    assert.strictEqual(result2.right.type, "neg")
    if (result2.right.type === "neg") {
      assert.deepStrictEqual(result2.right.operand, {
        type: "duration",
        value: 5 * intervals.minutes.multiplier,
      })
    }
  }

  // "+10h - +5min"
  const tokens3 = tokenize("+10h - +5min")
  const result3 = analyze(tokens3)
  assert.strictEqual(result3.type, "sub")
  if (result3.type === "sub") {
    assert.strictEqual(result3.left.type, "pos")
    if (result3.left.type === "pos") {
      assert.deepStrictEqual(result3.left.operand, {
        type: "duration",
        value: 10 * intervals.hours.multiplier,
      })
    }
    assert.strictEqual(result3.right.type, "pos")
    if (result3.right.type === "pos") {
      assert.deepStrictEqual(result3.right.operand, {
        type: "duration",
        value: 5 * intervals.minutes.multiplier,
      })
    }
  }
})

test("analyze parses multiple durations without operators", () => {
  // "10h 5min" should be (10h + 5min) — multiple consecutive durations are summed
  const tokens = tokenize("10h 5min")
  const result = analyze(tokens)
  assert.strictEqual(result.type, "sum")
  if (result.type === "sum") {
    assert.deepStrictEqual(result.left, {
      type: "duration",
      value: 10 * intervals.hours.multiplier,
    })
    assert.deepStrictEqual(result.right, {
      type: "duration",
      value: 5 * intervals.minutes.multiplier,
    })
  }
})

test("analyze parses chained interval sequences", () => {
  // "1d 2mo" should be (1 day + 2 months)
  const tokens1 = tokenize("1d 2mo")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "sum")
  if (result1.type === "sum") {
    assert.deepStrictEqual(result1.left, {
      type: "duration",
      value: 1 * intervals.days.multiplier,
    })
    assert.deepStrictEqual(result1.right, {
      type: "duration",
      value: 2 * intervals.months.multiplier,
    })
  }

  // "1d 2mo 3w" should be ((1 day + 2 months) + 3 weeks)
  const tokens2 = tokenize("1d 2mo 3w")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sum")
  if (result2.type === "sum") {
    assert.strictEqual(result2.left.type, "sum")
    if (result2.left.type === "sum") {
      assert.deepStrictEqual(result2.left.left, {
        type: "duration",
        value: 1 * intervals.days.multiplier,
      })
      assert.deepStrictEqual(result2.left.right, {
        type: "duration",
        value: 2 * intervals.months.multiplier,
      })
    }
    assert.deepStrictEqual(result2.right, {
      type: "duration",
      value: 3 * intervals.weeks.multiplier,
    })
  }

  // "1h 10min 20s" should be ((1 hour + 10 minutes) + 20 seconds)
  const tokens3 = tokenize("1h 10min 20s")
  const result3 = analyze(tokens3)
  assert.strictEqual(result3.type, "sum")
  if (result3.type === "sum") {
    assert.strictEqual(result3.left.type, "sum")
    if (result3.left.type === "sum") {
      assert.deepStrictEqual(result3.left.left, {
        type: "duration",
        value: 1 * intervals.hours.multiplier,
      })
      assert.deepStrictEqual(result3.left.right, {
        type: "duration",
        value: 10 * intervals.minutes.multiplier,
      })
    }
    assert.deepStrictEqual(result3.right, {
      type: "duration",
      value: 20 * intervals.seconds.multiplier,
    })
  }
})

test("analyze parses chained intervals with binary operators", () => {
  // "1d 2mo - 1:10:20" should be (1 day + 2 months) - (1 hour + 10 minutes + 20 seconds)
  const tokens = tokenize("1d 2mo - 1:10:20")
  const result = analyze(tokens)
  assert.strictEqual(result.type, "sub")

  if (result.type === "sub") {
    // Left side: (1 day + 2 months)
    assert.strictEqual(result.left.type, "sum")
    if (result.left.type === "sum") {
      assert.deepStrictEqual(result.left.left, {
        type: "duration",
        value: 1 * intervals.days.multiplier,
      })
      assert.deepStrictEqual(result.left.right, {
        type: "duration",
        value: 2 * intervals.months.multiplier,
      })
    }

    // Right side: duration token "1:10:20" = 1 hour + 10 minutes + 20 seconds
    assert.deepStrictEqual(result.right, {
      type: "duration",
      value:
        1 * intervals.hours.multiplier +
        10 * intervals.minutes.multiplier +
        20 * intervals.seconds.multiplier,
    })
  }

  // "10h 5min + 2d 3w" should be (10 hours + 5 minutes) + (2 days + 3 weeks)
  const tokens2 = tokenize("10h 5min + 2d 3w")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sum")

  if (result2.type === "sum") {
    // Left side: (10 hours + 5 minutes)
    assert.strictEqual(result2.left.type, "sum")
    if (result2.left.type === "sum") {
      assert.deepStrictEqual(result2.left.left, {
        type: "duration",
        value: 10 * intervals.hours.multiplier,
      })
      assert.deepStrictEqual(result2.left.right, {
        type: "duration",
        value: 5 * intervals.minutes.multiplier,
      })
    }

    // Right side: (2 days + 3 weeks)
    assert.strictEqual(result2.right.type, "sum")
    if (result2.right.type === "sum") {
      assert.deepStrictEqual(result2.right.left, {
        type: "duration",
        value: 2 * intervals.days.multiplier,
      })
      assert.deepStrictEqual(result2.right.right, {
        type: "duration",
        value: 3 * intervals.weeks.multiplier,
      })
    }
  }
})

test("analyze parses chained intervals with unary operators", () => {
  // "-1d 2mo" should be -(1 day + 2 months)
  const tokens1 = tokenize("-1d 2mo")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "neg")
  if (result1.type === "neg") {
    assert.strictEqual(result1.operand.type, "sum")
    if (result1.operand.type === "sum") {
      assert.deepStrictEqual(result1.operand.left, {
        type: "duration",
        value: 1 * intervals.days.multiplier,
      })
      assert.deepStrictEqual(result1.operand.right, {
        type: "duration",
        value: 2 * intervals.months.multiplier,
      })
    }
  }

  // "+1h 10min 20s" should be +(1 hour + 10 minutes + 20 seconds)
  const tokens2 = tokenize("+1h 10min 20s")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "pos")
  if (result2.type === "pos") {
    assert.strictEqual(result2.operand.type, "sum")
    if (result2.operand.type === "sum") {
      assert.strictEqual(result2.operand.left.type, "sum")
      if (result2.operand.left.type === "sum") {
        assert.deepStrictEqual(result2.operand.left.left, {
          type: "duration",
          value: 1 * intervals.hours.multiplier,
        })
        assert.deepStrictEqual(result2.operand.left.right, {
          type: "duration",
          value: 10 * intervals.minutes.multiplier,
        })
      }
      assert.deepStrictEqual(result2.operand.right, {
        type: "duration",
        value: 20 * intervals.seconds.multiplier,
      })
    }
  }
})

test("analyze parses chained intervals with mixed duration formats", () => {
  // "1d 2mo - 1:10:20" — verify computation equivalence
  // This should be equivalent to: (1 day + 2 months) - (1 hour + 10 minutes + 20 seconds)
  const tokens = tokenize("1d 2mo - 1:10:20")
  const result = analyze(tokens)

  // Verify AST structure
  assert.strictEqual(result.type, "sub")
  if (result.type === "sub") {
    // Left side: (1 day + 2 months)
    assert.strictEqual(result.left.type, "sum")
    if (result.left.type === "sum") {
      assert.deepStrictEqual(result.left.left, {
        type: "duration",
        value: 1 * intervals.days.multiplier,
      })
      assert.deepStrictEqual(result.left.right, {
        type: "duration",
        value: 2 * intervals.months.multiplier,
      })
    }

    // Right side: duration token "1:10:20"
    const expectedDurationValue =
      1 * intervals.hours.multiplier +
      10 * intervals.minutes.multiplier +
      20 * intervals.seconds.multiplier

    assert.deepStrictEqual(result.right, {
      type: "duration",
      value: expectedDurationValue,
    })

    // Verify that computation yields the correct result
    const expectedLeftValue = 1 * intervals.days.multiplier + 2 * intervals.months.multiplier

    // Verify AST structure and values
    if (result.left.type === "sum") {
      const leftValue = result.left.left.type === "duration" ? result.left.left.value : 0
      const rightValue = result.left.right.type === "duration" ? result.left.right.value : 0
      assert.strictEqual(leftValue + rightValue, expectedLeftValue)
    }
    assert.strictEqual(result.right.value, expectedDurationValue)
  }

  // "10h 5min + 30:45" — numbers with intervals + duration token
  const tokens2 = tokenize("10h 5min + 30:45")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sum")
  if (result2.type === "sum") {
    assert.strictEqual(result2.left.type, "sum")
    assert.deepStrictEqual(result2.right, {
      type: "duration",
      value: 30 * intervals.minutes.multiplier + 45 * intervals.seconds.multiplier,
    })
  }
})

test("analyze parses duration with different interval types", () => {
  const testCases = [
    { input: "1y", multiplier: intervals.years.multiplier },
    { input: "1mo", multiplier: intervals.months.multiplier },
    { input: "1w", multiplier: intervals.weeks.multiplier },
    { input: "1d", multiplier: intervals.days.multiplier },
    { input: "1h", multiplier: intervals.hours.multiplier },
    { input: "1min", multiplier: intervals.minutes.multiplier },
    { input: "1s", multiplier: intervals.seconds.multiplier },
    { input: "1ms", multiplier: intervals.milliseconds.multiplier },
  ]

  for (const testCase of testCases) {
    const tokens = tokenize(testCase.input)
    assert.deepStrictEqual(analyze(tokens), {
      type: "duration",
      value: testCase.multiplier,
    })
  }
})

test("analyze parses decimal numbers", () => {
  const tokens1 = tokenize("1.5h")
  assert.deepStrictEqual(analyze(tokens1), {
    type: "duration",
    value: 1.5 * intervals.hours.multiplier,
  })

  const tokens2 = tokenize("0.5min")
  assert.deepStrictEqual(analyze(tokens2), {
    type: "duration",
    value: 0.5 * intervals.minutes.multiplier,
  })

  const tokens3 = tokenize("1000.5")
  assert.deepStrictEqual(analyze(tokens3), { type: "duration", value: 1000.5 })
})

test("analyze throws error for unexpected tokens", () => {
  // Interval token without a preceding number
  const tokens1: Token[] = [{ type: "interval", multiplier: intervals.hours.multiplier }]
  assert.throws(() => analyze(tokens1), /Unexpected token: <interval>/)

  // Operator at end of expression
  const tokens2 = tokenize("10h +")
  assert.throws(() => analyze(tokens2), /Unexpected end of tokens while parsing duration/)
})

test("analyze handles complex real-world expressions", () => {
  // "1h + 30min" — binary addition operator
  const tokens1 = tokenize("1h + 30min")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "sum")
  if (result1.type === "sum") {
    assert.deepStrictEqual(result1.left, {
      type: "duration",
      value: 1 * intervals.hours.multiplier,
    })
    assert.deepStrictEqual(result1.right, {
      type: "duration",
      value: 30 * intervals.minutes.multiplier,
    })
  }

  // "10:30 + 5min" — binary addition operator
  const tokens2 = tokenize("10:30 + 5min")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sum")
  if (result2.type === "sum") {
    assert.strictEqual(result2.left.type, "duration")
    assert.strictEqual(result2.right.type, "duration")
  }

  // "-1h + 2min" — unary minus and binary plus
  const tokens3 = tokenize("-1h + 2min")
  const result3 = analyze(tokens3)
  assert.strictEqual(result3.type, "sum")
  if (result3.type === "sum") {
    assert.strictEqual(result3.left.type, "neg")
    if (result3.left.type === "neg") {
      assert.deepStrictEqual(result3.left.operand, {
        type: "duration",
        value: 1 * intervals.hours.multiplier,
      })
    }
    assert.deepStrictEqual(result3.right, {
      type: "duration",
      value: 2 * intervals.minutes.multiplier,
    })
  }
})

test("analyze parses chained binary operations", () => {
  // "10h + 5min - 2s" should be (10h + 5min) - 2s
  const tokens1 = tokenize("10h + 5min - 2s")
  const result1 = analyze(tokens1)
  assert.strictEqual(result1.type, "sub")
  if (result1.type === "sub") {
    assert.strictEqual(result1.left.type, "sum")
    if (result1.left.type === "sum") {
      assert.deepStrictEqual(result1.left.left, {
        type: "duration",
        value: 10 * intervals.hours.multiplier,
      })
      assert.deepStrictEqual(result1.left.right, {
        type: "duration",
        value: 5 * intervals.minutes.multiplier,
      })
    }
    assert.deepStrictEqual(result1.right, {
      type: "duration",
      value: 2 * intervals.seconds.multiplier,
    })
  }

  // "1h - 30min + 15s" should be (1h - 30min) + 15s
  const tokens2 = tokenize("1h - 30min + 15s")
  const result2 = analyze(tokens2)
  assert.strictEqual(result2.type, "sum")
  if (result2.type === "sum") {
    assert.strictEqual(result2.left.type, "sub")
    if (result2.left.type === "sub") {
      assert.deepStrictEqual(result2.left.left, {
        type: "duration",
        value: 1 * intervals.hours.multiplier,
      })
      assert.deepStrictEqual(result2.left.right, {
        type: "duration",
        value: 30 * intervals.minutes.multiplier,
      })
    }
    assert.deepStrictEqual(result2.right, {
      type: "duration",
      value: 15 * intervals.seconds.multiplier,
    })
  }

  // "1d + 2h - 30min + 15s" should be ((1d + 2h) - 30min) + 15s
  const tokens3 = tokenize("1d + 2h - 30min + 15s")
  const result3 = analyze(tokens3)
  assert.strictEqual(result3.type, "sum")
  if (result3.type === "sum") {
    assert.strictEqual(result3.left.type, "sub")
    if (result3.left.type === "sub") {
      assert.strictEqual(result3.left.left.type, "sum")
      if (result3.left.left.type === "sum") {
        assert.deepStrictEqual(result3.left.left.left, {
          type: "duration",
          value: 1 * intervals.days.multiplier,
        })
        assert.deepStrictEqual(result3.left.left.right, {
          type: "duration",
          value: 2 * intervals.hours.multiplier,
        })
      }
      assert.deepStrictEqual(result3.left.right, {
        type: "duration",
        value: 30 * intervals.minutes.multiplier,
      })
    }
    assert.deepStrictEqual(result3.right, {
      type: "duration",
      value: 15 * intervals.seconds.multiplier,
    })
  }

  // "10h + 5min + 2s" should be (10h + 5min) + 2s
  const tokens4 = tokenize("10h + 5min + 2s")
  const result4 = analyze(tokens4)
  assert.strictEqual(result4.type, "sum")
  if (result4.type === "sum") {
    assert.strictEqual(result4.left.type, "sum")
    if (result4.left.type === "sum") {
      assert.deepStrictEqual(result4.left.left, {
        type: "duration",
        value: 10 * intervals.hours.multiplier,
      })
      assert.deepStrictEqual(result4.left.right, {
        type: "duration",
        value: 5 * intervals.minutes.multiplier,
      })
    }
    assert.deepStrictEqual(result4.right, {
      type: "duration",
      value: 2 * intervals.seconds.multiplier,
    })
  }
})
