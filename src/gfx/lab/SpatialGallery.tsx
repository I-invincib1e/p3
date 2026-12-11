import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ExperimentProps } from '@/gfx/lab/types';
import { projects, type Project } from '@/config/projects';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';
import { useBus } from '@/lib/bus';
import { perfStore } from '@/lib/perf';
import { observeResize } from '@/lib/safeResizeObserver';

const ACCENT_HEX = ['#b99dff', '#94e4f8', '#f6daa8', '#f2b2d4', '#d8d4f0'] as const;

/**
 * Generates a crisp procedural editorial plate texture for each case study.
 * Zero external image requests — guarantees deterministic rendering and zero 404s.
 */
function createProjectPlateTexture(
  project: Project,
  index: number,
  maxAnisotropy: number,
  compact: boolean,
): THREE.CanvasTexture {
  const width = compact ? 640 : 1024;
  const height = compact ? 400 : 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const accent = ACCENT_HEX[index % ACCENT_HEX.length];
  const s = width / 1024;

  // Obsidian backdrop gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0d0b18');
  bg.addColorStop(0.55, '#171426');
  bg.addColorStop(1, '#090810');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft radial planetary glow
  const cx = width * (0.68 - (index % 2) * 0.16);
  const cy = height * 0.4;
  const glow = ctx.createRadialGradient(cx, cy, 12 * s, cx, cy, 440 * s);
  glow.addColorStop(0, `${accent}5e`);
  glow.addColorStop(0.45, `${accent}24`);
  glow.addColorStop(1, 'rgba(6, 6, 9, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Architectural motif artwork per study
  ctx.save();
  ctx.strokeStyle = `${accent}88`;
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  if (project.motif === 'wave') {
    for (let k = 0; k < 7; k += 1) {
      ctx.beginPath();
      const yBase = height * (0.28 + k * 0.055);
      for (let x = 64 * s; x <= width - 64 * s; x += 14 * s) {
        const t = x / width;
        const y = yBase + Math.sin(t * Math.PI * 4 + k * 0.6) * (24 + k * 4) * s;
        if (x === 64 * s) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (project.motif === 'relay') {
    for (let r = 1; r <= 5; r += 1) {
      ctx.beginPath();
      ctx.arc(width * 0.7, height * 0.44, r * 48 * s, -Math.PI * 0.75, Math.PI * 0.45);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(240, 236, 230, 0.2)';
    ctx.beginPath();
    ctx.moveTo(64 * s, height * 0.44);
    ctx.lineTo(width - 64 * s, height * 0.44);
    ctx.stroke();
  } else if (project.motif === 'scan') {
    for (let i = 0; i < 9; i += 1) {
      const y = (135 + i * 32) * s;
      ctx.strokeStyle = i === 4 ? `${accent}cc` : 'rgba(240, 236, 230, 0.18)';
      ctx.beginPath();
      ctx.moveTo(64 * s, y);
      ctx.lineTo(width - 64 * s, y);
      ctx.stroke();
    }
  } else if (project.motif === 'ghost') {
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(width * 0.68, height * 0.45, (70 + i * 48) * s, (42 + i * 26) * s, 0.25 * i, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    for (let r = 1; r <= 6; r += 1) {
      ctx.beginPath();
      ctx.arc(width * 0.66, height * 0.44, r * 38 * s, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Calibrated hairline border & luminous accent top edge
  ctx.strokeStyle = 'rgba(240, 236, 230, 0.24)';
  ctx.lineWidth = Math.max(1.2, 2.2 * s);
  ctx.strokeRect(22 * s, 22 * s, width - 44 * s, height - 44 * s);

  ctx.fillStyle = accent;
  ctx.fillRect(22 * s, 22 * s, 140 * s, 4 * s);

  // Top index + status bar
  ctx.fillStyle = accent;
  ctx.font = `600 ${Math.round(22 * s)}px "JetBrains Mono", monospace`;
  ctx.fillText(`PLATE ${project.index}  //  ${project.period.toUpperCase()}`, 56 * s, 80 * s);

  ctx.fillStyle = 'rgba(210, 204, 224, 0.88)';
  ctx.font = `500 ${Math.round(17 * s)}px "JetBrains Mono", monospace`;
  ctx.fillText(project.status.toUpperCase(), 56 * s, 114 * s);

  // Bottom dark vignette for sharp typographic legibility
  const fade = ctx.createLinearGradient(0, height * 0.48, 0, height);
  fade.addColorStop(0, 'rgba(6, 6, 9, 0)');
  fade.addColorStop(1, 'rgba(6, 6, 9, 0.92)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, height * 0.48, width, height * 0.52);

  // Editorial display title
  ctx.fillStyle = '#f5f2ec';
  ctx.font = `600 ${Math.round(64 * s)}px "Fraunces", Georgia, serif`;
  ctx.fillText(project.name, 56 * s, height - 150 * s);

  // Summary line (trimmed cleanly to fit plate width)
  ctx.fillStyle = '#cac4d8';
  ctx.font = `400 ${Math.round(24 * s)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const summary = project.summary.length > 52 ? `${project.summary.slice(0, 50)}…` : project.summary;
  ctx.fillText(summary, 56 * s, height - 102 * s);

  // Stack strip
  ctx.fillStyle = 'rgba(240, 236, 230, 0.65)';
  ctx.font = `500 ${Math.round(17 * s)}px "JetBrains Mono", monospace`;
  ctx.fillText(project.stack.slice(0, 3).join('  ·  ').toUpperCase(), 56 * s, height - 54 * s);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Updates a subdivided plane geometry in-place with cylindrical barrel curvature.
 * Avoids per-frame allocations by reading precomputed flat vertex positions.
 */
function applyBarrelCurvature(
  geometry: THREE.PlaneGeometry,
  flatPositions: Float32Array,
  curveAmount: number,
) {
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  const arr = pos.array as Float32Array;
  const bend = Math.max(0, Math.min(1, curveAmount));

  for (let i = 0; i < arr.length; i += 3) {
    const fx = flatPositions[i];
    const fy = flatPositions[i + 1];
    const zArc = -(fx * fx) * 0.24 * bend - (fy * fy) * 0.08 * bend;
    arr[i] = fx;
    arr[i + 1] = fy;
    arr[i + 2] = zArc;
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

export default function SpatialGallery({
  params,
  pointer,
  running,
  resetSignal,
  captureRef,
  onStatus,
}: ExperimentProps) {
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
    const caps = store.get().caps;
    const isSoftware = caps.softwareGl;

    // Create a fresh canvas per mount so StrictMode double-mount never hits a lost context
    let renderer: THREE.WebGLRenderer;
    try {
      if (!caps.webgl) throw new Error('no webgl');
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware && store.get().tier !== 'low',
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch {
      onStatus('failed');
      return;
    }

    const canvas = renderer.domElement;
    canvas.className = 'absolute inset-0 h-full w-full block';
    host.appendChild(canvas);

    perfStore.trackContext('webgl', 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x060609, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060609, 0.038);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 0.3, 7.2);

    // Optional procedural PBR environment reflections (gracefully skipped if unsupported)
    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();
    } catch {
      envTarget = null;
    }

    // Lighting rig: hemisphere + crisp directional key + spectral hue-driven rim light
    const hemi = new THREE.HemisphereLight(0xf0ece6, 0x161420, 0.72);
    const keyLight = new THREE.DirectionalLight(0xf5f1ff, 1.55);
    keyLight.position.set(4, 6, 7);
    const rimLight = new THREE.PointLight(0xb99dff, 5.2, 24, 1.3);
    rimLight.position.set(-4, 2.5, 4.5);
    scene.add(hemi, keyLight, rimLight);

    const galleryRoot = new THREE.Group();
    scene.add(galleryRoot);

    // Central multi-part metallic Horology Astrolabe emblem
    const astrolabe = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xe6e1f2,
      metalness: 0.88,
      roughness: 0.22,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x332d48,
      metalness: 0.82,
      roughness: 0.28,
    });
    const accentGlowMat = new THREE.MeshStandardMaterial({
      color: 0xb99dff,
      emissive: 0x7040f0,
      emissiveIntensity: 0.9,
      metalness: 0.35,
      roughness: 0.32,
    });

    const outerRingGeo = new THREE.TorusGeometry(0.84, 0.016, 16, 72);
    const innerRingGeo = new THREE.TorusGeometry(0.58, 0.013, 14, 60);
    const coreGeo = new THREE.OctahedronGeometry(0.2, 0);
    const tickGeo = new THREE.BoxGeometry(0.016, 0.09, 0.016);

    const outerRing = new THREE.Mesh(outerRingGeo, metalMat);
    const innerRing = new THREE.Mesh(innerRingGeo, darkMetalMat);
    innerRing.rotation.x = Math.PI * 0.35;
    const coreMesh = new THREE.Mesh(coreGeo, accentGlowMat);
    astrolabe.add(outerRing, innerRing, coreMesh);

    // 12 precision horology hour ticks around outer ring
    for (let t = 0; t < 12; t += 1) {
      const angle = (t / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(tickGeo, t % 3 === 0 ? accentGlowMat : metalMat);
      tick.position.set(Math.cos(angle) * 0.84, Math.sin(angle) * 0.84, 0);
      tick.rotation.z = angle + Math.PI / 2;
      astrolabe.add(tick);
    }
    galleryRoot.add(astrolabe);

    // Floor calibrated vernier ring
    const floorRingGeo = new THREE.RingGeometry(2.85, 2.89, 96);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0xb99dff,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -1.16;
    galleryRoot.add(floorRing);

    // Subtle spatial depth star dust
    const dustCount = isSoftware ? 120 : 240;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const a = (i * 2.399963) % (Math.PI * 2);
      const r = 3.8 + (i % 19) * 0.34;
      dustPositions[i * 3] = Math.cos(a) * r;
      dustPositions[i * 3 + 1] = ((i % 13) - 6) * 0.48;
      dustPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xd8d4f0,
      size: 0.036,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Build curved 3D plates for each portfolio study
    const plateW = 2.35;
    const plateH = 1.46;
    const segX = isSoftware ? 14 : 24;
    const segY = isSoftware ? 8 : 14;
    const plateGeo = new THREE.PlaneGeometry(plateW, plateH, segX, segY);
    const flatPositions = new Float32Array((plateGeo.attributes.position as THREE.BufferAttribute).array);
    applyBarrelCurvature(plateGeo, flatPositions, 0.62);

    const frameGeo = new THREE.PlaneGeometry(plateW + 0.08, plateH + 0.08, segX, segY);
    const frameFlatPositions = new Float32Array((frameGeo.attributes.position as THREE.BufferAttribute).array);
    applyBarrelCurvature(frameGeo, frameFlatPositions, 0.62);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const plateTextures: THREE.CanvasTexture[] = [];
    const plateMaterials: THREE.MeshStandardMaterial[] = [];
    const plateGroups: THREE.Group[] = [];

    const backingMat = new THREE.MeshStandardMaterial({
      color: 0x1e1a2d,
      metalness: 0.78,
      roughness: 0.28,
      side: THREE.DoubleSide,
    });

    projects.forEach((proj, idx) => {
      const tex = createProjectPlateTexture(proj, idx, maxAniso, isSoftware);
      plateTextures.push(tex);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.32,
        roughness: 0.34,
        metalness: 0.14,
        side: THREE.FrontSide,
      });
      plateMaterials.push(mat);

      const holder = new THREE.Group();
      const front = new THREE.Mesh(plateGeo, mat);
      front.position.z = 0.014;
      const back = new THREE.Mesh(frameGeo, backingMat);
      back.position.z = -0.014;
      holder.add(back, front);
      galleryRoot.add(holder);
      plateGroups.push(holder);
    });

    // Scratch objects (zero per-frame heap allocations)
    const scratchTargetPos = new THREE.Vector3();
    const scratchLookTarget = new THREE.Vector3();
    const scratchColor = new THREE.Color();

    const state = {
      orbitAngle: 0.22,
      velAngle: 0,
      pitch: 0.12,
      velPitch: 0,
      wallBlend: 0,
      lastCurve: 0.62,
      lastX: 0,
      lastY: 0,
      dragging: false,
      time: 0,
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(2, rect.width);
      const h = Math.max(2, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, store.settings().dpr));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = camera.aspect < 1 ? 9.4 / Math.max(camera.aspect, 0.58) : 7.2;
      camera.updateProjectionMatrix();
    };
    resize();
    const unobserve = observeResize(host, resize);
    const unsub = store.subscribe(resize);

    let contextLost = false;
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      contextLost = true;
      loopRef.current?.pause();
    };
    const onContextRestored = () => {
      contextLost = false;
      for (const tex of plateTextures) tex.needsUpdate = true;
      resize();
      if (runningRef.current) loopRef.current?.resume();
      else loopRef.current?.stepOnce();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    const update = (dt: number) => {
      const clampedDt = Math.min(dt, 0.05);
      if (resetRef.current) {
        resetRef.current = false;
        Object.assign(state, {
          orbitAngle: 0.22,
          velAngle: 0,
          pitch: 0.12,
          velPitch: 0,
        });
      }

      const p = params.current;
      const pt = pointer.current;
      const reduced = bus.reducedMotion;
      if (!reduced) state.time += clampedDt;

      // Update barrel curvature geometry only when user moves slider
      const targetCurve = p.curve ?? 0.62;
      if (Math.abs(targetCurve - state.lastCurve) > 0.004) {
        state.lastCurve = targetCurve;
        applyBarrelCurvature(plateGeo, flatPositions, targetCurve);
        applyBarrelCurvature(frameGeo, frameFlatPositions, targetCurve);
      }

      // Smooth drag-to-orbit + inertial decay
      if (pt.down && pt.inside) {
        if (state.dragging) {
          const dx = pt.x - state.lastX;
          const dy = pt.y - state.lastY;
          state.orbitAngle += dx * 4.2;
          state.pitch -= dy * 1.8;
          state.velAngle = dx * 12;
          state.velPitch = -dy * 4;
        }
        state.dragging = true;
        state.lastX = pt.x;
        state.lastY = pt.y;
      } else {
        state.dragging = false;
        state.orbitAngle += state.velAngle * clampedDt;
        state.pitch += state.velPitch * clampedDt;
        state.velAngle = THREE.MathUtils.damp(state.velAngle, 0, 3.6, clampedDt);
        state.velPitch = THREE.MathUtils.damp(state.velPitch, 0, 4.2, clampedDt);
        if (!reduced) {
          const wallTarget = (p.wall ?? 0) > 0.5 ? 1 : 0;
          const driftScale = wallTarget > 0.5 ? 0.12 : 0.38;
          state.orbitAngle += clampedDt * (p.spin ?? 0.45) * driftScale;
        }
      }

      const desiredPitch = (p.tilt ?? 0.12) + (pt.inside && !pt.down ? (pt.y - 0.5) * 0.22 : 0);
      if (!state.dragging) {
        state.pitch = THREE.MathUtils.damp(state.pitch, desiredPitch, 3.5, clampedDt);
      }
      state.pitch = THREE.MathUtils.clamp(state.pitch, -0.55, 0.65);

      const wallTarget = (p.wall ?? 0) > 0.5 ? 1 : 0;
      state.wallBlend = THREE.MathUtils.damp(state.wallBlend, wallTarget, 4.2, clampedDt);

      // Update spectral lighting hue
      const hue = p.hue ?? 0.72;
      scratchColor.setHSL(hue, 0.75, 0.72);
      rimLight.color.copy(scratchColor);
      accentGlowMat.emissive.copy(scratchColor);
      floorRingMat.color.copy(scratchColor);

      const radius = p.radius ?? 3.45;
      const count = plateGroups.length;
      const wallBlend = state.wallBlend;

      for (let i = 0; i < count; i += 1) {
        const holder = plateGroups[i];

        // 1) Orbital ring coordinates
        const theta = state.orbitAngle + (i / count) * Math.PI * 2;
        const orbX = Math.sin(theta) * radius;
        const orbY = Math.sin(state.time * 0.9 + i * 1.2) * 0.08 * (reduced ? 0 : 1);
        const orbZ = Math.cos(theta) * radius;

        // 2) Curved panoramic barrel-wall coordinates (centered horizontally with clean plate separation)
        const centeredIdx = i - (count - 1) / 2;
        const wallAngle = centeredIdx * 0.49 + Math.sin(state.orbitAngle * 0.4) * 0.14;
        const wallArcR = radius * 1.58;
        const wallX = Math.sin(wallAngle) * wallArcR;
        const wallY = Math.cos(centeredIdx * 0.45) * 0.14;
        const wallZ = (Math.cos(wallAngle) - 1) * wallArcR * (0.5 + targetCurve * 0.65) - 0.85;

        scratchTargetPos.set(
          THREE.MathUtils.lerp(orbX, wallX, wallBlend),
          THREE.MathUtils.lerp(orbY, wallY, wallBlend),
          THREE.MathUtils.lerp(orbZ, wallZ, wallBlend),
        );
        holder.position.copy(scratchTargetPos);

        // Orientation: outward tangential in orbital mode, inward concave focus in wall mode
        scratchLookTarget.set(
          THREE.MathUtils.lerp(orbX * 2, 0, wallBlend),
          holder.position.y,
          THREE.MathUtils.lerp(orbZ * 2, camera.position.z * 0.85, wallBlend),
        );
        holder.lookAt(scratchLookTarget);
      }

      // Animate central horology astrolabe (scales down subtly when in curved wall mode)
      const astroScale = THREE.MathUtils.lerp(1, 0.42, wallBlend);
      astrolabe.scale.setScalar(astroScale);
      astrolabe.position.set(0, THREE.MathUtils.lerp(0, -1.35, wallBlend), THREE.MathUtils.lerp(0, -1.6, wallBlend));
      if (!reduced) {
        outerRing.rotation.z = state.time * 0.22;
        innerRing.rotation.y = state.time * 0.42;
        coreMesh.rotation.y = -state.time * 0.6;
        coreMesh.rotation.x = state.time * 0.35;
        dustPoints.rotation.y = state.time * 0.03;
      }

      floorRing.scale.setScalar(radius / 2.85);
      floorRingMat.opacity = THREE.MathUtils.lerp(0.24, 0.08, wallBlend);

      const pointerYaw = pt.inside && !pt.down ? (pt.x - 0.5) * 0.18 : 0;
      galleryRoot.rotation.x = state.pitch;
      galleryRoot.rotation.y = THREE.MathUtils.damp(galleryRoot.rotation.y, pointerYaw, 4, clampedDt);
    };

    const frame = (_: number, dt: number) => {
      if (contextLost) return;
      update(dt);
      renderer.render(scene, camera);
    };

    loopRef.current = createLoop(frame, {
      id: 'lab-spatial-gallery',
      kind: 'experiment',
      priority: 'experiment',
      fpsCap: () => store.settings().fpsCap,
    });

    captureRef.current = () => {
      if (contextLost) return null;
      update(0);
      renderer.render(scene, camera);
      return canvas.toDataURL('image/png');
    };

    // Draw initial frame immediately so first paint is never blank
    update(0);
    renderer.render(scene, camera);
    onStatus('ready');

    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
      captureRef.current = null;
      unobserve();
      unsub();
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);

      plateGeo.dispose();
      frameGeo.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      coreGeo.dispose();
      tickGeo.dispose();
      floorRingGeo.dispose();
      dustGeo.dispose();

      backingMat.dispose();
      metalMat.dispose();
      darkMetalMat.dispose();
      accentGlowMat.dispose();
      floorRingMat.dispose();
      dustMat.dispose();

      for (const m of plateMaterials) m.dispose();
      for (const t of plateTextures) t.dispose();
      envTarget?.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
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
