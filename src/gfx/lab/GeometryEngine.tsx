import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ExperimentProps } from '@/gfx/lab/types';
import { common } from '@/gfx/shaders/fragments.glsl';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';
import { useBus } from '@/lib/bus';

const vert = /* glsl */ `
uniform float uTime; uniform float uLobes; uniform float uTwist; uniform float uRipple; uniform float uThick;
varying vec3 vN; varying vec3 vV; varying float vU;
const float TAU = 6.28318530718;
vec3 surf(float u, float v){
  float R = 1.0 + 0.18 * sin(uLobes * u);
  vec3 c = vec3(R * cos(u), R * sin(u), 0.24 * cos(uLobes * u) * min(uLobes, 1.0));
  vec3 e1 = vec3(cos(u), sin(u), 0.0);
  float wave = 1.0 + uRipple * 0.28 * sin(3.0 * u + 2.0 * v + uTime * 1.6);
  float a = uThick * wave; float b = uThick * 0.55 * wave;
  float th = uTwist * 0.5 * u;
  float lx = a * cos(v); float ly = b * sin(v);
  float px = lx * cos(th) - ly * sin(th); float py = lx * sin(th) + ly * cos(th);
  return c + e1 * px + vec3(0.0, 0.0, 1.0) * py;
}
void main(){
  float u = uv.x * TAU; float v = uv.y * TAU; float e = 0.002;
  vec3 p = surf(u, v);
  vec3 n = normalize(cross(surf(u + e, v) - p, surf(u, v + e) - p));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * n); vV = -mv.xyz; vU = uv.x;
  gl_Position = projectionMatrix * mv;
}
`;

const frag = /* glsl */ `
precision highp float;
uniform float uHue; uniform float uWire;
varying vec3 vN; varying vec3 vV; varying float vU;
${common}
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vV);
  vec3 L = normalize(vec3(0.6, 0.8, 0.7));
  float fres = pow(1.0 - abs(dot(N, V)), 2.4);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 64.0);
  vec3 iri = pal(uHue + fres * 0.55 + N.y * 0.18 + vU * 0.15);
  vec3 col = vec3(0.035, 0.034, 0.045) + vec3(0.06) * diff;
  col += iri * (0.12 + fres * 0.85);
  col += vec3(0.95, 0.93, 1.0) * spec * 0.9;
  col = mix(col, iri * 0.9 + 0.1, uWire * 0.6);
  gl_FragColor = vec4(col, 1.0);
}
`;

export default function GeometryEngine({ params, pointer, running, resetSignal, captureRef, onStatus }: ExperimentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const resetRef = useRef(false);
  const store = useQualityStore();
  const bus = useBus();

  useEffect(() => {
    const canvas = canvasRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      if (!store.get().caps.webgl) throw new Error('no webgl');
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !store.get().caps.softwareGl && store.get().tier !== 'low',
        powerPreference: 'high-performance',
      });
    } catch {
      onStatus('failed');
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x07070a, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0, 5.4);
    const uniforms = {
      uTime: { value: 0 },
      uLobes: { value: 3 },
      uTwist: { value: 2 },
      uRipple: { value: 0.5 },
      uThick: { value: 0.45 },
      uHue: { value: 0.55 },
      uWire: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, side: THREE.DoubleSide });
    let detail = 0;
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    const rebuild = (d: number) => {
      detail = d;
      mesh.geometry.dispose();
      mesh.geometry = new THREE.PlaneGeometry(1, 1, d, Math.max(12, Math.round(d * 0.4)));
    };

    const view = { rx: -0.55, ry: 0, vx: 0, vy: 0, t: 0, lastX: 0, lastY: 0, dragging: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(2, rect.width);
      const h = Math.max(2, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, store.settings().dpr));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = camera.aspect < 1 ? 5.4 / Math.max(camera.aspect, 0.55) : 5.4;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const unsub = store.subscribe(resize);

    const update = (dt: number) => {
      if (resetRef.current) {
        resetRef.current = false;
        Object.assign(view, { rx: -0.55, ry: 0, vx: 0, vy: 0, t: 0 });
      }
      const p = params.current;
      const pt = pointer.current;
      const d = Math.round(p.detail);
      if (d !== detail) rebuild(d);
      const reduced = bus.reducedMotion;
      if (!reduced) view.t += dt;

      if (pt.down && pt.inside) {
        if (view.dragging) {
          view.vy = (pt.x - view.lastX) * 7 / Math.max(dt, 1 / 120) * 0.016;
          view.vx = -(pt.y - view.lastY) * 7 / Math.max(dt, 1 / 120) * 0.016;
          view.ry += (pt.x - view.lastX) * 7;
          view.rx -= (pt.y - view.lastY) * 7;
        }
        view.dragging = true;
        view.lastX = pt.x;
        view.lastY = pt.y;
      } else {
        view.dragging = false;
        view.ry += view.vy;
        view.rx += view.vx;
        const k = Math.exp(-dt * 3);
        view.vx *= k;
        view.vy *= k;
        if (!reduced) view.ry += dt * p.spin * 0.45;
      }
      view.rx = Math.max(-1.5, Math.min(1.5, view.rx));
      group.rotation.set(view.rx, view.ry, 0, 'XYZ');

      uniforms.uTime.value = view.t;
      uniforms.uLobes.value = p.lobes;
      uniforms.uTwist.value = p.twist;
      uniforms.uRipple.value = p.ripple;
      uniforms.uThick.value = p.thick;
      uniforms.uHue.value = p.hue;
      uniforms.uWire.value = p.wire;
      material.wireframe = p.wire > 0.5;
    };

    const frame = (_: number, dt: number) => {
      update(dt);
      renderer.render(scene, camera);
    };

    loopRef.current = createLoop(frame, { fpsCap: () => store.settings().fpsCap });
    captureRef.current = () => {
      update(0);
      renderer.render(scene, camera);
      return canvas.toDataURL('image/png');
    };
    onStatus('ready');

    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
      captureRef.current = null;
      ro.disconnect();
      unsub();
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [store, bus, params, pointer, captureRef, onStatus]);

  useEffect(() => {
    if (running) loopRef.current?.start();
    else loopRef.current?.stop();
  }, [running]);

  useEffect(() => {
    if (resetSignal) resetRef.current = true;
  }, [resetSignal]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
