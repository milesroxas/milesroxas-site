import type { ExplorableSpec } from '../../spec/explorable'
import { FigureFrame, type FigureFrameProps, figureIds } from '../figure-frame'
import {
  ExplorableControls,
  ExplorableKey,
  ExplorableProvider,
  ExplorableReadout,
  ExplorableStage,
  ExplorableTour,
} from './explorable-ui'
import { formatNumber, paramStep } from './model'

type ExplorableFigureProps = Omit<FigureFrameProps, 'children' | 'dataView' | 'dataViewLabel'> & {
  spec: ExplorableSpec
}

const formula = (layer: ExplorableSpec['layers'][number]): string => {
  switch (layer.type) {
    case 'surface':
      return `height = ${layer.z}`
    case 'curve':
      return `(${layer.x}, ${layer.y}, ${layer.z}) for t from ${layer.t[0]} to ${layer.t[1]}`
    case 'points':
      return `${layer.points.length} points`
    case 'bars':
      return `${layer.bars.length} bars`
    case 'path':
      return `starts at (${layer.start.x}, ${layer.start.y}); each step moves to (${layer.next.x}, ${layer.next.y}), ${layer.iterations} times`
    case 'vectors':
      return `arrows (${layer.u}, ${layer.v}${layer.w !== undefined ? `, ${layer.w}` : ''})`
  }
}

/** The settings as server HTML: what a reader without the drawing, a crawler and Ask can read. */
const SettingsView = ({ spec }: { spec: ExplorableSpec }) => (
  <div className="space-y-4">
    {spec.params?.length ? (
      <table className="w-full max-w-prose text-left text-sm tabular-nums">
        <caption className="text-muted-foreground mb-1 text-left text-xs">Controls</caption>
        <thead>
          <tr className="border-border border-b">
            <th className="py-1 font-medium">Control</th>
            <th className="py-1 font-medium">Range</th>
            <th className="py-1 font-medium">Starts at</th>
          </tr>
        </thead>
        <tbody>
          {spec.params.map((param) => {
            const step = paramStep(param)
            const unit = param.unit ? ` ${param.unit}` : ''
            return (
              <tr className="border-border border-b" key={param.id}>
                <td className="py-1">{param.label}</td>
                <td className="py-1">
                  {formatNumber(param.min, step)} to {formatNumber(param.max, step)}
                  {unit}
                </td>
                <td className="py-1">
                  {formatNumber(spec.tour?.[0]?.set?.[param.id] ?? param.value, step)}
                  {unit}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    ) : null}
    <div>
      <p className="text-muted-foreground mb-1 text-xs">Layers</p>
      <ul className="max-w-prose space-y-1 text-sm">
        {spec.layers.map((layer) => (
          <li key={layer.id}>
            <span className="font-medium">{layer.label}:</span>{' '}
            <code className="font-mono text-xs">{formula(layer)}</code>
          </li>
        ))}
      </ul>
    </div>
    {spec.tour?.length ? (
      <div>
        <p className="text-muted-foreground mb-1 text-xs">Tour</p>
        <ol className="max-w-prose list-decimal space-y-1 pl-5 text-sm">
          {spec.tour.map((stop) => (
            <li key={stop.title}>
              <span className="font-medium">{stop.title}.</span> {stop.body}
            </li>
          ))}
        </ol>
      </div>
    ) : null}
  </div>
)

/**
 * An explorable in the shared frame: the key on the title line, the 3D stage,
 * then the tour and the controls under it. Everything but the WebGL canvas is
 * server HTML, so the first paint is the finished layout.
 */
export function ExplorableFigure({ spec, ...frame }: ExplorableFigureProps) {
  const ids = figureIds(frame.blockId)
  const hasTour = Boolean(spec.tour?.length)
  return (
    <ExplorableProvider spec={spec}>
      <FigureFrame
        {...frame}
        aside={<ExplorableKey />}
        dataView={<SettingsView spec={spec} />}
        dataViewLabel="settings"
      >
        <ExplorableStage
          describedBy={ids.description}
          label={frame.title || 'Interactive 3D figure'}
          labelledBy={frame.title ? ids.title : undefined}
        />
        <div
          className={
            hasTour
              ? 'mt-6 grid gap-6 md:grid-cols-2 md:items-start [&>*]:min-w-0'
              : 'mt-6 grid gap-6'
          }
        >
          {hasTour ? <ExplorableTour /> : null}
          <div className="space-y-5">
            <ExplorableControls />
            <ExplorableReadout />
          </div>
        </div>
      </FigureFrame>
    </ExplorableProvider>
  )
}
