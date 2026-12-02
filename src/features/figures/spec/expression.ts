/**
 * The math an explorable's spec may contain: arithmetic, comparisons, a ternary
 * and a fixed function list over named numbers. Parsed into closures, never
 * `eval`ed, so a spec can say `z = sin(x * k) * exp(-y^2)` and still be data.
 */

export type Scope = Float64Array
export type Evaluate = (scope: Scope) => number

export type CompiledExpression = {
  evaluate: Evaluate
  /** Every name the expression reads, in first-use order. */
  names: string[]
}

export type ExpressionError = { at: number; message: string }

export const EXPRESSION_LIMITS = { length: 600, nodes: 400, depth: 32 } as const

type Fn = { arity: [number, number]; call: (...args: number[]) => number }

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

export const EXPRESSION_FUNCTIONS: Record<string, Fn> = {
  abs: { arity: [1, 1], call: Math.abs },
  acos: { arity: [1, 1], call: Math.acos },
  asin: { arity: [1, 1], call: Math.asin },
  atan: { arity: [1, 1], call: Math.atan },
  atan2: { arity: [2, 2], call: Math.atan2 },
  cbrt: { arity: [1, 1], call: Math.cbrt },
  ceil: { arity: [1, 1], call: Math.ceil },
  clamp: { arity: [3, 3], call: clamp },
  cos: { arity: [1, 1], call: Math.cos },
  cosh: { arity: [1, 1], call: Math.cosh },
  exp: { arity: [1, 1], call: Math.exp },
  floor: { arity: [1, 1], call: Math.floor },
  hypot: { arity: [2, 3], call: Math.hypot },
  log: { arity: [1, 1], call: Math.log },
  log10: { arity: [1, 1], call: Math.log10 },
  log2: { arity: [1, 1], call: Math.log2 },
  max: { arity: [2, 4], call: Math.max },
  min: { arity: [2, 4], call: Math.min },
  mix: { arity: [3, 3], call: (a, b, t) => a + (b - a) * t },
  mod: { arity: [2, 2], call: (a, b) => ((a % b) + b) % b },
  pow: { arity: [2, 2], call: Math.pow },
  round: { arity: [1, 1], call: Math.round },
  sign: { arity: [1, 1], call: Math.sign },
  sin: { arity: [1, 1], call: Math.sin },
  sinh: { arity: [1, 1], call: Math.sinh },
  smoothstep: {
    arity: [3, 3],
    call: (edge0, edge1, x) => {
      const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
      return t * t * (3 - 2 * t)
    },
  },
  sqrt: { arity: [1, 1], call: Math.sqrt },
  step: { arity: [2, 2], call: (edge, x) => (x < edge ? 0 : 1) },
  tan: { arity: [1, 1], call: Math.tan },
  tanh: { arity: [1, 1], call: Math.tanh },
}

export const EXPRESSION_CONSTANTS: Record<string, number> = {
  e: Math.E,
  pi: Math.PI,
  tau: 2 * Math.PI,
}

/** Names no spec may give a param, layer or marker: they already mean something here. */
export const RESERVED_NAMES: ReadonlySet<string> = new Set([
  ...Object.keys(EXPRESSION_FUNCTIONS),
  ...Object.keys(EXPRESSION_CONSTANTS),
  'x',
  'y',
  'z',
  't',
  'i',
  'dzdx',
  'dzdy',
])

type Token =
  | { at: number; kind: 'number'; value: number }
  | { at: number; kind: 'name'; value: string }
  | { at: number; kind: 'op'; value: string }
  | { at: number; kind: 'end' }

const OPERATORS = [
  '<=',
  '>=',
  '==',
  '!=',
  '&&',
  '||',
  '+',
  '-',
  '*',
  '/',
  '%',
  '^',
  '(',
  ')',
  ',',
  '<',
  '>',
  '!',
  '?',
  ':',
]

class ParseError extends Error {
  constructor(
    message: string,
    readonly at: number,
  ) {
    super(message)
  }
}

const tokenize = (source: string): Token[] => {
  const tokens: Token[] = []
  let at = 0
  while (at < source.length) {
    const char = source[at] as string
    if (/\s/.test(char)) {
      at++
      continue
    }
    const number = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(source.slice(at))
    if (number) {
      tokens.push({ at, kind: 'number', value: Number(number[0]) })
      at += number[0].length
      const next = source[at]
      if (next && /[A-Za-z_(]/.test(next))
        throw new ParseError(`write "${number[0]} * ${next}…": multiplication needs a *`, at)
      continue
    }
    const name = /^[A-Za-z_][A-Za-z0-9_]*/.exec(source.slice(at))
    if (name) {
      tokens.push({ at, kind: 'name', value: name[0] })
      at += name[0].length
      continue
    }
    const op = OPERATORS.find((candidate) => source.startsWith(candidate, at))
    if (!op) throw new ParseError(`unexpected "${char}"`, at)
    tokens.push({ at, kind: 'op', value: op })
    at += op.length
  }
  tokens.push({ at, kind: 'end' })
  return tokens
}

type Node = { constant?: number; evaluate: Evaluate }

const constant = (value: number): Node => ({ constant: value, evaluate: () => value })

/** Folds a node whose inputs are all constant, so `2 * pi * k` costs one multiply per vertex. */
const combine = (children: Node[], build: (values: Evaluate[]) => Evaluate): Node => {
  const evaluate = build(children.map((child) => child.evaluate))
  if (children.every((child) => child.constant !== undefined))
    return constant(evaluate(new Float64Array(0)))
  return { evaluate }
}

const BINARY: Record<string, (a: number, b: number) => number> = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '%': (a, b) => a % b,
  '^': (a, b) => a ** b,
  '<': (a, b) => (a < b ? 1 : 0),
  '<=': (a, b) => (a <= b ? 1 : 0),
  '>': (a, b) => (a > b ? 1 : 0),
  '>=': (a, b) => (a >= b ? 1 : 0),
  '==': (a, b) => (a === b ? 1 : 0),
  '!=': (a, b) => (a !== b ? 1 : 0),
  '&&': (a, b) => (a !== 0 && b !== 0 ? 1 : 0),
  '||': (a, b) => (a !== 0 || b !== 0 ? 1 : 0),
}

const binary = (op: string, left: Node, right: Node): Node => {
  const apply = BINARY[op] as (a: number, b: number) => number
  return combine([left, right], ([a, b]) => {
    const l = a as Evaluate
    const r = b as Evaluate
    return (scope) => apply(l(scope), r(scope))
  })
}

class Parser {
  private index = 0
  private nodes = 0
  private depth = 0
  readonly names: string[] = []

  constructor(
    private readonly tokens: Token[],
    private readonly slots: ReadonlyMap<string, number>,
  ) {}

  parse(): Node {
    const node = this.ternary()
    const next = this.peek()
    if (next.kind !== 'end') throw new ParseError(`unexpected "${this.text(next)}"`, next.at)
    return node
  }

  private peek(): Token {
    return this.tokens[this.index] as Token
  }

  private text(token: Token): string {
    return token.kind === 'end' ? 'end of expression' : String(token.value)
  }

  private isOp(value: string): boolean {
    const token = this.peek()
    return token.kind === 'op' && token.value === value
  }

  private expect(value: string) {
    const token = this.peek()
    if (token.kind !== 'op' || token.value !== value)
      throw new ParseError(`expected "${value}", found ${this.text(token)}`, token.at)
    this.index++
  }

  private count(at: number) {
    if (++this.nodes > EXPRESSION_LIMITS.nodes)
      throw new ParseError(`is longer than ${EXPRESSION_LIMITS.nodes} terms`, at)
  }

  private nested<T>(at: number, read: () => T): T {
    if (++this.depth > EXPRESSION_LIMITS.depth)
      throw new ParseError(`nests deeper than ${EXPRESSION_LIMITS.depth} levels`, at)
    const node = read()
    this.depth--
    return node
  }

  private ternary(): Node {
    const condition = this.binaryLevel(0)
    if (!this.isOp('?')) return condition
    const at = this.peek().at
    this.index++
    const yes = this.nested(at, () => this.ternary())
    this.expect(':')
    const no = this.nested(at, () => this.ternary())
    this.count(at)
    return combine([condition, yes, no], ([c, a, b]) => {
      const test = c as Evaluate
      const left = a as Evaluate
      const right = b as Evaluate
      return (scope) => (test(scope) !== 0 ? left(scope) : right(scope))
    })
  }

  private static readonly LEVELS = [
    ['||'],
    ['&&'],
    ['<', '<=', '>', '>=', '==', '!='],
    ['+', '-'],
    ['*', '/', '%'],
  ]

  private binaryLevel(level: number): Node {
    const ops = Parser.LEVELS[level]
    if (!ops) return this.unary()
    let left = this.binaryLevel(level + 1)
    for (;;) {
      const token = this.peek()
      if (token.kind !== 'op' || !ops.includes(token.value)) return left
      this.index++
      this.count(token.at)
      left = binary(token.value, left, this.binaryLevel(level + 1))
    }
  }

  private unary(): Node {
    const token = this.peek()
    if (
      token.kind === 'op' &&
      (token.value === '-' || token.value === '+' || token.value === '!')
    ) {
      this.index++
      this.count(token.at)
      const operand = this.nested(token.at, () => this.unary())
      if (token.value === '+') return operand
      const negate = token.value === '-'
      return combine([operand], ([value]) => {
        const read = value as Evaluate
        return negate ? (scope) => -read(scope) : (scope) => (read(scope) === 0 ? 1 : 0)
      })
    }
    return this.power()
  }

  /** Right-associative and above unary minus: `-x^2` is `-(x^2)`, `2^-1` is a half. */
  private power(): Node {
    const base = this.primary()
    if (!this.isOp('^')) return base
    const at = this.peek().at
    this.index++
    this.count(at)
    return binary(
      '^',
      base,
      this.nested(at, () => this.unary()),
    )
  }

  private primary(): Node {
    const token = this.peek()
    this.count(token.at)
    if (token.kind === 'number') {
      this.index++
      return constant(token.value)
    }
    if (token.kind === 'op' && token.value === '(') {
      this.index++
      const inner = this.nested(token.at, () => this.ternary())
      this.expect(')')
      return inner
    }
    if (token.kind === 'name') {
      this.index++
      if (this.isOp('(')) return this.call(token.value, token.at)
      return this.variable(token.value, token.at)
    }
    throw new ParseError(
      token.kind === 'end' ? 'ends too early' : `unexpected "${this.text(token)}"`,
      token.at,
    )
  }

  private variable(name: string, at: number): Node {
    const value = EXPRESSION_CONSTANTS[name]
    if (value !== undefined) return constant(value)
    if (EXPRESSION_FUNCTIONS[name])
      throw new ParseError(`${name} is a function: write ${name}(…)`, at)
    const slot = this.slots.get(name)
    if (slot === undefined) {
      const known = [...this.slots.keys()].join(', ')
      throw new ParseError(`unknown name "${name}"; names available here: ${known || 'none'}`, at)
    }
    if (!this.names.includes(name)) this.names.push(name)
    return { evaluate: (scope) => scope[slot] as number }
  }

  private call(name: string, at: number): Node {
    const fn = EXPRESSION_FUNCTIONS[name]
    if (!fn) throw new ParseError(`unknown function "${name}"`, at)
    this.index++
    const args: Node[] = []
    if (!this.isOp(')')) {
      args.push(this.nested(at, () => this.ternary()))
      while (this.isOp(',')) {
        this.index++
        args.push(this.nested(at, () => this.ternary()))
      }
    }
    this.expect(')')
    const [low, high] = fn.arity
    if (args.length < low || args.length > high) {
      const expected = low === high ? `${low}` : `${low} to ${high}`
      throw new ParseError(`${name} takes ${expected} arguments, got ${args.length}`, at)
    }
    return combine(args, (reads) => {
      const [a, b, c, d] = reads
      if (reads.length === 1) return (scope) => fn.call((a as Evaluate)(scope))
      if (reads.length === 2)
        return (scope) => fn.call((a as Evaluate)(scope), (b as Evaluate)(scope))
      if (reads.length === 3)
        return (scope) =>
          fn.call((a as Evaluate)(scope), (b as Evaluate)(scope), (c as Evaluate)(scope))
      return (scope) =>
        fn.call(
          (a as Evaluate)(scope),
          (b as Evaluate)(scope),
          (c as Evaluate)(scope),
          (d as Evaluate)(scope),
        )
    })
  }
}

/** A number in a spec field that takes an expression: a literal is the simplest expression. */
export type ExpressionSource = number | string

export function compileExpression(
  source: ExpressionSource,
  slots: ReadonlyMap<string, number>,
):
  | { error: ExpressionError; expression?: never }
  | { error?: never; expression: CompiledExpression } {
  if (typeof source === 'number') {
    if (!Number.isFinite(source)) return { error: { at: 0, message: 'must be a finite number' } }
    return { expression: { evaluate: () => source, names: [] } }
  }
  if (source.length > EXPRESSION_LIMITS.length)
    return { error: { at: 0, message: `is longer than ${EXPRESSION_LIMITS.length} characters` } }
  try {
    const parser = new Parser(tokenize(source), slots)
    const node = parser.parse()
    return { expression: { evaluate: node.evaluate, names: parser.names } }
  } catch (error) {
    if (error instanceof ParseError) return { error: { at: error.at, message: error.message } }
    throw error
  }
}

export const describeExpressionError = (source: ExpressionSource, error: ExpressionError) =>
  typeof source === 'string' && source.length > 0
    ? `${error.message} (at character ${error.at + 1} of "${source}")`
    : error.message
