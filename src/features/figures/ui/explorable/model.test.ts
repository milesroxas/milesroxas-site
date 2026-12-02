import { describe, expect, it } from 'vitest'
import { EXPLORABLE_CORPUS } from '../../explorable-corpus'
import type { ExplorableSpec } from '../../spec/explorable'
import { contourSegments } from './contours'
import {
  axisLabels,
  cameraBasis,
  evaluateScene,
  explorableModel,
  formatNumber,
  projectPoint,
  toWorld,
} from './model'

const spec = EXPLORABLE_CORPUS.gradientDescent?.spec as ExplorableSpec

describe('explorableModel', () => {
  const model = explorableModel(spec)

  it('opens on the first tour stop', () => {
    expect(model.startParams()).toEqual([0.1, 25, 2.5, 2.2])
  })

  it('treats a tour stop as absolute: a param it omits returns to its own value', () => {
    const stops = spec.tour ?? []
    stops.forEach((stop, index) => {
      const params = model.paramsAt(index)
      model.params.forEach((param, at) => {
        expect(params[at]).toBe(stop.set?.[param.id] ?? param.value)
      })
    })
  })

  it('walks the path downhill and puts the marker on its last step', () => {
    const scene = evaluateScene(model, model.startParams())
    const path = scene.layers[1]
    if (path?.type !== 'path') throw new Error('expected a path')
    expect(path.points.length).toBe(26 * 3)
    const first = path.points[2] as number
    const last = path.points[path.points.length - 1] as number
    expect(last).toBeLessThan(first)
    expect(scene.markers[0]?.position?.[2]).toBeCloseTo(last, 5)
  })

  it('evaluates every corpus example without a non-finite height', () => {
    for (const example of Object.values(EXPLORABLE_CORPUS)) {
      const scene = evaluateScene(
        explorableModel(example.spec),
        explorableModel(example.spec).startParams(),
      )
      for (const layer of scene.layers)
        if (layer.type === 'surface') expect(layer.heights.every(Number.isFinite)).toBe(true)
    }
  })

  it('fits a z domain when the spec leaves it out', () => {
    const open = explorableModel({ ...spec, axes: { ...spec.axes, z: { label: 'Loss' } } })
    expect(open.zDomain[0]).toBeLessThan(0)
    expect(open.zDomain[1]).toBeGreaterThan(5)
  })

  it('maps the data box onto the world box', () => {
    expect(toWorld(model, -3, -3, -0.6)).toEqual([-1, 0, 1])
    expect(toWorld(model, 3, 3, 5.5)).toEqual([1, 1.2, -1])
    expect(toWorld(model, 0, 0, 100)[1]).toBe(1.2)
  })

  it('puts the vertical axis labels on the left of the view', () => {
    const camera = { azimuth: -35, elevation: 28, zoom: 1 }
    const basis = cameraBasis(camera)
    const zTicks = axisLabels(model, camera).filter(
      (label) => label.key.startsWith('z') && label.kind === 'tick',
    )
    for (const tick of zTicks) expect(projectPoint(basis, tick.position)[0]).toBeLessThan(0)
  })
})

describe('contourSegments', () => {
  it('crosses a ramp once per level', () => {
    const heights = Float32Array.from([0, 1, 0, 1])
    expect(contourSegments(heights, 1, 1, [0, 1])).toEqual([
      [0.5, 0, 0.5],
      [0.5, 1, 0.5],
    ])
  })
})

describe('formatNumber', () => {
  it('uses a true minus and the step for decimals', () => {
    expect(formatNumber(-1.5)).toBe('−1.5')
    expect(formatNumber(0.25, 0.25)).toBe('0.25')
    expect(formatNumber(3, 1)).toBe('3')
    expect(formatNumber(1234.5)).toBe('1235')
  })
})
