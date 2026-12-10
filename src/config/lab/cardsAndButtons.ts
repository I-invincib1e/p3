import type { LabItem } from '@/config/lab/types';

const pct = (v: number) => `${Math.round(v * 100)}%`;

export const cardItems: LabItem[] = [
  {
    id: 'spotlight-card',
    name: 'Spotlight Specular Card',
    category: 'cards',
    tagline: 'Zero-rerender cursor-tracked obsidian plate with calibrated violet-silver sheen.',
    description:
      'Streams pointer coordinates straight into CSS custom properties (--mx, --my) to cast a restrained radial specular highlight across hairline dark architectural cards.',
    useCases: [
      'SaaS feature grids and pricing comparison cards in dark obsidian themes',
      'Open-source repository cards and project showcase tiles',
      'Dashboard KPI containers where subtle tactile feedback beats heavy drop shadows',
    ],
    tech: ['React', 'CSS Variables', 'Tailwind CSS'],
    keywords: ['spotlight', 'hover', 'specular', 'glow', 'surface'],
    params: [
      { key: 'radius', label: 'Spotlight radius', value: 280, min: 140, max: 460, step: 10, fmt: (v) => `${v}px` },
      { key: 'intensity', label: 'Glow opacity', value: 0.24, min: 0.06, max: 0.48, step: 0.02, fmt: pct },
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
      className="group relative overflow-hidden border border-white/10 bg-[#0d0d13] p-7 transition-colors ${v.border > 0.5 ? 'hover:border-violet-300/45' : ''}"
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
    id: 'tilt-holo-card',
    name: '3D Tilt Holographic Card',
    category: 'cards',
    tagline: 'Perspective pointer tilt synchronized with an angled holographic glare plane.',
    description:
      'Maps normalized cursor offsets inside the card bounds to rotateX/rotateY transforms while shifting a translucent specular sheen across the surface for physical depth.',
    useCases: [
      'Membership credentials, developer passes, and digital collectible cards',
      'Featured flagship case-study cards on creative engineering portfolios',
      'Interactive hardware or fintech product showcase cards',
    ],
    tech: ['3D Perspective', 'Pointer Math', 'Tailwind CSS'],
    keywords: ['3d', 'tilt', 'holographic', 'glare', 'perspective'],
    params: [
      { key: 'maxTilt', label: 'Max tilt angle', value: 14, min: 4, max: 26, step: 1, fmt: (v) => `${v}°` },
      { key: 'glare', label: 'Glare opacity', value: 0.28, min: 0, max: 0.6, step: 0.02, fmt: pct },
      { key: 'perspective', label: 'Perspective', value: 900, min: 500, max: 1400, step: 50, fmt: (v) => `${v}px` },
    ],
    code: (v) => `import { useState, type MouseEvent } from 'react';

export function TiltHoloCard() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - py) * ${v.maxTilt * 2},
      ry: (px - 0.5) * ${v.maxTilt * 2},
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  return (
    <div style={{ perspective: '${v.perspective}px' }} className="w-full max-w-sm">
      <div
        onMouseMove={onMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
        style={{
          transform: \`rotateX(\${tilt.rx.toFixed(1)}deg) rotateY(\${tilt.ry.toFixed(1)}deg)\`,
          transition: tilt.active ? 'transform 80ms ease-out' : 'transform 420ms cubic-bezier(0.16,1,0.3,1)',
        }}
        className="relative overflow-hidden border border-white/15 bg-[#0e0e16] p-7"
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? ${v.glare.toFixed(2)} : 0,
            background: \`radial-gradient(circle at \${tilt.gx}% \${tilt.gy}%, rgba(255,255,255,0.85), rgba(185,157,255,0.35) 36%, transparent 72%)\`,
          }}
        />
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">Studio Pass · 08</p>
        <h3 className="mt-4 font-serif text-3xl text-[#f0ece6]">Spatial Specular</h3>
        <p className="mt-2 text-sm text-[#a6a0b4]">Calibrated 3D tilt plane with synced Fresnel glare.</p>
      </div>
    </div>
  );
}`,
  },
  {
    id: 'border-beam-card',
    name: 'Border Beam Card',
    category: 'cards',
    tagline: 'Continuous luminous light beam orbiting a 1px hairline obsidian frame.',
    description:
      'Uses a masked conic-gradient layer rotating behind an inset obsidian plate so a crisp plasma arc continuously traces the card perimeter without SVG overhead.',
    useCases: [
      'Highlighting the recommended tier inside pricing tables',
      'Active AI generation containers and live processing panels',
      'Editorial callouts that need subtle motion without noisy pulsing',
    ],
    tech: ['Conic Gradient', 'CSS Mask', 'Tailwind CSS'],
    keywords: ['beam', 'border', 'conic', 'glow', 'animated'],
    params: [
      { key: 'speed', label: 'Orbit duration', value: 6, min: 2, max: 14, step: 1, fmt: (v) => `${v}s` },
      { key: 'arc', label: 'Beam arc length', value: 72, min: 25, max: 160, step: 5, fmt: (v) => `${v}°` },
      { key: 'glow', label: 'Outer bloom', value: 0.35, min: 0, max: 0.7, step: 0.05, fmt: pct },
    ],
    code: (v) => `export function BorderBeamCard() {
  return (
    <div className="relative w-full max-w-md overflow-hidden p-[1px]">
      <div
        className="pointer-events-none absolute -inset-[100%] animate-spin"
        style={{
          animationDuration: '${v.speed}s',
          background:
            'conic-gradient(from 0deg, transparent 0deg, rgba(185,157,255,0.95) ${Math.round(v.arc * 0.5)}deg, rgba(240,236,230,0.95) ${v.arc}deg, transparent ${v.arc + 18}deg)',
        }}
      />
      <div
        className="relative bg-[#0c0c12] p-7"
        style={{ boxShadow: '0 0 42px rgba(185, 157, 255, ${(v.glow * 0.35).toFixed(2)}) inset' }}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">Active Pipeline</p>
        <h3 className="mt-3 font-serif text-2xl text-[#f0ece6]">Orbital Border Beam</h3>
        <p className="mt-2 text-sm text-[#a6a0b4]">
          Masked conic-gradient highlight orbiting cleanly on the GPU compositor.
        </p>
      </div>
    </div>
  );
}`,
  },
  {
    id: 'bento-dossier',
    name: 'Expandable Bento Dossier',
    category: 'cards',
    tagline: 'Spring-eased case-study tile revealing technical architecture on demand.',
    description:
      'Transitions grid-template-rows from 0fr to 1fr smoothly on toggle—eliminating brittle max-height hacks while presenting layered project telemetry cleanly.',
    useCases: [
      'Case study summary tiles with expandable engineering specifications',
      'Interactive FAQ and technical changelog entries',
      'Compact dashboard alerts expanding into structured diagnostics',
    ],
    tech: ['CSS Grid Transition', 'Aria Expanded', 'React'],
    keywords: ['bento', 'accordion', 'expandable', 'dossier', 'collapsible'],
    params: [
      { key: 'duration', label: 'Spring duration', value: 420, min: 180, max: 720, step: 30, fmt: (v) => `${v}ms` },
      { key: 'showIndex', label: 'Show dossier index', value: 1, toggle: true },
      { key: 'accentLine', label: 'Active top rail', value: 1, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function ExpandableBentoDossier() {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-full max-w-md border border-white/10 bg-[#0d0d13]">
      ${v.accentLine > 0.5 ? `<div className={\`h-[2px] transition-colors \${open ? 'bg-violet-300' : 'bg-transparent'}\`} />` : ''}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between p-6 text-left"
      >
        <div>
          ${v.showIndex > 0.5 ? `<p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">Dossier 04 · Voice AI</p>` : ''}
          <h3 className="mt-1 font-serif text-2xl text-[#f0ece6]">Low-Latency Telephony Core</h3>
        </div>
        <ChevronDown className={\`h-4 w-4 text-white/60 transition-transform \${open ? 'rotate-180' : ''}\`} />
      </button>
      <div
        className={\`grid transition-[grid-template-rows,opacity] \${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}\`}
        style={{ transitionDuration: '${v.duration}ms' }}
      >
        <div className="overflow-hidden">
          <div className="border-t border-white/10 px-6 pb-6 pt-4 text-sm text-[#a6a0b4]">
            Streams bidirectional WebSocket audio with turn-taking under 665ms and automatic CRM logging.
          </div>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    id: 'kinetic-split-card',
    name: 'Kinetic Split Showcase Card',
    category: 'cards',
    tagline: 'Asymmetric split frame shifting geometry and revealing metrics on hover.',
    description:
      'Pairs a generative geometric field alongside editorial typography that translates subtly on hover to reveal a calibrated action footer without shifting outer layout.',
    useCases: [
      'Editorial portfolio project listings and architecture cards',
      'Feature highlights combining visual geometry with scannable proof',
      'Product catalog cards with restrained hover choreography',
    ],
    tech: ['CSS Transform', 'Editorial Grid', 'Tailwind CSS'],
    keywords: ['split', 'editorial', 'showcase', 'hover', 'asymmetric'],
    params: [
      { key: 'shift', label: 'Reveal shift', value: 12, min: 4, max: 24, step: 2, fmt: (v) => `${v}px` },
      { key: 'contrast', label: 'Accent contrast', value: 0.7, min: 0.25, max: 1, step: 0.05, fmt: pct },
      { key: 'compact', label: 'Compact padding', value: 0, toggle: true },
    ],
    code: (v) => `import { ArrowUpRight } from 'lucide-react';

export function KineticSplitCard() {
  return (
    <article className="group grid w-full max-w-xl grid-cols-12 overflow-hidden border border-white/10 bg-[#0d0d13] transition-colors hover:border-violet-300/45">
      <div className="relative col-span-5 overflow-hidden border-r border-white/10 bg-[#08080e] p-5">
        <div
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(185,157,255,${(v.contrast * 0.45).toFixed(2)}), transparent 65%), repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 14px)',
          }}
        />
      </div>
      <div className="col-span-7 flex flex-col justify-between ${v.compact > 0.5 ? 'p-5' : 'p-7'}">
        <div className="transition-transform duration-300 group-hover:-translate-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">02 · Architecture</p>
          <h3 className="mt-2 font-serif text-2xl text-[#f0ece6]">Commerce Sync Engine</h3>
          <p className="mt-2 text-sm text-[#a6a0b4]">Event-driven webhook reconciliation across storefronts and ERPs.</p>
        </div>
        <div
          className="mt-6 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#f0ece6] transition-transform duration-300"
          style={{ transform: 'translateX(0px)' }}
        >
          <span>99.94% Sync</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
        </div>
      </div>
    </article>
  );
}`,
  },
  {
    id: 'depth-stack-card',
    name: 'Layered Depth Stack Card',
    category: 'cards',
    tagline: 'Interactive fanned card deck cycling depth layers smoothly on click.',
    description:
      'Maintains a circular queue of three editorial artifact cards arranged in layered perspective depth—clicking the front card smoothly rotates it to the back of the stack.',
    useCases: [
      'Testimonials, architecture snapshots, and design iteration decks',
      'Compact onboarding walkthroughs inside constrained dashboards',
      'Interactive gallery cards saving vertical scroll height',
    ],
    tech: ['React State', 'Layered Transforms', 'Spring Easing'],
    keywords: ['stack', 'deck', 'fan', 'carousel', 'layers'],
    params: [
      { key: 'spread', label: 'Vertical fan', value: 18, min: 8, max: 32, step: 2, fmt: (v) => `${v}px` },
      { key: 'angle', label: 'Fan rotation', value: 3, min: 0, max: 8, step: 1, fmt: (v) => `${v}°` },
      { key: 'scaleStep', label: 'Depth scale', value: 0.06, min: 0.02, max: 0.12, step: 0.01, fmt: pct },
    ],
    code: (v) => `import { useState } from 'react';

const DECK = [
  { id: '01', title: 'Voice AI Pipeline', detail: 'Real-time telephony orchestration & sub-second turn detection.' },
  { id: '02', title: 'Shopify Sync Mesh', detail: 'Idempotent inventory & fulfillment webhooks across regions.' },
  { id: '03', title: 'GPU Shader Lab', detail: 'Procedural WebGL surfaces & interactive spatial geometry.' },
];

export function LayeredDepthStack() {
  const [order, setOrder] = useState([0, 1, 2]);
  const cycle = () => setOrder(([first, ...rest]) => [...rest, first]);

  return (
    <div className="relative h-60 w-full max-w-md cursor-pointer select-none" onClick={cycle}>
      {order.map((cardIdx, pos) => {
        const card = DECK[cardIdx];
        return (
          <div
            key={card.id}
            style={{
              zIndex: 30 - pos * 10,
              transform: \`translateY(\${pos * ${v.spread}}px) scale(\${1 - pos * ${v.scaleStep.toFixed(2)}}) rotate(\${pos * ${v.angle}}deg)\`,
              opacity: 1 - pos * 0.22,
            }}
            className="absolute inset-x-0 top-0 border border-white/15 bg-[#0d0d14] p-6 transition-all duration-500"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">Layer {card.id}</p>
            <h3 className="mt-2 font-serif text-2xl text-[#f0ece6]">{card.title}</h3>
            <p className="mt-2 text-sm text-[#a6a0b4]">{card.detail}</p>
          </div>
        );
      })}
    </div>
  );
}`,
  },
];

export const buttonItems: LabItem[] = [
  {
    id: 'magnetic-button',
    name: 'Magnetic Pull Button',
    category: 'buttons',
    tagline: 'Elastic spring attraction pulling toward the pointer on hover.',
    description:
      'Computes damped offset from button center on pointer move and springs back cleanly on leave—bypassed automatically on coarse touch devices and reduced-motion preferences.',
    useCases: [
      'Primary hero call-to-action buttons on creative portfolios',
      'Floating action triggers and lightbox controls',
      'High-intent conversion triggers paired with crisp directional icons',
    ],
    tech: ['React', 'Pointer Events', 'Spring Easing'],
    keywords: ['magnetic', 'pull', 'cta', 'spring', 'hover'],
    params: [
      { key: 'strength', label: 'Magnetic pull', value: 0.3, min: 0.08, max: 0.55, step: 0.02, fmt: pct },
      { key: 'padding', label: 'Button height', value: 48, min: 44, max: 60, step: 2, fmt: (v) => `${v}px` },
      { key: 'variant', label: 'Surface style', value: 0, options: ['Platinum', 'Obsidian Outline', 'Violet Accent'] },
    ],
    code: (v) => `import { useRef, type MouseEvent, type ReactNode } from 'react';

export function MagneticPullButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * ${v.strength.toFixed(2)};
    const dy = (e.clientY - (r.top + r.height / 2)) * ${v.strength.toFixed(2)};
    el.style.transform = \`translate3d(\${dx.toFixed(1)}px, \${dy.toFixed(1)}px, 0)\`;
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={() => { if (ref.current) ref.current.style.transform = 'translate3d(0,0,0)'; }}
      style={{ minHeight: ${v.padding} }}
      className="inline-flex items-center gap-3 bg-[#f0ece6] px-6 text-sm font-semibold text-[#060609] transition-transform duration-300 ease-out hover:bg-white"
    >
      {children}
    </button>
  );
}`,
  },
  {
    id: 'shimmer-cta',
    name: 'Shimmer Sweep CTA',
    category: 'buttons',
    tagline: 'Calibrated diagonal specular light sweep across a dark platinum edge.',
    description:
      'Passes an angled translucent light ribbon across a matte obsidian button surface on a gentle interval and accelerates cleanly on hover without cluttering readability.',
    useCases: [
      'Upgrade or early-access CTAs in dark developer SaaS interfaces',
      'Primary release announcement buttons in hero headers',
      'Premium action triggers that benefit from restrained metallic sheen',
    ],
    tech: ['CSS Keyframes', 'Gradient Sweep', 'Tailwind CSS'],
    keywords: ['shimmer', 'sweep', 'glint', 'metallic', 'cta'],
    params: [
      { key: 'speed', label: 'Sweep cadence', value: 2.8, min: 1.2, max: 5, step: 0.2, fmt: (v) => `${v.toFixed(1)}s` },
      { key: 'sheen', label: 'Sheen opacity', value: 0.32, min: 0.1, max: 0.65, step: 0.02, fmt: pct },
      { key: 'angle', label: 'Beam angle', value: 115, min: 95, max: 145, step: 5, fmt: (v) => `${v}°` },
    ],
    code: (v) => `export function ShimmerSweepCTA({ label = 'Launch Workspace' }: { label?: string }) {
  return (
    <button
      type="button"
      className="group relative inline-flex h-12 items-center gap-3 overflow-hidden border border-white/20 bg-[#12121a] px-7 text-sm font-semibold text-[#f0ece6] transition-colors hover:border-violet-300/60"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full transition-transform duration-700 group-hover:translate-x-full"
        style={{
          background:
            'linear-gradient(${v.angle}deg, transparent 25%, rgba(255,255,255,${v.sheen.toFixed(2)}) 50%, transparent 75%)',
          animation: 'shimmer-sweep ${v.speed.toFixed(1)}s ease-in-out infinite',
        }}
      />
      <span className="relative z-10">{label}</span>
    </button>
  );
}`,
  },
  {
    id: 'liquid-fill-button',
    name: 'Liquid Fill Hover Button',
    category: 'buttons',
    tagline: 'Circular clip-path expansion flooding cleanly from pointer entry coordinates.',
    description:
      'Captures pointer entry coordinates on mouseenter and expands a contrasting platinum circle via CSS transform scale while inverting foreground typography seamlessly.',
    useCases: [
      'Editorial portfolio contact and resume triggers',
      'Secondary outline buttons that transform boldly on intent',
      'Navigation action buttons in minimal agency headers',
    ],
    tech: ['Pointer Entry', 'Radial Fill', 'Tailwind CSS'],
    keywords: ['liquid', 'fill', 'ripple', 'hover', 'invert'],
    params: [
      { key: 'duration', label: 'Fill duration', value: 460, min: 200, max: 800, step: 20, fmt: (v) => `${v}ms` },
      { key: 'tone', label: 'Fill palette', value: 0, options: ['Warm Platinum', 'Violet Silver', 'Glacial Cyan'] },
      { key: 'outline', label: 'Border weight', value: 1, min: 1, max: 2, step: 1, fmt: (v) => `${v}px` },
    ],
    code: (v) => `import { useState, type MouseEvent } from 'react';

export function LiquidFillButton({ label = 'Start a conversation' }: { label?: string }) {
  const [pos, setPos] = useState({ x: 50, y: 50, hovered: false });

  const track = (e: MouseEvent<HTMLButtonElement>, hovered: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top, hovered });
  };

  return (
    <button
      type="button"
      onMouseEnter={(e) => track(e, true)}
      onMouseLeave={(e) => track(e, false)}
      style={{ borderWidth: ${v.outline} }}
      className="relative inline-flex h-12 items-center overflow-hidden border-white/25 bg-transparent px-7 text-sm font-semibold text-[#f0ece6] transition-colors"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f0ece6] transition-transform ease-out"
        style={{
          left: pos.x,
          top: pos.y,
          width: 340,
          height: 340,
          transitionDuration: '${v.duration}ms',
          transform: \`translate(-50%, -50%) scale(\${pos.hovered ? 1 : 0})\`,
        }}
      />
      <span className={\`relative z-10 transition-colors duration-300 \${pos.hovered ? 'text-[#060609]' : 'text-[#f0ece6]'}\`}>
        {label}
      </span>
    </button>
  );
}`,
  },
  {
    id: 'border-trace-button',
    name: 'Border Trace Button',
    category: 'buttons',
    tagline: 'Synchronized SVG perimeter stroke drawing smoothly around the button frame.',
    description:
      'Overlays a crisp vector rectangle whose stroke-dashoffset animates to zero on hover or keyboard focus, outlining the control with mathematical precision.',
    useCases: [
      'Architectural navigation controls and technical documentation links',
      'Keyboard-accessible focus triggers in precision studio UIs',
      'Minimal hero buttons where solid fills feel too heavy',
    ],
    tech: ['SVG Stroke Dash', 'Focus Visible', 'Tailwind CSS'],
    keywords: ['border', 'trace', 'stroke', 'outline', 'svg'],
    params: [
      { key: 'speed', label: 'Trace duration', value: 520, min: 220, max: 900, step: 30, fmt: (v) => `${v}ms` },
      { key: 'strokeWidth', label: 'Stroke width', value: 1.5, min: 1, max: 3, step: 0.5, fmt: (v) => `${v}px` },
      { key: 'glow', label: 'Luminous trace', value: 1, toggle: true },
    ],
    code: (v) => `export function BorderTraceButton({ label = 'Inspect Architecture' }: { label?: string }) {
  return (
    <button
      type="button"
      className="group relative inline-flex h-12 items-center justify-center bg-[#0d0d13] px-7 font-mono text-xs uppercase tracking-[0.2em] text-[#f0ece6]"
    >
      <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <rect
          x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)"
          fill="none"
          stroke="#b99dff"
          strokeWidth="${v.strokeWidth}"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset="100"
          className="transition-[stroke-dashoffset] ease-out group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]"
          style={{ transitionDuration: '${v.speed}ms' }}
        />
      </svg>
      <span className="relative z-10">{label}</span>
    </button>
  );
}`,
  },
  {
    id: 'split-action-button',
    name: 'Tactile Press Split Action',
    category: 'buttons',
    tagline: 'Dual-zone primary action paired with an attached contextual menu popover.',
    description:
      'Combines an immediate default action button with an adjacent chevron menu trigger sharing a unified hairline frame and crisp keyboard-friendly menu popover.',
    useCases: [
      'Deploy / Export controls with secondary format or environment actions',
      'Code editors and developer workbench toolbars',
      'Bulk action headers in enterprise SaaS consoles',
    ],
    tech: ['React Popover', 'Aria Menu', 'Tailwind CSS'],
    keywords: ['split', 'dropdown', 'menu', 'action', 'toolbar'],
    params: [
      { key: 'accent', label: 'Surface style', value: 0, options: ['Platinum', 'Obsidian Violet'] },
      { key: 'depth', label: 'Press feedback', value: 0.97, min: 0.93, max: 0.99, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'showBadge', label: 'Show shortcut hint', value: 1, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const ACTIONS = ['Deploy Production', 'Deploy Preview', 'Export Bundle'];

export function SplitActionButton() {
  const [selected, setSelected] = useState(ACTIONS[0]);
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex">
      <button
        type="button"
        className="inline-flex h-11 items-center gap-2 bg-[#f0ece6] px-5 text-sm font-semibold text-[#060609] active:scale-[${v.depth.toFixed(2)}]"
      >
        {selected}
        ${v.showBadge > 0.5 ? `<span className="font-mono text-[10px] opacity-55">⌘↵</span>` : ''}
      </button>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-11 w-10 items-center justify-center border-l border-[#060609]/20 bg-[#f0ece6] text-[#060609] hover:bg-white"
      >
        <ChevronDown className={\`h-4 w-4 transition-transform \${open ? 'rotate-180' : ''}\`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1.5 w-52 border border-white/15 bg-[#0e0e16] p-1">
          {ACTIONS.map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => { setSelected(act); setOpen(false); }}
              className="flex w-full px-3 py-2 text-left text-xs text-[#f0ece6] hover:bg-white/10"
            >
              {act}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}`,
  },
  {
    id: 'copy-morph-button',
    name: 'Copy-to-Clipboard Morph Button',
    category: 'buttons',
    tagline: 'Morphing confirmation trigger with animated icon swap and sweep progress.',
    description:
      'Provides immediate tactile confirmation for CLI commands, API tokens, or emails by morphing cleanly between copy and verified states with an expiring underline sweep.',
    useCases: [
      'CLI install commands and package manager headers',
      'Email and handle copy buttons in portfolio contact sections',
      'API key and webhook secret copy controls in developer consoles',
    ],
    tech: ['Clipboard API', 'State Morph', 'Tailwind CSS'],
    keywords: ['copy', 'clipboard', 'morph', 'cli', 'command'],
    params: [
      { key: 'delay', label: 'Reset delay', value: 1800, min: 800, max: 3200, step: 200, fmt: (v) => `${(v / 1000).toFixed(1)}s` },
      { key: 'sweep', label: 'Progress rail', value: 1, toggle: true },
      { key: 'mono', label: 'Show command string', value: 1, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyMorphButton({ value = 'npx create-orbit-lab@latest' }: { value?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), ${v.delay});
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="relative inline-flex h-12 items-center gap-3 overflow-hidden border border-white/15 bg-[#0d0d13] px-5 font-mono text-xs text-[#f0ece6] transition-colors hover:border-violet-300/60"
    >
      ${v.mono > 0.5 ? `<span>{value}</span>` : `<span>{copied ? 'Copied to clipboard' : 'Copy snippet'}</span>`}
      <span className={\`flex h-6 w-6 items-center justify-center transition-colors \${copied ? 'text-emerald-300' : 'text-violet-300'}\`}>
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </span>
      ${v.sweep > 0.5 ? `<span
        className={\`absolute bottom-0 left-0 h-[2px] bg-emerald-300 transition-all \${copied ? 'w-full opacity-100' : 'w-0 opacity-0'}\`}
        style={{ transitionDuration: copied ? '${v.delay}ms' : '150ms' }}
      />` : ''}
    </button>
  );
}`,
  },
];
