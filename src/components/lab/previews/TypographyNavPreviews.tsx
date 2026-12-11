import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Code2, Compass, Layers, Orbit, RotateCcw, Search, Sparkles, Terminal } from 'lucide-react';
import type { Params } from '@/gfx/lab/types';
import { createLoop, resolvePriorityFpsCap } from '@/lib/loop';
import { useReducedMotion } from '@/lib/motion';

/* ========================= TYPOGRAPHY (5) ========================= */

export function ReadingLinePreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const [auto, setAuto] = useState(params.progress);
  const sentence =
    'Good software strips away operational friction until the human behind the screen only notices clarity, speed, and quiet precision.';
  const words = sentence.split(' ');

  useEffect(() => {
    if (params.autoSweep < 0.5 || reducedMotion) {
      setAuto(params.progress);
      return;
    }
    let elapsed = 0;
    const loop = createLoop(
      (_, dt) => {
        elapsed = (elapsed + dt * 0.22) % 1;
        setAuto(elapsed);
      },
      {
        id: 'lab-preview-reading-line',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [params.autoSweep, params.progress, reducedMotion]);

  const litCount = Math.round(
    words.length * (params.autoSweep > 0.5 && !reducedMotion ? auto : params.progress),
  );

  return (
    <div className="flex h-full w-full items-center justify-center p-10">
      <p className="max-w-2xl font-display text-3xl leading-snug text-platinum sm:text-4xl">
        {words.map((word, idx) => (
          <span
            key={idx}
            className={`transition-opacity duration-300 ${params.italicAccent > 0.5 && idx > words.length - 4 ? 'italic text-violet-200' : ''}`}
            style={{ opacity: idx < litCount ? 1 : params.dimOpacity }}
          >
            {word}{' '}
          </span>
        ))}
      </p>
    </div>
  );
}

const CHARSETS = [
  'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789',
  '0123456789ABCDEF',
  '✦◈◇○●△▽☉☽',
];

export function ScrambleRevealPreview({ params }: { params: Params }) {
  const target = 'Architecting Orbital Systems';
  const [output, setOutput] = useState(target);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const glyphs = CHARSETS[Math.round(params.charset)] ?? CHARSETS[0];
    let step = 0;
    const id = window.setInterval(() => {
      setOutput(
        target
          .split('')
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < step) return ch;
            return glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join(''),
      );
      step += 0.55;
      if (step >= target.length) {
        setOutput(target);
        window.clearInterval(id);
      }
    }, params.speed);
    return () => window.clearInterval(id);
  }, [params.speed, params.charset, nonce]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8 text-center">
      <p
        className={
          params.uppercase > 0.5
            ? 'font-mono text-2xl uppercase tracking-[0.16em] text-platinum sm:text-3xl'
            : 'font-display text-4xl text-platinum sm:text-5xl'
        }
      >
        {output}
      </p>
      <button
        type="button"
        onClick={() => setNonce((n) => n + 1)}
        className="press inline-flex h-9 items-center gap-2 border border-white/[0.14] bg-obsidian-2 px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:border-violet-300/60 hover:text-platinum"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden />
        Replay decode
      </button>
    </div>
  );
}

export function MaskedLineRisePreview({ params }: { params: Params }) {
  const lines = ['Systems engineered', 'for quiet speed', 'and human clarity.'];
  const [shown, setShown] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    setShown(false);
    const t = window.setTimeout(() => setShown(true), 70);
    return () => window.clearTimeout(t);
  }, [nonce, params.stagger, params.duration]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-7 p-8">
      <h3 className="text-center font-display text-4xl leading-[1.08] tracking-tight text-platinum sm:text-5xl">
        {lines.map((line, idx) => (
          <span key={line} className="block overflow-hidden pb-1">
            <span
              className={`block transition-transform ease-expo ${
                params.italicLine > 0.5 && idx === lines.length - 1 ? 'italic text-violet-200' : ''
              }`}
              style={{
                transitionDuration: `${params.duration}ms`,
                transitionDelay: `${idx * params.stagger}ms`,
                transform: shown ? 'translateY(0%)' : 'translateY(118%)',
              }}
            >
              {line}
            </span>
          </span>
        ))}
      </h3>
      <button
        type="button"
        onClick={() => setNonce((n) => n + 1)}
        className="press inline-flex h-9 items-center gap-2 border border-white/[0.14] bg-obsidian-2 px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:border-violet-300/60 hover:text-platinum"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden />
        Replay entrance
      </button>
    </div>
  );
}

export function VariableWeightWavePreview({ params }: { params: Params }) {
  const text = 'ORBITAL CRAFT';
  const [pointerX, setPointerX] = useState<number | null>(null);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <div
        onMouseMove={(e: MouseEvent<HTMLDivElement>) => setPointerX(e.clientX)}
        onMouseLeave={() => setPointerX(null)}
        className="flex cursor-ew-resize select-none flex-wrap justify-center font-display text-5xl tracking-tight text-platinum sm:text-6xl"
      >
        {text.split('').map((ch, i) => {
          let influence = 0;
          const el = refs.current[i];
          if (pointerX !== null && el) {
            const r = el.getBoundingClientRect();
            const dist = Math.abs(pointerX - (r.left + r.width / 2));
            influence = Math.max(0, 1 - dist / params.radius);
          }
          return (
            <span
              key={i}
              ref={(node) => {
                refs.current[i] = node;
              }}
              style={{
                fontWeight: Math.round(300 + influence * 520),
                transform: `translateY(${(-influence * params.lift).toFixed(1)}px)`,
                color: params.tint > 0.5 && influence > 0.3 ? '#d8c8ff' : undefined,
              }}
              className="inline-block transition-[transform,color] duration-150"
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          );
        })}
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Glide pointer horizontally across letters
      </p>
    </div>
  );
}

export function IridescentDisplayPreview({ params }: { params: Params }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-8 text-center">
      <style>{`
        @keyframes labSpectralPan {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
      `}</style>
      <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-platinum-dim">Spectral Display Type</p>
      <h3
        className={`bg-clip-text font-display text-5xl leading-tight tracking-tight text-transparent sm:text-6xl ${
          params.italic > 0.5 ? 'italic' : ''
        }`}
        style={{
          backgroundImage: `linear-gradient(${params.angle}deg, #f0ece6 0%, #c4b5fd 30%, #f5d0a9 64%, #f0ece6 100%)`,
          backgroundSize: '230% 230%',
          animation: `labSpectralPan ${params.speed}s ease-in-out infinite alternate`,
        }}
      >
        Precision in Motion
      </h3>
    </div>
  );
}

/* ========================= NAVIGATION (4) ========================= */

const ALL_TABS = ['Overview', 'Shaders', 'Telemetry', 'Deployments', 'Settings'];

export function SlidingTabsPreview({ params }: { params: Params }) {
  const count = Math.round(params.count);
  const tabs = ALL_TABS.slice(0, count);
  const [active, setActive] = useState(0);
  const safeActive = Math.min(active, tabs.length - 1);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    const el = refs.current[safeActive];
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [safeActive, count]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <div className="relative inline-flex border-b border-white/[0.1]" role="tablist" aria-label="Sample workspace tabs">
        <span
          aria-hidden
          style={{
            left: bar.left,
            width: bar.width,
            transitionDuration: `${params.duration}ms`,
          }}
          className={
            params.style > 0.5
              ? 'pointer-events-none absolute inset-y-1 border border-violet-300/55 bg-violet-400/15 transition-all ease-expo'
              : 'pointer-events-none absolute bottom-0 h-[2px] bg-violet-300 transition-all ease-expo'
          }
        />
        {tabs.map((label, idx) => (
          <button
            key={label}
            ref={(n) => {
              refs.current[idx] = n;
            }}
            type="button"
            role="tab"
            aria-selected={safeActive === idx}
            onClick={() => setActive(idx)}
            className={`relative z-10 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
              safeActive === idx ? 'text-platinum' : 'text-platinum-dim hover:text-platinum-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Active view · {tabs[safeActive]}
      </p>
    </div>
  );
}

const PALETTE_ITEMS = [
  { group: 'Navigate', label: 'Open Solar System Lab', key: 'G S' },
  { group: 'Navigate', label: 'Jump to Case Studies', key: 'G W' },
  { group: 'Navigate', label: 'Inspect Voice AI Architecture', key: 'G V' },
  { group: 'Actions', label: 'Copy Contact Email', key: 'C E' },
  { group: 'Actions', label: 'Toggle Reduced Motion', key: 'M' },
];

export function CommandPalettePreview({ params }: { params: Params }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [ran, setRan] = useState<string | null>(null);

  const filtered = PALETTE_ITEMS.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.group.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-8">
      <div className="w-full max-w-md border border-white/[0.14] bg-[#0b0b12] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <div className="flex items-center gap-3 border-b border-white/[0.09] px-4 py-3">
          <Search className="h-4 w-4 text-violet-300" aria-hidden />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelected((s) => (filtered.length ? (s + 1) % filtered.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelected((s) => (filtered.length ? (s - 1 + filtered.length) % filtered.length : 0));
              } else if (e.key === 'Enter' && filtered[selected]) {
                setRan(filtered[selected].label);
              }
            }}
            placeholder="Filter commands..."
            className="w-full bg-transparent text-sm text-platinum outline-none placeholder:text-platinum-dim"
          />
          <kbd className="border border-white/[0.12] px-1.5 py-0.5 font-mono text-[9.5px] text-platinum-dim">⌘K</kbd>
        </div>

        <div className="max-h-56 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
              No matching commands
            </p>
          ) : (
            filtered.map((item, idx) => {
              const showHeader = params.groups > 0.5 && (idx === 0 || filtered[idx - 1].group !== item.group);
              return (
                <div key={item.label}>
                  {showHeader && (
                    <p className="px-3 pb-1 pt-2 font-mono text-[9px] uppercase tracking-[0.22em] text-platinum-dim">
                      {item.group}
                    </p>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setSelected(idx)}
                    onClick={() => setRan(item.label)}
                    className={`flex w-full items-center justify-between px-3 text-left text-sm transition-colors ${
                      params.compact > 0.5 ? 'py-1.5' : 'py-2.5'
                    } ${selected === idx ? 'bg-white/[0.08] text-platinum' : 'text-platinum-muted'}`}
                  >
                    <span>{item.label}</span>
                    {params.shortcuts > 0.5 && (
                      <kbd className="border border-white/[0.12] px-1.5 py-0.5 font-mono text-[9.5px] text-platinum-dim">
                        {item.key}
                      </kbd>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        {ran ? `Executed: ${ran}` : 'Use arrow keys + Enter or type to filter'}
      </p>
    </div>
  );
}

const CRUMBS = ['Workspace', 'Orbital Lab', 'Solar System', 'Saturn', 'Ring Shader'];

export function BreadcrumbRailPreview({ params }: { params: Params }) {
  const [depth, setDepth] = useState(Math.round(params.depth));
  const sep = ['/', '›', '·'][Math.round(params.sep)] ?? '/';

  useEffect(() => {
    setDepth(Math.round(params.depth));
  }, [params.depth]);

  const visible = CRUMBS.slice(0, depth);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <nav aria-label="Interactive breadcrumb" className="w-full max-w-2xl border-y border-white/[0.1] bg-obsidian-2/60 px-6 py-4">
        <ol className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em]">
          {visible.map((label, i) => {
            const last = i === visible.length - 1;
            return (
              <li key={label} className="flex items-center gap-2.5">
                {i > 0 && <span className="text-platinum-dim">{sep}</span>}
                <button
                  type="button"
                  aria-current={last ? 'page' : undefined}
                  onClick={() => setDepth(i + 1)}
                  className={`transition-colors ${last ? 'text-platinum' : 'text-platinum-dim hover:text-violet-200'}`}
                >
                  {params.index > 0.5 ? `0${i + 1} ` : ''}
                  {label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
        <span>Click any ancestor to jump depth</span>
        {depth < CRUMBS.length && (
          <button
            type="button"
            onClick={() => setDepth(CRUMBS.length)}
            className="text-violet-200 underline underline-offset-4"
          >
            Restore full path
          </button>
        )}
      </div>
    </div>
  );
}

const DOCK_ITEMS = [
  { label: 'Orbit', Icon: Orbit },
  { label: 'Layers', Icon: Layers },
  { label: 'Shaders', Icon: Sparkles },
  { label: 'Code', Icon: Code2 },
  { label: 'Terminal', Icon: Terminal },
  { label: 'Explore', Icon: Compass },
];

export function DockMagnifierPreview({ params }: { params: Params }) {
  const [mouseX, setMouseX] = useState<number | null>(null);
  const [active, setActive] = useState('Orbit');
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-7 p-8">
      <div
        onMouseMove={(e: MouseEvent<HTMLDivElement>) => setMouseX(e.clientX)}
        onMouseLeave={() => setMouseX(null)}
        className="inline-flex h-24 items-end gap-2.5 border border-white/[0.12] bg-obsidian-2/90 px-5 py-3.5"
      >
        {DOCK_ITEMS.map(({ label, Icon }, i) => {
          let scale = 1;
          const el = refs.current[i];
          if (mouseX !== null && el) {
            const r = el.getBoundingClientRect();
            const dist = Math.abs(mouseX - (r.left + r.width / 2));
            if (dist < params.radius) {
              scale = 1 + Math.cos((dist / params.radius) * (Math.PI / 2)) * (params.maxScale - 1);
            }
          }
          const size = Math.round(44 * scale);
          const isCurrent = active === label;

          return (
            <button
              key={label}
              ref={(n) => {
                refs.current[i] = n;
              }}
              type="button"
              onClick={() => setActive(label)}
              style={{ width: size, height: size }}
              className={`group relative flex shrink-0 items-center justify-center border transition-[width,height,border-color,background-color] duration-100 ${
                isCurrent
                  ? 'border-violet-300/70 bg-violet-400/20 text-platinum'
                  : 'border-white/[0.1] bg-[#14141f] text-platinum-muted hover:border-white/30 hover:text-platinum'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {params.labels > 0.5 && (
                <span className="pointer-events-none absolute -top-8 whitespace-nowrap border border-white/[0.12] bg-obsidian px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-platinum opacity-0 transition-opacity group-hover:opacity-100">
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Sweep cursor horizontally · Selected tool: {active}
      </p>
    </div>
  );
}
