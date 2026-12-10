import { useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight, ChevronDown, Layers } from 'lucide-react';
import type { Params } from '@/gfx/lab/types';

export function SpotlightCardPreview({ params }: { params: Params }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div
        ref={cardRef}
        onMouseMove={onMove}
        className={`group relative w-full max-w-md overflow-hidden border border-white/[0.12] bg-obsidian-2/95 p-7 transition-colors duration-300 ${
          params.border > 0.5 ? 'hover:border-violet-300/55' : ''
        }`}
      >
        <div
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(${params.radius}px circle at var(--mx, 50%) var(--my, 50%), rgba(185, 157, 255, ${params.intensity}), transparent 70%)`,
          }}
        />
        <div className="relative z-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">07 · Specular Plate</p>
          <h4 className="mt-3 font-display text-3xl text-platinum">Move across this surface</h4>
          <p className="mt-3 text-sm leading-relaxed text-platinum-muted">
            Zero React re-renders on pointer move. Coordinates write straight to CSS custom properties for crisp optical feedback.
          </p>
          <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
            <span className="tabular-nums">Radius {params.radius}px</span>
            <span className="text-platinum">Inspect →</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TiltHoloCardPreview({ params }: { params: Params }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - py) * params.maxTilt * 2,
      ry: (px - 0.5) * params.maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5 p-8">
      <div style={{ perspective: `${params.perspective}px` }} className="w-full max-w-sm">
        <div
          onMouseMove={onMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
          style={{
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
            transition: tilt.active ? 'transform 70ms ease-out' : 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
            transformStyle: 'preserve-3d',
          }}
          className="relative overflow-hidden border border-white/[0.14] bg-gradient-to-br from-[#14141f] via-[#0c0c14] to-[#0a0912] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
        >
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? params.glare : 0,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.85), rgba(185,157,255,0.35) 38%, transparent 72%)`,
            }}
          />
          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">
            <span>Studio Pass · 08</span>
            <span className="tabular-nums text-platinum-dim">3D Plane</span>
          </div>
          <h4 className="relative z-10 mt-6 font-display text-3xl text-platinum">Spatial Specular</h4>
          <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-platinum-muted">
            Normalized pointer offsets drive synchronized X/Y perspective rotation and a dynamic Fresnel glare layer.
          </p>
          <div className="relative z-10 mt-7 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10px] tabular-nums uppercase tracking-[0.2em] text-platinum-dim">
            <span>Max {params.maxTilt}°</span>
            <span className="text-platinum">{params.perspective}px persp</span>
          </div>
        </div>
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
        Glide pointer over corners to tilt surface
      </p>
    </div>
  );
}

export function BorderBeamCardPreview({ params }: { params: Params }) {
  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="relative w-full max-w-md overflow-hidden p-[1px]">
        <div
          className="pointer-events-none absolute -inset-[120%] animate-spin"
          style={{
            animationDuration: `${params.speed}s`,
            background: `conic-gradient(from 0deg, transparent 0deg, rgba(185,157,255,0.95) ${Math.round(params.arc * 0.5)}deg, rgba(240,236,230,0.95) ${params.arc}deg, transparent ${params.arc + 22}deg)`,
          }}
        />
        <div
          className="relative bg-[#0b0b11] p-7"
          style={{
            boxShadow: `inset 0 0 46px rgba(185, 157, 255, ${(params.glow * 0.32).toFixed(2)})`,
          }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">09 · Active Frame</p>
          <h4 className="mt-3 font-display text-3xl text-platinum">Orbital Border Beam</h4>
          <p className="mt-3 text-sm leading-relaxed text-platinum-muted">
            A masked conic light arc continuously traces a crisp 1px obsidian perimeter on the GPU compositor thread.
          </p>
          <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10px] tabular-nums uppercase tracking-[0.2em] text-platinum-dim">
            <span>Cycle {params.speed}s</span>
            <span>Arc {params.arc}°</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BentoDossierPreview({ params }: { params: Params }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="w-full max-w-md border border-white/[0.11] bg-obsidian-2/95">
        {params.accentLine > 0.5 && (
          <div className={`h-[2px] w-full transition-colors duration-300 ${open ? 'bg-violet-300' : 'bg-white/[0.06]'}`} />
        )}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-4 p-6 text-left transition-colors hover:bg-white/[0.02]"
        >
          <div>
            {params.showIndex > 0.5 && (
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">
                Dossier 10 · Voice AI Telephony
              </p>
            )}
            <h4 className="mt-1 font-display text-2xl text-platinum">Sub-Second Audio Pipeline</h4>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-platinum-muted transition-transform duration-300 ${open ? 'rotate-180 text-violet-200' : ''}`}
            aria-hidden
          />
        </button>

        <div
          className={`grid transition-[grid-template-rows,opacity] ease-expo ${
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
          style={{ transitionDuration: `${params.duration}ms` }}
        >
          <div className="overflow-hidden">
            <div className="border-t border-white/[0.08] px-6 pb-6 pt-4">
              <p className="text-sm leading-relaxed text-platinum-muted">
                Streams bidirectional WebSocket audio across ASR, LLM routing, and TTS synthesis with automatic CRM write-backs.
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                <div>
                  <dt className="text-platinum-dim">Turn p95</dt>
                  <dd className="mt-1 tabular-nums text-platinum">665 ms</dd>
                </div>
                <div>
                  <dt className="text-platinum-dim">Uptime</dt>
                  <dd className="mt-1 tabular-nums text-platinum">99.95%</dd>
                </div>
                <div>
                  <dt className="text-platinum-dim">Stack</dt>
                  <dd className="mt-1 text-violet-200">FastAPI</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KineticSplitCardPreview({ params }: { params: Params }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <article
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="group grid w-full max-w-xl grid-cols-12 overflow-hidden border border-white/[0.11] bg-obsidian-2/95 transition-colors duration-300 hover:border-violet-300/50"
      >
        <div className="relative col-span-5 overflow-hidden border-r border-white/[0.08] bg-[#07070c] p-5">
          <div
            className="h-full min-h-[210px] w-full transition-transform duration-500 ease-expo group-hover:scale-105"
            style={{
              background: `radial-gradient(circle at 38% 35%, rgba(185,157,255,${(params.contrast * 0.45).toFixed(2)}), transparent 66%), repeating-linear-gradient(135deg, rgba(240,236,230,0.06) 0 1px, transparent 1px 14px)`,
            }}
          />
          <span className="absolute bottom-4 left-4 font-mono text-[9.5px] uppercase tracking-[0.22em] text-platinum-dim">
            Vector Plate
          </span>
        </div>

        <div className={`col-span-7 flex flex-col justify-between ${params.compact > 0.5 ? 'p-5' : 'p-7'}`}>
          <div
            className="transition-transform duration-300 ease-out"
            style={{ transform: hovered ? `translateY(-${Math.round(params.shift * 0.4)}px)` : 'translateY(0px)' }}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">11 · Kinetic Split</p>
            <h4 className="mt-2 font-display text-2xl text-platinum">Commerce Sync Engine</h4>
            <p className="mt-2.5 text-sm leading-relaxed text-platinum-muted">
              Event-driven webhook reconciliation pairing Shopify storefronts with idempotent warehouse ledgers.
            </p>
          </div>

          <div
            className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum transition-transform duration-300"
            style={{ transform: hovered ? `translateX(${Math.round(params.shift * 0.35)}px)` : 'translateX(0px)' }}
          >
            <span className="tabular-nums text-violet-200">99.94% Sync Accuracy</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden />
          </div>
        </div>
      </article>
    </div>
  );
}

const DECK_CARDS = [
  {
    id: '01',
    tag: 'Voice AI Core',
    title: 'Real-Time Telephony Agent',
    detail: 'Bidirectional streaming audio with sub-second turn detection and CRM escalation.',
    metric: '665 ms p95',
  },
  {
    id: '02',
    tag: 'Commerce Ops',
    title: 'Shopify Reconciliation Mesh',
    detail: 'Zero-drop webhook queues synchronizing multi-region stock and order fulfillment.',
    metric: '99.94% sync',
  },
  {
    id: '03',
    tag: 'GPU Workbench',
    title: 'Procedural Solar Shaders',
    detail: 'Seamless 3D equirectangular planet textures paired with GLSL Fresnel atmospheres.',
    metric: '60 fps GPU',
  },
];

export function DepthStackCardPreview({ params }: { params: Params }) {
  const [order, setOrder] = useState([0, 1, 2]);
  const cycle = () => setOrder(([first, ...rest]) => [...rest, first]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-8">
      <button
        type="button"
        onClick={cycle}
        className="relative h-56 w-full max-w-md cursor-pointer select-none text-left focus:outline-none"
        aria-label="Cycle stacked cards"
      >
        {order.map((cardIdx, pos) => {
          const card = DECK_CARDS[cardIdx];
          return (
            <div
              key={card.id}
              style={{
                zIndex: 30 - pos * 10,
                transform: `translateY(${pos * params.spread}px) scale(${1 - pos * params.scaleStep}) rotate(${pos * params.angle}deg)`,
                opacity: Math.max(0.45, 1 - pos * 0.24),
              }}
              className="absolute inset-x-0 top-0 border border-white/[0.14] bg-[#0e0e16] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.55)] transition-all duration-500 ease-expo hover:border-violet-300/45"
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
                <span className="text-violet-200">
                  {card.id} · {card.tag}
                </span>
                <span className="tabular-nums text-platinum-dim">{card.metric}</span>
              </div>
              <h4 className="mt-3 font-display text-2xl text-platinum">{card.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-platinum-muted">{card.detail}</p>
            </div>
          );
        })}
      </button>

      <div className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        <Layers className="h-3.5 w-3.5 text-violet-300" aria-hidden />
        Click deck to cycle front artifact ({order[0] + 1} / 3)
      </div>
    </div>
  );
}
