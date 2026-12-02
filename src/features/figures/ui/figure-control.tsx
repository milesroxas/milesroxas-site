'use client'

import { Slider } from '@/components/ui/slider'

/**
 * One labelled slider under a figure. The value sits on the label's line and
 * the track runs full width under it: the track is the touch target. A tick
 * marks the starting value, the thumb snaps to it, and the fill changes ink
 * once the value departs from it.
 */
export function FigureControl({
  format,
  label,
  max,
  min,
  onChange,
  origin,
  step,
  value,
}: {
  format: (value: number) => string
  label: string
  max: number
  min: number
  onChange: (value: number) => void
  origin: number
  step: number
  value: number
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 text-sm">
      <span className="text-muted-foreground flex-1">{label}</span>
      <span className="shrink-0 font-mono text-xs tabular-nums">{format(value)}</span>
      <Slider
        className="mt-1.5 basis-full"
        formatValue={format}
        marks={[{ value: origin }]}
        max={max}
        min={min}
        onValueChange={([next]) => next !== undefined && onChange(next)}
        step={step}
        thumbLabels={[label]}
        value={[value]}
        variant={Math.abs(value - origin) > step / 2 ? 'changed' : 'default'}
      />
    </div>
  )
}
