import { BESPOKE_FIGURES, type BespokeFigureId, bespokePropsSchema } from '../bespoke/definitions'
import { BespokeMount } from '../bespoke/registry'
import { readSpec } from '../spec/read'
import { FigureFrame, type FigureFrameProps, figureIds } from './figure-frame'

type BespokeFigureProps = Omit<
  FigureFrameProps,
  'children' | 'dataView' | 'dataViewLabel' | 'textAlternative'
> & {
  figure: BespokeFigureId
  /** Stored props, unparsed: anything the figure's schema refuses falls back to its defaults. */
  props?: unknown
  textAlternative?: null | string
}

/** A registered figure in the shared frame, grouped and named by the frame's title and description. */
export function BespokeFigure({ figure, props, textAlternative, ...frame }: BespokeFigureProps) {
  const definition = BESPOKE_FIGURES[figure]
  const ids = figureIds(frame.blockId)
  return (
    <FigureFrame {...frame} textAlternative={textAlternative || definition.textAlternative}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls; this groups a figure. */}
      <div
        aria-describedby={ids.description}
        aria-label={frame.title ? undefined : definition.label}
        aria-labelledby={frame.title ? ids.title : undefined}
        role="group"
      >
        <BespokeMount
          figure={figure}
          props={readSpec(bespokePropsSchema(figure), props ?? {}).spec}
        />
      </div>
    </FigureFrame>
  )
}
