import { useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy, Sparkles } from 'lucide-react';
import type { Params } from '@/gfx/lab/types';

export function MagneticButtonPreview({ params }: { params: Params }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [clicks, setClicks] = useState(0);

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * params.strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * params.strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onLeave = () => {
    if (btnRef.current) btnRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const variants = [
    'bg-platinum text-obsidian hover:bg-white',
    'border border-white/25 bg-obsidian-2 text-platinum hover:border-violet-300',
    'border border-violet-300/60 bg-violet-400/20 text-platinum hover:bg-violet-400/30',
  ];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setClicks((c) => c + 1)}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ minHeight: params.padding }}
        className={`inline-flex items-center gap-3 px-7 text-sm font-semibold transition-[transform,background-color,border-color] duration-300 ease-out ${
          variants[Math.round(params.variant)] ?? variants[0]
        }`}
      >
        <Sparkles className="h-4 w-4" aria-hidden />
        Pull toward cursor
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </button>
      <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Hover near edges to feel spring pull · Triggered {clicks}×
      </p>
    </div>
  );
}

export function ShimmerCtaPreview({ params }: { params: Params }) {
  const [runs, setRuns] = useState(0);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <style>{`
        @keyframes labShimmerSweep {
          0% { transform: translateX(-140%); }
          55%, 100% { transform: translateX(160%); }
        }
      `}</style>
      <button
        type="button"
        onClick={() => setRuns((r) => r + 1)}
        className="group relative inline-flex h-12 items-center gap-3 overflow-hidden border border-white/20 bg-[#12121b] px-8 text-sm font-semibold text-platinum transition-colors hover:border-violet-300/65"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(${params.angle}deg, transparent 22%, rgba(255,255,255,${params.sheen.toFixed(2)}) 50%, transparent 78%)`,
            animation: `labShimmerSweep ${params.speed}s ease-in-out infinite`,
          }}
        />
        <span className="relative z-10">Launch Studio Build</span>
        <ArrowUpRight className="relative z-10 h-4 w-4 text-violet-200 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
      </button>
      <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Cadence {params.speed.toFixed(1)}s · Angle {params.angle}° · Clicks {runs}
      </p>
    </div>
  );
}

export function LiquidFillButtonPreview({ params }: { params: Params }) {
  const [pos, setPos] = useState({ x: 80, y: 24, hovered: false });

  const tones = [
    { fill: 'bg-platinum', textHover: 'text-obsidian' },
    { fill: 'bg-violet-300', textHover: 'text-obsidian' },
    { fill: 'bg-cyan-200', textHover: 'text-obsidian' },
  ];
  const palette = tones[Math.round(params.tone)] ?? tones[0];

  const handleTrack = (e: MouseEvent<HTMLButtonElement>, hovered: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top, hovered });
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <button
        type="button"
        onMouseEnter={(e) => handleTrack(e, true)}
        onMouseMove={(e) => handleTrack(e, true)}
        onMouseLeave={(e) => handleTrack(e, false)}
        style={{ borderWidth: params.outline }}
        className="relative inline-flex h-12 items-center gap-3 overflow-hidden border-white/25 bg-transparent px-8 text-sm font-semibold text-platinum"
      >
        <span
          aria-hidden
          className={`pointer-events-none absolute rounded-full transition-transform ease-out ${palette.fill}`}
          style={{
            left: pos.x,
            top: pos.y,
            width: 380,
            height: 380,
            transitionDuration: `${params.duration}ms`,
            transform: `translate(-50%, -50%) scale(${pos.hovered ? 1 : 0})`,
          }}
        />
        <span className={`relative z-10 transition-colors duration-300 ${pos.hovered ? palette.textHover : 'text-platinum'}`}>
          Start a conversation
        </span>
        <ArrowUpRight
          className={`relative z-10 h-4 w-4 transition-colors duration-300 ${pos.hovered ? palette.textHover : 'text-violet-200'}`}
          aria-hidden
        />
      </button>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Enter from any edge — fill radiates from exact pointer entry point
      </p>
    </div>
  );
}

export function BorderTraceButtonPreview({ params }: { params: Params }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <button
        type="button"
        className="group relative inline-flex h-12 items-center justify-center bg-obsidian-2 px-8 py-3.5 font-mono text-xs uppercase tracking-[0.22em] text-platinum transition-colors hover:text-white"
      >
        <span className="pointer-events-none absolute inset-0 border border-white/[0.12]" aria-hidden />
        <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <rect
            x="1"
            y="1"
            width="calc(100% - 2px)"
            height="calc(100% - 2px)"
            fill="none"
            stroke="#c4b5fd"
            strokeWidth={params.strokeWidth}
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset="100"
            style={{
              transition: `stroke-dashoffset ${params.speed}ms cubic-bezier(0.16, 1, 0.3, 1)`,
              filter: params.glow > 0.5 ? 'drop-shadow(0 0 6px rgba(185, 157, 255, 0.8))' : 'none',
            }}
            className="group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]"
          />
        </svg>
        <span className="relative z-10">Inspect Architecture</span>
      </button>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Hover or focus with Tab to trigger perimeter stroke trace
      </p>
    </div>
  );
}

const SPLIT_ACTIONS = [
  { label: 'Deploy Production', key: '⌘↵' },
  { label: 'Deploy Preview', key: '⇧↵' },
  { label: 'Export TSX Bundle', key: '⌘E' },
];

export function SplitActionButtonPreview({ params }: { params: Params }) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [status, setStatus] = useState('Idle');

  const isViolet = Math.round(params.accent) === 1;
  const surface = isViolet
    ? 'bg-violet-400/20 text-platinum border border-violet-300/60 hover:bg-violet-400/30'
    : 'bg-platinum text-obsidian hover:bg-white';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <div className="relative inline-flex">
        <button
          type="button"
          onMouseDown={() => setPressed(true)}
          onMouseUp={() => setPressed(false)}
          onMouseLeave={() => setPressed(false)}
          onClick={() => setStatus(`Dispatched: ${SPLIT_ACTIONS[selected].label}`)}
          style={{ transform: pressed ? `scale(${params.depth})` : 'scale(1)' }}
          className={`inline-flex h-11 items-center gap-2.5 px-5 text-sm font-semibold transition-all duration-150 ${surface}`}
        >
          <span>{SPLIT_ACTIONS[selected].label}</span>
          {params.showBadge > 0.5 && (
            <span className="font-mono text-[10px] opacity-60">{SPLIT_ACTIONS[selected].key}</span>
          )}
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-label="Choose deployment target"
          onClick={() => setOpen((o) => !o)}
          className={`inline-flex h-11 w-10 items-center justify-center border-l transition-colors ${
            isViolet
              ? 'border-violet-300/40 border-y border-r bg-violet-400/20 text-platinum hover:bg-violet-400/30'
              : 'border-obsidian/20 bg-platinum text-obsidian hover:bg-white'
          }`}
        >
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>

        {open && (
          <div className="absolute right-0 top-full z-20 mt-1.5 w-56 border border-white/[0.14] bg-[#0e0e16] p-1 shadow-[0_18px_40px_rgba(0,0,0,0.6)]">
            {SPLIT_ACTIONS.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setSelected(idx);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                  selected === idx ? 'bg-white/[0.08] text-platinum' : 'text-platinum-muted hover:bg-white/[0.04] hover:text-platinum'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[10px] text-platinum-dim">{item.key}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">{status}</p>
    </div>
  );
}

export function CopyMorphButtonPreview({ params }: { params: Params }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(0);
  const cmd = 'npx create-orbit-lab@latest';

  const trigger = () => {
    navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), params.delay);
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-8">
      <button
        type="button"
        onClick={trigger}
        className="relative inline-flex h-12 items-center gap-3.5 overflow-hidden border border-white/[0.15] bg-obsidian-2 px-5 font-mono text-xs text-platinum transition-colors hover:border-violet-300/60"
      >
        <span className="text-platinum-dim">$</span>
        <span>{params.mono > 0.5 ? cmd : copied ? 'Copied to clipboard' : 'Copy CLI command'}</span>
        <span
          className={`flex h-6 w-6 items-center justify-center border transition-colors duration-300 ${
            copied ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300' : 'border-white/10 text-violet-300'
          }`}
        >
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
        </span>

        {params.sweep > 0.5 && (
          <span
            aria-hidden
            className={`absolute bottom-0 left-0 h-[2px] bg-emerald-300 transition-all ${
              copied ? 'w-full opacity-100' : 'w-0 opacity-0'
            }`}
            style={{ transitionDuration: copied ? `${params.delay}ms` : '140ms' }}
          />
        )}
      </button>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Click to trigger icon morph &amp; {(params.delay / 1000).toFixed(1)}s confirmation rail
      </p>
    </div>
  );
}
