import { shaderExperiment } from '@/gfx/lab/shaderExperiment';
import { horizonFrag, liquidFrag, recursionFrag } from '@/gfx/lab/shaders.glsl';

const ease = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, k);

export const LiquidMatter = shaderExperiment(
  liquidFrag,
  () => ({ t: Math.random() * 40, mx: 0.5, my: 0.5, press: 0 }),
  ({ r, p, s, dt, pointer, reduced, q }) => {
    if (!reduced) s.t += dt * p.speed;
    const tx = pointer.inside ? pointer.x : 0.5 + Math.sin(s.t * 0.3) * 0.22;
    const ty = pointer.inside ? pointer.y : 0.5 + Math.cos(s.t * 0.23) * 0.18;
    s.mx = ease(s.mx, tx, dt * 5);
    s.my = ease(s.my, ty, dt * 5);
    s.press = ease(s.press, pointer.down ? 1 : pointer.inside ? 0.35 : 0, dt * 4);
    r.u1f('uTime', s.t);
    r.u2f('uMouse', s.mx, s.my);
    r.u1f('uPress', s.press);
    r.u1f('uTurb', p.turbulence);
    r.u1f('uDistort', p.distortion);
    r.u1f('uHue', p.hue);
    r.u1f('uIri', p.iri);
    r.u1f('uOct', q.octaves);
  },
);

export const EventHorizon = shaderExperiment(
  horizonFrag,
  () => ({ t: 0, hx: 0, hy: 0, maxed: false }),
  ({ r, p, s, dt, pointer, reduced, milestone }) => {
    if (!reduced) s.t += dt;
    const aspect = r.canvas.width / r.canvas.height;
    const tx = pointer.inside ? (pointer.x - 0.5) * aspect * 0.75 : Math.sin(s.t * 0.11) * 0.05;
    const ty = pointer.inside ? (pointer.y - 0.5) * 0.75 : Math.cos(s.t * 0.09) * 0.03;
    s.hx = ease(s.hx, tx, dt * 2.2);
    s.hy = ease(s.hy, ty, dt * 2.2);
    if (p.mass >= 1.95 && !s.maxed) {
      s.maxed = true;
      milestone?.('singularity');
    }
    r.u1f('uTime', s.t);
    r.u2f('uHole', s.hx, s.hy);
    r.u1f('uMass', p.mass);
    r.u1f('uLens', p.lens);
    r.u1f('uOrbit', p.orbit);
    r.u1f('uDisk', p.disk);
    r.u1f('uHue', p.hue);
  },
);

const BASE = { x: -0.6, y: 0 };

export const InfiniteRecursion = shaderExperiment(
  recursionFrag,
  () => ({ t: 0, d: 0, tx: -0.743643887, ty: 0.131825904, wasDown: false, jx: -0.8, jy: 0.156, maxed: false }),
  ({ r, p, s, dt, pointer, reduced, milestone }) => {
    const auto = p.dive > 0.5 && !reduced;
    if (auto) s.t += dt;
    const target = auto ? (1 - Math.cos(s.t * 0.12)) / 2 : p.depth;
    s.d = ease(s.d, target, dt * 2.5);
    const zoom = Math.pow(4000, s.d);
    const k = 1 - 1 / zoom;
    const cx = BASE.x + (s.tx - BASE.x) * k;
    const cy = BASE.y + (s.ty - BASE.y) * k;
    const aspect = r.canvas.width / r.canvas.height;

    if (pointer.down && !s.wasDown && p.julia < 0.5) {
      const px = cx + (pointer.x - 0.5) * aspect * (2.8 / zoom);
      const py = cy + (pointer.y - 0.5) * (2.8 / zoom);
      if (k < 0.35) {
        s.tx = px;
        s.ty = py;
      } else {
        s.tx = BASE.x + (px - BASE.x) / k;
        s.ty = BASE.y + (py - BASE.y) / k;
      }
    }
    s.wasDown = pointer.down;

    const a = s.t * 0.25 + 2.2;
    const jx = pointer.inside ? -0.8 + (pointer.x - 0.5) * 1.1 : 0.7885 * Math.cos(a);
    const jy = pointer.inside ? 0.156 + (pointer.y - 0.5) * 1.1 : 0.7885 * Math.sin(a);
    s.jx = ease(s.jx, jx, dt * 3);
    s.jy = ease(s.jy, jy, dt * 3);

    if (s.d > 0.97 && !s.maxed) {
      s.maxed = true;
      milestone?.('abyss');
    }

    r.u1f('uTime', reduced ? 0 : s.t);
    r.u2f('uCenter', cx, cy);
    r.u1f('uZoom', p.julia > 0.5 ? 1 + s.d * 3 : zoom);
    r.u1f('uIter', p.iter);
    r.u1f('uHue', p.hue);
    r.u1f('uCycle', p.cycle);
    r.u1f('uJulia', p.julia);
    r.u2f('uC', s.jx, s.jy);
  },
);
