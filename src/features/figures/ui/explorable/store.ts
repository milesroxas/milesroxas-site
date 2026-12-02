import { createStore } from 'zustand/vanilla'
import { type CameraState, DEFAULT_CAMERA, type ExplorableModel, visibleAt } from './model'

export type Hover = { layer: number; values: [number, number, number]; label?: string }

export type ExplorableState = {
  params: number[]
  camera: CameraState
  visible: boolean[]
  stop: number
  hover: Hover | null
  setParam: (index: number, value: number) => void
  setCamera: (camera: Partial<CameraState>) => void
  toggleLayer: (index: number) => void
  goTo: (stop: number) => void
  resetView: () => void
  setHover: (hover: Hover | null) => void
}

export type ExplorableStore = ReturnType<typeof createExplorableStore>

/** Content transitions on this site take about a second; a tour stop eases over the same. */
export const TOUR_DURATION = 1000

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** Shortest way round, so a stop at 170° from one at -170° turns 20°, not 340°. */
const turn = (from: number, to: number) => {
  const delta = ((((to - from) % 360) + 540) % 360) - 180
  return from + delta
}

const clampCamera = (camera: CameraState): CameraState => ({
  azimuth: ((((camera.azimuth + 180) % 360) + 360) % 360) - 180,
  elevation: Math.min(90, Math.max(2, camera.elevation)),
  zoom: Math.min(2.5, Math.max(0.6, camera.zoom)),
})

export function createExplorableStore(model: ExplorableModel, reducedMotion: () => boolean) {
  let frame = 0
  const cancel = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }

  return createStore<ExplorableState>()((set, get) => {
    const ease = (params: number[], camera: CameraState) => {
      cancel()
      if (reducedMotion() || typeof requestAnimationFrame !== 'function') {
        set({ params, camera: clampCamera(camera) })
        return
      }
      const from = { params: get().params, camera: get().camera }
      const target = { ...camera, azimuth: turn(from.camera.azimuth, camera.azimuth) }
      const start = performance.now()
      const step = (now: number) => {
        const t = easeInOutCubic(Math.min(1, (now - start) / TOUR_DURATION))
        const mix = (a: number, b: number) => a + (b - a) * t
        set({
          params: from.params.map((value, index) => mix(value, params[index] ?? value)),
          camera: clampCamera({
            azimuth: mix(from.camera.azimuth, target.azimuth),
            elevation: mix(from.camera.elevation, target.elevation),
            zoom: mix(from.camera.zoom, target.zoom),
          }),
        })
        frame = t < 1 ? requestAnimationFrame(step) : 0
      }
      frame = requestAnimationFrame(step)
    }

    const stopCamera = (stop: number): CameraState => {
      const { spec } = model
      return { ...DEFAULT_CAMERA, ...defined(spec.camera), ...defined(spec.tour?.[stop]?.camera) }
    }

    return {
      params: model.startParams(),
      camera: model.startCamera(),
      visible: model.startVisible(),
      stop: 0,
      hover: null,
      setParam: (index, value) => {
        cancel()
        const params = get().params.slice()
        params[index] = value
        set({ params })
      },
      setCamera: (camera) => {
        cancel()
        set({ camera: clampCamera({ ...get().camera, ...camera }) })
      },
      toggleLayer: (index) => {
        const visible = get().visible.slice()
        visible[index] = !visible[index]
        set({ visible })
      },
      goTo: (stop) => {
        const tour = model.spec.tour ?? []
        const next = Math.max(0, Math.min(tour.length - 1, stop))
        set({ stop: next, visible: visibleAt(model.spec, next), hover: null })
        ease(model.paramsAt(next), stopCamera(next))
      },
      resetView: () => ease(get().params, stopCamera(get().stop)),
      setHover: (hover) => {
        const current = get().hover
        if (current === hover) return
        if (
          current &&
          hover &&
          current.layer === hover.layer &&
          current.values.every((value, index) => value === hover.values[index])
        )
          return
        set({ hover })
      },
    }
  })
}

const defined = <T extends object>(value: T | undefined): Partial<T> =>
  value
    ? (Object.fromEntries(
        Object.entries(value).filter(([, entry]) => entry !== undefined),
      ) as Partial<T>)
    : {}
