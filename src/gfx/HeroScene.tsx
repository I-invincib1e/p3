import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { particlesFrag, particlesVert, sculptureFrag, sculptureVert } from '@/gfx/shaders/sculpture.glsl';
import type { Bus } from '@/lib/bus';
import type { TierSettings } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';

type SceneProps = { bus: Bus; settings: TierSettings; active: boolean; softwareGl: boolean; pokeRef: MutableRefObject<number> };

function usePointerOnPlane(bus: Bus) {
  const { camera, gl } = useThree();
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), dir: new THREE.Vector3(), world: new THREE.Vector3(), ndc: new THREE.Vector2() }), []);
  return () => {
    const rect = gl.domElement.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return tmp;
    tmp.ndc.set(((bus.pointer.x - rect.left) / rect.width) * 2 - 1, -(((bus.pointer.y - rect.top) / rect.height) * 2 - 1));
    tmp.v.set(tmp.ndc.x, tmp.ndc.y, 0.5).unproject(camera);
    tmp.dir.copy(tmp.v).sub(camera.position).normalize();
    const dz = Math.abs(tmp.dir.z) < 0.001 ? -0.001 : tmp.dir.z;
    const dist = -camera.position.z / dz;
    tmp.world.copy(camera.position).addScaledVector(tmp.dir, dist);
    return tmp;
  };
}

function Sculpture({ bus, settings, pokeRef }: Omit<SceneProps, 'active' | 'softwareGl'>) {
  const mesh = useRef<THREE.Mesh>(null);
  const time = useRef(Math.random() * 20);
  const pointer = usePointerOnPlane(bus);
  const local = useMemo(() => new THREE.Vector3(), []);
  const { size } = useThree();

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sculptureVert,
        fragmentShader: sculptureFrag,
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: 1 },
          uPointer: { value: new THREE.Vector3(9, 9, 9) },
          uPointerStrength: { value: 0 },
          uPoke: { value: 0 },
          uLight: { value: new THREE.Vector3(2, 2, 3) },
          uIri: { value: 1 },
          uHue: { value: 0 },
        },
      }),
    [],
  );
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.25, settings.sculptDetail), [settings.sculptDetail]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const u = material.uniforms;
    if (!bus.reducedMotion) time.current += dt;
    const t = time.current;
    const sy = Math.min(bus.scroll.y / window.innerHeight, 2);

    state.camera.position.z = 5.4 + sy * 2.2;
    state.camera.position.y = -sy * 0.4;
    state.camera.lookAt(0, -sy * 0.2, 0);

    const { world, ndc } = pointer();
    local.copy(world);
    m.worldToLocal(local);
    u.uPointer.value.copy(local);
    const near = THREE.MathUtils.clamp(1.9 - world.length(), 0, 1);
    u.uPointerStrength.value += (near * (bus.pointer.active ? 1 : 0) - u.uPointerStrength.value) * 0.08;
    u.uLight.value.set(world.x * 1.4, world.y * 1.4 + 0.6, 3.2);

    if (pokeRef.current > 0) {
      u.uPoke.value = Math.min(u.uPoke.value + pokeRef.current, 2);
      pokeRef.current = 0;
    }
    u.uPoke.value *= 0.96;
    if (bus.pulse.value > 0.05) u.uPoke.value = Math.max(u.uPoke.value, bus.pulse.value * 0.9);
    u.uTime.value = t;
    const exit = Math.min(Math.max(sy - 0.15, 0), 1);
    u.uAmp.value = 1 + bus.overdrive.value * 0.6 + exit * 1.6;
    u.uHue.value = bus.tint.value * 0.08 + bus.overdrive.value * t * 0.25;

    m.rotation.y = t * 0.12 + sy * 1.6 + ndc.x * 0.12;
    m.rotation.x = sy * 0.7 - ndc.y * 0.1;
    const s = size.width < 768 ? 0.78 : 1;
    const intro = bus.intro.value;
    m.position.y = -(1 - intro) * 0.9 + exit * 0.5;
    const k = s * (0.55 + intro * 0.45) * (1 - exit * 0.45);
    m.scale.set(k * (1 + exit * 0.35), k * (1 - exit * 0.3), k * (1 + exit * 0.35));
  });

  return <mesh ref={mesh} geometry={geometry} material={material} />;
}

function Particles({ bus, settings }: Pick<SceneProps, 'bus' | 'settings'>) {
  const points = useRef<THREE.Points>(null);
  const pointer = usePointerOnPlane(bus);
  const local = useMemo(() => new THREE.Vector3(), []);
  const { gl } = useThree();

  const geometry = useMemo(() => {
    const n = settings.particles;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const r = 2 + Math.pow(Math.random(), 0.6) * 4.5;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th) * 1.6;
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[i * 3 + 2] = r * Math.cos(ph) - 1.5;
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [settings.particles]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particlesVert,
        fragmentShader: particlesFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uVel: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: 9 },
          uPointer: { value: new THREE.Vector3(9, 9, 9) },
        },
      }),
    [],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, dt) => {
    const p = points.current;
    if (!p) return;
    const u = material.uniforms;
    if (!bus.reducedMotion) u.uTime.value += dt;
    u.uPixelRatio.value = gl.getPixelRatio();
    const target = Math.min(bus.pointer.speed / 22, 1.6);
    u.uVel.value += (target - u.uVel.value) * 0.1;
    p.rotation.y += bus.reducedMotion ? 0 : dt * 0.015;
    const sy = Math.min(bus.scroll.y / window.innerHeight, 1.5);
    p.scale.setScalar(0.6 + bus.intro.value * 0.4 + sy * 1.1);
    const { world } = pointer();
    local.copy(world);
    p.worldToLocal(local);
    u.uPointer.value.copy(local);
  });

  return <points ref={points} geometry={geometry} material={material} />;
}

export default function HeroScene({ bus, settings, active, softwareGl, pokeRef }: SceneProps) {
  const reducedMotion = useReducedMotion();
  const frameloop = reducedMotion ? 'demand' : active ? 'always' : 'never';
  return (
    <Canvas
      dpr={[1, settings.dpr]}
      frameloop={frameloop}
      camera={{ position: [0, 0, 5.4], fov: 35 }}
      gl={{ antialias: !softwareGl && settings.sculptDetail > 20, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <Particles bus={bus} settings={settings} />
      <Sculpture bus={bus} settings={settings} pokeRef={pokeRef} />
    </Canvas>
  );
}
