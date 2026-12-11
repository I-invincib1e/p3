import { useEffect, useRef } from 'react';
import type { ExperimentProps } from '@/gfx/lab/types';
import { common } from '@/gfx/shaders/fragments.glsl';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';
import { useBus } from '@/lib/bus';
import { perfStore } from '@/lib/perf';
import { observeResize } from '@/lib/safeResizeObserver';

const MAX = { low: 5000, medium: 12000, high: 20000 } as const;

const pointVert = `
attribute vec3 aP; uniform float uAspect; uniform float uSize; varying float vS;
void main(){ vS = aP.z; gl_Position = vec4(aP.x / uAspect, aP.y, 0.0, 1.0); gl_PointSize = uSize * (1.0 + min(aP.z, 3.0) * 0.3); }
`;
const pointFrag = `
precision mediump float; varying float vS; uniform float uHue;
${common}
void main(){
  float a = ss(0.5, 0.05, length(gl_PointCoord - 0.5));
  vec3 c = mix(vec3(0.5, 0.46, 0.85), pal(uHue + vS * 0.22), min(vS * 0.7, 1.0));
  c += vec3(1.0) * ss(1.6, 4.0, vS) * 0.5;
  gl_FragColor = vec4(c * a * 0.5, 1.0);
}
`;
const fadeVert = `attribute vec2 aQ; void main(){ gl_Position = vec4(aQ, 0.0, 1.0); }`;
const fadeFrag = `precision mediump float; uniform float uA; void main(){ gl_FragColor = vec4(0.027, 0.027, 0.04, uA); }`;

function link(gl: WebGLRenderingContext, vs: string, fs: string) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'compile failed');
    gl.attachShader(prog, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link failed');
  return prog;
}

export function ParticleUniverse({ params, pointer, running, resetSignal, captureRef, onStatus }: ExperimentProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const runningRef = useRef(running);
  runningRef.current = running;
  const resetRef = useRef(false);
  const store = useQualityStore();
  const bus = useBus();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 block h-full w-full';
    host.appendChild(canvas);

    const gl = store.get().caps.webgl
      ? canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true })
      : null;

    if (!gl || gl.isContextLost()) {
      canvas.remove();
      onStatus('failed');
      return;
    }

    const N = MAX[store.get().tier];
    const pos = new Float32Array(N * 2);
    const vel = new Float32Array(N * 2);
    const data = new Float32Array(N * 3);
    const quadVerts = new Float32Array([-1, -1, 3, -1, -1, 3]);
    let aspect = 1;
    let dpr = 1;
    let t = 0;
    let contextLost = false;

    let pointProg: WebGLProgram | null = null;
    let fadeProg: WebGLProgram | null = null;
    let pBuf: WebGLBuffer | null = null;
    let qBuf: WebGLBuffer | null = null;
    let aP = -1;
    let aQ = -1;
    let uAspect: WebGLUniformLocation | null = null;
    let uSize: WebGLUniformLocation | null = null;
    let uHue: WebGLUniformLocation | null = null;
    let uA: WebGLUniformLocation | null = null;

    const initResources = () => {
      pointProg = link(gl, pointVert, pointFrag);
      fadeProg = link(gl, fadeVert, fadeFrag);
      pBuf = gl.createBuffer();
      qBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qBuf);
      gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      aP = gl.getAttribLocation(pointProg, 'aP');
      aQ = gl.getAttribLocation(fadeProg, 'aQ');
      uAspect = gl.getUniformLocation(pointProg, 'uAspect');
      uSize = gl.getUniformLocation(pointProg, 'uSize');
      uHue = gl.getUniformLocation(pointProg, 'uHue');
      uA = gl.getUniformLocation(fadeProg, 'uA');
      gl.enable(gl.BLEND);
    };

    try {
      initResources();
    } catch {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
      onStatus('failed');
      return;
    }
    perfStore.trackContext('webgl', 1);

    const scatter = () => {
      for (let i = 0; i < N; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 0.9;
        pos[i * 2] = Math.cos(a) * r * aspect;
        pos[i * 2 + 1] = Math.sin(a) * r;
        vel[i * 2] = -Math.sin(a) * 0.25;
        vel[i * 2 + 1] = Math.cos(a) * 0.25;
      }
      if (!contextLost && !gl.isContextLost()) {
        gl.clearColor(0.027, 0.027, 0.04, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, store.settings().dpr);
      const rect = host.getBoundingClientRect();
      canvas.width = Math.max(2, Math.floor(rect.width * dpr));
      canvas.height = Math.max(2, Math.floor(rect.height * dpr));
      aspect = canvas.width / canvas.height;
      if (contextLost || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.027, 0.027, 0.04, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
    resize();
    scatter();
    const unobserve = observeResize(host, resize);
    const unsub = store.subscribe(resize);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      contextLost = true;
      pointProg = null;
      fadeProg = null;
      pBuf = null;
      qBuf = null;
      loopRef.current?.pause();
    };
    const onContextRestored = () => {
      if (gl.isContextLost()) return;
      try {
        initResources();
        contextLost = false;
        resize();
        if (runningRef.current) loopRef.current?.resume();
      } catch (e) {
        console.warn('ParticleUniverse context restore failed', e);
      }
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    const frame = (_: number, rawDt: number) => {
      if (contextLost || !pointProg || !fadeProg || !pBuf || !qBuf || gl.isContextLost()) return;
      if (resetRef.current) {
        resetRef.current = false;
        scatter();
      }
      const p = params.current;
      const pt = pointer.current;
      const dt = rawDt * p.speed * (bus.reducedMotion ? 0.35 : 1);
      t += dt;
      const n = Math.floor(N * p.density);
      const ax = pt.inside ? (pt.x - 0.5) * 2 * aspect : Math.sin(t * 0.21) * aspect * 0.35;
      const ay = pt.inside ? (pt.y - 0.5) * 2 : Math.cos(t * 0.17) * 0.3;
      const g = p.gravity * 0.06 * (pt.down ? -2.4 : 1);
      const sw = p.swirl * 0.035;
      const damp = Math.exp(-dt * 0.8);

      for (let i = 0; i < n; i++) {
        const ix = i * 2;
        let x = pos[ix];
        let y = pos[ix + 1];
        const dx = ax - x;
        const dy = ay - y;
        const d2 = dx * dx + dy * dy + 0.012;
        const inv = 1 / (d2 * Math.sqrt(d2));
        let vx = (vel[ix] + (dx * g - dy * sw) * inv * dt) * damp;
        let vy = (vel[ix + 1] + (dy * g + dx * sw) * inv * dt) * damp;
        const sp = Math.hypot(vx, vy);
        if (sp > 4) {
          vx *= 4 / sp;
          vy *= 4 / sp;
        }
        x += vx * dt;
        y += vy * dt;
        if (x > aspect) x -= 2 * aspect;
        else if (x < -aspect) x += 2 * aspect;
        if (y > 1) y -= 2;
        else if (y < -1) y += 2;
        pos[ix] = x;
        pos[ix + 1] = y;
        vel[ix] = vx;
        vel[ix + 1] = vy;
        data[i * 3] = x;
        data[i * 3 + 1] = y;
        data[i * 3 + 2] = sp * 1.4;
      }

      gl.useProgram(fadeProg);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(uA, 1 - p.trails * 0.92);
      gl.bindBuffer(gl.ARRAY_BUFFER, qBuf);
      gl.enableVertexAttribArray(aQ);
      gl.vertexAttribPointer(aQ, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.useProgram(pointProg);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uSize, 1.7 * dpr);
      gl.uniform1f(uHue, p.hue);
      gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 3));
      gl.enableVertexAttribArray(aP);
      gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    loopRef.current = createLoop(frame, {
      id: 'lab-particle-universe',
      kind: 'experiment',
      priority: 'experiment',
      fpsCap: () => store.settings().fpsCap,
    });
    captureRef.current = () => (contextLost || gl.isContextLost() ? null : canvas.toDataURL('image/png'));
    onStatus('ready');

    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
      captureRef.current = null;
      unobserve();
      unsub();
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      if (!contextLost && !gl.isContextLost()) {
        if (pBuf) gl.deleteBuffer(pBuf);
        if (qBuf) gl.deleteBuffer(qBuf);
        if (pointProg) gl.deleteProgram(pointProg);
        if (fadeProg) gl.deleteProgram(fadeProg);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      canvas.remove();
      perfStore.trackContext('webgl', -1);
    };
  }, [store, bus, params, pointer, captureRef, onStatus]);

  useEffect(() => {
    const loop = loopRef.current;
    if (!loop) return;
    if (running) {
      if (loop.getState() === 'paused') loop.resume();
      else loop.start();
    } else if (loop.getState() === 'running') {
      loop.pause();
    }
  }, [running]);

  useEffect(() => {
    if (resetSignal) resetRef.current = true;
  }, [resetSignal]);

  return <div ref={hostRef} className="absolute inset-0 h-full w-full" />;
}
