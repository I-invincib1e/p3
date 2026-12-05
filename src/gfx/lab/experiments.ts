import { lazy } from 'react';
import type { Experiment } from '@/gfx/lab/types';
import { EventHorizon, InfiniteRecursion, LiquidMatter } from '@/gfx/lab/shaderExperiments';
import { ParticleUniverse } from '@/gfx/lab/ParticleUniverse';
import { ArtificialLife } from '@/gfx/lab/ArtificialLife';

const GeometryEngine = lazy(() => import('@/gfx/lab/GeometryEngine'));

const pct = (v: number) => `${Math.round(v * 100)}%`;
const deg = (v: number) => `${Math.round(v * 360)}°`;
const x = (v: number) => `${v.toFixed(2)}×`;

export const experiments: Experiment[] = [
  {
    id: 'liquid',
    name: 'Liquid Matter',
    tagline: 'Chrome that forgot it was solid.',
    kind: 'art',
    hint: 'Move to stir. Hold to press in.',
    cursor: 'Stir',
    how: [
      'There is no fluid here, only layers of smooth random noise folded into each other. Each layer bends the coordinates of the next, which produces the slow, marbled flow.',
      'The surface is then treated as if it were metal: the shader estimates which way each point faces and reflects a light that follows your cursor. Iridescence is a rainbow tied to that angle, like oil on water.',
    ],
    honesty: 'Looks liquid, behaves like maths. Nothing is actually flowing.',
    fallback: 'radial-gradient(60% 60% at 40% 40%, rgb(233 231 240 / 0.5), rgb(127 231 255 / 0.18) 40%, rgb(13 13 18) 75%)',
    params: [
      { key: 'turbulence', label: 'Turbulence', value: 0.55, min: 0, max: 1, step: 0.01, fmt: pct },
      { key: 'distortion', label: 'Cursor distortion', value: 1, min: 0, max: 2, step: 0.01, fmt: x },
      { key: 'speed', label: 'Flow speed', value: 0.8, min: 0, max: 2.5, step: 0.01, fmt: x },
      { key: 'iri', label: 'Iridescence', value: 0.75, min: 0, max: 1, step: 0.01, fmt: pct },
      { key: 'hue', label: 'Colour shift', value: 0.62, min: 0, max: 1, step: 0.005, fmt: deg },
    ],
    Component: LiquidMatter,
    fx: (p) => ({ distortion: p.distortion * (0.6 + p.turbulence), hue: p.hue, speed: p.speed, density: 0.3 }),
  },
  {
    id: 'horizon',
    name: 'Event Horizon',
    tagline: 'Where light takes the long way round.',
    kind: 'physics',
    hint: 'Move to drag the black hole across the sky.',
    cursor: 'Pull',
    how: [
      'Mass bends the path of light. For every pixel, the shader works out where that light ray would have come from if it passed close to a heavy object, then looks up the starfield at that bent position.',
      'That is why stars smear into arcs near the edge, and why you can see the far side of the glowing disc wrapped over the top of the shadow. One side of the disc is brighter because it is spinning towards you.',
    ],
    honesty: 'Uses the real thin-lens bending formula, but not full general relativity. Close, not exact.',
    fallback: 'radial-gradient(circle at 50% 50%, rgb(7 7 10) 12%, rgb(255 190 140 / 0.55) 14%, rgb(255 140 80 / 0.12) 26%, rgb(7 7 10) 50%)',
    params: [
      { key: 'mass', label: 'Mass', value: 1, min: 0.4, max: 2, step: 0.01, fmt: (v) => `${v.toFixed(2)} M` },
      { key: 'lens', label: 'Light bending', value: 1, min: 0, max: 2, step: 0.01, fmt: x },
      { key: 'orbit', label: 'Orbital speed', value: 1, min: 0, max: 3, step: 0.01, fmt: x },
      { key: 'disk', label: 'Disc glow', value: 1, min: 0, max: 1.5, step: 0.01, fmt: pct },
      { key: 'hue', label: 'Nebula colour', value: 0.08, min: 0, max: 1, step: 0.005, fmt: deg },
    ],
    Component: EventHorizon,
  },
  {
    id: 'particles',
    name: 'Particle Universe',
    tagline: 'Thousands of small decisions, made every frame.',
    kind: 'simulation',
    hint: 'Move to attract. Hold to push everything away.',
    cursor: 'Hold',
    how: [
      'Every dot is a real particle with its own position and speed. Each frame, every one of them feels a pull towards your cursor, a sideways nudge that makes them orbit, and a little friction.',
      'Their colour comes from how fast they are moving, so the hot, bright streaks are the ones being flung. Trails are simply old frames fading out slowly.',
    ],
    honesty: 'A real physics simulation, simplified: particles feel your cursor, not each other.',
    fallback: 'radial-gradient(40% 40% at 50% 50%, rgb(176 150 255 / 0.4), transparent 70%), radial-gradient(70% 70% at 50% 50%, rgb(127 231 255 / 0.1), rgb(7 7 10) 70%)',
    params: [
      { key: 'density', label: 'Density', value: 0.6, min: 0.05, max: 1, step: 0.01, fmt: pct },
      { key: 'gravity', label: 'Gravity', value: 1, min: 0, max: 3, step: 0.01, fmt: x },
      { key: 'swirl', label: 'Orbit', value: 0.6, min: 0, max: 2, step: 0.01, fmt: x },
      { key: 'speed', label: 'Time scale', value: 1, min: 0.1, max: 2, step: 0.01, fmt: x },
      { key: 'trails', label: 'Trails', value: 0.7, min: 0, max: 0.97, step: 0.01, fmt: pct },
      { key: 'hue', label: 'Colour shift', value: 0.6, min: 0, max: 1, step: 0.005, fmt: deg },
    ],
    Component: ParticleUniverse,
  },
  {
    id: 'life',
    name: 'Artificial Life',
    tagline: 'Two chemicals, one rule, endless patterns.',
    kind: 'simulation',
    hint: 'Draw to seed life. It takes it from there.',
    cursor: 'Seed',
    how: [
      'This is the Gray-Scott model: two imaginary chemicals spread across a grid. One feeds the other, and the other slowly decays. Each cell only looks at its eight neighbours.',
      'Nothing here is drawn. The spots, stripes, mazes and dividing cells all emerge from the same two numbers, the feed and kill rates. Each species below is just a different pair.',
    ],
    honesty: 'A real reaction-diffusion simulation, computed cell by cell in your browser.',
    fallback: 'radial-gradient(circle at 30% 40%, rgb(127 231 255 / 0.3) 0 6%, transparent 7%), radial-gradient(circle at 60% 60%, rgb(176 150 255 / 0.3) 0 8%, transparent 9%), rgb(13 13 18)',
    params: [
      { key: 'species', label: 'Species', value: 0, options: ['Mitosis', 'Coral', 'Labyrinth', 'Worms', 'Bubbles'] },
      { key: 'speed', label: 'Growth speed', value: 8, min: 1, max: 20, step: 1, fmt: (v) => `${v} steps` },
      { key: 'brush', label: 'Brush size', value: 0.5, min: 0.1, max: 1, step: 0.01, fmt: pct },
      { key: 'hue', label: 'Colour shift', value: 0.5, min: 0, max: 1, step: 0.005, fmt: deg },
      { key: 'erase', label: 'Erase instead of seed', value: 0, toggle: true },
    ],
    Component: ArtificialLife,
  },
  {
    id: 'recursion',
    name: 'Infinite Recursion',
    tagline: 'One equation. No bottom.',
    kind: 'math',
    hint: 'Click to choose where to dive.',
    cursor: 'Dive',
    how: [
      'Each pixel is a number. The shader squares it, adds the original, and repeats, hundreds of times. Some numbers stay small forever (the dark shape), others escape to infinity.',
      'Colour shows how quickly a point escaped. Zoom in and the edge never smooths out; it keeps producing new detail. Julia mode keeps the added number fixed instead, giving a different fractal for every cursor position.',
    ],
    honesty: 'Exact mathematics, until your GPU runs out of decimal places around 4000× zoom.',
    fallback: 'radial-gradient(40% 40% at 55% 50%, rgb(7 7 10) 50%, rgb(176 150 255 / 0.5) 58%, rgb(127 231 255 / 0.2) 70%, rgb(13 13 18) 90%)',
    params: [
      { key: 'dive', label: 'Automatic dive', value: 1, toggle: true },
      { key: 'depth', label: 'Depth', value: 0.25, min: 0, max: 1, step: 0.001, fmt: (v) => `${Math.round(Math.pow(4000, v))}×` },
      { key: 'iter', label: 'Iterations', value: 160, min: 32, max: 500, step: 1, fmt: (v) => String(v) },
      { key: 'cycle', label: 'Colour bands', value: 1, min: 0.2, max: 3, step: 0.01, fmt: x },
      { key: 'hue', label: 'Palette', value: 0.6, min: 0, max: 1, step: 0.005, fmt: deg },
      { key: 'julia', label: 'Julia mode', value: 0, toggle: true },
    ],
    Component: InfiniteRecursion,
  },
  {
    id: 'geometry',
    name: 'Geometry Engine',
    tagline: 'A surface described entirely by two angles.',
    kind: 'math',
    hint: 'Drag to turn it over in your hands.',
    cursor: 'Turn',
    how: [
      'The shape is a parametric surface: two angles go in, one point in space comes out. Sweep both angles all the way round and you get a ring-like solid.',
      'The controls change the formula, not a model. Lobes ripple the radius, twist rotates the cross-section as it travels, and deformation adds a travelling wave. Lighting comes from the exact surface direction at each point.',
    ],
    honesty: 'Exact geometry, generated on your graphics card every frame.',
    fallback: 'radial-gradient(ellipse 45% 25% at 50% 50%, transparent 55%, rgb(176 150 255 / 0.45) 60%, rgb(127 231 255 / 0.15) 72%, transparent 80%), rgb(13 13 18)',
    params: [
      { key: 'lobes', label: 'Lobes', value: 3, min: 0, max: 8, step: 1, fmt: (v) => String(v) },
      { key: 'twist', label: 'Twist', value: 2, min: 0, max: 8, step: 1, fmt: (v) => `${v} half-turns` },
      { key: 'ripple', label: 'Deformation', value: 0.5, min: 0, max: 1.5, step: 0.01, fmt: pct },
      { key: 'thick', label: 'Thickness', value: 0.45, min: 0.15, max: 0.8, step: 0.01, fmt: (v) => v.toFixed(2) },
      { key: 'spin', label: 'Rotation', value: 0.5, min: 0, max: 2, step: 0.01, fmt: x },
      { key: 'detail', label: 'Detail', value: 140, min: 16, max: 260, step: 2, fmt: (v) => `${v}²` },
      { key: 'hue', label: 'Colour shift', value: 0.55, min: 0, max: 1, step: 0.005, fmt: deg },
      { key: 'wire', label: 'Show the mesh', value: 0, toggle: true },
    ],
    Component: GeometryEngine,
  },
];
