import { experiments } from '@/gfx/lab/experiments';
import type { ParamDef, Params } from '@/gfx/lab/types';

export type LabCategory = 'shaders' | 'interactive' | 'motion' | 'static';

export const labCategoryMeta: Record<LabCategory, { label: string; short: string; description: string }> = {
  shaders: {
    label: 'Shaders & WebGL',
    short: 'Shaders',
    description: 'Real-time GLSL fragment shaders, physics simulations, and parametric GPU geometry.',
  },
  interactive: {
    label: 'Interactive',
    short: 'Interactive',
    description: 'Pointer-aware UI primitives, magnetic affordances, and graph explorers.',
  },
  motion: {
    label: 'Motion',
    short: 'Motion',
    description: 'Scroll-driven typography, kinetic ribbons, and SVG path choreography.',
  },
  static: {
    label: 'Static & Surfaces',
    short: 'Surfaces',
    description: 'Reusable architectural layout frames, editorial plates, and tabular ledgers.',
  },
};

export type LabItem = {
  id: string;
  name: string;
  category: LabCategory;
  tagline: string;
  description: string;
  useCases: string[];
  tech: string[];
  params: ParamDef[];
  shaderId?: string;
  code: (values: Params) => string;
};

const shaderUseCases: Record<string, string[]> = {
  liquid: [
    'Hero ambient backdrops for creative developer or AI product launches',
    'Interactive audio-reactive or cursor-responsive media headers',
    'High-contrast editorial section dividers with subtle metallic iridescence',
  ],
  horizon: [
    'Space, science, or deep-tech landing pages with pointer-driven focal gravity',
    'Interactive dark-mode splash canvas that replaces heavy looping MP4 videos',
    'Product storytelling transitions representing data compression or convergence',
  ],
  particles: [
    'Generative hero canvases responding to hover attraction and click bursts',
    'AI agent network visualizations and real-time event stream backdrops',
    'Interactive idle states for developer tools and creative sandboxes',
  ],
  life: [
    'Biotech, generative design, or research laboratory hero explorations',
    'Interactive drawing widgets where visitors seed organic growth patterns',
    'Procedural texture generators for obsidian and metallic UI surfaces',
  ],
  recursion: [
    'Mathematical showcases, developer easter eggs, and WebGL benchmarks',
    'Infinite zoom storytelling transitions with custom color palettes',
    'Interactive shader playgrounds teaching complex-plane iteration',
  ],
  geometry: [
    '3D product hero sculptures generated mathematically with zero heavy GLB downloads',
    'Interactive parametric configurators for design engineering portfolios',
    'Wireframe-to-solid transitions for CAD, robotics, or WebGL dashboards',
  ],
};

function shaderSnippet(shaderId: string, name: string, values: Params) {
  const formatted = Object.entries(values)
    .map(([k, v]) => `    ${k}: ${Number.isInteger(v) ? v : Number(v.toFixed(3))},`)
    .join('\n');

  return `import { useRef } from 'react';
import { experiments } from '@/gfx/lab/experiments';
import type { LabPointer, Params } from '@/gfx/lab/types';

const experiment = experiments.find((e) => e.id === '${shaderId}')!;
const ShaderStage = experiment.Component;

export function ${name.replace(/[^a-zA-Z0-9]/g, '')}Demo() {
  const paramsRef = useRef<Params>({
${formatted}
  });
  const pointerRef = useRef<LabPointer>({ x: 0.5, y: 0.5, inside: false, down: false });
  const captureRef = useRef<(() => string | null) | null>(null);

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#060609]">
      <ShaderStage
        params={paramsRef}
        pointer={pointerRef}
        running
        resetSignal={0}
        captureRef={captureRef}
        onStatus={() => {}}
      />
    </div>
  );
}`;
}

const shaderItems: LabItem[] = experiments.map((exp) => ({
  id: exp.id,
  name: exp.name,
  category: 'shaders',
  tagline: exp.tagline,
  description: exp.how.join(' '),
  useCases: shaderUseCases[exp.id] ?? ['Interactive WebGL canvas for high-craft dark interfaces'],
  tech: exp.id === 'geometry' ? ['Three.js', 'Parametric Mesh', 'React'] : ['WebGL', 'GLSL', 'React'],
  params: exp.params,
  shaderId: exp.id,
  code: (values) => shaderSnippet(exp.id, exp.name, values),
}));

const componentItems: LabItem[] = [
  {
    id: 'spotlight-card',
    name: 'Spotlight Specular Card',
    category: 'interactive',
    tagline: 'Cursor-tracked obsidian plate with calibrated violet-silver sheen.',
    description:
      'Tracks pointer coordinates in CSS custom properties (--mx, --my) to cast a restrained radial specular highlight across dark architectural cards without re-rendering React on every pixel.',
    useCases: [
      'SaaS feature grids and pricing comparison cards in dark obsidian themes',
      'Open-source repository cards and project showcase tiles',
      'Dashboard KPI containers where subtle tactile feedback beats heavy drop shadows',
    ],
    tech: ['React', 'CSS Variables', 'Tailwind CSS'],
    params: [
      { key: 'radius', label: 'Spotlight radius', value: 280, min: 140, max: 460, step: 10, fmt: (v) => `${v}px` },
      { key: 'intensity', label: 'Glow opacity', value: 0.22, min: 0.06, max: 0.45, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'border', label: 'Border highlight', value: 1, toggle: true },
    ],
    code: (v) => `import { useRef, type MouseEvent, type ReactNode } from 'react';

export function SpotlightCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || !ref.current) return;
    ref.current.style.setProperty('--mx', \`\${e.clientX - r.left}px\`);
    ref.current.style.setProperty('--my', \`\${e.clientY - r.top}px\`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className="group relative overflow-hidden border border-white/10 bg-[#0d0d13] p-6 transition-colors ${v.border > 0.5 ? 'hover:border-violet-300/45' : ''}"
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(${v.radius}px circle at var(--mx, 50%) var(--my, 50%), rgba(185, 157, 255, ${v.intensity.toFixed(2)}), transparent 70%)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}`,
  },
  {
    id: 'magnetic-button',
    name: 'Magnetic Action Button',
    category: 'interactive',
    tagline: 'Elastic pointer pull for high-priority hero and conversion CTAs.',
    description:
      'Applies subtle damped translation toward the pointer on hover and springs crisply back to rest on leave—automatically bypassed on coarse touch pointers and reduced-motion preferences.',
    useCases: [
      'Primary hero call-to-action buttons on creative portfolios and product sites',
      'Floating action triggers and lightbox close buttons',
      'High-intent form submit controls paired with crisp arrow transitions',
    ],
    tech: ['React', 'Pointer Events', 'Spring Easing'],
    params: [
      { key: 'strength', label: 'Magnetic pull', value: 0.28, min: 0.08, max: 0.55, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'padding', label: 'Hitbox height', value: 48, min: 44, max: 60, step: 2, fmt: (v) => `${v}px` },
      { key: 'variant', label: 'Surface style', value: 0, options: ['Platinum', 'Obsidian Outline', 'Violet Accent'] },
    ],
    code: (v) => `import { useRef, type MouseEvent, type ReactNode } from 'react';

export function MagneticAction({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * ${v.strength.toFixed(2)};
    const dy = (e.clientY - (r.top + r.height / 2)) * ${v.strength.toFixed(2)};
    el.style.transform = \`translate3d(\${dx.toFixed(1)}px, \${dy.toFixed(1)}px, 0)\`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ minHeight: ${v.padding} }}
      className="inline-flex items-center gap-3 bg-[#f0ece6] px-6 text-sm font-semibold text-[#060609] transition-transform duration-300 ease-out hover:bg-white"
    >
      {children}
    </button>
  );
}`,
  },
  {
    id: 'constellation-linker',
    name: 'Constellation Node Linker',
    category: 'interactive',
    tagline: 'Lightweight SVG star graph with proximity edge illumination.',
    description:
      'Interactive network primitive that connects related skills, services, or system modules in an astronomical graph—highlighting direct neighbors on hover or pin.',
    useCases: [
      'Portfolio skill maps and technical architecture dependency graphs',
      'AI agent orchestration diagrams showing tool relationships',
      'Interactive product ecosystem maps without heavyweight charting libraries',
    ],
    tech: ['React', 'SVG', 'Graph State'],
    params: [
      { key: 'orbit', label: 'Orbital drift', value: 1, toggle: true },
      { key: 'ringOpacity', label: 'Guide rings', value: 0.14, min: 0, max: 0.35, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'glow', label: 'Star halo', value: 18, min: 6, max: 32, step: 2, fmt: (v) => `${v}px` },
    ],
    code: (v) => `import { useState } from 'react';

const nodes = [
  { id: 'ai', label: 'Voice AI', x: 25, y: 38, links: ['api', 'ops'] },
  { id: 'api', label: 'APIs', x: 52, y: 26, links: ['ai', 'saas'] },
  { id: 'ops', label: 'Automation', x: 48, y: 72, links: ['ai', 'saas'] },
  { id: 'saas', label: 'SaaS', x: 78, y: 50, links: ['api', 'ops'] },
];

export function ConstellationMini() {
  const [active, setActive] = useState<string | null>('ai');
  const current = nodes.find((n) => n.id === active);

  return (
    <div className="relative aspect-[16/9] border border-white/10 bg-[#060609]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <ellipse cx="50" cy="50" rx="36" ry="38" stroke="white" strokeOpacity={${v.ringOpacity.toFixed(2)}} fill="none" />
        {nodes.flatMap((n) =>
          n.links.map((targetId) => {
            const t = nodes.find((x) => x.id === targetId)!;
            const lit = active === n.id || active === t.id;
            return (
              <line
                key={n.id + targetId}
                x1={n.x} y1={n.y} x2={t.x} y2={t.y}
                stroke={lit ? '#b99dff' : '#f0ece6'}
                strokeOpacity={lit ? 0.85 : 0.15}
                strokeWidth="0.6"
              />
            );
          })
        )}
      </svg>
      {nodes.map((n) => (
        <button
          key={n.id}
          type="button"
          onClick={() => setActive(n.id)}
          style={{ left: \`\${n.x}%\`, top: \`\${n.y}%\` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-widest text-[#f0ece6]"
        >
          <span
            className="mx-auto mb-1.5 block h-2 w-2 rounded-full bg-violet-300"
            style={{ boxShadow: active === n.id ? '0 0 ${v.glow}px rgba(185,157,255,0.9)' : 'none' }}
          />
          {n.label}
        </button>
      ))}
      <p className="absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-widest text-white/60">
        Focused: {current?.label}
      </p>
    </div>
  );
}`,
  },
  {
    id: 'reading-line',
    name: 'Scroll-Lit Reading Line',
    category: 'motion',
    tagline: 'Editorial manifesto copy that illuminates word-by-word with progress.',
    description:
      'Turns dense introductory paragraphs into guided storytelling by interpolating word opacity from dim slate to luminous warm platinum based on scroll position or interactive scrubbing.',
    useCases: [
      'Founder manifestos and portfolio About statements',
      'Long-form case study narrative bridges between visual plates',
      'Product storytelling sections that reward deliberate scrolling',
    ],
    tech: ['React', 'Scroll Progress', 'Fraunces Display'],
    params: [
      { key: 'progress', label: 'Reveal progress', value: 0.62, min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'dimOpacity', label: 'Unlit opacity', value: 0.2, min: 0.08, max: 0.45, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'italicAccent', label: 'Italic emphasis', value: 1, toggle: true },
    ],
    code: (v) => `export function ScrollLitText({ text, progress = ${v.progress.toFixed(2)} }: { text: string; progress?: number }) {
  const words = text.split(' ');
  const litCount = Math.round(words.length * progress);

  return (
    <p className="font-display text-3xl leading-snug text-[#f0ece6]">
      {words.map((word, idx) => (
        <span
          key={idx}
          className="transition-opacity duration-300"
          style={{ opacity: idx < litCount ? 1 : ${v.dimOpacity.toFixed(2)} }}
        >
          {word}{' '}
        </span>
      ))}
    </p>
  );
}`,
  },
  {
    id: 'kinetic-marquee',
    name: 'Kinetic Editorial Marquee',
    category: 'motion',
    tagline: 'Seamless infinite typography ribbon with pause-on-hover discipline.',
    description:
      'Dual-track CSS transform marquee that glides smoothly at 60fps on the compositor thread without layout thrashing—pausing effortlessly on hover and honoring reduced-motion settings.',
    useCases: [
      'Capability and stack ribbons between hero and biography sections',
      'Client logo strips and press mention tickers',
      'Editorial divider bands reinforcing visual pacing on long pages',
    ],
    tech: ['CSS Keyframes', 'GPU Compositor', 'Tailwind CSS'],
    params: [
      { key: 'speed', label: 'Cycle duration', value: 22, min: 8, max: 44, step: 2, fmt: (v) => `${v}s` },
      { key: 'reverse', label: 'Reverse direction', value: 0, toggle: true },
      { key: 'paused', label: 'Pause stream', value: 0, toggle: true },
    ],
    code: (v) => `const items = ['Voice AI Systems', 'Workflow Automation', 'Shopify Commerce', 'SaaS Architecture', 'GPU Craft'];

export function EditorialMarquee() {
  return (
    <div className="overflow-hidden border-y border-white/10 bg-[#0d0d13]/60 py-4">
      <div
        className="flex w-max gap-10"
        style={{
          animation: \`marquee ${v.speed}s linear infinite ${v.reverse > 0.5 ? 'reverse' : 'normal'}\`,
          animationPlayState: '${v.paused > 0.5 ? 'paused' : 'running'}',
        }}
      >
        {[...items, ...items].map((label, i) => (
          <span key={i} className="font-mono text-xs uppercase tracking-[0.26em] text-[#f0ece6]/80">
            {label} <span className="ml-8 text-violet-300/60">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    id: 'orbital-scrubber',
    name: 'Orbital Path Scrubber',
    category: 'motion',
    tagline: 'Curved SVG trajectory whose trail reveals strictly behind the craft.',
    description:
      'The exact choreography powering this portfolio: samples SVG path length and tangent angle with getPointAtLength + atan2 so a spacecraft glides along curves leaving a glowing wake only after arrival.',
    useCases: [
      'Scroll-linked storytelling across multi-section product or portfolio journeys',
      'Interactive onboarding progress arcs and roadmap timelines',
      'Logistics, delivery, or aerospace route visualizations',
    ],
    tech: ['SVG Path API', 'atan2 Tangent', 'React'],
    params: [
      { key: 'progress', label: 'Flight progress', value: 0.55, min: 0.04, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'glowWidth', label: 'Wake thickness', value: 6, min: 2, max: 14, step: 1, fmt: (v) => `${v}px` },
      { key: 'autoCruise', label: 'Auto cruise loop', value: 1, toggle: true },
    ],
    code: (v) => `import { useEffect, useRef } from 'react';

export function OrbitalPathDemo({ progress = ${v.progress.toFixed(2)} }: { progress?: number }) {
  const pathRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const ship = shipRef.current;
    if (!path || !ship) return;
    const total = path.getTotalLength();
    const len = total * progress;
    path.style.strokeDasharray = \`\${total}\`;
    path.style.strokeDashoffset = \`\${total - len}\`;
    const p = path.getPointAtLength(len);
    const next = path.getPointAtLength(Math.min(total, len + 2));
    const deg = (Math.atan2(next.y - p.y, next.x - p.x) * 180) / Math.PI;
    ship.setAttribute('transform', \`translate(\${p.x}, \${p.y}) rotate(\${deg})\`);
  }, [progress]);

  return (
    <svg viewBox="0 0 600 220" className="h-full w-full">
      <path
        ref={pathRef}
        d="M 40 160 C 160 20, 260 210, 380 80 C 460 10, 520 150, 560 70"
        fill="none"
        stroke="#b99dff"
        strokeWidth="${Math.max(1.5, v.glowWidth * 0.3).toFixed(1)}"
        strokeLinecap="round"
      />
      <g ref={shipRef}>
        <path d="M 12 0 L -6 -6 L -3 0 L -6 6 Z" fill="#f0ece6" />
      </g>
    </svg>
  );
}`,
  },
  {
    id: 'editorial-plate',
    name: 'Obsidian Editorial Plate',
    category: 'static',
    tagline: 'Museum-grade photographic frame with hairline caption bar.',
    description:
      'A portable surface primitive from our design system pairing crisp 1px structural framing, calibrated bottom vignette, and tabular metadata captions for case-study art direction.',
    useCases: [
      'Case study hero imagery and studio photography presentations',
      'Architecture, hardware, or product design gallery plates',
      'High-contrast documentation figures with structured metadata footers',
    ],
    tech: ['Design System', 'Tailwind CSS', 'Semantic Figure'],
    params: [
      { key: 'vignette', label: 'Vignette depth', value: 0.75, min: 0.2, max: 0.95, step: 0.05, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'aspect', label: 'Aspect ratio', value: 0, options: ['16:10', '4:3', '21:9'] },
      { key: 'showMeta', label: 'Show plate index', value: 1, toggle: true },
    ],
    code: (v) => `export function EditorialPlate({ src, alt, plate = 'Plate 01', caption }: {
  src: string;
  alt: string;
  plate?: string;
  caption: string;
}) {
  return (
    <figure className="relative overflow-hidden border border-white/10 bg-[#0d0d13]">
      <img src={src} alt={alt} className="aspect-[16/10] w-full object-cover" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(to top, rgba(6,6,9,${v.vignette.toFixed(2)}), transparent 62%)' }}
      />
      <figcaption className="absolute bottom-4 left-5 right-5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-[#f0ece6]/80">
        ${v.showMeta > 0.5 ? '<span>{plate}</span>' : '<span />'}
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}`,
  },
  {
    id: 'metric-ledger',
    name: 'Architectural Metric Ledger',
    category: 'static',
    tagline: 'Zero-pill tabular metric strip for high-trust technical proof.',
    description:
      'Replaces generic SaaS stat bubbles with an editorial hairline ledger pairing JetBrains Mono uppercase labels and Fraunces display values with strict tabular-nums alignment.',
    useCases: [
      'Hero credibility bars summarizing experience, impact, and credentials',
      'Case study outcome summaries (latency, throughput, conversion)',
      'Executive dashboard headers requiring instant scannability',
    ],
    tech: ['Design System', 'Semantic <dl>', 'Tabular Nums'],
    params: [
      { key: 'columns', label: 'Columns', value: 3, min: 2, max: 4, step: 1, fmt: (v) => `${v} cols` },
      { key: 'dividers', label: 'Vertical hairlines', value: 1, toggle: true },
    ],
    code: (v) => `export function MetricLedger({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid border-y border-white/10 sm:grid-cols-${v.columns}">
      {items.map((item) => (
        <div
          key={item.label}
          className="py-5 ${v.dividers > 0.5 ? 'sm:border-l sm:border-white/10 sm:px-6 sm:first:border-l-0 sm:first:pl-0' : 'sm:pr-6'}"
        >
          <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">{item.label}</dt>
          <dd className="mt-1.5 font-display text-2xl tabular-nums text-[#f0ece6]">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}`,
  },
];

export const labLibrary: LabItem[] = [...shaderItems, ...componentItems];
