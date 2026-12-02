import { describe, expect, it } from 'vitest'
import { compileExpression } from './expression'

const slots = new Map([
  ['x', 0],
  ['y', 1],
  ['rate', 2],
])
const run = (source: string, x = 0, y = 0, rate = 0) => {
  const { error, expression } = compileExpression(source, slots)
  if (error) throw new Error(error.message)
  return expression.evaluate(Float64Array.from([x, y, rate]))
}
const errorOf = (source: string) => compileExpression(source, slots).error?.message

describe('compileExpression', () => {
  it('follows the usual precedence', () => {
    expect(run('1 + 2 * 3')).toBe(7)
    expect(run('-x^2', 3)).toBe(-9)
    expect(run('2^3^2')).toBe(512)
    expect(run('2^-1')).toBe(0.5)
    expect(run('(1 + 2) * 3')).toBe(9)
  })
  it('reads names, constants and functions', () => {
    expect(run('x * rate + y', 2, 1, 3)).toBe(7)
    expect(run('cos(pi)')).toBe(-1)
    expect(run('clamp(x, 0, 1)', 4)).toBe(1)
    expect(run('hypot(3, 4)')).toBe(5)
    expect(run('smoothstep(0, 1, 0.5)')).toBe(0.5)
  })
  it('compares and branches', () => {
    expect(run('x > 1 ? 10 : 20', 2)).toBe(10)
    expect(run('x > 1 && y < 1 ? 1 : 0', 2, 3)).toBe(0)
    expect(run('!(x == 0)', 0)).toBe(0)
  })
  it('lists the names an expression reads', () => {
    expect(compileExpression('x * rate + x', slots).expression?.names).toEqual(['x', 'rate'])
  })
  it('names what is wrong and where', () => {
    expect(errorOf('alpha * x')).toBe('unknown name "alpha"; names available here: x, y, rate')
    expect(errorOf('2x')).toBe('write "2 * x…": multiplication needs a *')
    expect(errorOf('sin x')).toBe('sin is a function: write sin(…)')
    expect(errorOf('atan2(1)')).toBe('atan2 takes 2 arguments, got 1')
    expect(errorOf('eval(1)')).toBe('unknown function "eval"')
    expect(errorOf('(1 + 2')).toBe('expected ")", found end of expression')
    expect(errorOf('x;')).toBe('unexpected ";"')
  })
  it('refuses expressions past the limits', () => {
    expect(errorOf(`${'x+'.repeat(320)}x`)).toMatch(/longer than 600 characters/)
    expect(errorOf(`${'('.repeat(40)}x${')'.repeat(40)}`)).toMatch(/nests deeper/)
  })
  it('folds constant work out of the per-vertex closure', () => {
    const { expression } = compileExpression('2 * pi * 3', slots)
    expect(expression?.evaluate(new Float64Array(0))).toBeCloseTo(6 * Math.PI)
  })
})
