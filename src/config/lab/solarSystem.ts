import type { Params } from '@/gfx/lab/types';
import type { LabItem, SolarBodyId } from '@/config/lab/types';
import { PLANET_ORDER, PLANETS, type PlanetId } from '@/gfx/planets/planetTextures';

export type SolarBodySpec = {
  id: SolarBodyId;
  itemId: string;
  name: string;
  subtitle: string;
  tagline: string;
  description: string;
  au: string;
  radiusKm: string;
  defaultTiltDeg: number;
  defaultSpin: number;
  defaultGlow: number;
  glowHex: string;
  keyLightHex: string;
  oblateness: number;
  isStar?: boolean;
  hasRings?: boolean;
  hasClouds?: boolean;
  ringInner?: number;
  ringOuter?: number;
  ringTiltBoost?: number;
  featureToggleLabel: string;
  useCases: string[];
};

export const SOLAR_BODIES: Record<SolarBodyId, SolarBodySpec> = {
  sun: {
    id: 'sun',
    itemId: 'solar-sun',
    name: 'Sol — The Sun',
    subtitle: 'G2V Main-Sequence Star',
    tagline: 'Convective plasma granulation with a dynamic golden-amber Fresnel corona.',
    description:
      'Self-illuminated 3D solar sphere wrapped in a procedural 2:1 equirectangular granulation map, surrounded by an additive GLSL Fresnel coronal glow shell and optional prominence halo.',
    au: '0.00 AU',
    radiusKm: '696,340 km',
    defaultTiltDeg: 7,
    defaultSpin: 0.35,
    defaultGlow: 0.92,
    glowHex: '#ff9d3b',
    keyLightHex: '#fff3d6',
    oblateness: 1,
    isStar: true,
    featureToggleLabel: 'Coronal halo shell',
    useCases: [
      'Hero focal star anchoring astronomical or deep-tech product narratives',
      'Interactive 3D solar activity and energy-system visualizers',
      'Procedural emissive shader study demonstrating Fresnel corona falloff',
    ],
  },
  mercury: {
    id: 'mercury',
    itemId: 'solar-mercury',
    name: 'Mercury',
    subtitle: 'Innermost Terrestrial World',
    tagline: 'Heavily cratered silicate regolith with razor-sharp terminator shadows.',
    description:
      'Interactive 3D rocky globe generated with multi-octave impact basins, bright crater rays, subtle mineral specular variation, and an ultra-thin exospheric rim.',
    au: '0.39 AU',
    radiusKm: '2,439 km',
    defaultTiltDeg: 2,
    defaultSpin: 0.28,
    defaultGlow: 0.24,
    glowHex: '#c8bfb4',
    keyLightHex: '#fff5e6',
    oblateness: 1,
    featureToggleLabel: 'Orbital reference ring',
    useCases: [
      'High-contrast monochrome planetary accents for minimalist dark interfaces',
      'Interactive orbital education modules showing crater lighting terminators',
      '3D mineral and rough-surface PBR material reference',
    ],
  },
  venus: {
    id: 'venus',
    itemId: 'solar-venus',
    name: 'Venus',
    subtitle: 'Super-Rotating Cloud World',
    tagline: 'Dense golden-ivory sulfuric cloud bands wrapped in thick atmospheric haze.',
    description:
      'Models Venusian chevron cloud decks sweeping smoothly across the globe, enhanced by a dense warm-amber Fresnel scattering shell and subtle retrograde spin.',
    au: '0.72 AU',
    radiusKm: '6,052 km',
    defaultTiltDeg: 177,
    defaultSpin: -0.22,
    defaultGlow: 0.78,
    glowHex: '#f0c67a',
    keyLightHex: '#ffefd2',
    oblateness: 1,
    featureToggleLabel: 'Dense cloud shimmer',
    useCases: [
      'Warm ivory-gold 3D centerpiece for luxury or editorial dark themes',
      'Atmospheric scattering and dense cloud-band procedural texture reference',
      'Interactive astronomy module illustrating retrograde planetary rotation',
    ],
  },
  earth: {
    id: 'earth',
    itemId: 'solar-earth',
    name: 'Earth',
    subtitle: 'Oceanic Biosphere',
    tagline: 'Specular oceans, sculpted continents, drifting clouds, and Rayleigh blue limb.',
    description:
      'Dual-sphere 3D assembly pairing oceanic specular reflection and landmass roughness beneath an independently rotating semi-transparent cloud deck and Rayleigh blue Fresnel atmosphere.',
    au: '1.00 AU',
    radiusKm: '6,371 km',
    defaultTiltDeg: 23,
    defaultSpin: 0.45,
    defaultGlow: 0.72,
    glowHex: '#63b4ff',
    keyLightHex: '#fff9f0',
    oblateness: 0.996,
    hasClouds: true,
    featureToggleLabel: 'Drifting cloud deck',
    useCases: [
      'Global infrastructure, CDN edge network, and climate-tech hero globes',
      'Interactive 3D location visualizers with zero external texture downloads',
      'Dual-layer Three.js sphere pattern with independent cloud drift',
    ],
  },
  mars: {
    id: 'mars',
    itemId: 'solar-mars',
    name: 'Mars',
    subtitle: 'Iron-Oxide Frontier',
    tagline: 'Rust canyon highlands, bright polar ice caps, and thin terracotta rim glow.',
    description:
      'Procedural Martian albedo with basaltic mare plains, ochre highlands, bright north/south polar caps, and a delicate rusty dust-haze Fresnel horizon.',
    au: '1.52 AU',
    radiusKm: '3,389 km',
    defaultTiltDeg: 25,
    defaultSpin: 0.42,
    defaultGlow: 0.48,
    glowHex: '#e27d52',
    keyLightHex: '#ffe8d4',
    oblateness: 0.993,
    featureToggleLabel: 'Orbital reference ring',
    useCases: [
      'Aerospace, robotics, and frontier engineering storytelling visuals',
      'Warm terracotta accent spheres contrasting dark obsidian backgrounds',
      'Interactive planetary science explorers with axial tilt inspection',
    ],
  },
  jupiter: {
    id: 'jupiter',
    itemId: 'solar-jupiter',
    name: 'Jupiter',
    subtitle: 'Gas Giant Colossal',
    tagline: 'Swirled zonal storm belts, turbulent eddies, and the Great Red Spot vortex.',
    description:
      'Oblate gas-giant sphere painted with multi-frequency cream, ochre, and rust zonal jet streams plus an anticyclonic Great Red Spot vortex and warm atmospheric limb.',
    au: '5.20 AU',
    radiusKm: '69,911 km',
    defaultTiltDeg: 3,
    defaultSpin: 0.72,
    defaultGlow: 0.45,
    glowHex: '#d9b38c',
    keyLightHex: '#fff4e3',
    oblateness: 0.935,
    featureToggleLabel: 'Orbital reference ring',
    useCases: [
      'Scale-and-power centerpiece graphics for high-throughput platform pages',
      'Procedural fluid-band turbulence study wrapped onto an oblate spheroid',
      'Interactive solar system exhibits highlighting rapid gas-giant rotation',
    ],
  },
  saturn: {
    id: 'saturn',
    itemId: 'solar-saturn',
    name: 'Saturn',
    subtitle: 'Ringed Gas Giant',
    tagline: 'Pale gold banded globe encircled by translucent Cassini-division rings.',
    description:
      'Combines an oblate golden-beige banded globe with a radial procedural ring geometry encoding the A, B, and C rings, Cassini Division gap, and double-sided translucent shading.',
    au: '9.58 AU',
    radiusKm: '58,232 km',
    defaultTiltDeg: 27,
    defaultSpin: 0.62,
    defaultGlow: 0.46,
    glowHex: '#e6cfa3',
    keyLightHex: '#fff5e0',
    oblateness: 0.902,
    hasRings: true,
    ringInner: 1.32,
    ringOuter: 2.38,
    featureToggleLabel: 'Cassini ring system',
    useCases: [
      'Iconic interactive 3D hero showcase for creative studios and labs',
      'Demonstrating radial UV-mapped translucent ring shaders in Three.js',
      'Interactive astronomy galleries with live axial tilt and ring inspection',
    ],
  },
  uranus: {
    id: 'uranus',
    itemId: 'solar-uranus',
    name: 'Uranus',
    subtitle: 'Sideways Ice Giant',
    tagline: 'Glacial cyan methane globe pitched on its 98° axis with vertical rings.',
    description:
      'Showcases the unique sideways obliquity of Uranus with soft cyan-aquamarine methane banding, crisp icy Fresnel scattering, and a delicate vertical translucent ring plane.',
    au: '19.2 AU',
    radiusKm: '25,362 km',
    defaultTiltDeg: 98,
    defaultSpin: 0.5,
    defaultGlow: 0.66,
    glowHex: '#84e6ec',
    keyLightHex: '#e8fbff',
    oblateness: 0.977,
    hasRings: true,
    ringInner: 1.48,
    ringOuter: 1.88,
    featureToggleLabel: 'Vertical ice rings',
    useCases: [
      'Cool cyan-silver 3D sculptural accents for automation or AI sections',
      'Educational visualizations explaining extreme planetary axial tilt',
      'Clean minimalist ice-giant shader aesthetic',
    ],
  },
  neptune: {
    id: 'neptune',
    itemId: 'solar-neptune',
    name: 'Neptune',
    subtitle: 'Supersonic Deep-Blue Giant',
    tagline: 'Deep cobalt-indigo storm belts streaked with high-altitude methane cirrus.',
    description:
      'Renders rich ultramarine zonal bands, dark oval storm cells, bright white methane cirrus streaks, and an electric sapphire Fresnel atmosphere glow.',
    au: '30.1 AU',
    radiusKm: '24,622 km',
    defaultTiltDeg: 28,
    defaultSpin: 0.55,
    defaultGlow: 0.78,
    glowHex: '#5988ff',
    keyLightHex: '#e2ecff',
    oblateness: 0.983,
    featureToggleLabel: 'Orbital reference ring',
    useCases: [
      'Deep indigo-violet closing visuals matching dark obsidian footer sections',
      'Atmospheric cirrus-band procedural planet rendering reference',
      'Interactive space-themed hero and contact banners',
    ],
  },
};

export const SOLAR_ORDER: SolarBodyId[] = [
  'sun',
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
];

function solarCodeSnippet(spec: SolarBodySpec, v: Params): string {
  const compName = spec.name.replace(/[^a-zA-Z0-9]/g, '');
  return `import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function ${compName}3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.z = ${(4.4 / Math.max(0.65, v.scale)).toFixed(2)};

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const group = new THREE.Group();
    group.rotation.z = THREE.MathUtils.degToRad(${Math.round(v.tilt)});
    scene.add(group);

    // Core sphere (${spec.name} · ${spec.au})
    const sphereGeo = new THREE.SphereGeometry(1.15, 64, 48);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: '${spec.glowHex}',
      roughness: ${spec.isStar ? '0.2' : '0.78'},
      metalness: 0.08,
      emissive: '${spec.glowHex}',
      emissiveIntensity: ${spec.isStar ? '0.85' : '0.06'},
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.scale.set(1, ${spec.oblateness}, 1);
    group.add(sphere);

    // Fresnel atmospheric rim glow
    const glowGeo = new THREE.SphereGeometry(1.24, 48, 36);
    const glowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uColor: { value: new THREE.Color('${spec.glowHex}') },
        uIntensity: { value: ${v.glow.toFixed(2)} },
      },
      vertexShader: \`
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      \`,
      fragmentShader: \`
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec3 vNormal;
        void main() {
          float rim = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.8);
          gl_FragColor = vec4(uColor, clamp(rim * uIntensity, 0.0, 1.0));
        }
      \`,
    });
    group.add(new THREE.Mesh(glowGeo, glowMat));

    const key = new THREE.DirectionalLight('${spec.keyLightHex}', 2.4);
    key.position.set(4.5, 2.2, 4.0);
    scene.add(key, new THREE.AmbientLight('#8f96b8', 0.35));

    // Drag-to-orbit with smooth inertia
    let dragging = false;
    let lastX = 0, lastY = 0, vx = 0, vy = 0;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      vx = (e.clientX - lastX) * 0.0065;
      vy = (e.clientY - lastY) * 0.005;
      lastX = e.clientX; lastY = e.clientY;
      group.rotation.y += vx;
      group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + vy, -1.1, 1.1);
    };
    const onUp = () => { dragging = false; };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      sphere.rotation.y += dt * ${v.spin.toFixed(2)};
      if (!dragging) {
        vx *= 0.94; vy *= 0.94;
        group.rotation.y += vx;
        group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + vy, -1.1, 1.1);
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      sphereGeo.dispose(); sphereMat.dispose(); glowGeo.dispose(); glowMat.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[460px] w-full cursor-grab active:cursor-grabbing bg-[#060609]"
      aria-label="Interactive 3D ${spec.name}"
    />
  );
}`;
}

function portfolioPlanetSnippet(planetId: PlanetId, v: Params): string {
  const spec = PLANETS[planetId];
  const isHorizon = Math.round(v.framing ?? 0) === 0;
  const edge = Math.round(v.edge ?? (spec.edge === 'right' ? 1 : 0)) === 1 ? 'right' : 'left';
  const opacity = (v.opacity ?? 0.95).toFixed(2);
  const showMeta = (v.showMeta ?? 1) > 0.5;
  const compName = `${spec.name.replace(/[^a-zA-Z0-9]/g, '')}Observatory`;

  if (isHorizon) {
    return `import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';

/**
 * Portfolio observatory ${spec.name} (${spec.au} · ${spec.chapter})
 * Exact HorizonPlanet primitive used across the Helios portfolio routes.
 */
export function ${compName}Section() {
  return (
    <section className="relative flex min-h-[75svh] w-full items-center overflow-x-clip bg-[#060609] px-6 py-20 sm:px-12">
      <div style={{ opacity: ${opacity} }} className="pointer-events-none absolute inset-0">
        <HorizonPlanet
          planet="${planetId}"
          variant="${spec.wide ? 'edge-rings' : 'hero-half'}"
          edge="${edge}"
          topClass="top-1/2 -translate-y-1/2"
          opacityClass="opacity-100"
        />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <div className="${edge === 'left' ? 'ml-auto text-right' : 'mr-auto text-left'} max-w-xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em]" style={{ color: '${spec.accent}' }}>
            ${spec.index} · ${spec.name} · ${spec.au}
          </p>
          <h2 className="mt-3 font-serif text-4xl text-[#f0ece6] sm:text-5xl">${spec.chapter}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#b7b2ac]">${spec.purpose}</p>
        </div>
      </div>
    </section>
  );
}`;
  }

  return `import { PlanetSphere } from '@/gfx/planets/PlanetSphere';

/**
 * Centered portfolio observatory ${spec.name} (${spec.au}) with continuous axial rotation
 * and stationary directional sunlight terminator.
 */
export function ${compName}Sphere() {
  return (
    <div className="relative flex min-h-[460px] w-full items-center justify-center overflow-hidden bg-[#060609] p-8">
      <div style={{ opacity: ${opacity} }}>
        <PlanetSphere
          planet="${planetId}"
          variant="${spec.wide ? 'wide' : 'gravity-core'}"
          edge="center"
          showMeta={${showMeta}}
          parallax={0}
        />
      </div>
    </div>
  );
}`;
}

const portfolioObservatoryItems: LabItem[] = PLANET_ORDER.map((planetId) => {
  const spec = PLANETS[planetId];
  return {
    id: `portfolio-${planetId}`,
    name: `${spec.name} (Portfolio Horizon)`,
    category: 'solar',
    tagline: `${spec.chapter} · ${spec.au} — exact observatory planet used in this portfolio.`,
    description: `${spec.purpose}. Built directly on the shared \`HorizonPlanet\` and \`PlanetSphere\` primitives with slow GPU-composited axial spin, radial obsidian feathering, and a stationary directional sunlight terminator.`,
    useCases: [
      `Direct reuse of the portfolio's ${spec.name} horizon artwork on Hero or chapter sections`,
      'Edge-cropped left/right planetary framing with guaranteed opposite-side headline clearance',
      'Zero-WebGL observatory sphere alternative with smooth CSS compositor rotation',
    ],
    tech: ['HorizonPlanet', 'PlanetSphere', 'Portfolio Asset'],
    keywords: ['portfolio', 'horizon', 'observatory', 'planet', 'solar', planetId, spec.name.toLowerCase()],
    portfolioPlanet: planetId,
    params: [
      { key: 'framing', label: 'Framing mode', value: 0, options: ['Horizon Crop', 'Full Sphere'] },
      {
        key: 'edge',
        label: 'Horizon edge',
        value: spec.edge === 'right' ? 1 : 0,
        options: ['Left Edge', 'Right Edge'],
      },
      { key: 'opacity', label: 'Planet opacity', value: 0.95, min: 0.35, max: 1, step: 0.05, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'showMeta', label: 'Show coordinates', value: 0, toggle: true },
      { key: 'sectionOverlay', label: 'Preview section layout', value: 0, toggle: true },
    ],
    code: (values) => portfolioPlanetSnippet(planetId, values),
  };
});

const threeSolarItems: LabItem[] = SOLAR_ORDER.map((bodyId) => {
  const spec = SOLAR_BODIES[bodyId];
  return {
    id: spec.itemId,
    name: `${spec.name} (3D Orbit)`,
    category: 'solar',
    tagline: spec.tagline,
    description: spec.description,
    useCases: spec.useCases,
    tech: ['Three.js', 'GLSL Fresnel', 'Drag-to-Orbit'],
    keywords: ['planet', 'solar', 'space', '3d', 'orbit', 'threejs', spec.id, spec.name.toLowerCase()],
    solarBody: bodyId,
    params: [
      {
        key: 'spin',
        label: 'Axial spin',
        value: spec.defaultSpin,
        min: -1.5,
        max: 2.0,
        step: 0.05,
        fmt: (v) => `${v.toFixed(2)} rad/s`,
      },
      {
        key: 'tilt',
        label: 'Axial tilt',
        value: spec.defaultTiltDeg,
        min: 0,
        max: 180,
        step: 1,
        fmt: (v) => `${Math.round(v)}°`,
      },
      {
        key: 'glow',
        label: 'Atmosphere glow',
        value: spec.defaultGlow,
        min: 0,
        max: 1.4,
        step: 0.05,
        fmt: (v) => `${Math.round(v * 100)}%`,
      },
      {
        key: 'scale',
        label: 'Camera scale',
        value: 1,
        min: 0.72,
        max: 1.35,
        step: 0.03,
        fmt: (v) => `${v.toFixed(2)}×`,
      },
      {
        key: 'feature',
        label: spec.featureToggleLabel,
        value: 1,
        toggle: true,
      },
    ],
    code: (values) => solarCodeSnippet(spec, values),
  };
});

export const solarItems: LabItem[] = [...portfolioObservatoryItems, ...threeSolarItems];
