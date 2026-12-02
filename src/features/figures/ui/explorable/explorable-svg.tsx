import type { CSSProperties, ReactNode } from 'react'
import {
  arrowSegments,
  type Basis,
  BOX_HEIGHT,
  barHalfWidth,
  type CameraState,
  cameraBasis,
  type ExplorableModel,
  gridTicks,
  heightUnit,
  projectPoint,
  type Scene,
  toWorld,
  type Vec3,
  VIEW_ASPECT,
  VIEW_HALF_HEIGHT,
  zEdgeCorner,
} from './model'

/**
 * The explorable drawn as SVG with the painter's algorithm: the server poster
 * the page opens with, and the live view wherever WebGL is not admitted. Same
 * model, camera and framing as the WebGL scene, so the swap does not move a
 * line. Budgets (`SVG_QUALITY`) keep the markup small.
 */

export const SVG_QUALITY = { surfaceResolution: 22, curveSamples: 140 } as const
const MAX_POINTS = 500
const LIGHT: Vec3 = normalize([-0.4, 1, 0.7])
const SHADES = 6
const HEIGHTS = 11

function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / length, v[1] / length, v[2] / length]
}

const cssVars = (vars: Record<string, string>) => vars as CSSProperties

const round = (value: number) => Math.round(value * 1000) / 1000

export const seriesColor = (slot: number | undefined) => `var(--figure-${slot ?? 1})`

type Item = { depth: number; node: ReactNode }

const screen = (basis: Basis, point: Vec3) => {
  const [x, y, depth] = projectPoint(basis, point)
  return { x: round(x), y: round(-y), depth }
}

const pathOf = (points: { x: number; y: number }[]) =>
  `M${points.map((point) => `${point.x} ${point.y}`).join('L')}Z`

/** Darkening by how far a face turns from the light, as a color-mix percentage. */
const darkness = (shade: number) =>
  `${Math.round((1 - (0.7 + (0.3 * shade) / (SHADES - 1))) * 100)}%`

const shadeOf = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => {
  const u: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  const v: Vec3 = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]
  const n = normalize([
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ])
  const lambert = Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])
  return Math.round(lambert * (SHADES - 1))
}

function surfaceItems(
  model: ExplorableModel,
  basis: Basis,
  layer: Extract<Scene['layers'][number], { type: 'surface' }>,
  index: number,
  out: Item[],
) {
  const spec = model.spec.layers[index]
  if (spec?.type !== 'surface') return
  const flat = (spec.shading ?? 'height') === 'flat'
  const { size, heights } = layer
  const world: Vec3[] = []
  for (let row = 0; row <= size; row++)
    for (let col = 0; col <= size; col++) {
      const x = model.xDomain[0] + ((model.xDomain[1] - model.xDomain[0]) * col) / size
      const y = model.yDomain[0] + ((model.yDomain[1] - model.yDomain[0]) * row) / size
      world.push(toWorld(model, x, y, heights[row * (size + 1) + col] as number))
    }
  const opacity = spec.opacity ?? 1
  const color = flat ? seriesColor(model.colors[index]?.[0]) : undefined
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const at = row * (size + 1) + col
      const corners = [
        world[at],
        world[at + 1],
        world[at + size + 2],
        world[at + size + 1],
      ] as Vec3[]
      const projected = corners.map((corner) => screen(basis, corner))
      const depth = projected.reduce((sum, point) => sum + point.depth, 0) / 4
      const shade = shadeOf(
        corners[0] as Vec3,
        corners[1] as Vec3,
        corners[2] as Vec3,
        corners[3] as Vec3,
      )
      const mean =
        ((heights[at] as number) +
          (heights[at + 1] as number) +
          (heights[at + size + 2] as number) +
          (heights[at + size + 1] as number)) /
        4
      const height = `${Math.round(heightUnit(model, mean) * (HEIGHTS - 1)) * 10}%`
      out.push({
        depth,
        node: (
          <path
            className={flat ? 'explorable-quad-flat' : 'explorable-quad'}
            d={pathOf(projected)}
            key={`s${index}-${at}`}
            opacity={opacity < 1 ? opacity : undefined}
            style={cssVars(
              flat
                ? { '--c': color ?? '', '--d': darkness(shade) }
                : { '--h': height, '--d': darkness(shade) },
            )}
          />
        ),
      })
    }
}

function lineItems(
  model: ExplorableModel,
  basis: Basis,
  points: Float32Array,
  key: string,
  color: string,
  dots: boolean,
  out: Item[],
) {
  let previous: ReturnType<typeof screen> | null = null
  for (let index = 0; index < points.length; index += 3) {
    const point = screen(
      basis,
      toWorld(
        model,
        points[index] as number,
        points[index + 1] as number,
        points[index + 2] as number,
      ),
    )
    if (previous)
      out.push({
        depth: (previous.depth + point.depth) / 2 + 0.002,
        node: (
          <line
            key={`${key}-${index}`}
            stroke={color}
            strokeLinecap="round"
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
            x1={previous.x}
            x2={point.x}
            y1={previous.y}
            y2={point.y}
          />
        ),
      })
    if (dots)
      out.push({
        depth: point.depth + 0.004,
        node: <circle cx={point.x} cy={point.y} fill={color} key={`${key}-d${index}`} r={0.018} />,
      })
    previous = point
  }
}

const barFaces = (center: Vec3, half: number, top: number): { normal: Vec3; corners: Vec3[] }[] => {
  const [x, , z] = center
  const x0 = x - half
  const x1 = x + half
  const z0 = z - half
  const z1 = z + half
  return [
    {
      normal: [0, 1, 0],
      corners: [
        [x0, top, z0],
        [x1, top, z0],
        [x1, top, z1],
        [x0, top, z1],
      ],
    },
    {
      normal: [0, 0, 1],
      corners: [
        [x0, 0, z1],
        [x1, 0, z1],
        [x1, top, z1],
        [x0, top, z1],
      ],
    },
    {
      normal: [0, 0, -1],
      corners: [
        [x0, 0, z0],
        [x1, 0, z0],
        [x1, top, z0],
        [x0, top, z0],
      ],
    },
    {
      normal: [1, 0, 0],
      corners: [
        [x1, 0, z0],
        [x1, 0, z1],
        [x1, top, z1],
        [x1, top, z0],
      ],
    },
    {
      normal: [-1, 0, 0],
      corners: [
        [x0, 0, z0],
        [x0, 0, z1],
        [x0, top, z1],
        [x0, top, z0],
      ],
    },
  ]
}

function barItems(model: ExplorableModel, basis: Basis, index: number, out: Item[]) {
  const layer = model.spec.layers[index]
  if (layer?.type !== 'bars') return
  const color = seriesColor(model.colors[index]?.[0])
  const half = barHalfWidth(model, layer.bars)
  const floor = toWorld(model, 0, 0, model.zDomain[0])[1]
  layer.bars.forEach((bar, barIndex) => {
    const center = toWorld(model, bar.x, bar.y, bar.z)
    for (const [faceIndex, face] of barFaces(
      center,
      half,
      Math.max(center[1], floor + 0.002),
    ).entries()) {
      const facing =
        face.normal[0] * basis.toCamera[0] +
        face.normal[1] * basis.toCamera[1] +
        face.normal[2] * basis.toCamera[2]
      if (facing <= 0) continue
      const projected = face.corners.map((corner) => screen(basis, corner))
      const darken = faceIndex === 0 ? 0 : faceIndex <= 2 ? 18 : 32
      out.push({
        depth: projected.reduce((sum, point) => sum + point.depth, 0) / 4,
        node: (
          <path
            d={pathOf(projected)}
            fill={darken ? `color-mix(in oklab, ${color}, #000 ${darken}%)` : color}
            // biome-ignore lint/suspicious/noArrayIndexKey: a bar's data index is its identity; faces re-sort every frame.
            key={`b${index}-${barIndex}-${faceIndex}`}
            stroke="var(--background)"
            strokeOpacity={0.4}
            strokeWidth={0.5}
            vectorEffect="non-scaling-stroke"
          />
        ),
      })
    }
  })
}

function pointItems(model: ExplorableModel, basis: Basis, index: number, out: Item[]) {
  const layer = model.spec.layers[index]
  if (layer?.type !== 'points') return
  const groups = new Map((layer.groups ?? []).map((group, at) => [group.id, at]))
  const stride = Math.max(1, Math.ceil(layer.points.length / MAX_POINTS))
  for (let at = 0; at < layer.points.length; at += stride) {
    const point = layer.points[at]
    if (!point) continue
    const slot =
      model.colors[index]?.[point.group !== undefined ? (groups.get(point.group) ?? 0) : 0]
    const projected = screen(basis, toWorld(model, point.x, point.y, point.z))
    out.push({
      depth: projected.depth,
      node: (
        <circle
          cx={projected.x}
          cy={projected.y}
          fill={seriesColor(slot)}
          key={`p${index}-${at}`}
          r={0.026}
          stroke="var(--background)"
          strokeWidth={0.75}
          vectorEffect="non-scaling-stroke"
        />
      ),
    })
  }
}

function vectorItems(
  model: ExplorableModel,
  basis: Basis,
  layer: Extract<Scene['layers'][number], { type: 'vectors' }>,
  index: number,
  out: Item[],
) {
  const color = seriesColor(model.colors[index]?.[0])
  arrowSegments(model, layer).forEach(({ from, to }, at) => {
    const a = screen(basis, from)
    const b = screen(basis, to)
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = Math.hypot(dx, dy)
    if (length < 1e-4) return
    const head = Math.min(0.05, length * 0.4)
    const ux = dx / length
    const uy = dy / length
    const wing = (sign: number) => {
      const angle = sign * 0.45
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      return `${round(b.x - head * (ux * cos - uy * sin))} ${round(b.y - head * (uy * cos + ux * sin))}`
    }
    out.push({
      depth: (a.depth + b.depth) / 2 + 0.003,
      node: (
        <path
          d={`M${a.x} ${a.y}L${b.x} ${b.y}M${wing(1)}L${b.x} ${b.y}L${wing(-1)}`}
          fill="none"
          // biome-ignore lint/suspicious/noArrayIndexKey: an arrow's grid cell is its identity.
          key={`v${index}-${at}`}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.75}
          vectorEffect="non-scaling-stroke"
        />
      ),
    })
  })
}

const Floor = ({
  basis,
  camera,
  model,
}: {
  basis: Basis
  camera: CameraState
  model: ExplorableModel
}) => {
  const ticks = gridTicks(model)
  const lines: [Vec3, Vec3][] = []
  for (const tick of ticks.x) {
    const [x] = toWorld(model, tick.value, model.yDomain[0], model.zDomain[0])
    lines.push([
      [x, 0, -1],
      [x, 0, 1],
    ])
  }
  for (const tick of ticks.y) {
    const [, , z] = toWorld(model, model.xDomain[0], tick.value, model.zDomain[0])
    lines.push([
      [-1, 0, z],
      [1, 0, z],
    ])
  }
  const corner = zEdgeCorner(camera)
  const edge = [screen(basis, corner), screen(basis, [corner[0], BOX_HEIGHT, corner[2]])]
  const zTicks = ticks.z.map((tick) => {
    const y = heightUnit(model, tick.value) * BOX_HEIGHT
    return [
      screen(basis, [corner[0], y, corner[2]]),
      screen(basis, [corner[0] * 1.04, y, corner[2] * 1.04]),
    ]
  })
  const outline = (
    [
      [-1, 0, -1],
      [1, 0, -1],
      [1, 0, 1],
      [-1, 0, 1],
    ] as Vec3[]
  ).map((corner) => screen(basis, corner))
  return (
    <g fill="none" stroke="var(--border)" strokeWidth={1} vectorEffect="non-scaling-stroke">
      {lines.map(([from, to]) => {
        const a = screen(basis, from)
        const b = screen(basis, to)
        return (
          <line
            key={`${from.join()}${to.join()}`}
            vectorEffect="non-scaling-stroke"
            x1={a.x}
            x2={b.x}
            y1={a.y}
            y2={b.y}
          />
        )
      })}
      <path
        d={pathOf(outline)}
        stroke="var(--muted-foreground)"
        strokeOpacity={0.6}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M${edge[0]?.x} ${edge[0]?.y}L${edge[1]?.x} ${edge[1]?.y}${zTicks.map(([a, b]) => `M${a?.x} ${a?.y}L${b?.x} ${b?.y}`).join('')}`}
        stroke="var(--muted-foreground)"
        strokeOpacity={0.6}
        vectorEffect="non-scaling-stroke"
      />
    </g>
  )
}

const Markers = ({
  basis,
  model,
  scene,
}: {
  basis: Basis
  model: ExplorableModel
  scene: Scene
}) => (
  <g>
    {scene.markers.map((marker, index) => {
      if (!marker.position) return null
      const world = toWorld(model, ...marker.position)
      const top = screen(basis, world)
      const floor = screen(basis, [world[0], 0, world[2]])
      return (
        <g key={model.spec.markers?.[index]?.id ?? index}>
          <line
            stroke="var(--foreground)"
            strokeDasharray="2 3"
            strokeOpacity={0.5}
            vectorEffect="non-scaling-stroke"
            x1={top.x}
            x2={floor.x}
            y1={top.y}
            y2={floor.y}
          />
          <circle
            cx={top.x}
            cy={top.y}
            fill="var(--foreground)"
            r={0.04}
            stroke="var(--background)"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )
    })}
  </g>
)

export function ExplorableSvg({
  camera,
  id,
  model,
  scene,
  visible,
}: {
  camera: CameraState
  id: string
  model: ExplorableModel
  scene: Scene
  visible: readonly boolean[]
}) {
  const basis = cameraBasis(camera)
  const items: Item[] = []
  scene.layers.forEach((layer, index) => {
    if (!visible[index]) return
    if (layer.type === 'surface') surfaceItems(model, basis, layer, index, items)
    else if (layer.type === 'curve' || layer.type === 'path')
      lineItems(
        model,
        basis,
        layer.points,
        `l${index}`,
        seriesColor(model.colors[index]?.[0]),
        layer.type === 'path',
        items,
      )
    else if (layer.type === 'points') pointItems(model, basis, index, items)
    else if (layer.type === 'bars') barItems(model, basis, index, items)
    else if (layer.type === 'vectors') vectorItems(model, basis, layer, index, items)
  })
  items.sort((a, b) => a.depth - b.depth)
  const halfHeight = VIEW_HALF_HEIGHT / camera.zoom
  const halfWidth = halfHeight * VIEW_ASPECT
  return (
    <svg
      aria-hidden="true"
      className="explorable-svg absolute inset-0 size-full"
      id={id}
      preserveAspectRatio="xMidYMid meet"
      viewBox={`${round(-halfWidth)} ${round(-halfHeight)} ${round(halfWidth * 2)} ${round(halfHeight * 2)}`}
    >
      <Floor basis={basis} camera={camera} model={model} />
      {items.map((item) => item.node)}
      <Markers basis={basis} model={model} scene={scene} />
    </svg>
  )
}
