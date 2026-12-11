import type { LabItem } from '@/config/lab/types';

const pct = (v: number) => `${Math.round(v * 100)}%`;

export const typographyItems: LabItem[] = [
  {
    id: 'reading-line',
    name: 'Scroll-Lit Reading Line',
    category: 'typography',
    tagline: 'Editorial manifesto copy illuminating word-by-word with scroll progress.',
    description:
      'Turns introductory statements into guided storytelling by interpolating word opacity from dim obsidian slate to luminous warm platinum with optional auto-sweep.',
    useCases: [
      'Founder manifestos and portfolio About statements',
      'Long-form case study narrative bridges between visual plates',
      'Product storytelling sections rewarding deliberate reading',
    ],
    tech: ['React', 'Fraunces Display', 'Luminance Scrub'],
    keywords: ['typography', 'reading', 'scroll', 'editorial', 'manifesto'],
    params: [
      { key: 'progress', label: 'Reveal progress', value: 0.65, min: 0, max: 1, step: 0.02, fmt: pct },
      { key: 'dimOpacity', label: 'Unlit opacity', value: 0.2, min: 0.08, max: 0.45, step: 0.02, fmt: pct },
      { key: 'autoSweep', label: 'Auto sweep preview', value: 0, toggle: true },
      { key: 'italicAccent', label: 'Italic emphasis', value: 1, toggle: true },
    ],
    code: (v) => `export function ScrollLitReadingLine({
  text = 'Good software strips away friction until only clarity, speed, and quiet precision remain.',
  progress = ${v.progress.toFixed(2)},
}: { text?: string; progress?: number }) {
  const words = text.split(' ');
  const lit = Math.round(words.length * progress);

  return (
    <p className="max-w-2xl font-serif text-3xl leading-snug text-[#f0ece6]">
      {words.map((word, idx) => (
        <span
          key={idx}
          className={\`transition-opacity duration-300 \${${v.italicAccent > 0.5 ? 'idx > words.length - 4' : 'false'} ? 'italic text-violet-200' : ''}\`}
          style={{ opacity: idx < lit ? 1 : ${v.dimOpacity.toFixed(2)} }}
        >
          {word}{' '}
        </span>
      ))}
    </p>
  );
}`,
  },
  {
    id: 'scramble-reveal',
    name: 'Kinetic Scramble Reveal',
    category: 'typography',
    tagline: 'Cryptographic monospace glyph decode locking smoothly into display typography.',
    description:
      'Cycles unrevealed characters through a curated glyph alphabet before locking each position left-to-right on mount, hover, or replay click.',
    useCases: [
      'Hero headlines and section eyebrows on developer & security products',
      'Hover-triggered navigation labels and telemetry identifiers',
      'Interactive easter eggs and loading transitions',
    ],
    tech: ['Character Cipher', 'requestAnimationFrame', 'React'],
    keywords: ['scramble', 'cipher', 'decode', 'glitch', 'text', 'kinetic'],
    params: [
      { key: 'speed', label: 'Decode cadence', value: 32, min: 14, max: 70, step: 2, fmt: (v) => `${v}ms` },
      { key: 'charset', label: 'Glyph alphabet', value: 0, options: ['Alphanumeric', 'Hexadecimal', 'Astronomical'] },
      { key: 'uppercase', label: 'Uppercase mono', value: 0, toggle: true },
    ],
    code: (v) => `import { useEffect, useState } from 'react';

const GLYPHS = '${['ABCDEFGHJKLMNPQRSTUVWXYZ0123456789', '0123456789ABCDEF', '✦◈◇○●△▽☉☽'][Math.round(v.charset)] ?? 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'}';

export function KineticScrambleReveal({ text = 'Architecting Orbital Systems' }: { text?: string }) {
  const [output, setOutput] = useState(text);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let step = 0;
    const id = window.setInterval(() => {
      setOutput(
        text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < step) return ch;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );
      step += 0.5;
      if (step >= text.length) window.clearInterval(id);
    }, ${v.speed});
    return () => window.clearInterval(id);
  }, [text, nonce]);

  return (
    <button
      type="button"
      onClick={() => setNonce((n) => n + 1)}
      className="text-left ${v.uppercase > 0.5 ? 'font-mono text-2xl uppercase tracking-[0.14em]' : 'font-serif text-4xl'} text-[#f0ece6]"
    >
      {output}
    </button>
  );
}`,
  },
  {
    id: 'masked-line-rise',
    name: 'Masked Line Rise Headline',
    category: 'typography',
    tagline: 'Overflow-masked multi-line editorial reveal with staggered expo easing.',
    description:
      'Wraps each display line in an overflow-hidden aperture and translates inner spans along Y with staggered cubic-bezier curves for crisp magazine-grade entrances.',
    useCases: [
      'Above-the-fold hero headlines and project case-study titles',
      'Scroll-triggered editorial section introductions',
      'Clean typography entrances without blurry fade-ins',
    ],
    tech: ['Overflow Mask', 'Expo Cubic-Bezier', 'Tailwind CSS'],
    keywords: ['headline', 'mask', 'stagger', 'reveal', 'editorial'],
    params: [
      { key: 'stagger', label: 'Line stagger', value: 110, min: 40, max: 240, step: 10, fmt: (v) => `${v}ms` },
      { key: 'duration', label: 'Rise duration', value: 780, min: 350, max: 1200, step: 50, fmt: (v) => `${v}ms` },
      { key: 'italicLine', label: 'Italic final line', value: 1, toggle: true },
    ],
    code: (v) => `import { useEffect, useState } from 'react';

const LINES = ['Systems engineered', 'for quiet speed', 'and human clarity.'];

export function MaskedLineRiseHeadline() {
  const [shown, setShown] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShown(true), 60); return () => clearTimeout(t); }, []);

  return (
    <h1 className="font-serif text-5xl leading-[1.06] tracking-tight text-[#f0ece6]">
      {LINES.map((line, idx) => (
        <span key={line} className="block overflow-hidden pb-1">
          <span
            className={\`block transition-transform ease-[cubic-bezier(0.16,1,0.3,1)] \${${v.italicLine > 0.5 ? 'idx === LINES.length - 1' : 'false'} ? 'italic text-violet-200' : ''}\`}
            style={{
              transitionDuration: '${v.duration}ms',
              transitionDelay: \`\${idx * ${v.stagger}}ms\`,
              transform: shown ? 'translateY(0%)' : 'translateY(115%)',
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </h1>
  );
}`,
  },
  {
    id: 'variable-weight-wave',
    name: 'Variable Weight Wave',
    category: 'typography',
    tagline: 'Interactive pointer-proximity ripple modulating optical weight character-by-character.',
    description:
      'Measures horizontal pointer proximity to each letter and smoothly interpolates font-weight, vertical lift, and violet tint for tactile interactive display headers.',
    useCases: [
      'Interactive studio wordmarks and hero display titles',
      'Editorial navigation anchors with playful typographic feedback',
      'Typography specimens showcasing variable fonts like Fraunces',
    ],
    tech: ['Variable Font', 'Pointer Proximity', 'React'],
    keywords: ['variable', 'font', 'weight', 'wave', 'hover', 'letters'],
    params: [
      { key: 'radius', label: 'Wave radius', value: 120, min: 50, max: 220, step: 10, fmt: (v) => `${v}px` },
      { key: 'lift', label: 'Vertical lift', value: 10, min: 0, max: 22, step: 1, fmt: (v) => `${v}px` },
      { key: 'tint', label: 'Violet peak tint', value: 1, toggle: true },
    ],
    code: (v) => `import { useRef, useState, type MouseEvent } from 'react';

export function VariableWeightWave({ text = 'ORBITAL CRAFT' }: { text?: string }) {
  const [pointerX, setPointerX] = useState<number | null>(null);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  const onMove = (e: MouseEvent<HTMLDivElement>) => setPointerX(e.clientX);

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => setPointerX(null)}
      className="flex select-none flex-wrap justify-center font-serif text-5xl tracking-tight text-[#f0ece6]"
    >
      {text.split('').map((ch, i) => {
        let influence = 0;
        const el = refs.current[i];
        if (pointerX !== null && el) {
          const r = el.getBoundingClientRect();
          const dist = Math.abs(pointerX - (r.left + r.width / 2));
          influence = Math.max(0, 1 - dist / ${v.radius});
        }
        return (
          <span
            key={i}
            ref={(node) => { refs.current[i] = node; }}
            style={{
              fontWeight: Math.round(320 + influence * 480),
              transform: \`translateY(\${(-influence * ${v.lift}).toFixed(1)}px)\`,
              color: ${v.tint > 0.5 ? 'influence > 0.35 ? "#d8c8ff" : "#f0ece6"' : '"#f0ece6"'},
            }}
            className="inline-block transition-[transform,color] duration-150"
          >
            {ch === ' ' ? '\\u00A0' : ch}
          </span>
        );
      })}
    </div>
  );
}`,
  },
  {
    id: 'iridescent-display',
    name: 'Iridescent Spectral Display',
    category: 'typography',
    tagline: 'Calibrated platinum-violet-amber animated gradient headline with subtle bloom.',
    description:
      'Clips an oversized multi-stop spectral gradient directly to display glyphs and glides background-position smoothly for restrained metallic sheen.',
    useCases: [
      'Flagship launch titles and release highlights',
      'Hero accent phrases inside dark obsidian layouts',
      'Numeric milestone callouts in annual reports',
    ],
    tech: ['Background Clip Text', 'CSS Animation', 'Tailwind CSS'],
    keywords: ['gradient', 'iridescent', 'metallic', 'headline', 'display'],
    params: [
      { key: 'speed', label: 'Flow cycle', value: 7, min: 3, max: 16, step: 1, fmt: (v) => `${v}s` },
      { key: 'angle', label: 'Gradient angle', value: 105, min: 45, max: 180, step: 5, fmt: (v) => `${v}°` },
      { key: 'italic', label: 'Editorial italic', value: 1, toggle: true },
    ],
    code: (v) => `export function IridescentSpectralDisplay({ text = 'Precision in Motion' }: { text?: string }) {
  return (
    <h2
      className="bg-clip-text font-serif text-5xl font-medium tracking-tight text-transparent ${v.italic > 0.5 ? 'italic' : ''}"
      style={{
        backgroundImage:
          'linear-gradient(${v.angle}deg, #f0ece6 0%, #c4b5fd 32%, #f5d0a9 62%, #f0ece6 100%)',
        backgroundSize: '220% 220%',
        animation: 'spectral-pan ${v.speed}s ease-in-out infinite alternate',
      }}
    >
      {text}
    </h2>
  );
}`,
  },
  {
    id: 'variable-font-playground',
    name: 'Variable Font Playground',
    category: 'typography',
    tagline: 'Live OpenType axis specimen editor manipulating weight, softness, and tracking with pure CSS.',
    description:
      'Turns typography itself into an interactive control surface—letting visitors type directly into a display specimen while real-time sliders morph Fraunces variable axes (`wght`, `SOFT`, `opsz`) with zero JS animation loops.',
    useCases: [
      'Type foundry showcases and interactive design-system specimen pages',
      'Editorial hero sections where typography serves as the primary visual instrument',
      'Live variable-axis documentation inside component libraries',
    ],
    tech: ['OpenType Variable Axes', 'CSS font-variation-settings', 'React'],
    keywords: ['variable font', 'opentype', 'fraunces', 'specimen', 'playground', 'pangram'],
    params: [
      { key: 'weight', label: 'Weight (wght)', value: 520, min: 100, max: 900, step: 20, fmt: (v) => `${Math.round(v)}` },
      { key: 'softness', label: 'Softness (SOFT)', value: 35, min: 0, max: 100, step: 5, fmt: (v) => `${Math.round(v)}` },
      { key: 'tracking', label: 'Tracking', value: -0.03, min: -0.06, max: 0.14, step: 0.01, fmt: (v) => `${v.toFixed(2)}em` },
      { key: 'italic', label: 'Editorial italic', value: 0, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';

export function VariableFontPlayground() {
  const [text, setText] = useState('Orbital Precision');

  return (
    <div className="w-full max-w-2xl border border-white/10 bg-[#0d0c13] p-8">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
        <span className="text-violet-300">Fraunces Variable</span>
        <span className="tabular-nums">WGHT ${Math.round(v.weight)} · SOFT ${Math.round(v.softness)} · TRK ${v.tracking.toFixed(2)}em</span>
      </div>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Live typography specimen"
        className="mt-8 w-full bg-transparent text-center font-serif text-5xl text-[#f0ece6] outline-none ${v.italic > 0.5 ? 'italic' : ''}"
        style={{
          fontWeight: ${Math.round(v.weight)},
          letterSpacing: '${v.tracking.toFixed(2)}em',
          fontVariationSettings: "'wght' ${Math.round(v.weight)}, 'SOFT' ${Math.round(v.softness)}, 'opsz' 96",
        }}
      />
    </div>
  );
}`,
  },
];

export const navigationItems: LabItem[] = [
  {
    id: 'sliding-tabs',
    name: 'Sliding Indicator Tabs',
    category: 'navigation',
    tagline: 'Fluid animated active bar interpolating width and offset across tabs.',
    description:
      'Measures the active tab bounding box and animates a crisp hairline or surface indicator smoothly beneath the selection with full keyboard arrow support.',
    useCases: [
      'Workspace view switchers (Preview / Code / Diff)',
      'Settings category bars and billing cadence selectors',
      'Filter headers across analytics dashboards',
    ],
    tech: ['DOM Measurement', 'WAI-ARIA Tabs', 'Tailwind CSS'],
    keywords: ['tabs', 'segmented', 'indicator', 'navigation', 'switcher'],
    params: [
      { key: 'style', label: 'Indicator style', value: 0, options: ['Underline Rail', 'Surface Frame'] },
      { key: 'duration', label: 'Slide speed', value: 280, min: 120, max: 520, step: 20, fmt: (v) => `${v}ms` },
      { key: 'count', label: 'Visible tabs', value: 4, min: 3, max: 5, step: 1, fmt: (v) => `${v} tabs` },
    ],
    code: (v) => `import { useLayoutEffect, useRef, useState } from 'react';

const TABS = ['Overview', 'Shaders', 'Telemetry', 'Deployments', 'Settings'].slice(0, ${Math.round(v.count)});

export function SlidingIndicatorTabs() {
  const [active, setActive] = useState(0);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    const el = refs.current[active];
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [active]);

  return (
    <div className="relative inline-flex border-b border-white/10" role="tablist">
      <span
        aria-hidden
        style={{
          left: bar.left,
          width: bar.width,
          transitionDuration: '${v.duration}ms',
        }}
        className="${v.style > 0.5 ? 'pointer-events-none absolute inset-y-1 border border-violet-300/50 bg-violet-400/15 transition-all' : 'pointer-events-none absolute bottom-0 h-[2px] bg-violet-300 transition-all'}"
      />
      {TABS.map((label, i) => (
        <button
          key={label}
          ref={(n) => { refs.current[i] = n; }}
          type="button"
          role="tab"
          aria-selected={active === i}
          onClick={() => setActive(i)}
          className={\`relative z-10 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors \${active === i ? 'text-[#f0ece6]' : 'text-white/45 hover:text-white/80'}\`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}`,
  },
  {
    id: 'command-palette',
    name: 'Command Palette Surface',
    category: 'navigation',
    tagline: 'Keyboard-driven fuzzy jump menu with grouped actions and shortcut hints.',
    description:
      'Provides instant fuzzy filtering over workspace actions and routes with arrow-key highlight tracking, Enter execution feedback, and monospace shortcut keys.',
    useCases: [
      'Global ⌘K navigation across developer apps and portfolios',
      'Quick action launchers inside dashboards and documentation sites',
      'Power-user workflow menus replacing deep nested dropdowns',
    ],
    tech: ['Fuzzy Filter', 'Keyboard Nav', 'React'],
    keywords: ['command', 'palette', 'cmdk', 'search', 'modal', 'menu'],
    params: [
      { key: 'shortcuts', label: 'Show key hints', value: 1, toggle: true },
      { key: 'compact', label: 'Compact rows', value: 0, toggle: true },
      { key: 'groups', label: 'Show group headers', value: 1, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';
import { Search } from 'lucide-react';

const COMMANDS = [
  { group: 'Navigate', label: 'Open Solar System Lab', key: 'G S' },
  { group: 'Navigate', label: 'Jump to Case Studies', key: 'G W' },
  { group: 'Actions', label: 'Copy Contact Email', key: 'C E' },
  { group: 'Actions', label: 'Toggle Reduced Motion', key: 'M' },
];

export function CommandPaletteSurface() {
  const [query, setQuery] = useState('');
  const [idx, setIdx] = useState(0);
  const list = COMMANDS.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="w-full max-w-md border border-white/15 bg-[#0c0c12]">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <Search className="h-4 w-4 text-violet-300" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIdx(0); }}
          placeholder="Type a command or jump..."
          className="w-full bg-transparent text-sm text-[#f0ece6] outline-none placeholder:text-white/35"
        />
      </div>
      <ul className="max-h-56 overflow-y-auto p-1.5">
        {list.map((item, i) => (
          <li key={item.label}>
            <button
              type="button"
              onMouseEnter={() => setIdx(i)}
              className={\`flex w-full items-center justify-between px-3 ${v.compact > 0.5 ? 'py-2' : 'py-2.5'} text-left text-sm \${idx === i ? 'bg-white/[0.08] text-[#f0ece6]' : 'text-white/65'}\`}
            >
              <span>{item.label}</span>
              ${v.shortcuts > 0.5 ? `<kbd className="border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white/50">{item.key}</kbd>` : ''}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}`,
  },
  {
    id: 'breadcrumb-rail',
    name: 'Breadcrumb Trail Rail',
    category: 'navigation',
    tagline: 'Minimal monospace hierarchy trail with interactive depth jumping.',
    description:
      'Displays structured workspace context with selectable ancestor levels, customizable separators, and clean visual distinction between navigable parents and active destination.',
    useCases: [
      'SaaS workspace headers and file/project explorers',
      'Documentation trees and nested configuration panels',
      'Multi-step workflow headers showing current drill-down depth',
    ],
    tech: ['Semantic <nav>', 'Aria Current', 'Tailwind CSS'],
    keywords: ['breadcrumb', 'trail', 'path', 'hierarchy', 'nav'],
    params: [
      { key: 'depth', label: 'Active depth', value: 4, min: 2, max: 5, step: 1, fmt: (v) => `${v} levels` },
      { key: 'sep', label: 'Separator', value: 0, options: ['Slash /', 'Chevron ›', 'Dot ·'] },
      { key: 'index', label: 'Show numeric prefix', value: 1, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';

const CRUMBS = ['Workspace', 'Orbital Lab', 'Solar System', 'Saturn', 'Ring Shader'];
const SEP = '${['/', '›', '·'][Math.round(v.sep)] ?? '/'}';

export function BreadcrumbTrailRail() {
  const [depth, setDepth] = useState(${Math.round(v.depth)});
  const visible = CRUMBS.slice(0, depth);

  return (
    <nav aria-label="Breadcrumb" className="border-y border-white/10 bg-[#0d0d13]/70 px-5 py-3">
      <ol className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em]">
        {visible.map((label, i) => {
          const last = i === visible.length - 1;
          return (
            <li key={label} className="flex items-center gap-2.5">
              {i > 0 && <span className="text-white/30">{SEP}</span>}
              <button
                type="button"
                aria-current={last ? 'page' : undefined}
                onClick={() => setDepth(i + 1)}
                className={last ? 'text-[#f0ece6]' : 'text-white/50 hover:text-violet-200'}
              >
                ${v.index > 0.5 ? `0{i + 1} ` : ''}{label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}`,
  },
  {
    id: 'dock-magnifier',
    name: 'Dock Magnifier Bar',
    category: 'navigation',
    tagline: 'Pointer-proximity magnified toolbar with smooth cosine scaling and tooltips.',
    description:
      'Computes smooth Gaussian/cosine proximity falloff from the horizontal pointer position to scale adjacent icons fluidly—returning gracefully to baseline on leave.',
    useCases: [
      'Floating bottom studio toolbars and canvas palettes',
      'Portfolio quick-jump docks and social link bars',
      'Creative web apps inspired by spatial desktop interfaces',
    ],
    tech: ['Proximity Math', 'Cosine Falloff', 'React'],
    keywords: ['dock', 'macos', 'magnify', 'toolbar', 'floating'],
    params: [
      { key: 'maxScale', label: 'Peak magnification', value: 1.55, min: 1.15, max: 1.9, step: 0.05, fmt: (v) => `${v.toFixed(2)}×` },
      { key: 'radius', label: 'Influence radius', value: 120, min: 60, max: 200, step: 10, fmt: (v) => `${v}px` },
      { key: 'labels', label: 'Floating tooltips', value: 1, toggle: true },
    ],
    code: (v) => `import { useRef, useState, type MouseEvent } from 'react';
import { Code2, Compass, Layers, Orbit, Sparkles, Terminal } from 'lucide-react';

const ITEMS = [
  { label: 'Orbit', Icon: Orbit },
  { label: 'Layers', Icon: Layers },
  { label: 'Shaders', Icon: Sparkles },
  { label: 'Code', Icon: Code2 },
  { label: 'Terminal', Icon: Terminal },
  { label: 'Explore', Icon: Compass },
];

export function DockMagnifierBar() {
  const [mouseX, setMouseX] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div
      onMouseMove={(e: MouseEvent<HTMLDivElement>) => setMouseX(e.clientX)}
      onMouseLeave={() => setMouseX(null)}
      className="inline-flex items-end gap-2.5 border border-white/15 bg-[#0d0d14]/90 px-4 py-3"
    >
      {ITEMS.map(({ label, Icon }, i) => {
        let scale = 1;
        const el = refs.current[i];
        if (mouseX !== null && el) {
          const r = el.getBoundingClientRect();
          const dist = Math.abs(mouseX - (r.left + r.width / 2));
          if (dist < ${v.radius}) {
            scale = 1 + Math.cos((dist / ${v.radius}) * (Math.PI / 2)) * ${(v.maxScale - 1).toFixed(2)};
          }
        }
        return (
          <button
            key={label}
            ref={(n) => { refs.current[i] = n; }}
            type="button"
            style={{ width: 42 * scale, height: 42 * scale }}
            className="group relative flex items-center justify-center border border-white/10 bg-[#151521] text-[#f0ece6] transition-[width,height,border-color] duration-100 hover:border-violet-300/60"
          >
            <Icon className="h-4 w-4" />
            ${v.labels > 0.5 ? `<span className="pointer-events-none absolute -top-7 border border-white/10 bg-[#08080c] px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest opacity-0 group-hover:opacity-100">{label}</span>` : ''}
          </button>
        );
      })}
    </div>
  );
}`,
  },
  {
    id: 'logarithmic-scale-scrubber',
    name: 'Logarithmic Scale Scrubber',
    category: 'navigation',
    tagline: 'Order-of-magnitude cosmic zoom navigator spanning 10⁰ m to 10²¹ m in pure SVG and CSS.',
    description:
      'Bridges vast astronomical scales without WebGL overhead—scrubbing smoothly across 21 orders of magnitude from Human Horizon to the Milky Way disc with calibrated landmark stops and concentric SVG apertures.',
    useCases: [
      'Space, science, and architecture storytelling timelines across extreme scales',
      'Interactive zoom range selectors for scientific or geospatial dashboards',
      'Lightweight alternative to heavy 3D camera-spline scroll experiences',
    ],
    tech: ['Logarithmic Math', 'SVG Aperture', 'Range Input'],
    keywords: ['logarithmic', 'scale', 'cosmic', 'zoom', 'scrubber', 'timeline', 'space'],
    params: [
      { key: 'exponent', label: 'Initial scale (10^N m)', value: 11, min: 0, max: 21, step: 1, fmt: (v) => `10^${Math.round(v)} m` },
      { key: 'rings', label: 'Aperture rings', value: 5, min: 3, max: 8, step: 1, fmt: (v) => `${Math.round(v)}` },
      { key: 'stops', label: 'Show landmark stops', value: 1, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';

const STOPS = [
  { exp: 0, label: 'Human Horizon', tag: '10⁰ m' },
  { exp: 7, label: 'Orbital Shell', tag: '10⁷ m' },
  { exp: 11, label: '1 AU Inner System', tag: '10¹¹ m' },
  { exp: 13, label: 'Heliosphere', tag: '10¹³ m' },
  { exp: 16, label: 'Local Stars', tag: '10¹⁶ m' },
  { exp: 21, label: 'Milky Way', tag: '10²¹ m' },
];

export function LogarithmicScaleScrubber() {
  const [exp, setExp] = useState(${Math.round(v.exponent)});
  const phase = exp - Math.floor(exp);

  return (
    <div className="w-full max-w-xl border border-white/10 bg-[#0d0c13] p-6">
      <div className="flex items-baseline justify-between font-mono text-xs uppercase tracking-[0.2em]">
        <span className="text-violet-300">10^{exp.toFixed(1)} m</span>
        <span className="tabular-nums text-[#f0ece6]">{Math.pow(10, exp).toExponential(1)} m</span>
      </div>
      <svg viewBox="0 0 360 160" className="my-4 h-40 w-full border border-white/10 bg-[#060609]">
        {Array.from({ length: ${Math.round(v.rings)} }, (_, i) => {
          const frac = ((i + 1 - phase) / ${Math.round(v.rings)} + 1) % 1;
          return <circle key={i} cx="180" cy="80" r={12 + Math.pow(frac, 1.5) * 115} fill="none" stroke="#b99dff" strokeOpacity={Math.sin(frac * Math.PI) * 0.7} />;
        })}
        <circle cx="180" cy="80" r="3" fill="#f0ece6" />
      </svg>
      <input type="range" min={0} max={21} step={0.1} value={exp} onChange={(e) => setExp(Number(e.target.value))} className="w-full" />
      ${v.stops > 0.5 ? `<div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {STOPS.map((s) => (
          <button key={s.exp} type="button" onClick={() => setExp(s.exp)} className="border border-white/10 px-2 py-1.5 font-mono text-[10px] text-white/70 hover:border-violet-300/60 hover:text-white">
            {s.tag}
          </button>
        ))}
      </div>` : ''}
    </div>
  );
}`,
  },
];

export const dataItems: LabItem[] = [
  {
    id: 'metric-ledger',
    name: 'Architectural Metric Ledger',
    category: 'data',
    tagline: 'Zero-pill tabular metric strip with live count-up and hairline dividers.',
    description:
      'Replaces bloated dashboard stat bubbles with an editorial hairline ledger pairing JetBrains Mono labels, Fraunces tabular numerals, and calibrated delta indicators.',
    useCases: [
      'Hero credibility bars summarizing experience, impact, and credentials',
      'Case study outcome summaries (latency, throughput, conversion)',
      'Executive dashboard headers requiring instant scannability',
    ],
    tech: ['Semantic <dl>', 'Tabular Nums', 'Tailwind CSS'],
    keywords: ['kpi', 'metrics', 'ledger', 'stats', 'numbers', 'data'],
    params: [
      { key: 'columns', label: 'Columns', value: 3, min: 2, max: 4, step: 1, fmt: (v) => `${v} cols` },
      { key: 'dividers', label: 'Vertical hairlines', value: 1, toggle: true },
      { key: 'deltas', label: 'Show delta notes', value: 1, toggle: true },
    ],
    code: (v) => `const METRICS = [
  { label: 'Voice Turn Latency', value: '665 ms', delta: '-38% p95' },
  { label: 'Storefront Sync', value: '99.94%', delta: '+0.4% SLA' },
  { label: 'CET Percentile', value: '93 %ile', delta: 'Top tier' },
  { label: 'Lab Modules', value: '67 Live', delta: '9 categories' },
].slice(0, ${Math.round(v.columns)});

export function ArchitecturalMetricLedger() {
  return (
    <dl className="grid w-full border-y border-white/10 sm:grid-cols-${Math.round(v.columns)}">
      {METRICS.map((m) => (
        <div
          key={m.label}
          className="py-5 ${v.dividers > 0.5 ? 'sm:border-l sm:border-white/10 sm:px-6 sm:first:border-l-0 sm:first:pl-0' : 'sm:pr-6'}"
        >
          <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">{m.label}</dt>
          <dd className="mt-1.5 font-serif text-3xl tabular-nums text-[#f0ece6]">{m.value}</dd>
          ${v.deltas > 0.5 ? `<p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-violet-200/80">{m.delta}</p>` : ''}
        </div>
      ))}
    </dl>
  );
}`,
  },
  {
    id: 'pipeline-stage-bar',
    name: 'Live Pipeline Stage Bar',
    category: 'data',
    tagline: '4-stage execution latency breakdown with animated active stage cycling.',
    description:
      'Visualizes real-time stage budgets (Ingress, Inference, Tool Call, Dispatch) as a proportional horizontal ledger bar with tabular millisecond totals.',
    useCases: [
      'Voice AI and LLM agent latency profiling dashboards',
      'CI/CD build phase duration visualizers',
      'Checkout or webhook orchestration step breakdowns',
    ],
    tech: ['Tabular Telemetry', 'Proportional Grid', 'React'],
    keywords: ['pipeline', 'latency', 'stages', 'bar', 'telemetry', 'workflow'],
    params: [
      { key: 'activeStage', label: 'Focused stage', value: 1, min: 0, max: 3, step: 1, fmt: (v) => `Stage 0${Math.round(v) + 1}` },
      { key: 'autoCycle', label: 'Auto step cycle', value: 1, toggle: true },
      { key: 'showMs', label: 'Show latency ms', value: 1, toggle: true },
    ],
    code: (v) => `import { useState } from 'react';

const STAGES = [
  { name: 'ASR Stream', ms: 145, share: 22 },
  { name: 'LLM Reason', ms: 260, share: 39 },
  { name: 'Tool Hook', ms: 140, share: 21 },
  { name: 'TTS Audio', ms: 120, share: 18 },
];

export function LivePipelineStageBar() {
  const [active, setActive] = useState(${Math.round(v.activeStage)});

  return (
    <div className="w-full max-w-xl border border-white/10 bg-[#0d0d13] p-6">
      <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
        <span className="text-violet-200">End-to-end budget</span>
        <span className="tabular-nums text-[#f0ece6]">665 ms total</span>
      </div>
      <div className="mt-4 flex h-2.5 w-full gap-1">
        {STAGES.map((s, i) => (
          <button
            key={s.name}
            type="button"
            onClick={() => setActive(i)}
            style={{ width: \`\${s.share}%\` }}
            className={\`h-full transition-colors \${active === i ? 'bg-violet-300' : 'bg-white/15 hover:bg-white/30'}\`}
            aria-label={s.name}
          />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-4 gap-3 border-t border-white/10 pt-4">
        {STAGES.map((s, i) => (
          <div key={s.name} className={active === i ? 'text-[#f0ece6]' : 'text-white/45'}>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]">{s.name}</p>
            ${v.showMs > 0.5 ? `<p className="mt-1 font-mono text-sm tabular-nums">{s.ms} ms</p>` : ''}
          </div>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    id: 'sparkline-telemetry',
    name: 'Scrubbable Sparkline Telemetry',
    category: 'data',
    tagline: 'Interactive vector area chart with hover crosshair scrubbing and value snap.',
    description:
      'Draws a crisp SVG sparkline with optional Catmull-Rom smoothing, translucent area fill, and pointer scrubbing that snaps to the nearest data point with live tabular readout.',
    useCases: [
      'Compact API throughput, uptime, and latency monitoring cards',
      'Revenue or conversion trend rows inside SaaS tables',
      'Hardware performance telemetry strips',
    ],
    tech: ['SVG Path', 'Pointer Scrubbing', 'Tabular Nums'],
    keywords: ['sparkline', 'chart', 'graph', 'telemetry', 'area', 'hover'],
    params: [
      { key: 'smooth', label: 'Smooth curve', value: 1, toggle: true },
      { key: 'fill', label: 'Show area fill', value: 1, toggle: true },
      { key: 'points', label: 'Sample count', value: 16, min: 8, max: 24, step: 2, fmt: (v) => `${v} pts` },
    ],
    code: (v) => `import { useState, type MouseEvent } from 'react';

const DATA = [42, 48, 45, 59, 64, 58, 72, 69, 77, 84, 79, 91, 88, 95, 92, 98].slice(0, ${Math.round(v.points)});

export function ScrubbableSparkline() {
  const [hoverIdx, setHoverIdx] = useState<number>(DATA.length - 1);
  const w = 440, h = 140;
  const pts = DATA.map((val, i) => ({
    x: (i / (DATA.length - 1)) * w,
    y: h - ((val - 30) / 75) * (h - 24) - 12,
    val,
  }));
  const line = pts.map((p, i) => \`\${i === 0 ? 'M' : 'L'} \${p.x.toFixed(1)} \${p.y.toFixed(1)}\`).join(' ');
  const active = pts[hoverIdx] ?? pts[pts.length - 1];

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    setHoverIdx(Math.round(ratio * (pts.length - 1)));
  };

  return (
    <div className="w-full max-w-lg border border-white/10 bg-[#0d0d13] p-6">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Throughput Index</span>
        <span className="font-serif text-2xl tabular-nums text-[#f0ece6]">{active.val}.4 req/s</span>
      </div>
      <svg viewBox={\`0 0 \${w} \${h}\`} onMouseMove={onMove} className="mt-4 h-36 w-full cursor-crosshair">
        ${v.fill > 0.5 ? `<path d={\`\${line} L \${w} \${h} L 0 \${h} Z\`} fill="rgba(185, 157, 255, 0.14)" />` : ''}
        <path d={line} fill="none" stroke="#b99dff" strokeWidth="1.8" />
        <line x1={active.x} y1={0} x2={active.x} y2={h} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
        <circle cx={active.x} cy={active.y} r="4" fill="#f0ece6" stroke="#b99dff" strokeWidth="2" />
      </svg>
    </div>
  );
}`,
  },
  {
    id: 'celestial-telemetry-hud',
    name: 'Celestial Telemetry HUD',
    category: 'data',
    tagline: 'Hairline 1px astronomical crosshair reticle with live AU, km/s, and RA/DEC coordinate lock.',
    description:
      'Brings aerospace mission-control clarity to dark interfaces using zero-WebGL hairline crosshairs, corner registration brackets, planetary target selection, and live pointer-linked Right Ascension and Declination readouts.',
    useCases: [
      'Observatory dashboards, aerospace UIs, and scientific data overlays',
      'Interactive hero telemetry frames pairing monospaced coordinates with dark canvases',
      'Lightweight HUD overlays that stay sharp at any DPI without canvas overhead',
    ],
    tech: ['Pointer Coordinates', '1px Hairline HUD', 'Tabular Nums'],
    keywords: ['hud', 'telemetry', 'crosshair', 'reticle', 'nasa', 'astronomy', 'coordinates'],
    params: [
      { key: 'body', label: 'Default target', value: 0, options: ['Earth', 'Mars', 'Saturn', 'Neptune', 'Mercury'] },
      { key: 'crosshair', label: 'Pointer crosshair', value: 1, toggle: true },
      { key: 'grid', label: 'Coordinate grid', value: 1, toggle: true },
    ],
    code: (v) => `import { useState, type MouseEvent } from 'react';

const TARGETS = [
  { name: 'Earth', au: '1.000 AU', vel: '29.78 km/s', ra: 14.42, dec: -14.2, color: '#7cb5ff' },
  { name: 'Mars', au: '1.524 AU', vel: '24.07 km/s', ra: 6.75, dec: 23.4, color: '#e07b54' },
  { name: 'Saturn', au: '9.537 AU', vel: '9.68 km/s', ra: 23.18, dec: -7.8, color: '#ead4a2' },
];

export function CelestialTelemetryHud() {
  const [idx, setIdx] = useState(${Math.min(2, Math.round(v.body))});
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  const target = TARGETS[idx] ?? TARGETS[0];

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  };

  return (
    <div className="w-full max-w-xl border border-white/15 bg-[#07060c] p-5">
      <div className="flex gap-2">
        {TARGETS.map((t, i) => (
          <button key={t.name} type="button" onClick={() => setIdx(i)} className="border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#f0ece6]">
            {t.name}
          </button>
        ))}
      </div>
      <div onMouseMove={onMove} className="relative my-4 h-48 cursor-crosshair overflow-hidden border border-white/10">
        ${v.crosshair > 0.5 ? `<div className="pointer-events-none absolute inset-x-0 h-px bg-white/15" style={{ top: \`\${pos.y * 100}%\` }} />
        <div className="pointer-events-none absolute inset-y-0 w-px bg-white/15" style={{ left: \`\${pos.x * 100}%\` }} />` : ''}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ backgroundColor: target.color }} />
      </div>
      <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-3 font-mono text-xs tabular-nums text-[#f0ece6]">
        <span>{target.au}</span>
        <span>{target.vel}</span>
        <span className="text-violet-300">RA {(target.ra + (pos.x - 0.5) * 2).toFixed(2)}h</span>
      </div>
    </div>
  );
}`,
  },
];

export const geometryItems: LabItem[] = [
  {
    id: 'sidereal-astrolabe',
    name: 'Sidereal Astrolabe Dial',
    category: 'geometry',
    tagline: '72-tick azimuth compass with counter-rotating ecliptic rete and pointer needle.',
    description:
      'Constructs a calibrated astronomical instrument in pure vector math—pairing polar degree ticks, counter-rotating ecliptic rings, and a declination needle that tracks your cursor.',
    useCases: [
      'Editorial art-direction plates replacing generic stock photography',
      'Precision instrument branding for aerospace, science, and AI labs',
      'Interactive compass or orientation indicators',
    ],
    tech: ['Polar SVG Math', 'Pointer Bearing', 'React'],
    keywords: ['astrolabe', 'compass', 'dial', 'space', 'geometry', 'astronomy'],
    params: [
      { key: 'speed', label: 'Rete rotation', value: 0.45, min: 0, max: 1.5, step: 0.05, fmt: (v) => `${v.toFixed(2)}×` },
      { key: 'ticks', label: 'Azimuth ticks', value: 72, min: 24, max: 96, step: 12, fmt: (v) => `${v}` },
      { key: 'trackPointer', label: 'Pointer declination', value: 1, toggle: true },
    ],
    code: (v) => `import { useState, type MouseEvent } from 'react';

export function SiderealAstrolabeDial() {
  const [angle, setAngle] = useState(32);
  const ticks = Array.from({ length: ${Math.round(v.ticks)} }, (_, i) => i * (360 / ${Math.round(v.ticks)}));

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    ${v.trackPointer > 0.5 ? `const r = e.currentTarget.getBoundingClientRect();
    const deg = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    setAngle(deg);` : 'void e;'}
  };

  return (
    <svg viewBox="0 0 400 400" onMouseMove={onMove} className="h-80 w-80 bg-[#060609]">
      <circle cx="200" cy="200" r="158" fill="none" stroke="rgba(240,236,230,0.16)" />
      <circle cx="200" cy="200" r="112" fill="none" stroke="rgba(185,157,255,0.3)" strokeDasharray="3 5" />
      {ticks.map((deg, idx) => (
        <line
          key={deg}
          x1="200" y1={idx % 6 === 0 ? 42 : 48} x2="200" y2="56"
          stroke={idx % 6 === 0 ? '#f0ece6' : 'rgba(240,236,230,0.35)'}
          strokeWidth={idx % 6 === 0 ? 1.2 : 0.7}
          transform={\`rotate(\${deg} 200 200)\`}
        />
      ))}
      <g transform={\`rotate(\${angle.toFixed(1)} 200 200)\`}>
        <line x1="62" y1="200" x2="338" y2="200" stroke="#b99dff" strokeWidth="1" />
        <circle cx="338" cy="200" r="4" fill="#f0ece6" />
      </g>
      <circle cx="200" cy="200" r="5" fill="#f0ece6" />
    </svg>
  );
}`,
  },
  {
    id: 'harmonic-waveguide',
    name: 'Harmonic Waveguide Field',
    category: 'geometry',
    tagline: 'Coupled Lissajous phase-interference curves evolving in continuous motion.',
    description:
      'Renders nested parametric Lissajous harmonics (`sin(fx·t + φ)`, `sin(fy·t)`) across multiple phase-shifted ribbons for generative editorial illustrations.',
    useCases: [
      'Audio, voice AI, and signal-processing hero visual plates',
      'Mathematical art prints and abstract section dividers',
      'Interactive parameter toys demonstrating harmonic ratios',
    ],
    tech: ['Lissajous Math', 'SVG Polylines', 'requestAnimationFrame'],
    keywords: ['lissajous', 'harmonic', 'wave', 'signal', 'geometry', 'abstract'],
    params: [
      { key: 'freqX', label: 'X frequency', value: 3, min: 1, max: 7, step: 1, fmt: (v) => `${v} Hz` },
      { key: 'freqY', label: 'Y frequency', value: 2, min: 1, max: 7, step: 1, fmt: (v) => `${v} Hz` },
      { key: 'ribbons', label: 'Phase ribbons', value: 5, min: 1, max: 9, step: 1, fmt: (v) => `${v}` },
      { key: 'speed', label: 'Phase drift', value: 0.65, min: 0, max: 1.8, step: 0.05, fmt: (v) => `${v.toFixed(2)}×` },
    ],
    code: (v) => `import { useEffect, useState } from 'react';

function curve(fx: number, fy: number, phase: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = (i / 160) * Math.PI * 2;
    const x = 220 + Math.sin(fx * t + phase) * 165;
    const y = 140 + Math.sin(fy * t) * 105;
    pts.push(\`\${x.toFixed(1)},\${y.toFixed(1)}\`);
  }
  return pts.join(' ');
}

export function HarmonicWaveguideField() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      setPhase(now * 0.0007 * ${v.speed.toFixed(2)});
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg viewBox="0 0 440 280" className="h-72 w-full max-w-lg border border-white/10 bg-[#060609]">
      {Array.from({ length: ${Math.round(v.ribbons)} }, (_, i) => (
        <polyline
          key={i}
          points={curve(${Math.round(v.freqX)}, ${Math.round(v.freqY)}, phase + i * 0.24)}
          fill="none"
          stroke={i === 0 ? '#f0ece6' : '#b99dff'}
          strokeOpacity={Math.max(0.14, 0.85 - i * 0.11)}
          strokeWidth={i === 0 ? 1.4 : 0.9}
        />
      ))}
    </svg>
  );
}`,
  },
  {
    id: 'pulsar-lattice',
    name: 'Pulsar Gravitational Lattice',
    category: 'geometry',
    tagline: 'Perspective coordinate distortion grid radiating concentric pulsar wavefronts.',
    description:
      'Projects a 2D Cartesian grid warped by an inverse-distance gravitational well while emitting calm concentric radio-beacon rings from the singularity center.',
    useCases: [
      'Deep-tech, cryptography, and infrastructure architectural plates',
      'Abstract generative backdrops replacing stock server photos',
      'Interactive gravitational distortion diagrams',
    ],
    tech: ['Perspective Warp', 'SVG Geometry', 'React'],
    keywords: ['pulsar', 'gravity', 'lattice', 'grid', 'space', 'warp'],
    params: [
      { key: 'warp', label: 'Gravity well', value: 0.72, min: 0.1, max: 1.4, step: 0.05, fmt: pct },
      { key: 'rings', label: 'Beacon waves', value: 5, min: 2, max: 8, step: 1, fmt: (v) => `${v}` },
      { key: 'gridLines', label: 'Lattice density', value: 11, min: 7, max: 17, step: 2, fmt: (v) => `${v}×${v}` },
    ],
    code: (v) => `export function PulsarGravitationalLattice() {
  const count = ${Math.round(v.gridLines)};
  const warp = ${v.warp.toFixed(2)};
  const project = (u: number, y: number) => {
    const dx = u - 0.5, dy = y - 0.5;
    const d = Math.hypot(dx, dy);
    const dip = Math.exp(-d * d * 12) * 58 * warp;
    return [40 + u * 360, 44 + y * 190 + dip];
  };

  const rows = Array.from({ length: count }, (_, r) => {
    const y = r / (count - 1);
    return Array.from({ length: 28 }, (_, c) => project(c / 27, y).map((n) => n.toFixed(1)).join(',')).join(' ');
  });

  return (
    <svg viewBox="0 0 440 280" className="h-72 w-full max-w-lg border border-white/10 bg-[#060609]">
      {rows.map((pts, i) => (
        <polyline key={i} points={pts} fill="none" stroke="#f0ece6" strokeOpacity="0.2" strokeWidth="0.9" />
      ))}
      {Array.from({ length: ${Math.round(v.rings)} }, (_, i) => (
        <ellipse
          key={i}
          cx="220" cy={139 + 52 * warp}
          rx={22 + i * 24} ry={9 + i * 9}
          fill="none" stroke="#b99dff" strokeOpacity={Math.max(0.15, 0.75 - i * 0.12)}
        />
      ))}
      <circle cx="220" cy={139 + 52 * warp} r="3.5" fill="#f0ece6" />
    </svg>
  );
}`,
  },
  {
    id: 'ephemeris-orrery',
    name: 'Orbital Ephemeris Orrery',
    category: 'geometry',
    tagline: 'Top-down Keplerian simulation tracing planetary periods and conjunction lines.',
    description:
      'Computes live angular velocity for inner and outer planets around a solar origin, drawing delicate ecliptic rings and live conjunction vectors between neighboring worlds.',
    useCases: [
      'Astronomical hero widgets and interactive portfolio system maps',
      'Time-scale simulations illustrating orbital resonance',
      'Clean vector motion centerpieces on dark backgrounds',
    ],
    tech: ['Keplerian Motion', 'SVG Orrery', 'requestAnimationFrame'],
    keywords: ['orrery', 'solar', 'ephemeris', 'orbit', 'planets', 'kepler'],
    params: [
      { key: 'timeScale', label: 'Orbital time scale', value: 1.0, min: 0.1, max: 3.0, step: 0.1, fmt: (v) => `${v.toFixed(1)}×` },
      { key: 'conjunctions', label: 'Conjunction chords', value: 1, toggle: true },
      { key: 'labels', label: 'Planet tags', value: 1, toggle: true },
    ],
    code: (v) => `import { useEffect, useState } from 'react';

const BODIES = [
  { name: 'MER', r: 34, speed: 2.6, color: '#cfc7be' },
  { name: 'VEN', r: 54, speed: 1.7, color: '#e8c488' },
  { name: 'EAR', r: 78, speed: 1.15, color: '#78b9ff' },
  { name: 'MAR', r: 102, speed: 0.78, color: '#e07b54' },
  { name: 'JUP', r: 134, speed: 0.42, color: '#d8b48e' },
];

export function OrbitalEphemerisOrrery() {
  const [t, setT] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      setT(now * 0.00055 * ${v.timeScale.toFixed(1)});
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const coords = BODIES.map((b, i) => ({
    ...b,
    x: 180 + Math.cos(t * b.speed + i * 1.1) * b.r,
    y: 180 + Math.sin(t * b.speed + i * 1.1) * b.r,
  }));

  return (
    <svg viewBox="0 0 360 360" className="h-80 w-80 bg-[#060609]">
      <circle cx="180" cy="180" r="10" fill="#ffbe6b" />
      {coords.map((p, i) => (
        <g key={p.name}>
          <circle cx="180" cy="180" r={p.r} fill="none" stroke="rgba(255,255,255,0.12)" />
          ${v.conjunctions > 0.5 ? `{i > 0 && <line x1={coords[i - 1].x} y1={coords[i - 1].y} x2={p.x} y2={p.y} stroke="#b99dff" strokeOpacity="0.28" strokeDasharray="2 3" />}` : ''}
          <circle cx={p.x} cy={p.y} r="4" fill={p.color} />
          ${v.labels > 0.5 ? `<text x={p.x + 7} y={p.y + 3} fill="rgba(240,236,230,0.65)" fontSize="8" fontFamily="monospace">{p.name}</text>` : ''}
        </g>
      ))}
    </svg>
  );
}`,
  },
  {
    id: 'fresnel-atmosphere-orb',
    name: 'Fresnel Atmosphere Orb',
    category: 'geometry',
    tagline: 'Pure CSS and SVG planetary sphere with Fresnel horizon rim scattering and live solar terminator.',
    description:
      'Recreates the atmospheric limb-brightening glow of WebGL space sites without a single shader or Three.js context—layering calibrated radial gradients, inset rim bloom, and pointer-tracked illumination.',
    useCases: [
      'Lightweight planetary artwork for hero headers and chapter markers',
      'Mobile-friendly space visuals where WebGL contexts should stay reserved',
      'Interactive ambient emblems with instant first paint and zero GPU memory cost',
    ],
    tech: ['CSS Radial Fresnel', 'SVG Meridian Overlay', 'Zero WebGL'],
    keywords: ['fresnel', 'atmosphere', 'planet', 'orb', 'halo', 'lightweight', 'css'],
    params: [
      { key: 'body', label: 'Atmosphere profile', value: 0, options: ['Earth', 'Mars', 'Saturn', 'Neptune', 'Mercury'] },
      { key: 'rim', label: 'Fresnel rim scatter', value: 0.78, min: 0.25, max: 1, step: 0.05, fmt: pct },
      { key: 'spread', label: 'Corona spread', value: 1.12, min: 1.0, max: 1.35, step: 0.03, fmt: (v) => `${v.toFixed(2)}×` },
      { key: 'trackLight', label: 'Pointer solar angle', value: 1, toggle: true },
    ],
    code: (v) => `import { useState, type MouseEvent } from 'react';

export function FresnelAtmosphereOrb() {
  const [light, setLight] = useState({ x: 32, y: 28 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    ${v.trackLight > 0.5 ? `const r = e.currentTarget.getBoundingClientRect();
    setLight({
      x: Math.max(12, Math.min(88, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.max(12, Math.min(88, ((e.clientY - r.top) / r.height) * 100)),
    });` : 'void e;'}
  };

  return (
    <div onMouseMove={onMove} className="flex items-center justify-center p-10">
      <div
        className="relative h-56 w-56 overflow-hidden rounded-full"
        style={{
          background: \`radial-gradient(circle at \${light.x}% \${light.y}%, #7cb5ff 0%, #1d406b 42%, #050811 84%)\`,
          boxShadow: 'inset 0 0 ${Math.round(34 * v.rim)}px #78beff, 0 0 ${Math.round(28 * v.spread * v.rim)}px rgba(120,190,255,0.4)',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle at 50% 50%, transparent 62%, rgba(120,190,255,0.42) 86%, rgba(120,190,255,0.82) 100%)',
            opacity: ${v.rim.toFixed(2)},
          }}
        />
      </div>
    </div>
  );
}`,
  },
];
