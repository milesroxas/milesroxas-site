import { describe, expect, it } from 'vitest'
import { EXPLORABLE_CORPUS } from '../explorable-corpus'
import { type ExplorableSpec, explorableSpecSchema, usedNames } from './explorable'
import { explorableSpecJsonSchema } from './json-schema'
import { describeIssues, readSpec } from './read'

const base = EXPLORABLE_CORPUS.gradientDescent?.spec as ExplorableSpec
const issuesOf = (value: unknown) =>
  describeIssues(readSpec(explorableSpecSchema, value).issues ?? [])

describe('the explorable corpus', () => {
  it.each(Object.entries(EXPLORABLE_CORPUS))('accepts %s', (_, example) => {
    expect(readSpec(explorableSpecSchema, example.spec).issues).toBeUndefined()
  })
  it('generates a JSON Schema for the admin and MCP', () => {
    expect(explorableSpecJsonSchema.schema).toMatchObject({ type: 'object' })
  })
})

describe('explorableSpecSchema refusals name the path and the fix', () => {
  it('an unknown name in an expression', () => {
    const layers = [{ ...base.layers[0], z: 'x^2 + lr * y' }, base.layers[1]]
    expect(issuesOf({ ...base, layers })).toMatch(
      /^layers\[0\]\.z: unknown name "lr"; names available here: x, y, rate, steps, startX, startY/,
    )
  })
  it('a path on a layer that is not a surface', () => {
    const [surface, path] = base.layers
    expect(issuesOf({ ...base, layers: [surface, { ...path, on: 'nope' }] })).toBe(
      'layers[1].on: must name a surface layer; "nope" is not one',
    )
  })
  it('a tour stop outside a param range', () => {
    const tour = [{ title: 'A', body: 'B', set: { rate: 9 } }]
    expect(issuesOf({ ...base, tour })).toBe('tour[0].set.rate: must sit inside [0.01, 2.2]')
  })
  it('a tour stop naming a param that does not exist', () => {
    const tour = [{ title: 'A', body: 'B', set: { speed: 1 } }]
    expect(issuesOf({ ...base, tour })).toBe('tour[0].set.speed: "speed" is not a param id')
  })
  it('a reserved or repeated id', () => {
    const params = [{ id: 'pi', label: 'Pi', min: 0, max: 1, value: 0 }]
    expect(issuesOf({ ...base, params, tour: undefined })).toMatch(
      /params\[0\]\.id: "pi" is a reserved name/,
    )
  })
  it('an expression that is never a number', () => {
    const layers = [{ type: 'surface', id: 's', label: 'S', z: 'log(-1 - x^2)' }]
    expect(issuesOf({ ...base, params: [], layers, markers: [], tour: [] })).toBe(
      'layers[0].z: is not a finite number anywhere it was sampled at the starting param values',
    )
  })
  it('a point outside its axis', () => {
    const layers = [{ type: 'points', id: 'p', label: 'P', points: [{ x: 9, y: 0, z: 0 }] }]
    expect(issuesOf({ ...base, params: [], layers, markers: [], tour: [] })).toBe(
      'layers[0].points[0].x: 9 is outside axes.x.domain',
    )
  })
  it('more series than colors', () => {
    const curve = (id: string) => ({
      type: 'curve',
      id,
      label: id,
      x: 't',
      y: 't',
      z: 't',
      t: [0, 1],
    })
    const layers = ['c1', 'c2', 'c3', 'c4', 'c5'].map(curve)
    expect(issuesOf({ ...base, params: [], layers, markers: [], tour: [] })).toMatch(
      /^layers: needs 5 series colors and there are 4/,
    )
  })
})

describe('usedNames', () => {
  it('finds every param the layers and markers read', () => {
    const used = usedNames(base)
    expect(
      [...used].filter((name) => base.params?.some((param) => param.id === name)).sort(),
    ).toEqual(['rate', 'startX', 'startY', 'steps'])
  })
})
