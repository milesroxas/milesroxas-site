import { describe, expect, it } from 'vitest'
import { checkFigureBlock } from './authoring'
import { EXPLORABLE_CORPUS } from './explorable-corpus'

const block = (name: keyof typeof EXPLORABLE_CORPUS) => ({
  blockType: 'explorable',
  ...structuredClone(EXPLORABLE_CORPUS[name]),
})

describe('checkFigureBlock', () => {
  it('passes every explorable example with no errors and no warnings', () => {
    for (const name of Object.keys(EXPLORABLE_CORPUS) as (keyof typeof EXPLORABLE_CORPUS)[]) {
      const report = checkFigureBlock(block(name))
      expect({ name, ...report }).toMatchObject({ name, errors: [], warnings: [] })
    }
  })

  it('warns when a surface leaves the z domain', () => {
    const wave = block('waveInterference')
    wave.spec.axes.z.domain = [-0.2, 0.2]
    const { errors, warnings } = checkFigureBlock(wave)
    expect(errors).toEqual([])
    expect(warnings.map((warning) => warning.message).join('\n')).toMatch(
      /outside the z domain \[-0\.2, 0\.2\]: it flattens against the box/,
    )
  })

  it('refuses an em dash and stored geometry', () => {
    const wave = { ...block('waveInterference'), caption: 'Two sources — one field', geometry: {} }
    const paths = checkFigureBlock(wave).errors.map((error) => error.path)
    expect(paths).toEqual(expect.arrayContaining(['caption', 'geometry']))
  })
})
