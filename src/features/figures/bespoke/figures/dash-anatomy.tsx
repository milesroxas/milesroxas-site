'use client'

import { useId, useState } from 'react'
import { canvasStyle } from '../../ui/canvas'
import { FigureControl } from '../../ui/figure-control'
import { TextLines } from '../../ui/text-lines'
import type { BespokeFigureProps } from '../definitions'

type Props = BespokeFigureProps<'streak-dash-anatomy-v1'>

/** A phone's column: 1:1 where the drawing is hardest to fit, never scaled past it. */
const VIEW = { height: 176, width: 340 }
const DEFAULTS = { length: 220, tail: 0.42, thickness: 10 } satisfies Required<Props>
/** An anatomy, not a ruler: length drawn short so labels fit, thickness drawn large so its parts can carry them. */
const DRAW = { length: 0.75, thickness: 1.5 }
const GUTTER = 84
const ROWS = { ends: 46, dash: 84, cap: 122, length: 144 }
const LABEL = 'fill-muted-foreground text-xs'

const Dimension = ({
  at,
  from,
  to,
  vertical = false,
}: {
  at: number
  from: number
  to: number
  vertical?: boolean
}) => (
  <path
    className="stroke-muted-foreground"
    d={
      vertical
        ? `M${at} ${from}V${to}M${at - 4} ${from}H${at + 4}M${at - 4} ${to}H${at + 4}`
        : `M${from} ${at}H${to}M${from} ${at - 4}V${at + 4}M${to} ${at - 4}V${at + 4}`
    }
    fill="none"
  />
)

/**
 * One streak drawn large with its controls named on it. A pure function of
 * three numbers, so the server render at the starting values is the static
 * view; the dash and its gutter centre as one group, so the labels hung on
 * its middle never move as the sliders do.
 */
export default function DashAnatomy({ props }: { props?: Props }) {
  const gradient = useId()
  const start = { ...DEFAULTS, ...props }
  const [length, setLength] = useState(start.length)
  const [thickness, setThickness] = useState(start.thickness)
  const [tail, setTail] = useState(start.tail)

  const width = length * DRAW.length
  const height = thickness * DRAW.thickness
  const left = (VIEW.width - GUTTER - width) / 2 + GUTTER
  const right = left + width
  const top = ROWS.dash - height / 2
  const px = (value: number) => `${Math.round(value)}px`

  return (
    <div className="space-y-5">
      <svg
        aria-hidden="true"
        className="mx-auto block font-sans"
        style={canvasStyle(VIEW.width)}
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      >
        <defs>
          <linearGradient id={gradient} x1="1" x2="0" y1="0" y2="0">
            <stop offset="0" stopColor="currentColor" stopOpacity={1} />
            <stop offset="1" stopColor="currentColor" stopOpacity={1 - tail} />
          </linearGradient>
        </defs>
        <rect
          fill={`url(#${gradient})`}
          height={height}
          rx={height / 2}
          width={width}
          x={left}
          y={top}
        />
        <TextLines anchor="start" className={LABEL} lines={['tail']} x={left} y={ROWS.ends} />
        <TextLines anchor="end" className={LABEL} lines={['head']} x={right} y={ROWS.ends} />
        <TextLines
          anchor="end"
          className={LABEL}
          lines={['cap (rounds both ends)']}
          x={right}
          y={ROWS.cap}
        />
        <Dimension at={left - 14} from={top} to={top + height} vertical />
        <TextLines
          anchor="end"
          className={LABEL}
          lines={['thickness']}
          x={left - 26}
          y={ROWS.dash}
        />
        <Dimension at={ROWS.length} from={left} to={right} />
        <TextLines
          className={LABEL}
          lines={['length (minLength to maxLength)']}
          x={(left + right) / 2}
          y={ROWS.length + 18}
        />
      </svg>

      <div className="mx-auto max-w-md space-y-3">
        <FigureControl
          format={px}
          label="Length"
          max={320}
          min={80}
          onChange={setLength}
          origin={start.length}
          step={1}
          value={length}
        />
        <FigureControl
          format={px}
          label="Thickness"
          max={24}
          min={2}
          onChange={setThickness}
          origin={start.thickness}
          step={1}
          value={thickness}
        />
        <FigureControl
          format={(value) => value.toFixed(2)}
          label="Tail"
          max={1}
          min={0}
          onChange={setTail}
          origin={start.tail}
          step={0.01}
          value={tail}
        />
      </div>
    </div>
  )
}
