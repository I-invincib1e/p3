import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Params } from '@/gfx/lab/types';
import type { SolarBodyId } from '@/config/lab/types';
import { SOLAR_BODIES } from '@/config/lab/solarSystem';
import { createPlanetTextures } from '@/components/lab/solarTextures';
import { useReducedMotion } from '@/lib/motion';
import { perfStore } from '@/lib/perf';
import { createLoop, type Loop } from '@/lib/loop';
import { decaySnap, lambdaFromDecay60 } from '@/lib/damping';
import { observeResize } from '@/lib/safeResizeObserver';

const INERTIA_LAMBDA = lambdaFromDecay60(0.92);

function buildRadialRingGeometry(innerR: number, outerR: number, segments = 128): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerR, outerR, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const radius = v.length();
    const u = (radius - innerR) / Math.max(0.0001, outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  return geo;
}

export default function SolarPlanet3D({ body, params }: { body: SolarBodyId; params: Params }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const paramsRef = useRef<Params>(params);
  paramsRef.current = params;

  const reducedMotion = useReducedMotion();
  const [contextLost, setContextLost] = useState(false);
  const spec = SOLAR_BODIES[body];

  useEffect(() => {
    loopRef.current?.wake();
  }, [params]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    setContextLost(false);
    const width = Math.max(300, el.clientWidth);
    const height = Math.max(240, el.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }
    perfStore.trackContext('webgl', 1);

    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftware = /swiftshader|llvmpipe|software|angle.+swiftshader/i.test(gpuName);

    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = spec.isStar ? 1.15 : 1.08;
    renderer.setClearColor(0x000000, 0);

    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    let loop: Loop | null = null;
    let isContextLost = false;
    let texturesRef: ReturnType<typeof createPlanetTextures> | null = null;

    const onLost = (ev: Event) => {
      ev.preventDefault();
      isContextLost = true;
      loop?.pause();
      setContextLost(true);
    };
    const onRestored = () => {
      isContextLost = false;
      texturesRef?.markNeedsUpdate();
      setContextLost(false);
      if (reducedMotion) loop?.stepOnce();
      else loop?.resume();
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, spec.hasRings ? 5.6 : 4.5);

    // Subtle studio reflection environment for PBR realism
    let envTarget: THREE.WebGLRenderTarget | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    if (!isSoftware && !spec.isStar) {
      pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      envTarget = pmrem.fromScene(room, 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.22;
      room.dispose();
    }

    // Subtle deep-space background star dust inside 3D scene
    const starCount = isSoftware ? 180 : 420;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 16 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe6e0f8,
      size: 0.06,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Lighting rig (Key Sun + Cool Space Fill + Rim)
    const keyLight = new THREE.DirectionalLight(spec.keyLightHex, spec.isStar ? 1.2 : 2.65);
    keyLight.position.set(5.2, 2.2, 4.2);
    const fillLight = new THREE.AmbientLight(0x8892b8, spec.isStar ? 0.9 : 0.24);
    const rimLight = new THREE.DirectionalLight(spec.glowHex, spec.isStar ? 0.5 : 0.72);
    rimLight.position.set(-4.5, -1.6, -3.4);
    scene.add(keyLight, fillLight, rimLight);

    // Planet hierarchy: orbitPivot (user drag) -> tiltPivot (axial tilt) -> planetMesh (axial spin)
    const orbitPivot = new THREE.Group();
    const tiltPivot = new THREE.Group();
    orbitPivot.add(tiltPivot);
    scene.add(orbitPivot);

    const textures = createPlanetTextures(body, renderer.capabilities.getMaxAnisotropy());
    texturesRef = textures;
    const radius = 1.22;
    const segs = isSoftware ? 40 : 64;

    const planetGeo = new THREE.SphereGeometry(radius, segs, Math.round(segs * 0.75));
    const planetMat = spec.isStar
      ? new THREE.MeshBasicMaterial({ map: textures.map })
      : new THREE.MeshStandardMaterial({
          map: textures.map,
          roughness: body === 'earth' ? 0.62 : body === 'mercury' || body === 'mars' ? 0.88 : 0.72,
          metalness: body === 'earth' ? 0.14 : 0.05,
          emissive: new THREE.Color(spec.glowHex),
          emissiveIntensity: 0.03,
        });

    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetMesh.scale.set(1, spec.oblateness, 1);
    tiltPivot.add(planetMesh);

    // Optional Earth cloud layer
    let cloudGeo: THREE.SphereGeometry | null = null;
    let cloudMat: THREE.MeshStandardMaterial | null = null;
    let cloudMesh: THREE.Mesh | null = null;
    if (textures.cloudMap) {
      cloudGeo = new THREE.SphereGeometry(radius * 1.018, segs, Math.round(segs * 0.75));
      cloudMat = new THREE.MeshStandardMaterial({
        map: textures.cloudMap,
        transparent: true,
        opacity: 0.85,
        roughness: 0.9,
        depthWrite: false,
      });
      cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
      cloudMesh.scale.set(1, spec.oblateness, 1);
      tiltPivot.add(cloudMesh);
    }

    // Custom GLSL Fresnel Atmosphere / Corona Rim Glow
    const glowGeo = new THREE.SphereGeometry(radius * (spec.isStar ? 1.19 : 1.095), 48, 36);
    const glowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uColor: { value: new THREE.Color(spec.glowHex) },
        uIntensity: { value: spec.defaultGlow },
        uPower: { value: spec.isStar ? 2.1 : 3.2 },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        uniform float uPower;
        varying vec3 vNormal;
        void main() {
          float fresnel = clamp(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
          float alpha = pow(fresnel, uPower) * uIntensity;
          gl_FragColor = vec4(uColor * (1.0 + uIntensity * 0.35), clamp(alpha, 0.0, 0.95));
        }
      `,
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    glowMesh.scale.set(1, spec.oblateness, 1);
    tiltPivot.add(glowMesh);

    // Optional inner front-side Fresnel limb highlight for crisp atmospheric edge
    const innerRimGeo = new THREE.SphereGeometry(radius * 1.006, 48, 36);
    const innerRimMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(spec.glowHex) },
        uIntensity: { value: spec.defaultGlow },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(-vViewPos);
          float rim = pow(1.0 - max(0.0, dot(viewDir, vNormal)), 3.6);
          gl_FragColor = vec4(uColor, clamp(rim * uIntensity * 0.65, 0.0, 0.8));
        }
      `,
    });
    const innerRimMesh = new THREE.Mesh(innerRimGeo, innerRimMat);
    innerRimMesh.scale.set(1, spec.oblateness, 1);
    tiltPivot.add(innerRimMesh);

    // Optional Ring System (Saturn / Uranus) OR Subtle Reference Ring / Solar Corona Shell
    let featureGeo: THREE.BufferGeometry | null = null;
    let featureMat: THREE.Material | null = null;
    let featureMesh: THREE.Object3D | null = null;

    if (spec.hasRings && textures.ringMap && spec.ringInner && spec.ringOuter) {
      featureGeo = buildRadialRingGeometry(radius * spec.ringInner, radius * spec.ringOuter, 128);
      featureMat = new THREE.MeshStandardMaterial({
        map: textures.ringMap,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.06,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(featureGeo, featureMat);
      ring.rotation.x = Math.PI / 2;
      tiltPivot.add(ring);
      featureMesh = ring;
    } else if (spec.isStar) {
      featureGeo = new THREE.SphereGeometry(radius * 1.38, 40, 32);
      featureMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color('#ff8e2b') },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPos;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vPos;
          void main() {
            float rim = pow(clamp(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 3.4);
            float pulse = 0.82 + 0.18 * sin(uTime * 1.8 + vPos.y * 4.0 + vPos.x * 3.0);
            gl_FragColor = vec4(uColor, clamp(rim * 0.7 * pulse, 0.0, 0.85));
          }
        `,
      });
      const corona = new THREE.Mesh(featureGeo, featureMat);
      tiltPivot.add(corona);
      featureMesh = corona;
    } else {
      // Hairline equatorial reference orbit ring for non-ringed planets
      featureGeo = new THREE.RingGeometry(radius * 1.46, radius * 1.472, 128);
      featureMat = new THREE.MeshBasicMaterial({
        color: spec.glowHex,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const guide = new THREE.Mesh(featureGeo, featureMat);
      guide.rotation.x = Math.PI / 2;
      tiltPivot.add(guide);
      featureMesh = guide;
    }

    // Initial pitch slightly toward camera so rings and poles showcase beautifully
    let targetRotX = spec.hasRings ? 0.26 : 0.12;
    let targetRotY = -0.35;
    let currentRotX = targetRotX;
    let currentRotY = targetRotY;
    let velX = 0;
    let velY = 0;
    let userZoom = 1;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const canvas = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      canvas.setPointerCapture(e.pointerId);
      loop?.wake();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.45;
      velX = dy * 0.39;
      targetRotY += dx * 0.0075;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.0065, -1.15, 1.15);
      loop?.wake();
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      loop?.wake();
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      userZoom = THREE.MathUtils.clamp(userZoom * (1 + e.deltaY * 0.0008), 0.72, 1.45);
      loop?.wake();
    };
    const onDblClick = () => {
      targetRotX = spec.hasRings ? 0.26 : 0.12;
      targetRotY = -0.35;
      velX = 0;
      velY = 0;
      userZoom = 1;
      loop?.wake();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', onDblClick);

    const unobserve = observeResize(el, (entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
      if (loop?.getState() === 'idle') loop.stepOnce();
    });

    const targetFps = isSoftware ? 30 : 60;
    let elapsed = 0;
    const baseDist = spec.hasRings ? 5.65 : 4.45;

    loop = createLoop(
      (_nowSec, rawDt) => {
        if (isContextLost) return true;
        const dt = Math.min(rawDt, 0.05);
        if (!reducedMotion) elapsed += dt;
        const p = paramsRef.current;

        const spin = p.spin ?? spec.defaultSpin;
        const tiltDeg = p.tilt ?? spec.defaultTiltDeg;
        const glow = p.glow ?? spec.defaultGlow;
        const scale = p.scale ?? 1;
        const featureOn = (p.feature ?? 1) > 0.5;

        const targetTiltRad = THREE.MathUtils.degToRad(tiltDeg);
        tiltPivot.rotation.z = THREE.MathUtils.damp(tiltPivot.rotation.z, targetTiltRad, 7, dt);

        if (!reducedMotion) {
          planetMesh.rotation.y += dt * spin;
          if (cloudMesh) {
            cloudMesh.visible = featureOn;
            cloudMesh.rotation.y += dt * (spin * 1.28 + 0.06);
          }
          stars.rotation.y += dt * 0.012;
        } else if (cloudMesh) {
          cloudMesh.visible = featureOn;
        }

        if (!dragging) {
          velX = decaySnap(velX, INERTIA_LAMBDA, dt, 1e-4);
          velY = decaySnap(velY, INERTIA_LAMBDA, dt, 1e-4);
          targetRotY += velY * dt;
          targetRotX = THREE.MathUtils.clamp(targetRotX + velX * dt, -1.15, 1.15);
        }

        currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, 11, dt);
        currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 11, dt);
        orbitPivot.rotation.x = currentRotX;
        orbitPivot.rotation.y = currentRotY;

        glowMat.uniforms.uIntensity.value = glow;
        innerRimMat.uniforms.uIntensity.value = glow;

        if (featureMesh) {
          featureMesh.visible = featureOn;
          if (spec.isStar && featureMat instanceof THREE.ShaderMaterial) {
            featureMat.uniforms.uTime.value = elapsed;
          }
        }

        const desiredZ = (baseDist / Math.max(0.65, scale)) * userZoom;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, 8, dt);

        renderer.render(scene, camera);

        if (reducedMotion && !dragging) {
          const settled =
            velX === 0 &&
            velY === 0 &&
            Math.abs(currentRotX - targetRotX) < 1e-3 &&
            Math.abs(currentRotY - targetRotY) < 1e-3 &&
            Math.abs(tiltPivot.rotation.z - targetTiltRad) < 1e-3 &&
            Math.abs(camera.position.z - desiredZ) < 1e-3;
          if (settled) return false;
        }
        return true;
      },
      {
        id: `lab-solar-3d-${body}`,
        kind: 'experiment',
        priority: 'experiment',
        fpsCap: () => targetFps,
      },
    );
    loopRef.current = loop;
    loop.stepOnce();
    loop.start();

    return () => {
      loop?.stop();
      loopRef.current = null;
      unobserve();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('dblclick', onDblClick);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);

      starGeo.dispose();
      starMat.dispose();
      planetGeo.dispose();
      planetMat.dispose();
      cloudGeo?.dispose();
      cloudMat?.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      innerRimGeo.dispose();
      innerRimMat.dispose();
      featureGeo?.dispose();
      featureMat?.dispose();
      envTarget?.dispose();
      pmrem?.dispose();
      textures.dispose();
      texturesRef = null;
      renderer.dispose();
      renderer.forceContextLoss();
      perfStore.trackContext('webgl', -1);
      if (el.contains(canvas)) el.removeChild(canvas);
    };
  }, [body, reducedMotion, spec]);

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-violet-200">WebGL Context Paused</p>
        <p className="mt-2 max-w-sm text-sm text-platinum-muted">
          The 3D canvas for {spec.name} was paused by your browser. Switch modules or reload to restore WebGL rendering.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      <div
        ref={hostRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D ${spec.name} sphere`}
      />

      {/* Crisp non-obtrusive astronomical HUD corners */}
      <div className="pointer-events-none absolute left-5 top-4 flex flex-col gap-0.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200/85">
          {spec.subtitle}
        </span>
        <span className="font-mono text-[10px] tabular-nums uppercase tracking-[0.2em] text-platinum-dim">
          {spec.au} · R {spec.radiusKm}
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
        <span>Drag to orbit · Scroll to zoom · Double-click to reset</span>
        <span className="tabular-nums text-platinum-muted">
          Tilt {Math.round(params.tilt ?? spec.defaultTiltDeg)}° · Spin {(params.spin ?? spec.defaultSpin).toFixed(2)} rad/s
        </span>
      </div>
    </div>
  );
}
