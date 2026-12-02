'use client'

import { IconChevronLeft, IconChevronRight, IconFocusCentered } from '@tabler/icons-react'
import dynamic from 'next/dynamic'
import {
  type CSSProperties,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { useNearViewport } from '@/hooks/use-near-viewport'
import { readPrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { GPU_PRIORITY } from '@/lib/webgl/gpu-budget'
import { useGpuLease } from '@/lib/webgl/use-gpu-lease'
import { detectGPUCapability } from '@/lib/webgl/utils/gpu-detection'
import { cn } from '@/utilities/ui'
import type { ExplorableSpec } from '../../spec/explorable'
import { FigureControl } from '../figure-control'
import { ExplorableSvg, SVG_QUALITY, seriesColor } from './explorable-svg'
import {
  axisLabels,
  cameraBasis,
  type ExplorableModel,
  evaluateScene,
  explorableModel,
  formatNumber,
  paramStep,
  projectPoint,
  type Scene,
  toWorld,
  type Vec3,
  VIEW_ASPECT,
  VIEW_HALF_HEIGHT,
} from './model'
import { createExplorableStore, type ExplorableState, type ExplorableStore } from './store'

/** Shared with the lazy canvas: the canvas registers how to answer "what is under the pointer". */
export type ProbeBridge = { probe: ((nx: number, ny: number) => ExplorableState['hover']) | null }

type ContextValue = { bridge: ProbeBridge; model: ExplorableModel; store: ExplorableStore }

const ExplorableContext = createContext<ContextValue | null>(null)

export const useExplorableContext = (): ContextValue => {
  const value = use(ExplorableContext)
  if (!value) throw new Error('An explorable part rendered outside ExplorableProvider')
  return value
}

export const useExplorable = <T,>(selector: (state: ExplorableState) => T): T =>
  useStore(useExplorableContext().store, selector)

/** One model and one store per figure, shared by its key, stage, tour and controls. */
export function ExplorableProvider({
  children,
  spec,
}: {
  children: ReactNode
  spec: ExplorableSpec
}) {
  const [value] = useState<ContextValue>(() => {
    const model = explorableModel(spec)
    const reduced = () => typeof window !== 'undefined' && readPrefersReducedMotion()
    return { bridge: { probe: null }, model, store: createExplorableStore(model, reduced) }
  })
  return <ExplorableContext value={value}>{children}</ExplorableContext>
}

const loadCanvas = () => import('./explorable-canvas')
const ExplorableCanvas = dynamic(loadCanvas, { ssr: false })

/** WebGL that is worth turning on: present, and not a low-power device that would drain to draw it. */
const useWebGL = () => {
  const [able, setAble] = useState(false)
  useEffect(() => {
    const gpu = detectGPUCapability()
    setAble((gpu.hasWebGL2 || gpu.hasWebGL1) && !gpu.isLowPower)
  }, [])
  return able
}

const ORBIT = { azimuthPerWidth: 300, elevationPerPixel: 0.35, wheel: 0.0025 } as const
const KEY_TURN = 10

function useOrbit(
  ref: RefObject<HTMLDivElement | null>,
  store: ExplorableStore,
  bridge: ProbeBridge,
) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const pointers = new Map<number, { x: number; y: number }>()
    let pinch = { distance: 0, zoom: 1 }
    let hoverFrame = 0
    let lastHover: { x: number; y: number } | null = null

    const spread = () => {
      const [a, b] = [...pointers.values()]
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
    }
    const probe = () => {
      hoverFrame = 0
      if (!lastHover || !bridge.probe || pointers.size) return
      const rect = element.getBoundingClientRect()
      const nx = ((lastHover.x - rect.left) / rect.width) * 2 - 1
      const ny = 1 - ((lastHover.y - rect.top) / rect.height) * 2
      store.getState().setHover(bridge.probe(nx, ny))
    }
    const down = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (event.pointerType !== 'touch') element.setPointerCapture(event.pointerId)
      element.dataset.dragging = ''
      store.getState().setHover(null)
      if (pointers.size === 2) pinch = { distance: spread(), zoom: store.getState().camera.zoom }
    }
    const move = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId)
      if (!previous) {
        if (event.pointerType !== 'mouse') return
        lastHover = { x: event.clientX, y: event.clientY }
        hoverFrame ||= requestAnimationFrame(probe)
        return
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      const state = store.getState()
      if (pointers.size >= 2) {
        if (pinch.distance > 0) state.setCamera({ zoom: (pinch.zoom * spread()) / pinch.distance })
        return
      }
      const dx = event.clientX - previous.x
      const dy = event.clientY - previous.y
      state.setCamera({
        azimuth: state.camera.azimuth - (dx / element.clientWidth) * ORBIT.azimuthPerWidth,
        // A vertical touch drag scrolls the page (`touch-action: pan-y`); only a mouse or pen tilts.
        elevation:
          event.pointerType === 'touch'
            ? state.camera.elevation
            : state.camera.elevation + dy * ORBIT.elevationPerPixel,
      })
    }
    const up = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (!pointers.size) delete element.dataset.dragging
    }
    const leave = () => {
      lastHover = null
      store.getState().setHover(null)
    }
    // Zoom only on a pinch or a held modifier: a plain wheel scrolls the article.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const { camera, setCamera } = store.getState()
      setCamera({ zoom: camera.zoom * Math.exp(-event.deltaY * ORBIT.wheel * 4) })
    }
    const reset = () => store.getState().resetView()

    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerup', up)
    element.addEventListener('pointercancel', up)
    element.addEventListener('pointerleave', leave)
    element.addEventListener('wheel', wheel, { passive: false })
    element.addEventListener('dblclick', reset)
    return () => {
      if (hoverFrame) cancelAnimationFrame(hoverFrame)
      element.removeEventListener('pointerdown', down)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerup', up)
      element.removeEventListener('pointercancel', up)
      element.removeEventListener('pointerleave', leave)
      element.removeEventListener('wheel', wheel)
      element.removeEventListener('dblclick', reset)
    }
  }, [ref, store, bridge])
}

/** View units to a percentage of the stage, the frame both renderers share. */
const toStage = (point: Vec3, zoom: number) => {
  const halfHeight = VIEW_HALF_HEIGHT / zoom
  const halfWidth = halfHeight * VIEW_ASPECT
  return {
    left: `${50 + (point[0] / halfWidth) * 50}%`,
    top: `${50 - (point[1] / halfHeight) * 50}%`,
  }
}

const ALIGN = { start: '0%', middle: '-50%', end: '-100%' } as const

const AxisLabels = ({ model }: { model: ExplorableModel }) => {
  const camera = useExplorable((state) => state.camera)
  const basis = cameraBasis(camera)
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {axisLabels(model, camera).map((label) => (
        <span
          className={cn(
            'absolute whitespace-nowrap tabular-nums',
            label.kind === 'title'
              ? 'text-foreground text-xs font-medium'
              : 'text-muted-foreground text-[0.6875rem]',
          )}
          key={label.key}
          style={{
            ...toStage(projectPoint(basis, label.position), camera.zoom),
            transform: `translate(${ALIGN[label.align]}, -50%)`,
          }}
        >
          {label.text}
        </span>
      ))}
    </div>
  )
}

const MarkerLabels = ({ model, scene }: { model: ExplorableModel; scene: Scene }) => {
  const camera = useExplorable((state) => state.camera)
  const basis = cameraBasis(camera)
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {scene.markers.map((marker, index) => {
        const spec = model.spec.markers?.[index]
        if (!marker.position || !spec) return null
        const at = projectPoint(basis, toWorld(model, ...marker.position))
        return (
          <span
            className="bg-background/80 text-foreground absolute rounded-sm px-1.5 py-0.5 text-xs font-medium whitespace-nowrap backdrop-blur-xs"
            key={spec.id}
            style={{ ...toStage(at, camera.zoom), transform: 'translate(12px, -120%)' }}
          >
            {spec.label}
          </span>
        )
      })}
    </div>
  )
}

const axisName = (model: ExplorableModel, axis: 'x' | 'y' | 'z') => model.spec.axes[axis].label

const HoverReadout = ({ model }: { model: ExplorableModel }) => {
  const hover = useExplorable((state) => state.hover)
  if (!hover) return null
  const [x, y, z] = hover.values
  return (
    <div className="bg-background/85 text-foreground pointer-events-none absolute top-2 left-2 rounded-md border px-2.5 py-1.5 text-xs tabular-nums backdrop-blur-xs">
      {hover.label ? <p className="mb-0.5 font-medium">{hover.label}</p> : null}
      <p className="text-muted-foreground">
        {axisName(model, 'x')} <span className="text-foreground">{formatNumber(x)}</span>
        {'  ·  '}
        {axisName(model, 'y')} <span className="text-foreground">{formatNumber(y)}</span>
        {'  ·  '}
        {axisName(model, 'z')} <span className="text-foreground">{formatNumber(z)}</span>
      </p>
    </div>
  )
}

/**
 * The 3D view: the SVG drawing first (server HTML, and the live view wherever
 * WebGL is not admitted), the WebGL canvas over it once its first frame is
 * drawn, and the labels both share on top.
 */
export function ExplorableStage({
  describedBy,
  label,
  labelledBy,
}: {
  describedBy: string
  label: string
  labelledBy?: string
}) {
  const { bridge, model, store } = useExplorableContext()
  const ref = useRef<HTMLDivElement>(null)
  const svgId = `explorable-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`
  const leaseId = useId()
  const prefetch = useNearViewport(ref, '100% 0px', { once: true })
  const near = useNearViewport(ref, '25% 0px')
  const webgl = useWebGL()
  const [lost, setLost] = useState(false)
  const live = useGpuLease(leaseId, near && webgl && !lost, 'figure', GPU_PRIORITY.block)
  const [ready, setReady] = useState(false)
  const params = useExplorable((state) => state.params)
  const camera = useExplorable((state) => state.camera)
  const visible = useExplorable((state) => state.visible)
  const scene = useMemo(() => evaluateScene(model, params, SVG_QUALITY), [model, params])

  useEffect(() => {
    if (prefetch) void loadCanvas()
  }, [prefetch])
  useEffect(() => {
    if (!live) setReady(false)
  }, [live])
  useOrbit(ref, store, bridge)

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { camera: now, resetView, setCamera } = store.getState()
    const turns: Record<string, Partial<typeof now>> = {
      ArrowLeft: { azimuth: now.azimuth + KEY_TURN },
      ArrowRight: { azimuth: now.azimuth - KEY_TURN },
      ArrowUp: { elevation: now.elevation + KEY_TURN / 2 },
      ArrowDown: { elevation: now.elevation - KEY_TURN / 2 },
      '+': { zoom: now.zoom * 1.15 },
      '=': { zoom: now.zoom * 1.15 },
      '-': { zoom: now.zoom / 1.15 },
    }
    if (event.key === 'Home' || event.key === '0') resetView()
    else if (turns[event.key]) setCamera(turns[event.key] as Partial<typeof now>)
    else return
    event.preventDefault()
  }

  return (
    <div className="relative">
      <span className="sr-only" id={`${svgId}-keys`}>
        Arrow keys turn the view, plus and minus zoom, Home resets it.
      </span>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls; this groups a 3D view. */}
      <div
        aria-describedby={`${describedBy} ${svgId}-keys`}
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        aria-roledescription="3D view"
        className="explorable-stage focus-visible:ring-ring/40 relative aspect-[4/3] w-full cursor-grab touch-pan-y rounded-md outline-none select-none focus-visible:ring-2 data-[dragging]:cursor-grabbing"
        onKeyDown={onKeyDown}
        ref={ref}
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the view is operated from the keyboard.
        tabIndex={0}
      >
        {ready ? null : (
          <ExplorableSvg camera={camera} id={svgId} model={model} scene={scene} visible={visible} />
        )}
        {live ? (
          <ExplorableCanvas
            bridge={bridge}
            model={model}
            onLost={() => setLost(true)}
            onReady={() => setReady(true)}
            ready={ready}
            store={store}
          />
        ) : null}
        <AxisLabels model={model} />
        <MarkerLabels model={model} scene={scene} />
        <HoverReadout model={model} />
        <Button
          aria-label="Reset view"
          className="text-muted-foreground absolute top-1 right-1"
          onClick={() => store.getState().resetView()}
          size="icon"
          variant="ghost"
        >
          <IconFocusCentered aria-hidden />
        </Button>
      </div>
      <p className="text-muted-foreground mt-2 text-xs">
        <span className="pointer-coarse:hidden">
          Drag to turn, hover to read values, Ctrl and scroll to zoom.
        </span>
        <span className="hidden pointer-coarse:inline">Swipe sideways to turn, pinch to zoom.</span>
      </p>
    </div>
  )
}

/** The legend, in the figure's title line: each entry shows or hides its layer. */
export function ExplorableKey() {
  const { model, store } = useExplorableContext()
  const visible = useExplorable((state) => state.visible)
  const entries = model.spec.layers.flatMap((layer, index) => {
    const slots = model.colors[index] ?? []
    const swatch: CSSProperties =
      slots.length === 0
        ? { background: 'linear-gradient(90deg, var(--figure-ramp-low), var(--figure-ramp-high))' }
        : { background: seriesColor(slots[0]) }
    if (layer.type === 'points' && layer.groups?.length)
      return [
        {
          index,
          label: layer.label,
          swatch: {
            background: `linear-gradient(90deg, ${slots.map((slot) => seriesColor(slot)).join(', ')})`,
          },
        },
      ]
    return [{ index, label: layer.label, swatch }]
  })
  if (entries.length < 2) return null
  return (
    <ul className="flex flex-wrap gap-x-1 gap-y-1 text-sm">
      {entries.map((entry) => (
        <li key={entry.index}>
          <button
            aria-pressed={visible[entry.index] ?? true}
            className="pressable-subtle hover:bg-muted flex items-center gap-2 rounded-sm px-1.5 py-0.5 transition-opacity aria-[pressed=false]:opacity-45"
            onClick={() => store.getState().toggleLayer(entry.index)}
            type="button"
          >
            <span aria-hidden className="h-2.5 w-4 rounded-[2px]" style={entry.swatch} />
            {entry.label}
          </button>
        </li>
      ))}
    </ul>
  )
}

export function ExplorableTour() {
  const { model, store } = useExplorableContext()
  const stop = useExplorable((state) => state.stop)
  const tour = model.spec.tour ?? []
  const current = tour[stop]
  if (!current) return null
  const { goTo } = store.getState()
  return (
    <section
      aria-label="Guided tour"
      className="border-border rounded-md border p-4"
      data-tour-count={tour.length}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <ol className="flex items-center gap-1.5">
          {tour.map((entry, index) => (
            <li key={entry.title}>
              <button
                aria-current={index === stop ? 'step' : undefined}
                aria-label={`Step ${index + 1}: ${entry.title}`}
                className="bg-border aria-[current=step]:bg-foreground hover:bg-muted-foreground block h-1.5 w-5 rounded-full transition-colors"
                onClick={() => goTo(index)}
                type="button"
              />
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-1">
          <Button
            aria-label="Previous step"
            disabled={stop === 0}
            onClick={() => goTo(stop - 1)}
            size="icon"
            variant="outline"
          >
            <IconChevronLeft aria-hidden />
          </Button>
          <Button
            aria-label="Next step"
            disabled={stop === tour.length - 1}
            onClick={() => goTo(stop + 1)}
            size="icon"
            variant="outline"
          >
            <IconChevronRight aria-hidden />
          </Button>
        </div>
      </div>
      <div aria-live="polite">
        <p className="text-muted-foreground mb-1 text-xs tabular-nums">
          {stop + 1} of {tour.length}
        </p>
        <p className="font-medium text-balance">{current.title}</p>
        <p className="text-muted-foreground mt-1 text-sm text-pretty">{current.body}</p>
      </div>
    </section>
  )
}

export function ExplorableControls() {
  const { model, store } = useExplorableContext()
  const params = useExplorable((state) => state.params)
  const start = useMemo(() => model.startParams(), [model])
  if (!model.params.length) return null
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-x-8 gap-y-3">
      {model.params.map((param, index) => {
        const step = paramStep(param)
        return (
          <FigureControl
            format={(next) => `${formatNumber(next, step)}${param.unit ? ` ${param.unit}` : ''}`}
            key={param.id}
            label={param.label}
            max={param.max}
            min={param.min}
            onChange={(next) => store.getState().setParam(index, next)}
            origin={start[index] ?? param.value}
            step={step}
            value={params[index] ?? param.value}
          />
        )
      })}
    </div>
  )
}

/** Each marker's coordinates, live: the numbers the drawing is about. */
export function ExplorableReadout() {
  const { model } = useExplorableContext()
  const params = useExplorable((state) => state.params)
  const scene = useMemo(() => evaluateScene(model, params, SVG_QUALITY), [model, params])
  const markers = model.spec.markers ?? []
  if (!markers.length) return null
  return (
    <dl className="grid gap-1.5 text-sm tabular-nums">
      {markers.map((marker, index) => {
        const position = scene.markers[index]?.position
        return (
          <div className="flex flex-wrap gap-x-3" key={marker.id}>
            <dt className="font-medium">{marker.label}</dt>
            <dd className="text-muted-foreground">
              {position
                ? (['x', 'y', 'z'] as const)
                    .map(
                      (axis, at) =>
                        `${axisName(model, axis)} ${formatNumber(position[at] as number)}`,
                    )
                    .join(', ')
                : 'off the plot'}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
