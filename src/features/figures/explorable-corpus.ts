import type { ExplorableSpec } from './spec/explorable'

/**
 * Explorable examples: every layer type, params, markers and tours, as the
 * fixtures stories and tests run and the starting points `pnpm figure
 * example` hands an author. The concepts are real; the clusters and request
 * counts are generated, illustrative numbers.
 */

export type ExplorableExample = {
  title: string
  textAlternative: string
  caption?: string
  spec: ExplorableSpec
}

/** Deterministic noise, so a generated example is the same on every build. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

const gaussian = (random: () => number) =>
  Math.sqrt(-2 * Math.log(random() || 1e-9)) * Math.cos(2 * Math.PI * random())

const round = (value: number, places = 2) => Math.round(value * 10 ** places) / 10 ** places

const clusters = () => {
  const random = seeded(7)
  const centres = [
    { group: 'occasional', at: [3, 22, 70], spread: [1.2, 6, 9] },
    { group: 'regular', at: [9, 30, 18], spread: [1.6, 6, 6] },
    { group: 'bulk', at: [8, 82, 24], spread: [1.4, 9, 7] },
  ] as const
  return centres.flatMap(({ at, group, spread }) =>
    Array.from({ length: 50 }, () => ({
      group,
      x: round(Math.min(14, Math.max(0, at[0] + gaussian(random) * spread[0]))),
      y: round(Math.min(120, Math.max(0, at[1] + gaussian(random) * spread[1]))),
      z: round(Math.min(100, Math.max(0, at[2] + gaussian(random) * spread[2]))),
    })),
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const requests = () =>
  DAYS.flatMap((_, day) =>
    Array.from({ length: 24 }, (_, hour) => {
      const weekday = day < 5 ? 1 : 0.45
      const office = Math.exp(-((hour - 14) ** 2) / 18)
      const evening = Math.exp(-((hour - 21) ** 2) / 6) * (day < 5 ? 0.45 : 0.9)
      return { x: hour, y: day, z: round(80 + 900 * weekday * office + 500 * evening, 0) }
    }),
  )

export const EXPLORABLE_CORPUS: Record<string, ExplorableExample> = {
  gradientDescent: {
    title: 'Gradient descent walks downhill',
    textAlternative:
      'A loss surface shaped like a long bowl with a deeper, narrow well to its left. A ball starts on the slope and takes repeated steps downhill, each step sized by the learning rate times the local slope. With a small rate it crawls. With a large rate it zig-zags across the valley. Where it starts decides which minimum it settles in.',
    caption:
      'Loss = 0.1x² + 0.5y² with a Gaussian well at (−1.5, 0.5). Illustrative, not a trained model.',
    spec: {
      specVersion: 1,
      axes: {
        x: { label: 'Weight 1', domain: [-3, 3] },
        y: { label: 'Weight 2', domain: [-3, 3] },
        z: { label: 'Loss', domain: [-0.6, 5.5] },
      },
      params: [
        { id: 'rate', label: 'Learning rate', min: 0.01, max: 2.2, value: 0.1, step: 0.01 },
        { id: 'steps', label: 'Steps', min: 1, max: 60, value: 25, step: 1 },
        { id: 'startX', label: 'Start, weight 1', min: -3, max: 3, value: 2.5, step: 0.1 },
        { id: 'startY', label: 'Start, weight 2', min: -3, max: 3, value: 2.2, step: 0.1 },
      ],
      layers: [
        {
          type: 'surface',
          id: 'loss',
          label: 'Loss',
          z: '0.1 * x^2 + 0.5 * y^2 - 0.8 * exp(-((x + 1.5)^2 + (y - 0.5)^2) / 0.6)',
          contours: 8,
        },
        {
          type: 'path',
          id: 'descent',
          label: 'Steps taken',
          on: 'loss',
          start: { x: 'startX', y: 'startY' },
          next: { x: 'x - rate * dzdx', y: 'y - rate * dzdy' },
          iterations: 'steps',
        },
      ],
      markers: [{ id: 'ball', label: 'Ball', follows: 'descent' }],
      camera: { azimuth: -30, elevation: 34 },
      tour: [
        {
          title: 'Each step goes downhill',
          body: 'The ball reads the slope under it and steps the other way. Every dot is one step, sized by the learning rate times the slope.',
        },
        {
          title: 'Too small a rate crawls',
          body: 'At 0.02 the steps are so short that 25 of them barely leave the start. Training this way works, slowly.',
          set: { rate: 0.02 },
        },
        {
          title: 'Too large a rate zig-zags',
          body: 'At 1.9 each step overshoots the floor of the steep direction and lands on the far wall. Push past 2 and it never settles.',
          set: { rate: 1.9 },
          camera: { azimuth: 0, elevation: 62 },
        },
        {
          title: 'The start decides the minimum',
          body: 'Start on the left and the ball drops into the narrow well, which is the lowest point. From the right it stops in the wide bowl: descent finds a minimum, not the lowest one.',
          set: { rate: 0.15, startX: -2.8, startY: 1.6 },
          camera: { azimuth: -60, elevation: 30 },
        },
      ],
    },
  },

  waveInterference: {
    title: 'Two sources, one interference pattern',
    textAlternative:
      'Ripples from two point sources add together on a surface. Where crests meet crests the surface rises twice as high; where a crest meets a trough it stays flat. Moving the sources apart or shortening the wavelength packs the bright and flat bands closer together.',
    spec: {
      specVersion: 1,
      axes: {
        x: { label: 'x', domain: [-6, 6] },
        y: { label: 'y', domain: [-6, 6] },
        z: { label: 'Height', domain: [-1.2, 1.2] },
      },
      params: [
        { id: 'gap', label: 'Source gap', min: 0.5, max: 5, value: 2.5, step: 0.1 },
        { id: 'wavelength', label: 'Wavelength', min: 0.6, max: 3, value: 1.5, step: 0.05 },
      ],
      layers: [
        {
          type: 'surface',
          id: 'water',
          label: 'Surface',
          z: '0.5 * cos(tau / wavelength * hypot(x - gap / 2, y)) + 0.5 * cos(tau / wavelength * hypot(x + gap / 2, y))',
          resolution: 110,
        },
      ],
      markers: [
        { id: 'left', label: 'Source A', x: '-gap / 2', y: 0, z: 1.1 },
        { id: 'right', label: 'Source B', x: 'gap / 2', y: 0, z: 1.1 },
      ],
      camera: { azimuth: -25, elevation: 40 },
      tour: [
        {
          title: 'Two ripples, added',
          body: 'Each source sends out rings. The surface is their sum, so it is tallest where two crests arrive together.',
        },
        {
          title: 'From above, the bands',
          body: 'Looking straight down, calm lines fan out between the sources: there a crest from one meets a trough from the other.',
          camera: { azimuth: 0, elevation: 90 },
        },
        {
          title: 'Shorter waves, more bands',
          body: 'Halve the wavelength and twice as many bands fit between the sources. Moving the sources apart does the same.',
          set: { wavelength: 0.8 },
          camera: { azimuth: 0, elevation: 90 },
        },
      ],
    },
  },

  hiddenClusters: {
    title: 'A third axis separates two segments',
    textAlternative:
      'One hundred and fifty customers plotted by visits per month, basket size and days since their last order. Seen from above, on visits and basket size alone, two of the three groups overlap. Turned to show days since the last order, the overlapping groups pull apart.',
    caption: 'Generated data.',
    spec: {
      specVersion: 1,
      axes: {
        x: { label: 'Visits per month', domain: [0, 14] },
        y: { label: 'Basket size ($)', domain: [0, 120] },
        z: { label: 'Days since last order', domain: [0, 100] },
      },
      layers: [
        {
          type: 'points',
          id: 'customers',
          label: 'Customers',
          groups: [
            { id: 'occasional', label: 'Occasional' },
            { id: 'regular', label: 'Regular' },
            { id: 'bulk', label: 'Bulk' },
          ],
          points: clusters(),
        },
      ],
      camera: { azimuth: 0, elevation: 90 },
      tour: [
        {
          title: 'Two axes: two groups look like one',
          body: 'From above you see visits and basket size only. Occasional and regular customers spread into each other.',
        },
        {
          title: 'Turn to the third axis',
          body: 'Days since the last order lifts the occasional group away. The overlap was a projection, not the data.',
          camera: { azimuth: 0, elevation: 4 },
        },
        {
          title: 'Explore freely',
          body: 'Drag to turn and hover a point for its values.',
          camera: { azimuth: -40, elevation: 26 },
        },
      ],
    },
  },

  curlVersusGradient: {
    title: 'Curl circles, gradient climbs',
    textAlternative:
      'Arrows drawn over a field of hills and pits. Following the gradient they point straight uphill toward each peak. Turned a quarter, following the curl, they run along the contour lines and circle each hill without climbing.',
    spec: {
      specVersion: 1,
      axes: {
        x: { label: 'x', domain: [-3.2, 3.2] },
        y: { label: 'y', domain: [-3.2, 3.2] },
        z: { label: 'Height', domain: [-1.2, 1.2] },
      },
      params: [{ id: 'turn', label: 'Gradient to curl', min: 0, max: 1, value: 0, step: 0.01 }],
      layers: [
        {
          type: 'surface',
          id: 'hills',
          label: 'Height',
          z: 'sin(x) * cos(y)',
          contours: 6,
          opacity: 0.85,
        },
        {
          type: 'vectors',
          id: 'arrows',
          label: 'Direction',
          on: 'hills',
          u: '(1 - turn) * cos(x) * cos(y) + turn * sin(x) * sin(y)',
          v: '-(1 - turn) * sin(x) * sin(y) + turn * cos(x) * cos(y)',
          density: 12,
        },
      ],
      camera: { azimuth: -20, elevation: 55 },
      tour: [
        {
          title: 'Gradient: straight uphill',
          body: 'Each arrow points the way the ground rises fastest, so arrows converge on peaks and leave pits.',
        },
        {
          title: 'Curl: along the contours',
          body: 'Turn every arrow a quarter and it follows the contour lines instead, circling each hill at a constant height.',
          set: { turn: 1 },
        },
      ],
    },
  },

  weeklyLoad: {
    title: 'Requests by hour and weekday',
    textAlternative:
      'One column per hour of each day of the week, as tall as the requests in that hour. Weekdays peak in the early afternoon. Weekends are lower overall, with a later evening peak that is taller than the weekday one.',
    caption: 'Generated data.',
    spec: {
      specVersion: 1,
      axes: {
        x: {
          label: 'Hour',
          domain: [-0.5, 23.5],
          ticks: [
            { value: 0, label: '0:00' },
            { value: 6, label: '6:00' },
            { value: 12, label: '12:00' },
            { value: 18, label: '18:00' },
          ],
        },
        y: {
          label: 'Day',
          domain: [-0.5, 6.5],
          ticks: DAYS.map((label, value) => ({ value, label })),
        },
        z: { label: 'Requests', domain: [0, 1100] },
      },
      layers: [{ type: 'bars', id: 'requests', label: 'Requests', bars: requests() }],
      camera: { azimuth: -28, elevation: 30 },
    },
  },

  lissajous: {
    title: 'A Lissajous knot',
    textAlternative:
      'A closed curve traced by three sine waves, one per axis. Changing the frequency ratio between the axes ties the curve into a different knot; whole-number ratios close the loop.',
    spec: {
      specVersion: 1,
      axes: {
        x: { label: 'x', domain: [-1.1, 1.1] },
        y: { label: 'y', domain: [-1.1, 1.1] },
        z: { label: 'z', domain: [-1.1, 1.1] },
      },
      params: [
        { id: 'a', label: 'x frequency', min: 1, max: 5, value: 3, step: 1 },
        { id: 'b', label: 'y frequency', min: 1, max: 5, value: 2, step: 0.05 },
      ],
      layers: [
        {
          type: 'curve',
          id: 'knot',
          label: 'Curve',
          x: 'sin(a * t + 0.4)',
          y: 'sin(b * t)',
          z: 'sin(7 * t + 0.9)',
          t: [0, 6.2832],
          samples: 600,
        },
      ],
      tour: [
        {
          title: 'Whole ratios close the loop',
          body: 'At 3 to 2 every wave finishes a whole number of turns together, so the curve ends where it began.',
        },
        {
          title: 'A fractional ratio leaves it open',
          body: 'At 3 to 2.5 the y wave stops halfway through a turn. The two ends no longer meet.',
          set: { b: 2.5 },
        },
        {
          title: 'Equal ratios flatten to a ring',
          body: 'At 1 to 1, seen from above, x and y trace one ellipse. All the knotting came from the ratio.',
          set: { a: 1, b: 1 },
          camera: { azimuth: 0, elevation: 85 },
        },
      ],
    },
  },
}
