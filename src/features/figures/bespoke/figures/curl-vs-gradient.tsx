'use client'

import { useMemo, useState } from 'react'
import { FigureControl } from '../../ui/figure-control'
import type { BespokeFigureProps } from '../definitions'

type Props = BespokeFigureProps<'streak-curl-vs-gradient-v1'>

/** 12px dashes on a 20px pitch, so neighbours never touch and the flow reads. */
const PANEL = { cols: 14, rows: 14, size: 280 }
const TICK = 6

/** The gradient of a few sines: hills and saddles with an exact slope and no noise library. */
const slope = (u: number, v: number): [number, number] => {
  const x = u * 6
  const y = v * 6
  return [
    1.3 * Math.cos(1.3 * x + 0.5) * Math.cos(1.1 * y) + 0.42 * Math.cos(0.7 * x - 1.7 * y + 1.2),
    -1.1 * Math.sin(1.3 * x + 0.5) * Math.sin(1.1 * y) - 1.02 * Math.cos(0.7 * x - 1.7 * y + 1.2),
  ]
}

const FIELD = Array.from({ length: PANEL.cols * PANEL.rows }, (_, index) => {
  const col = index % PANEL.cols
  const row = Math.floor(index / PANEL.cols)
  const [dx, dy] = slope((col + 0.5) / PANEL.cols, (row + 0.5) / PANEL.rows)
  return {
    // The curl of a height map is its gradient turned a quarter: along the contour, never up it.
    curl: Math.atan2(-dx, dy),
    gradient: Math.atan2(dy, dx),
    x: ((col + 0.5) / PANEL.cols) * PANEL.size,
    y: ((row + 0.5) / PANEL.rows) * PANEL.size,
  }
})

/** Every dash in one path: one DOM node per panel, redrawn per slider tick. */
const dashes = (field: 'curl' | 'gradient', orient: number) =>
  FIELD.map((dash) => {
    const angle = dash[field] * orient
    const dx = Math.cos(angle) * TICK
    const dy = Math.sin(angle) * TICK
    return `M${(dash.x - dx).toFixed(2)} ${(dash.y - dy).toFixed(2)}L${(dash.x + dx).toFixed(2)} ${(dash.y + dy).toFixed(2)}`
  }).join('')

const Panel = ({
  field,
  orient,
  title,
}: {
  field: 'curl' | 'gradient'
  orient: number
  title: string
}) => {
  const d = useMemo(() => dashes(field, orient), [field, orient])
  return (
    <div className="min-w-0 flex-1">
      <p className="text-muted-foreground mb-2 text-sm">{title}</p>
      <svg
        aria-hidden="true"
        className="stroke-foreground block w-full"
        fill="none"
        strokeLinecap="round"
        strokeWidth={1.5}
        viewBox={`0 0 ${PANEL.size} ${PANEL.size}`}
      >
        <path d={d} />
      </svg>
    </div>
  )
}

/**
 * The same height map read two ways: dashes along its curl run with the
 * contours, dashes along its gradient climb. One slider turns both from flat
 * rows to the full field, which is the Streak Field `orient` control.
 */
export default function CurlVsGradient({ props }: { props?: Props }) {
  const origin = props?.orient ?? 1
  const [orient, setOrient] = useState(origin)
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-6 sm:flex-row">
        <Panel field="curl" orient={orient} title="curl: along the contours" />
        <Panel field="gradient" orient={orient} title="gradient: up the slope" />
      </div>
      <div className="mx-auto max-w-md">
        <FigureControl
          format={(value) => value.toFixed(2)}
          label="Orient"
          max={1}
          min={0}
          onChange={setOrient}
          origin={origin}
          step={0.01}
          value={orient}
        />
      </div>
    </div>
  )
}
