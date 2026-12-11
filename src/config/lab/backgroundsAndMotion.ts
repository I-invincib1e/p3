import { experiments } from '@/gfx/lab/experiments';
import { PLANET_ORDER, PLANETS } from '@/gfx/planets/planetTextures';
import type { Params } from '@/gfx/lab/types';
import type { LabItem } from '@/config/lab/types';

const pct = (v: number) => `${Math.round(v * 100)}%`;
const xFmt = (v: number) => `${v.toFixed(2)}×`;

function webglHeroBackdropSnippet(id: string, name: string, values: Params) {
  const componentName = name.replace(/[^a-zA-Z0-9]/g, '');
  const configLines = Object.entries(values)
    .map(([k, v]) => `  ${k}: ${Number.isInteger(v) ? v : Number(v.toFixed(3))},`)
    .join('\n');

  return `import { useEffect, useRef, type ReactNode } from 'react';

const CONFIG = {
${configLines}
};

/**
 * Full-viewport Hero or whole-portfolio WebGL backdrop.
 * Mount once at layout root with \`fixed inset-0 -z-10\` or wrap a \`min-h-[100svh]\` Hero section.
 */
export function ${componentName}HeroBackdrop({ children }: { children?: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: true, powerPreference: 'high-performance' });
    if (!gl) return;

    const vs = \`attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }\`;
    const fs = \`
      precision highp float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec2 u_mouse;
      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
        float d = length(uv - (u_mouse - 0.5));
        float wave = sin(uv.x * 4.2 + u_time * 0.45) * cos(uv.y * 4.2 - u_time * 0.35);
        vec3 base = vec3(0.024, 0.024, 0.036);
        vec3 violet = vec3(0.58, 0.48, 0.92);
        vec3 platinum = vec3(0.94, 0.92, 0.89);
        float glow = exp(-d * 2.8) * 0.48 + (wave * 0.5 + 0.5) * 0.18;
        vec3 col = mix(base, mix(violet, platinum, smoothstep(0.25, 0.95, glow)), glow);
        gl_FragColor = vec4(col, 1.0);
      }
    \`;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const pointer = { x: 0.5, y: 0.5 };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX / Math.max(window.innerWidth, 1);
      pointer.y = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const t0 = performance.now();
    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio, 1.75);
      const w = Math.floor(canvas.clientWidth * dpr);
      const h = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), canvas.width, canvas.height);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), (now - t0) * 0.001);
      gl.uniform2f(gl.getUniformLocation(prog, 'u_mouse'), pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <section data-backdrop="${id}" data-uniforms={Object.keys(CONFIG).length} className="relative min-h-[100svh] w-full overflow-hidden bg-[#060609]">
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 -z-10 h-full w-full" aria-hidden />
      <div className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-[#060609]/45 via-transparent to-[#060609]/85" aria-hidden />
      <div className="relative z-10">{children}</div>
    </section>
  );
}`;
}

function abstractArtBackdropSnippet(mode: number, name: string, accentA: string, accentB: string, v: Params) {
  const componentName = name.replace(/[^a-zA-Z0-9]/g, '');
  const scrim = (v.scrim ?? 0.42).toFixed(2);
  const speed = (v.speed ?? 1).toFixed(2);
  const hasGrain = (v.grain ?? 1) > 0.5;

  return `import type { ReactNode } from 'react';
import { ShaderPreview } from '@/gfx/ShaderPreview';

/**
 * Full-bleed Hero / Portfolio section backdrop powered by Helios abstract art shader mode ${mode}.
 * Layer behind any Hero headline or full-page shell with an AA-safe obsidian reading scrim.
 */
export function ${componentName}Backdrop({ children }: { children?: ReactNode }) {
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#060609]">
      {/* Live procedural WebGL abstract art canvas (palette: ${accentA} / ${accentB}) */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <ShaderPreview mode={${mode}} intensity={${speed}} className="h-full w-full" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,6,9,${(Number(scrim) * 0.85).toFixed(2)}) 0%, rgba(6,6,9,${(Number(scrim) * 0.55).toFixed(2)}) 45%, rgba(6,6,9,${Math.min(0.92, Number(scrim) * 1.15).toFixed(2)}) 100%)',
          }}
        />${
          hasGrain
            ? `
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 0.5px, transparent 0.5px)',
            backgroundSize: '4px 4px',
          }}
        />`
            : ''
        }
      </div>

      {/* Foreground Hero or Portfolio pages */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-24 sm:px-10">
        {children}
      </div>
    </section>
  );
}`;
}

const portfolioRootBackdrops: LabItem[] = [
  {
    id: 'obsidian-nebula-hero',
    name: 'Obsidian Nebula (Site Root)',
    category: 'backgrounds',
    tagline: 'The exact fixed WebGL2 fluid nebula canvas running beneath this entire portfolio.',
    description:
      'Runs the portfolio root `backgroundFrag` domain-warped fluid field with 8-point pointer wake trails, scroll tint modulation, and ultra-low luminance calibrated specifically for crisp platinum typography.',
    useCases: [
      'Fixed full-portfolio root canvas (`fixed inset-0 -z-10`) spanning every route seamlessly',
      'Low-luminance Hero backdrop that responds subtly to cursor gravity without distracting from copy',
      'Dark-mode creative developer or AI studio landing page atmosphere',
    ],
    tech: ['WebGL2', 'Portfolio Root', 'Pointer Wake'],
    keywords: ['portfolio', 'root', 'hero', 'nebula', 'obsidian', 'fluid', 'site', 'full-page'],
    params: [
      { key: 'tint', label: 'Nebula tint', value: 0.48, min: 0, max: 1, step: 0.02, fmt: pct },
      { key: 'distortion', label: 'Fluid fold', value: 1.0, min: 0.3, max: 2.0, step: 0.05, fmt: xFmt },
      { key: 'speed', label: 'Drift speed', value: 0.85, min: 0.15, max: 2.0, step: 0.05, fmt: xFmt },
      { key: 'glow', label: 'Atmospheric glow', value: 0.28, min: 0, max: 0.85, step: 0.05, fmt: pct },
      { key: 'hue', label: 'Hue shift', value: 0.0, min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 360)}°` },
      { key: 'vignette', label: 'Edge vignette', value: 0.45, min: 0, max: 0.85, step: 0.05, fmt: pct },
      { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
    ],
    code: (v) => `import { useEffect, useRef, type ReactNode } from 'react';
import { createWebGLBackground, BG_FLOATS } from '@/gfx/backgroundRenderers';

/**
 * Full-portfolio Obsidian Nebula root canvas.
 * Mount once behind your router/layout for continuous fluid atmosphere across all sections.
 */
export function PortfolioObsidianBackdrop({ children }: { children?: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = createWebGLBackground(canvas);
    if (!renderer) return;

    const data = new Float32Array(BG_FLOATS);
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.resize(Math.floor(window.innerWidth * dpr), Math.floor(window.innerHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let time = 12;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) * 0.001);
      prev = now;
      time += dt * ${v.speed.toFixed(2)};
      const W = window.innerWidth;
      const H = Math.max(window.innerHeight, 1);
      data.set([W, H, time, 5], 0);
      data.set([0.5 * (W / H), 0.5, 0.1, W / H], 4);
      data.set([${v.tint.toFixed(2)}, ${v.glow.toFixed(2)}, 0.25, 0], 12);
      data.set([${v.distortion.toFixed(2)}, ${v.hue.toFixed(2)}, 0, 0], 16);
      renderer.render(data);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative min-h-[100svh] bg-[#060609]">
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 -z-10 h-full w-full" aria-hidden />
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{ background: 'radial-gradient(circle at 50% 50%, transparent 32%, rgba(6,6,9,${v.vignette.toFixed(2)}) 100%)' }}
        aria-hidden
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}`,
  },
  {
    id: 'solar-horizon-backdrop',
    name: 'Planetary Horizon Hero',
    category: 'backgrounds',
    tagline: 'Full-bleed obsidian cosmos framed by an edge-cropped portfolio observatory planet.',
    description:
      'Pairs the exact `HorizonPlanet` component used on this portfolio with opposite-side Hero alignment and matched atmospheric corona glow—built to anchor full-viewport Hero sections or signature route openings.',
    useCases: [
      'Signature full-viewport Hero backdrop with left-cropped Sun and right-aligned display headline',
      'Multi-page portfolio route headers where each page adopts its own horizon planet',
      'Section chapter transitions with zero layout collision or horizontal overflow',
    ],
    tech: ['HorizonPlanet', 'Helios Layout', 'Tailwind CSS'],
    keywords: ['hero', 'horizon', 'planet', 'sun', 'saturn', 'portfolio', 'backdrop', 'edge'],
    params: [
      {
        key: 'planet',
        label: 'Observatory planet',
        value: 0,
        options: PLANET_ORDER.map((id) => PLANETS[id].name),
      },
      { key: 'edge', label: 'Horizon edge', value: 0, options: ['Left Horizon', 'Right Horizon'] },
      { key: 'opacity', label: 'Planet opacity', value: 0.92, min: 0.35, max: 1, step: 0.05, fmt: pct },
      { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
    ],
    code: (v) => {
      const pid = PLANET_ORDER[Math.max(0, Math.min(PLANET_ORDER.length - 1, Math.round(v.planet ?? 0)))];
      const spec = PLANETS[pid];
      const edge = Math.round(v.edge ?? 0) === 1 ? 'right' : 'left';
      const alignClass = edge === 'left' ? 'ml-auto text-right' : 'mr-auto text-left';
      return `import type { ReactNode } from 'react';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';

/**
 * Full-bleed Hero section pairing the portfolio's exact ${spec.name} horizon planet
 * on the ${edge} edge with opposite-side typography clearance.
 */
export function ${spec.name}HorizonHero({ children }: { children?: ReactNode }) {
  return (
    <section className="relative flex min-h-[100svh] w-full items-center overflow-x-clip bg-[#060609] px-6 py-24 sm:px-12">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 68% at ${edge === 'left' ? '12%' : '88%'} 50%, ${spec.accent}24, transparent 70%)',
        }}
        aria-hidden
      />

      <div style={{ opacity: ${(v.opacity ?? 0.92).toFixed(2)} }} className="pointer-events-none absolute inset-0">
        <HorizonPlanet
          planet="${pid}"
          variant="${spec.wide ? 'edge-rings' : 'hero-half'}"
          edge="${edge}"
          topClass="top-1/2 -translate-y-1/2"
          opacityClass="opacity-100"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <div className="${alignClass} max-w-2xl">
          {children ?? (
            <>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-violet-200">
                ${spec.index} · ${spec.name} · ${spec.au}
              </p>
              <h1 className="mt-4 font-serif text-5xl leading-[0.96] text-[#f0ece6] sm:text-7xl">
                Built for <em className="italic text-[#b7b2ac]">deep craft</em>
              </h1>
            </>
          )}
        </div>
      </div>
    </section>
  );
}`;
    },
  },
];

const abstractArtBackdrops: LabItem[] = [
  {
    id: 'abstract-acoustic-ribbons',
    name: 'Acoustic Ribbons Backdrop',
    category: 'backgrounds',
    tagline: 'Project-card WebGL abstract art (Vent) scaled into a full-viewport Hero backdrop.',
    description:
      'Uses the exact live `ShaderPreview` mode 0 acoustic harmonic ribbons in warm solar-amber and violet-silver over obsidian, layered beneath an AA-safe reading scrim for Hero and whole-portfolio use.',
    useCases: [
      'Voice AI, audio engineering, or music-tech full-viewport Hero backdrop',
      'Full-portfolio ambient surface with warm solar-violet contrast',
      'Interactive section header replacing heavy MP4 background loops',
    ],
    tech: ['ShaderPreview', 'WebGL2', 'Hero Backdrop'],
    keywords: ['abstract', 'art', 'project', 'vent', 'weeber', 'ribbons', 'acoustic', 'hero', 'portfolio'],
    abstractMode: 0,
    params: [
      { key: 'speed', label: 'Motion speed', value: 1.0, min: 0.2, max: 2.2, step: 0.1, fmt: xFmt },
      { key: 'scrim', label: 'Reading scrim', value: 0.42, min: 0, max: 0.85, step: 0.05, fmt: pct },
      { key: 'grain', label: 'Film grain', value: 1, toggle: true },
      { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
    ],
    code: (v) => abstractArtBackdropSnippet(0, 'AcousticRibbons', '#e8b36d', '#b99dff', v),
  },
  {
    id: 'abstract-signal-interference',
    name: 'Signal Interference Backdrop',
    category: 'backgrounds',
    tagline: 'Project-card WebGL abstract art (Nox) scaled into a full-bleed Hero & site canvas.',
    description:
      'Mounts the exact live `ShaderPreview` mode 1 concentric standing-wave interference field in glacial cyan and slate indigo, ready to sit behind an entire developer portfolio or API platform Hero.',
    useCases: [
      'Real-time relay, telemetry, or developer infrastructure full-bleed Hero backdrop',
      'Continuous dark-mode portfolio background with calm cyan harmonic ripples',
      'Technical documentation or changelog landing header canvas',
    ],
    tech: ['ShaderPreview', 'WebGL2', 'Hero Backdrop'],
    keywords: ['abstract', 'art', 'project', 'nox', 'signal', 'interference', 'cyan', 'hero', 'portfolio'],
    abstractMode: 1,
    params: [
      { key: 'speed', label: 'Motion speed', value: 1.0, min: 0.2, max: 2.2, step: 0.1, fmt: xFmt },
      { key: 'scrim', label: 'Reading scrim', value: 0.44, min: 0, max: 0.85, step: 0.05, fmt: pct },
      { key: 'grain', label: 'Film grain', value: 1, toggle: true },
      { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
    ],
    code: (v) => abstractArtBackdropSnippet(1, 'SignalInterference', '#9bd5de', '#8d9bf0', v),
  },
  {
    id: 'abstract-monolith-strata',
    name: 'Monolith Strata Backdrop',
    category: 'backgrounds',
    tagline: 'Project-card WebGL abstract art (CodeSaathi) tailored as an editorial Hero field.',
    description:
      'Renders the exact `ShaderPreview` mode 2 architectural obsidian strata with diagonal warm-platinum and violet light seams, giving full-viewport Heroes quiet geometric depth.',
    useCases: [
      'Editorial developer portfolio backdrop behind long-form writing and case studies',
      'Education, SaaS, or enterprise engineering Hero canvas',
      'Subtle dark-mode full-page texture with minimal visual noise',
    ],
    tech: ['ShaderPreview', 'WebGL2', 'Hero Backdrop'],
    keywords: ['abstract', 'art', 'project', 'codesaathi', 'monolith', 'strata', 'hero', 'portfolio'],
    abstractMode: 2,
    params: [
      { key: 'speed', label: 'Motion speed', value: 0.9, min: 0.2, max: 2.2, step: 0.1, fmt: xFmt },
      { key: 'scrim', label: 'Reading scrim', value: 0.4, min: 0, max: 0.85, step: 0.05, fmt: pct },
      { key: 'grain', label: 'Film grain', value: 1, toggle: true },
      { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
    ],
    code: (v) => abstractArtBackdropSnippet(2, 'MonolithStrata', '#f0ece6', '#b99dff', v),
  },
  {
    id: 'abstract-orbital-prism',
    name: 'Orbital Prism Caustics',
    category: 'backgrounds',
    tagline: 'Project-card WebGL abstract art (CORTANA) expanded into a luminous Hero backdrop.',
    description:
      'Runs the exact `ShaderPreview` mode 3 refractive orbital lensing and rose-violet prism caustics full-bleed across the viewport, balanced by an obsidian reading scrim for Hero headlines.',
    useCases: [
      'AI assistant, creative studio, or flagship product launch Hero stage',
      'Full-bleed dark portfolio landing section with optical prism energy',
      'Interactive showcase backdrop reacting to subtle pointer movement',
    ],
    tech: ['ShaderPreview', 'WebGL2', 'Hero Backdrop'],
    keywords: ['abstract', 'art', 'project', 'cortana', 'prism', 'caustics', 'orbital', 'hero', 'portfolio'],
    abstractMode: 3,
    params: [
      { key: 'speed', label: 'Motion speed', value: 1.0, min: 0.2, max: 2.2, step: 0.1, fmt: xFmt },
      { key: 'scrim', label: 'Reading scrim', value: 0.46, min: 0, max: 0.85, step: 0.05, fmt: pct },
      { key: 'grain', label: 'Film grain', value: 1, toggle: true },
      { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
    ],
    code: (v) => abstractArtBackdropSnippet(3, 'OrbitalPrismCaustics', '#f2acd4', '#9d7aff', v),
  },
  {
    id: 'abstract-liquid-chrome',
    name: 'Liquid Chrome Silk',
    category: 'backgrounds',
    tagline: 'Project-card WebGL abstract art (Shader Lab) built for full-page obsidian silk heroes.',
    description:
      'Mounts the exact `ShaderPreview` mode 4 domain-warped chrome silk currents full-bleed—providing dramatic iridescent sheen under a calibrated scrim for Hero and whole-site backgrounds.',
    useCases: [
      'Design systems, shader lab, or flagship creative portfolio Hero backdrop',
      'Full-page luxury dark background with pointer-tilted chrome reflections',
      'High-impact announcement section without external video bandwidth',
    ],
    tech: ['ShaderPreview', 'WebGL2', 'Hero Backdrop'],
    keywords: ['abstract', 'art', 'project', 'chrome', 'silk', 'liquid', 'iridescent', 'hero', 'portfolio'],
    abstractMode: 4,
    params: [
      { key: 'speed', label: 'Motion speed', value: 0.9, min: 0.2, max: 2.2, step: 0.1, fmt: xFmt },
      { key: 'scrim', label: 'Reading scrim', value: 0.45, min: 0, max: 0.85, step: 0.05, fmt: pct },
      { key: 'grain', label: 'Film grain', value: 1, toggle: true },
      { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
    ],
    code: (v) => abstractArtBackdropSnippet(4, 'LiquidChromeSilk', '#8cbef2', '#b99dff', v),
  },
];

const bgUseCases: Record<string, string[]> = {
  liquid: [
    'Full-viewport Hero backdrop for creative developer or AI product launches',
    'Whole-portfolio fixed fluid layer replacing heavy background video loops',
    'High-contrast obsidian landing canvas with subtle cursor-driven iridescence',
  ],
  horizon: [
    'Space, science, or deep-tech full-viewport Hero with pointer-driven focal gravity',
    'Dark-mode portfolio splash canvas with relativistic visual atmosphere',
    'Full-bleed storytelling background behind minimal editorial typography',
  ],
  particles: [
    'Generative full-site hero canvas responding to cursor attraction and click bursts',
    'AI agent network visualizations and real-time event stream Hero backdrops',
    'Interactive dark portfolio ambient backdrop with smooth orbital trails',
  ],
};

const bgShaders: LabItem[] = experiments
  .filter((exp) => exp.id !== 'geometry')
  .map((exp) => ({
    id: exp.id,
    name: exp.name,
    category: 'backgrounds' as const,
    tagline: exp.tagline,
    description: exp.how.join(' '),
    useCases: bgUseCases[exp.id] ?? ['Full-bleed WebGL Hero and portfolio backdrop'],
    tech: ['WebGL', 'GLSL', 'Hero Backdrop'],
    keywords: ['shader', 'webgl', 'glsl', 'canvas', 'fluid', 'backdrop', 'hero', 'portfolio', exp.kind],
    params: exp.params,
    shaderId: exp.id,
    code: (values) => webglHeroBackdropSnippet(exp.id, exp.name, values),
  }));

const auroraBackground: LabItem = {
  id: 'aurora-mesh',
  name: 'Aurora Mesh Field',
  category: 'backgrounds',
  tagline: 'Zero-WebGL full-portfolio obsidian, violet, and platinum atmospheric backdrop.',
  description:
    'Composes drifting GPU-accelerated CSS radial gradients layered beneath calibrated monochrome grain—engineered as a `fixed inset-0 -z-10` whole-portfolio or Hero backdrop at near-zero CPU cost.',
  useCases: [
    'Fixed whole-portfolio background when zero WebGL overhead is desired',
    'Lightweight full-viewport Hero backdrop for SaaS marketing and docs sites',
    'Battery-safe atmospheric fallback behind editorial display typography',
  ],
  tech: ['CSS Gradients', 'Compositor GPU', 'Full-Site Backdrop'],
  keywords: ['aurora', 'mesh', 'gradient', 'ambient', 'glow', 'grain', 'hero', 'portfolio'],
  params: [
    { key: 'speed', label: 'Drift speed', value: 14, min: 6, max: 30, step: 2, fmt: (v) => `${v}s` },
    { key: 'spread', label: 'Ribbon spread', value: 0.65, min: 0.3, max: 1, step: 0.05, fmt: pct },
    { key: 'luminance', label: 'Luminance', value: 0.42, min: 0.15, max: 0.75, step: 0.05, fmt: pct },
    { key: 'grain', label: 'Film grain', value: 1, toggle: true },
    { key: 'heroOverlay', label: 'Preview Hero layout', value: 0, toggle: true },
  ],
  code: (v) => `import type { ReactNode } from 'react';

/**
 * Zero-WebGL full-portfolio / Hero atmospheric backdrop.
 * Uses \`fixed inset-0 -z-10\` so every route and Hero section glides over the same obsidian field.
 */
export function AuroraMeshSiteBackdrop({ children }: { children?: ReactNode }) {
  return (
    <div className="relative min-h-[100svh] w-full bg-[#060609]">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050508]" aria-hidden>
        <div
          className="absolute -inset-[25%] blur-[72px] will-change-transform"
          style={{
            opacity: ${v.luminance.toFixed(2)},
            animation: 'pulse ${v.speed}s ease-in-out infinite alternate',
            backgroundImage: [
              'radial-gradient(${Math.round(v.spread * 65)}% ${Math.round(v.spread * 55)}% at 22% 30%, rgba(168, 139, 250, 0.65), transparent 72%)',
              'radial-gradient(${Math.round(v.spread * 58)}% ${Math.round(v.spread * 52)}% at 78% 28%, rgba(240, 236, 230, 0.38), transparent 70%)',
              'radial-gradient(${Math.round(v.spread * 60)}% ${Math.round(v.spread * 50)}% at 52% 82%, rgba(125, 211, 252, 0.35), transparent 72%)',
            ].join(', '),
          }}
        />
        ${v.grain > 0.5 ? `<div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 0.5px, transparent 0.5px)',
            backgroundSize: '4px 4px',
          }}
        />` : ''}
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}`,
};

export const backgroundItems: LabItem[] = [
  ...portfolioRootBackdrops,
  ...abstractArtBackdrops,
  ...bgShaders,
  auroraBackground,
];

const geometryExp = experiments.find((e) => e.id === 'geometry')!;

export const motionItems: LabItem[] = [
  {
    id: 'geometry',
    name: 'Parametric 3D Sculpture',
    category: 'motion',
    tagline: geometryExp.tagline,
    description: geometryExp.how.join(' '),
    useCases: [
      '3D product hero sculptures generated mathematically with zero heavy GLB downloads',
      'Interactive parametric configurators for design engineering portfolios',
      'Wireframe-to-solid transitions for CAD, robotics, or spatial interfaces',
    ],
    tech: ['Three.js', 'Parametric Mesh', 'React'],
    keywords: ['3d', 'torus', 'wireframe', 'sculpture', 'threejs', 'mesh'],
    params: geometryExp.params,
    shaderId: 'geometry',
    code: (v) => `import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function ParametricSculpture() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const geo = new THREE.TorusKnotGeometry(1.15, ${v.thick.toFixed(2)}, ${Math.round(v.detail)}, 24, ${Math.max(1, Math.round(v.lobes))}, ${Math.max(1, Math.round(v.twist))});
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(${v.hue.toFixed(2)}, 0.45, 0.72),
      metalness: 0.75,
      roughness: 0.22,
      wireframe: ${v.wire > 0.5 ? 'true' : 'false'},
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const key = new THREE.DirectionalLight(0xf6f0e8, 2.2);
    key.position.set(4, 3, 5);
    scene.add(key, new THREE.AmbientLight(0x8e7cc3, 0.9));

    let raf = 0;
    const tick = () => {
      mesh.rotation.y += ${(0.008 * v.spin).toFixed(4)};
      mesh.rotation.x += ${(0.004 * v.spin).toFixed(4)};
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={hostRef} className="h-[420px] w-full bg-[#060609]" />;
}`,
  },
  {
    id: 'orbital-scrubber',
    name: 'Orbital Path Scrubber',
    category: 'motion',
    tagline: 'Curved SVG trajectory whose luminous wake reveals strictly behind the probe.',
    description:
      'Samples SVG path length and tangent heading with getPointAtLength and atan2 so an orbital craft glides along cubic Bezier splines leaving a calibrated wake trail behind it.',
    useCases: [
      'Scroll-linked storytelling across multi-section product journeys',
      'Interactive onboarding progress arcs and roadmap timelines',
      'Logistics, delivery, or aerospace route visualizations',
    ],
    tech: ['SVG Path API', 'atan2 Tangent', 'React'],
    keywords: ['svg', 'path', 'orbit', 'curve', 'scrubber', 'trajectory'],
    params: [
      { key: 'progress', label: 'Flight progress', value: 0.58, min: 0.04, max: 1, step: 0.01, fmt: pct },
      { key: 'glowWidth', label: 'Wake thickness', value: 6, min: 2, max: 14, step: 1, fmt: (v) => `${v}px` },
      { key: 'curvature', label: 'Arc curvature', value: 0.75, min: 0.25, max: 1.2, step: 0.05, fmt: pct },
      { key: 'autoCruise', label: 'Auto cruise loop', value: 1, toggle: true },
    ],
    code: (v) => `import { useEffect, useRef } from 'react';

export function OrbitalPathScrubber({ progress = ${v.progress.toFixed(2)} }: { progress?: number }) {
  const pathRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const ship = shipRef.current;
    if (!path || !ship) return;
    const total = path.getTotalLength();
    const len = total * progress;
    path.style.strokeDasharray = \`\${total}\`;
    path.style.strokeDashoffset = \`\${Math.max(0, total - len)}\`;
    const p = path.getPointAtLength(len);
    const next = path.getPointAtLength(Math.min(total, len + 2));
    const deg = (Math.atan2(next.y - p.y, next.x - p.x) * 180) / Math.PI;
    ship.setAttribute('transform', \`translate(\${p.x.toFixed(1)}, \${p.y.toFixed(1)}) rotate(\${deg.toFixed(1)})\`);
  }, [progress]);

  const amp = ${Math.round(110 * v.curvature)};
  const d = \`M 48 160 C 160 \${160 - amp}, 270 \${160 + amp}, 390 110 C 480 \${110 - amp * 0.7}, 560 \${140 + amp * 0.5}, 650 80\`;

  return (
    <svg viewBox="0 0 700 260" className="h-[260px] w-full bg-[#060609]" fill="none">
      <path d={d} stroke="#ffffff" strokeOpacity={0.08} strokeDasharray="4 6" strokeWidth="1" />
      <path ref={pathRef} d={d} stroke="#b99dff" strokeWidth="${Math.max(1.5, v.glowWidth * 0.35).toFixed(1)}" strokeLinecap="round" />
      <g ref={shipRef}>
        <path d="M 12 0 L -6 -6 L -3 0 L -6 6 Z" fill="#f0ece6" />
      </g>
    </svg>
  );
}`,
  },
  {
    id: 'repulsor-grid',
    name: 'Magnetic Repulsor Grid',
    category: 'motion',
    tagline: 'Interactive spatial dot lattice deflecting smoothly under pointer physics.',
    description:
      'Simulates a damped spring-mass field on a high-DPI 2D canvas. Each lattice node calculates radial distance from the pointer, deflecting away or pulling inward with subtle luminance amplification.',
    useCases: [
      'Interactive background fields for developer tools and AI landing heroes',
      'Tactile empty states or feature cards that reward pointer exploration',
      'Spatial force-field metaphors without heavyweight WebGL setup',
    ],
    tech: ['Canvas 2D', 'Spring Physics', 'React'],
    keywords: ['dots', 'grid', 'magnetic', 'repel', 'physics', 'matrix'],
    params: [
      { key: 'density', label: 'Grid spacing', value: 28, min: 18, max: 44, step: 2, fmt: (v) => `${v}px` },
      { key: 'radius', label: 'Force radius', value: 140, min: 70, max: 240, step: 10, fmt: (v) => `${v}px` },
      { key: 'strength', label: 'Force impulse', value: 26, min: 8, max: 52, step: 2, fmt: (v) => `${v}px` },
      { key: 'attract', label: 'Attract instead of repel', value: 0, toggle: true },
    ],
    code: (v) => `import { useEffect, useRef } from 'react';

export function MagneticRepulsorGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spacing = ${v.density};
    const radius = ${v.radius};
    const strength = ${v.attract > 0.5 ? -v.strength : v.strength};
    const pointer = { x: -999, y: -999 };
    let dots: { bx: number; by: number; x: number; y: number; vx: number; vy: number }[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = spacing; y < canvas.clientHeight; y += spacing) {
        for (let x = spacing; x < canvas.clientWidth; x += spacing) {
          dots.push({ bx: x, by: y, x, y, vx: 0, vy: 0 });
        }
      }
    };
    resize();

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => { pointer.x = -999; pointer.y = -999; };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      for (const d of dots) {
        const dx = d.bx - pointer.x;
        const dy = d.by - pointer.y;
        const dist = Math.hypot(dx, dy);
        let tx = d.bx;
        let ty = d.by;
        let heat = 0;
        if (dist < radius && dist > 0.1) {
          heat = 1 - dist / radius;
          tx += (dx / dist) * heat * strength;
          ty += (dy / dist) * heat * strength;
        }
        d.vx = (d.vx + (tx - d.x) * 0.14) * 0.78;
        d.vy = (d.vy + (ty - d.y) * 0.14) * 0.78;
        d.x += d.vx;
        d.y += d.vy;
        ctx.fillStyle = heat > 0.05 ? \`rgba(185, 157, 255, \${0.35 + heat * 0.65})\` : 'rgba(240, 236, 230, 0.24)';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.5 + heat * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="h-[360px] w-full border border-white/10 bg-[#060609]" />;
}`,
  },
  {
    id: 'constellation-linker',
    name: 'Constellation Node Linker',
    category: 'motion',
    tagline: 'Astronomical star graph weaving proximity links and neighbor illumination.',
    description:
      'Interactive network primitive connecting system capabilities in a drifting orbital graph—highlighting direct neighbors and semantic relationships on click or hover.',
    useCases: [
      'Portfolio skill maps and technical architecture dependency graphs',
      'AI agent orchestration diagrams showing tool relationships',
      'Interactive product ecosystem maps without heavyweight charting libraries',
    ],
    tech: ['React', 'SVG', 'Graph State'],
    keywords: ['graph', 'nodes', 'network', 'stars', 'constellation', 'links'],
    params: [
      { key: 'orbit', label: 'Orbital drift', value: 1, toggle: true },
      { key: 'ringOpacity', label: 'Guide rings', value: 0.16, min: 0, max: 0.36, step: 0.02, fmt: pct },
      { key: 'glow', label: 'Star halo', value: 18, min: 6, max: 32, step: 2, fmt: (v) => `${v}px` },
    ],
    code: (v) => `import { useState } from 'react';

const NODES = [
  { id: 'voice', label: 'Voice AI', x: 24, y: 36, links: ['api', 'ops'] },
  { id: 'api', label: 'APIs', x: 52, y: 24, links: ['voice', 'saas', 'ops'] },
  { id: 'ops', label: 'Automation', x: 46, y: 74, links: ['voice', 'api', 'saas'] },
  { id: 'saas', label: 'SaaS Core', x: 78, y: 48, links: ['api', 'ops'] },
];

export function ConstellationLinker() {
  const [active, setActive] = useState('voice');

  return (
    <div className="relative aspect-[16/9] w-full border border-white/10 bg-[#060609]">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <ellipse cx="50" cy="50" rx="36" ry="38" stroke="#b99dff" strokeOpacity={${v.ringOpacity.toFixed(2)}} strokeWidth="0.4" fill="none" />
        {NODES.flatMap((n) =>
          n.links.map((tid) => {
            const t = NODES.find((x) => x.id === tid)!;
            const lit = active === n.id || active === t.id;
            return (
              <line
                key={n.id + tid}
                x1={n.x} y1={n.y} x2={t.x} y2={t.y}
                stroke={lit ? '#b99dff' : '#f0ece6'}
                strokeOpacity={lit ? 0.85 : 0.16}
                strokeWidth={lit ? 0.65 : 0.35}
              />
            );
          })
        )}
      </svg>
      {NODES.map((n) => (
        <button
          key={n.id}
          type="button"
          onClick={() => setActive(n.id)}
          style={{ left: \`\${n.x}%\`, top: \`\${n.y}%\` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 p-2 text-center"
        >
          <span
            className="mx-auto mb-1.5 block h-2.5 w-2.5 rounded-full bg-violet-300"
            style={{ boxShadow: active === n.id ? '0 0 ${v.glow}px rgba(185,157,255,0.95)' : 'none' }}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f0ece6]">{n.label}</span>
        </button>
      ))}
    </div>
  );
}`,
  },
  {
    id: 'kinetic-marquee',
    name: 'Elastic Marquee Ribbon',
    category: 'motion',
    tagline: 'Compositor-only seamless infinite dual-track ticker with hover brake.',
    description:
      'Dual-track CSS transform ribbon gliding at 60fps on the compositor thread without layout thrashing—supporting reverse polarity, variable cadence, and instant hover pause.',
    useCases: [
      'Capability and stack ribbons between hero and biography sections',
      'Client logo strips and press mention tickers',
      'Editorial divider bands reinforcing visual pacing on long pages',
    ],
    tech: ['CSS Keyframes', 'GPU Compositor', 'Tailwind CSS'],
    keywords: ['marquee', 'ticker', 'ribbon', 'infinite', 'scroll'],
    params: [
      { key: 'speed', label: 'Cycle duration', value: 20, min: 8, max: 40, step: 2, fmt: (v) => `${v}s` },
      { key: 'reverse', label: 'Reverse direction', value: 0, toggle: true },
      { key: 'paused', label: 'Pause stream', value: 0, toggle: true },
    ],
    code: (v) => `const ITEMS = ['Voice AI Systems', 'Shopify Automation', 'FastAPI & Python', 'WebGL Shaders', 'SaaS Architecture'];

export function ElasticMarqueeRibbon() {
  return (
    <div className="group overflow-hidden border-y border-white/10 bg-[#0d0d13]/80 py-5">
      <div
        className="flex w-max gap-10 group-hover:[animation-play-state:paused]"
        style={{
          animation: 'marquee ${v.speed}s linear infinite ${v.reverse > 0.5 ? 'reverse' : 'normal'}',
          animationPlayState: '${v.paused > 0.5 ? 'paused' : 'running'}',
        }}
      >
        {[...ITEMS, ...ITEMS].map((label, i) => (
          <span key={i} className="flex items-center gap-10 font-serif text-2xl italic text-[#f0ece6]">
            {label}
            <span className="font-mono text-xs not-italic text-violet-300/70">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    id: 'harmonic-blob',
    name: 'Morphing Harmonic Blob',
    category: 'motion',
    tagline: 'Organic Fourier-harmonic spline smoothly morphing across mathematical silhouettes.',
    description:
      'Evaluates layered radial sine harmonics around 64 angular samples on each animation frame to synthesize an organic, zero-jagged SVG membrane with tunable harmonics and amplitude.',
    useCases: [
      'Voice AI listening indicators that breathe organically with microphone energy',
      'Abstract ambient art elements floating behind product metrics',
      'Loading or state-transition emblems for creative studios',
    ],
    tech: ['Fourier Spline', 'SVG Path', 'requestAnimationFrame'],
    keywords: ['blob', 'morph', 'organic', 'liquid', 'voice', 'wave'],
    params: [
      { key: 'harmonics', label: 'Harmonic order', value: 4, min: 2, max: 8, step: 1, fmt: (v) => `${v}×` },
      { key: 'speed', label: 'Morph speed', value: 1.0, min: 0.2, max: 2.5, step: 0.1, fmt: (v) => `${v.toFixed(1)}×` },
      { key: 'amplitude', label: 'Deformation', value: 18, min: 4, max: 36, step: 2, fmt: (v) => `${v}px` },
      { key: 'wireframe', label: 'Stroke contour only', value: 0, toggle: true },
    ],
    code: (v) => `import { useEffect, useState } from 'react';

function buildBlob(phase: number, harmonics: number, amp: number) {
  const pts = 64;
  const coords: string[] = [];
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const r = 92 + Math.sin(a * harmonics + phase) * amp + Math.cos(a * (harmonics - 1) - phase * 1.3) * (amp * 0.5);
    coords.push(\`\${(150 + Math.cos(a) * r).toFixed(1)},\${(150 + Math.sin(a) * r).toFixed(1)}\`);
  }
  return \`M \${coords.join(' L ')} Z\`;
}

export function MorphingHarmonicBlob() {
  const [d, setD] = useState(() => buildBlob(0, ${v.harmonics}, ${v.amplitude}));

  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      setD(buildBlob(t * 0.0012 * ${v.speed.toFixed(1)}, ${v.harmonics}, ${v.amplitude}));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg viewBox="0 0 300 300" className="h-72 w-72">
      <defs>
        <radialGradient id="blob-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#312e81" stopOpacity="0.25" />
        </radialGradient>
      </defs>
      <path
        d={d}
        fill="${v.wireframe > 0.5 ? 'none' : 'url(#blob-grad)'}"
        stroke="#c4b5fd"
        strokeWidth="1.5"
      />
    </svg>
  );
}`,
  },
];
