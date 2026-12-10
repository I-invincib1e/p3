import { shaderExperiment } from '@/gfx/lab/shaderExperiment';
import { horizonFrag, liquidFrag } from '@/gfx/lab/shaders.glsl';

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
