'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CurvePath,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  IcosahedronGeometry,
  type InstancedMesh,
  LineCurve3,
  type Mesh,
  type Object3D,
  type OrthographicCamera,
  Object3D as Placer,
  Quaternion,
  Raycaster,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { useStore } from 'zustand'
import { ContextGuard } from '@/lib/webgl/components/context-guard'
import { contourSegments } from './contours'
import type { ProbeBridge } from './explorable-ui'
import {
  arrowSegments,
  BOX_CENTER,
  BOX_HEIGHT,
  barHalfWidth,
  cameraBasis,
  type ExplorableModel,
  evaluateScene,
  gridTicks,
  heightUnit,
  type Scene,
  toWorld,
  type Vec3,
  VIEW_HALF_HEIGHT,
  zEdgeCorner,
} from './model'
import { type FigurePalette, linear, type Rgb, rampTable, readPalette } from './palette'
import type { ExplorableStore } from './store'

/**
 * The WebGL view, in its own chunk. It draws only when something changed
 * (`frameloop="demand"`): a dragged slider or a turned camera costs a frame,
 * a figure at rest costs nothing. Geometry is rebuilt in place on every
 * param change and disposed with its owner.
 */

const DPR: [number, number] = [1, 2]
const GL = { alpha: true, antialias: true, powerPreference: 'default' } as const
const CAMERA = {
  left: -1,
  right: 1,
  top: 1,
  bottom: -1,
  near: 0.1,
  far: 100,
  position: [0, 0, 10] as Vec3,
}
const LIGHT_DIRECTION: Vec3 = [-0.4, 1, 0.7]

type Targets = Map<number, Object3D>

const color = (rgb: Rgb) => new Color().setRGB(...linear(rgb))

/** Re-reads the palette when the theme flips, so the scene follows its ground like the SVG does. */
function usePalette(ref: RefObject<HTMLDivElement | null>): FigurePalette | null {
  const [palette, setPalette] = useState<FigurePalette | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const read = () => setPalette(readPalette(element))
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributeFilter: ['class', 'data-theme'],
      attributes: true,
    })
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener('change', read)
    return () => {
      observer.disconnect()
      scheme.removeEventListener('change', read)
    }
  }, [ref])
  return palette
}

function Rig({ store }: { store: ExplorableStore }) {
  const camera = useThree((state) => state.camera) as OrthographicCamera
  const size = useThree((state) => state.size)
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    const apply = ({ camera: view }: ReturnType<ExplorableStore['getState']>) => {
      const { toCamera } = cameraBasis(view)
      camera.position.set(
        BOX_CENTER[0] + toCamera[0] * 10,
        BOX_CENTER[1] + toCamera[1] * 10,
        BOX_CENTER[2] + toCamera[2] * 10,
      )
      camera.up.set(0, 1, 0)
      camera.lookAt(...BOX_CENTER)
      const halfHeight = VIEW_HALF_HEIGHT / view.zoom
      const halfWidth = halfHeight * (size.width / Math.max(1, size.height))
      camera.left = -halfWidth
      camera.right = halfWidth
      camera.top = halfHeight
      camera.bottom = -halfHeight
      camera.updateProjectionMatrix()
      invalidate()
    }
    apply(store.getState())
    return store.subscribe((state, previous) => {
      if (state.camera !== previous.camera) apply(state)
    })
  }, [camera, size, store, invalidate])
  return null
}

function Floor({
  model,
  palette,
  store,
}: {
  model: ExplorableModel
  palette: FigurePalette
  store: ExplorableStore
}) {
  const camera = useStore(store, (state) => state.camera)
  const corner = zEdgeCorner(camera)
  const grid = useMemo(() => {
    const ticks = gridTicks(model)
    const points: number[] = []
    for (const tick of ticks.x) {
      const [x] = toWorld(model, tick.value, model.yDomain[0], model.zDomain[0])
      points.push(x, 0, -1, x, 0, 1)
    }
    for (const tick of ticks.y) {
      const [, , z] = toWorld(model, model.xDomain[0], tick.value, model.zDomain[0])
      points.push(-1, 0, z, 1, 0, z)
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
    return geometry
  }, [model])
  const outline = useMemo(() => {
    const geometry = new BufferGeometry()
    geometry.setAttribute(
      'position',
      new Float32BufferAttribute(
        [-1, 0, -1, 1, 0, -1, 1, 0, -1, 1, 0, 1, 1, 0, 1, -1, 0, 1, -1, 0, 1, -1, 0, -1],
        3,
      ),
    )
    return geometry
  }, [])
  const edge = useMemo(() => {
    const points = [corner[0], 0, corner[2], corner[0], BOX_HEIGHT, corner[2]]
    for (const tick of gridTicks(model).z) {
      const y = heightUnit(model, tick.value) * BOX_HEIGHT
      points.push(corner[0], y, corner[2], corner[0] * 1.04, y, corner[2] * 1.04)
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
    return geometry
  }, [model, corner[0], corner[2]])
  useEffect(() => () => grid.dispose(), [grid])
  useEffect(() => () => outline.dispose(), [outline])
  useEffect(() => () => edge.dispose(), [edge])
  return (
    <group>
      <lineSegments geometry={grid}>
        <lineBasicMaterial color={color(palette.grid)} />
      </lineSegments>
      <lineSegments geometry={outline}>
        <lineBasicMaterial color={color(palette.muted)} opacity={0.6} transparent />
      </lineSegments>
      <lineSegments geometry={edge}>
        <lineBasicMaterial color={color(palette.muted)} opacity={0.6} transparent />
      </lineSegments>
    </group>
  )
}

function Surface({
  data,
  index,
  model,
  palette,
  targets,
  visible,
}: {
  data: Extract<Scene['layers'][number], { type: 'surface' }>
  index: number
  model: ExplorableModel
  palette: FigurePalette
  targets: Targets
  visible: boolean
}) {
  const spec = model.spec.layers[index]
  const layer = spec?.type === 'surface' ? spec : null
  const invalidate = useThree((state) => state.invalidate)
  const mesh = useRef<Mesh>(null)
  const { size, heights } = data
  const geometry = useMemo(() => {
    const n = size + 1
    const next = new BufferGeometry()
    next.setAttribute('position', new BufferAttribute(new Float32Array(n * n * 3), 3))
    next.setAttribute('color', new BufferAttribute(new Float32Array(n * n * 3), 3))
    const index: number[] = []
    for (let row = 0; row < size; row++)
      for (let col = 0; col < size; col++) {
        const a = row * n + col
        index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
      }
    next.setIndex(index)
    return next
  }, [size])
  const ramp = useMemo(() => rampTable(palette.rampLow, palette.rampHigh), [palette])
  const flat =
    layer?.shading === 'flat'
      ? linear(palette.series[(model.colors[index]?.[0] ?? 1) - 1] ?? palette.ink)
      : null

  const lines = useMemo(() => new BufferGeometry(), [])
  const contours = useMemo(() => new BufferGeometry(), [])

  useLayoutEffect(() => {
    const n = size + 1
    const positions = geometry.getAttribute('position') as BufferAttribute
    const colors = geometry.getAttribute('color') as BufferAttribute
    const world: Vec3 = [0, 0, 0]
    const wire: number[] = []
    const every = Math.max(1, Math.round(size / 16))
    for (let row = 0; row < n; row++)
      for (let col = 0; col < n; col++) {
        const at = row * n + col
        const z = heights[at] as number
        const x = model.xDomain[0] + ((model.xDomain[1] - model.xDomain[0]) * col) / size
        const y = model.yDomain[0] + ((model.yDomain[1] - model.yDomain[0]) * row) / size
        toWorld(model, x, y, z, world)
        positions.setXYZ(at, world[0], world[1], world[2])
        if (flat) colors.setXYZ(at, flat[0], flat[1], flat[2])
        else {
          const slot = Math.round(heightUnit(model, z) * (ramp.length / 3 - 1)) * 3
          colors.setXYZ(
            at,
            ramp[slot] as number,
            ramp[slot + 1] as number,
            ramp[slot + 2] as number,
          )
        }
      }
    const read = (at: number): Vec3 => [positions.getX(at), positions.getY(at), positions.getZ(at)]
    for (let row = 0; row < n; row += every)
      for (let col = 0; col < size; col++)
        wire.push(...read(row * n + col), ...read(row * n + col + 1))
    for (let col = 0; col < n; col += every)
      for (let row = 0; row < size; row++)
        wire.push(...read(row * n + col), ...read((row + 1) * n + col))
    positions.needsUpdate = true
    colors.needsUpdate = true
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    lines.setAttribute('position', new Float32BufferAttribute(wire, 3))

    const levels = layer?.contours ?? 0
    const segments = levels
      ? contourSegments(heights, size, levels, model.zDomain).flatMap(([col, row, level]) =>
          toWorld(
            model,
            model.xDomain[0] + ((model.xDomain[1] - model.xDomain[0]) * col) / size,
            model.yDomain[0] + ((model.yDomain[1] - model.yDomain[0]) * row) / size,
            level,
          ),
        )
      : []
    contours.setAttribute('position', new Float32BufferAttribute(segments, 3))
    invalidate()
  }, [geometry, heights, lines, contours, model, ramp, flat, layer?.contours, size, invalidate])

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(
    () => () => {
      lines.dispose()
      contours.dispose()
    },
    [lines, contours],
  )
  useEffect(() => {
    const object = mesh.current
    if (!object) return
    targets.set(index, object)
    return () => {
      targets.delete(index)
    }
  }, [index, targets])

  const opacity = layer?.opacity ?? 1
  return (
    <group visible={visible}>
      <mesh geometry={geometry} ref={mesh}>
        <meshLambertMaterial
          depthWrite={opacity >= 1}
          opacity={opacity}
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
          side={DoubleSide}
          transparent={opacity < 1}
          vertexColors
        />
      </mesh>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={color(palette.ink)} opacity={0.14} transparent />
      </lineSegments>
      <lineSegments geometry={contours}>
        <lineBasicMaterial color={color(palette.ink)} opacity={0.55} transparent />
      </lineSegments>
    </group>
  )
}

const tubeFrom = (model: ExplorableModel, points: Float32Array, radius: number) => {
  const path = new CurvePath<Vector3>()
  let previous: Vector3 | null = null
  for (let at = 0; at < points.length; at += 3) {
    const point = new Vector3(
      ...toWorld(model, points[at] as number, points[at + 1] as number, points[at + 2] as number),
    )
    if (previous && previous.distanceToSquared(point) > 1e-10)
      path.add(new LineCurve3(previous, point))
    previous = point
  }
  if (!path.curves.length) return null
  return new TubeGeometry(path, Math.min(900, path.curves.length * 4), radius, 6, false)
}

function Line({
  data,
  dots,
  model,
  rgb,
  visible,
}: {
  data: Float32Array
  dots: boolean
  model: ExplorableModel
  rgb: Rgb
  visible: boolean
}) {
  const invalidate = useThree((state) => state.invalidate)
  const geometry = useMemo(() => tubeFrom(model, data, dots ? 0.009 : 0.011), [model, data, dots])
  const instances = useRef<InstancedMesh>(null)
  const sphere = useMemo(() => new IcosahedronGeometry(0.02, 1), [])
  useEffect(() => () => geometry?.dispose(), [geometry])
  useEffect(() => () => sphere.dispose(), [sphere])
  const count = dots ? data.length / 3 : 0
  useLayoutEffect(() => {
    const mesh = instances.current
    if (mesh) {
      const placer = new Placer()
      for (let index = 0; index < count; index++) {
        placer.position.set(
          ...toWorld(
            model,
            data[index * 3] as number,
            data[index * 3 + 1] as number,
            data[index * 3 + 2] as number,
          ),
        )
        placer.updateMatrix()
        mesh.setMatrixAt(index, placer.matrix)
      }
      mesh.count = count
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
    invalidate()
  }, [data, model, count, invalidate])
  const tint = useMemo(() => color(rgb), [rgb])
  return (
    <group visible={visible}>
      {geometry ? (
        <mesh geometry={geometry}>
          <meshLambertMaterial color={tint} />
        </mesh>
      ) : null}
      {dots ? (
        <instancedMesh args={[sphere, undefined, 201]} ref={instances}>
          <meshLambertMaterial color={tint} />
        </instancedMesh>
      ) : null}
    </group>
  )
}

function Points({
  index,
  model,
  palette,
  targets,
  visible,
}: {
  index: number
  model: ExplorableModel
  palette: FigurePalette
  targets: Targets
  visible: boolean
}) {
  const layer = model.spec.layers[index]
  const mesh = useRef<InstancedMesh>(null)
  const invalidate = useThree((state) => state.invalidate)
  const points = layer?.type === 'points' ? layer.points : []
  const geometry = useMemo(
    () => new IcosahedronGeometry(points.length > 600 ? 0.018 : 0.026, 1),
    [points.length],
  )
  useEffect(() => () => geometry.dispose(), [geometry])
  useLayoutEffect(() => {
    const object = mesh.current
    if (!object || layer?.type !== 'points') return
    const groups = new Map((layer.groups ?? []).map((group, at) => [group.id, at]))
    const placer = new Placer()
    const tint = new Color()
    points.forEach((point, at) => {
      placer.position.set(...toWorld(model, point.x, point.y, point.z))
      placer.updateMatrix()
      object.setMatrixAt(at, placer.matrix)
      const slot =
        model.colors[index]?.[point.group !== undefined ? (groups.get(point.group) ?? 0) : 0] ?? 1
      object.setColorAt(at, tint.setRGB(...linear(palette.series[slot - 1] ?? palette.ink)))
    })
    object.instanceMatrix.needsUpdate = true
    if (object.instanceColor) object.instanceColor.needsUpdate = true
    object.computeBoundingSphere()
    targets.set(index, object)
    invalidate()
    return () => {
      targets.delete(index)
    }
  }, [index, layer, model, palette, points, targets, invalidate])
  return (
    <instancedMesh args={[geometry, undefined, points.length]} ref={mesh} visible={visible}>
      <meshLambertMaterial />
    </instancedMesh>
  )
}

function Bars({
  index,
  model,
  palette,
  targets,
  visible,
}: {
  index: number
  model: ExplorableModel
  palette: FigurePalette
  targets: Targets
  visible: boolean
}) {
  const layer = model.spec.layers[index]
  const bars = layer?.type === 'bars' ? layer.bars : []
  const mesh = useRef<InstancedMesh>(null)
  const invalidate = useThree((state) => state.invalidate)
  const geometry = useMemo(() => new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useLayoutEffect(() => {
    const object = mesh.current
    if (!object) return
    const half = barHalfWidth(model, bars)
    const placer = new Placer()
    bars.forEach((bar, at) => {
      const [x, y, z] = toWorld(model, bar.x, bar.y, bar.z)
      placer.position.set(x, 0, z)
      placer.scale.set(half * 2, Math.max(0.002, y), half * 2)
      placer.updateMatrix()
      object.setMatrixAt(at, placer.matrix)
    })
    object.instanceMatrix.needsUpdate = true
    object.computeBoundingSphere()
    targets.set(index, object)
    invalidate()
    return () => {
      targets.delete(index)
    }
  }, [bars, index, model, targets, invalidate])
  const slot = model.colors[index]?.[0] ?? 1
  return (
    <instancedMesh args={[geometry, undefined, bars.length]} ref={mesh} visible={visible}>
      <meshLambertMaterial color={color(palette.series[slot - 1] ?? palette.ink)} />
    </instancedMesh>
  )
}

const UP = new Vector3(0, 1, 0)
const HEAD = { length: 0.045, radius: 0.016 }

function Vectors({
  data,
  index,
  model,
  palette,
  visible,
}: {
  data: Extract<Scene['layers'][number], { type: 'vectors' }>
  index: number
  model: ExplorableModel
  palette: FigurePalette
  visible: boolean
}) {
  const shafts = useRef<InstancedMesh>(null)
  const heads = useRef<InstancedMesh>(null)
  const invalidate = useThree((state) => state.invalidate)
  const shaft = useMemo(() => new CylinderGeometry(0.005, 0.005, 1, 6).translate(0, 0.5, 0), [])
  const head = useMemo(
    () => new ConeGeometry(HEAD.radius, HEAD.length, 10).translate(0, -HEAD.length / 2, 0),
    [],
  )
  useEffect(
    () => () => {
      shaft.dispose()
      head.dispose()
    },
    [shaft, head],
  )
  const count = data.origins.length / 3
  useLayoutEffect(() => {
    const body = shafts.current
    const tip = heads.current
    if (!body || !tip) return
    const placer = new Placer()
    const direction = new Vector3()
    const rotation = new Quaternion()
    arrowSegments(model, data).forEach(({ from, to }, at) => {
      direction.set(to[0] - from[0], to[1] - from[1], to[2] - from[2])
      const length = direction.length()
      if (length < 1e-5) {
        placer.scale.set(0, 0, 0)
        placer.updateMatrix()
        body.setMatrixAt(at, placer.matrix)
        tip.setMatrixAt(at, placer.matrix)
        return
      }
      rotation.setFromUnitVectors(UP, direction.normalize())
      const headScale = Math.min(1, length / (HEAD.length * 1.6))
      placer.quaternion.copy(rotation)
      placer.position.set(...from)
      placer.scale.set(1, Math.max(0, length - HEAD.length * headScale), 1)
      placer.updateMatrix()
      body.setMatrixAt(at, placer.matrix)
      placer.position.set(...to)
      placer.scale.setScalar(headScale)
      placer.updateMatrix()
      tip.setMatrixAt(at, placer.matrix)
    })
    body.instanceMatrix.needsUpdate = true
    tip.instanceMatrix.needsUpdate = true
    invalidate()
  }, [data, model, invalidate])
  const tint = useMemo(
    () => color(palette.series[(model.colors[index]?.[0] ?? 1) - 1] ?? palette.ink),
    [palette, model, index],
  )
  return (
    <group visible={visible}>
      <instancedMesh args={[shaft, undefined, count]} frustumCulled={false} ref={shafts}>
        <meshLambertMaterial color={tint} />
      </instancedMesh>
      <instancedMesh args={[head, undefined, count]} frustumCulled={false} ref={heads}>
        <meshLambertMaterial color={tint} />
      </instancedMesh>
    </group>
  )
}

function Markers({
  model,
  palette,
  scene,
}: {
  model: ExplorableModel
  palette: FigurePalette
  scene: Scene
}) {
  const sphere = useMemo(() => new IcosahedronGeometry(0.038, 2), [])
  const drops = useMemo(() => new BufferGeometry(), [])
  const invalidate = useThree((state) => state.invalidate)
  useEffect(
    () => () => {
      sphere.dispose()
      drops.dispose()
    },
    [sphere, drops],
  )
  const placed = scene.markers.map((marker) =>
    marker.position ? toWorld(model, ...marker.position) : null,
  )
  useLayoutEffect(() => {
    const segments: number[] = []
    for (const at of placed) if (at) segments.push(at[0], at[1], at[2], at[0], 0, at[2])
    drops.setAttribute('position', new Float32BufferAttribute(segments, 3))
    invalidate()
  })
  const ink = useMemo(() => color(palette.ink), [palette])
  return (
    <group>
      {placed.map((at, index) =>
        at ? (
          <mesh geometry={sphere} key={model.spec.markers?.[index]?.id ?? index} position={at}>
            <meshBasicMaterial color={ink} />
          </mesh>
        ) : null,
      )}
      <lineSegments geometry={drops}>
        <lineBasicMaterial color={ink} opacity={0.4} transparent />
      </lineSegments>
    </group>
  )
}

function Layers({
  model,
  palette,
  store,
  targets,
}: {
  model: ExplorableModel
  palette: FigurePalette
  store: ExplorableStore
  targets: Targets
}) {
  const params = useStore(store, (state) => state.params)
  const visible = useStore(store, (state) => state.visible)
  const invalidate = useThree((state) => state.invalidate)
  const scene = useMemo(() => evaluateScene(model, params), [model, params])
  useEffect(() => {
    if (visible) invalidate()
  }, [visible, invalidate])
  return (
    <>
      {scene.layers.map((layer, index) => {
        const shown = visible[index] ?? true
        const key = model.spec.layers[index]?.id ?? index
        const rgb = palette.series[(model.colors[index]?.[0] ?? 1) - 1] ?? palette.ink
        switch (layer.type) {
          case 'surface':
            return (
              <Surface
                data={layer}
                index={index}
                key={key}
                model={model}
                palette={palette}
                targets={targets}
                visible={shown}
              />
            )
          case 'curve':
          case 'path':
            return (
              <Line
                data={layer.points}
                dots={layer.type === 'path'}
                key={key}
                model={model}
                rgb={rgb}
                visible={shown}
              />
            )
          case 'points':
            return (
              <Points
                index={index}
                key={key}
                model={model}
                palette={palette}
                targets={targets}
                visible={shown}
              />
            )
          case 'bars':
            return (
              <Bars
                index={index}
                key={key}
                model={model}
                palette={palette}
                targets={targets}
                visible={shown}
              />
            )
          case 'vectors':
            return (
              <Vectors
                data={layer}
                index={index}
                key={key}
                model={model}
                palette={palette}
                visible={shown}
              />
            )
          default:
            return null
        }
      })}
      <Markers model={model} palette={palette} scene={scene} />
    </>
  )
}

const fromWorld = (model: ExplorableModel, point: Vector3): [number, number, number] => {
  const lerp = (range: readonly [number, number], at: number) =>
    range[0] + (range[1] - range[0]) * at
  return [
    lerp(model.xDomain, (point.x + 1) / 2),
    lerp(model.yDomain, (1 - point.z) / 2),
    lerp(model.zDomain, point.y / BOX_HEIGHT),
  ]
}

function Probe({
  bridge,
  model,
  store,
  targets,
}: {
  bridge: ProbeBridge
  model: ExplorableModel
  store: ExplorableStore
  targets: Targets
}) {
  const camera = useThree((state) => state.camera)
  const raycaster = useMemo(() => new Raycaster(), [])
  useEffect(() => {
    const pointer = new Vector2()
    bridge.probe = (nx, ny) => {
      const { visible } = store.getState()
      const objects = [...targets.entries()]
        .filter(([index]) => visible[index])
        .map(([, object]) => object)
      if (!objects.length) return null
      pointer.set(nx, ny)
      raycaster.setFromCamera(pointer, camera)
      const [hit] = raycaster.intersectObjects(objects, false)
      if (!hit) return null
      const layer = [...targets.entries()].find(([, object]) => object === hit.object)?.[0] ?? -1
      const spec = model.spec.layers[layer]
      if (spec?.type === 'points' && hit.instanceId !== undefined) {
        const point = spec.points[hit.instanceId]
        if (point) return { label: point.label, layer, values: [point.x, point.y, point.z] }
      }
      if (spec?.type === 'bars' && hit.instanceId !== undefined) {
        const bar = spec.bars[hit.instanceId]
        if (bar) return { label: bar.label, layer, values: [bar.x, bar.y, bar.z] }
      }
      return { label: spec?.label, layer, values: fromWorld(model, hit.point) }
    }
    return () => {
      bridge.probe = null
    }
  }, [bridge, camera, model, raycaster, store, targets])
  return null
}

function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    done.current = true
    requestAnimationFrame(onReady)
  })
  return null
}

export default function ExplorableCanvas({
  bridge,
  model,
  onLost,
  onReady,
  ready,
  store,
}: {
  bridge: ProbeBridge
  model: ExplorableModel
  onLost: () => void
  onReady: () => void
  ready: boolean
  store: ExplorableStore
}) {
  const ref = useRef<HTMLDivElement>(null)
  const palette = usePalette(ref)
  const targets = useMemo<Targets>(() => new Map(), [])
  const light = useMemo(() => new Vector3(...LIGHT_DIRECTION).multiplyScalar(4), [])
  return (
    <div
      aria-hidden
      className="explorable-canvas absolute inset-0"
      data-ready={ready || undefined}
      ref={ref}
    >
      {palette ? (
        <Canvas camera={CAMERA} dpr={DPR} flat frameloop="demand" gl={GL} orthographic>
          <ContextGuard kind="figure" onLost={onLost} />
          <Rig store={store} />
          <ambientLight intensity={1.6} />
          <directionalLight intensity={1.5} position={light} />
          <Floor model={model} palette={palette} store={store} />
          <Layers model={model} palette={palette} store={store} targets={targets} />
          <Probe bridge={bridge} model={model} store={store} targets={targets} />
          <FirstFrame onReady={onReady} />
        </Canvas>
      ) : null}
    </div>
  )
}
