import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { Params } from '@/gfx/lab/types';
import { SpaceGeometryPlate } from '@/components/ui/SpaceGeometryPlate';

function SpotlightPreview({ params }: { params: Params }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div
        ref={cardRef}
        onMouseMove={onMove}
        className={`group relative w-full max-w-md overflow-hidden border border-white/[0.1] bg-obsidian-2 p-7 transition-colors duration-300 ${
          params.border > 0.5 ? 'hover:border-violet-300/50' : ''
        }`}
      >
        <div
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(${params.radius}px circle at var(--mx, 50%) var(--my, 50%), rgba(185, 157, 255, ${params.intensity}), transparent 70%)`,
          }}
        />
        <div className="relative z-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">Interactive surface</p>
          <h4 className="mt-3 font-display text-3xl text-platinum">Move across this plate</h4>
          <p className="mt-3 text-sm leading-relaxed text-platinum-muted">
            Zero React re-renders on pointer move. Coordinates stream straight into CSS variables for silky specular feedback.
          </p>
          <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
            <span>Radius {params.radius}px</span>
            <span className="text-platinum">Inspect →</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MagneticPreview({ params }: { params: Params }) {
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

  const styleByVariant = [
    'bg-platinum text-obsidian hover:bg-white',
    'border border-white/25 bg-obsidian-2 text-platinum hover:border-violet-300',
    'border border-violet-300/60 bg-violet-400/20 text-platinum hover:bg-violet-400/30',
  ];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-6">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setClicks((c) => c + 1)}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ minHeight: params.padding }}
        className={`inline-flex items-center gap-3 px-7 text-sm font-semibold transition-[transform,background-color,border-color] duration-300 ease-out ${
          styleByVariant[Math.round(params.variant)] ?? styleByVariant[0]
        }`}
      >
        <Sparkles className="h-4 w-4" aria-hidden />
        Pull toward cursor
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </button>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim tabular-nums">
        Hover near edges to feel pull · Triggered {clicks}×
      </p>
    </div>
  );
}

function ConstellationPreview({ params }: { params: Params }) {
  const miniNodes = [
    { id: 'voice', label: 'Voice AI', x: 24, y: 36, links: ['api', 'ops'] },
    { id: 'api', label: 'REST / Webhooks', x: 54, y: 24, links: ['voice', 'saas', 'ops'] },
    { id: 'ops', label: 'Automation', x: 46, y: 74, links: ['voice', 'api', 'saas'] },
    { id: 'saas', label: 'SaaS Platform', x: 78, y: 48, links: ['api', 'ops'] },
  ];
  const [active, setActive] = useState('voice');
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (params.orbit < 0.5) return;
    let raf = 0;
    const tick = (now: number) => {
      setPhase(now * 0.001);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [params.orbit]);

  const positioned = miniNodes.map((n, i) => ({
    ...n,
    cx: params.orbit > 0.5 ? n.x + Math.cos(phase + i * 1.4) * 1.8 : n.x,
    cy: params.orbit > 0.5 ? n.y + Math.sin(phase * 0.9 + i * 1.7) * 2.1 : n.y,
  }));

  return (
    <div className="relative h-full w-full p-5">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <ellipse cx="50" cy="50" rx="22" ry="26" stroke="#f0ece6" strokeOpacity={params.ringOpacity} strokeWidth="0.4" fill="none" />
        <ellipse cx="50" cy="50" rx="38" ry="42" stroke="#b99dff" strokeOpacity={params.ringOpacity} strokeDasharray="2 3" strokeWidth="0.4" fill="none" />
        {positioned.flatMap((n) =>
          n.links.map((tid) => {
            const t = positioned.find((x) => x.id === tid);
            if (!t) return null;
            const lit = active === n.id || active === t.id;
            return (
              <line
                key={`${n.id}-${tid}`}
                x1={n.cx}
                y1={n.cy}
                x2={t.cx}
                y2={t.cy}
                stroke={lit ? '#b99dff' : '#f0ece6'}
                strokeOpacity={lit ? 0.85 : 0.16}
                strokeWidth={lit ? 0.7 : 0.4}
              />
            );
          }),
        )}
      </svg>

      {positioned.map((n) => {
        const isCurrent = active === n.id;
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => setActive(n.id)}
            style={{ left: `${n.cx}%`, top: `${n.cy}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 p-2 text-center"
          >
            <span
              className={`mx-auto mb-1.5 block h-2.5 w-2.5 rounded-full transition-transform ${
                isCurrent ? 'scale-125 bg-violet-300' : 'bg-platinum'
              }`}
              style={{ boxShadow: isCurrent ? `0 0 ${params.glow}px rgba(185, 157, 255, 0.95)` : 'none' }}
            />
            <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${isCurrent ? 'text-platinum' : 'text-platinum-muted'}`}>
              {n.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ReadingLinePreview({ params }: { params: Params }) {
  const sentence =
    'Good software strips away operational friction until the human behind the screen only notices clarity, speed, and quiet precision.';
  const words = sentence.split(' ');
  const litCount = Math.round(words.length * params.progress);

  return (
    <div className="flex h-full w-full items-center justify-center p-8 sm:p-12">
      <p className="max-w-2xl font-display text-2xl leading-snug text-platinum sm:text-4xl">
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

function MarqueePreview({ params }: { params: Params }) {
  const labels = ['Voice AI Systems', 'Shopify Automation', 'FastAPI & Python', 'WebGL Shaders', 'SaaS Engineering', 'Systems Thinking'];
  return (
    <div className="flex h-full w-full flex-col justify-center gap-6 overflow-hidden">
      <div className="overflow-hidden border-y border-white/[0.1] bg-obsidian-2/60 py-5">
        <div
          className="flex w-max gap-10"
          style={{
            animation: `marquee ${params.speed}s linear infinite ${params.reverse > 0.5 ? 'reverse' : 'normal'}`,
            animationPlayState: params.paused > 0.5 ? 'paused' : 'running',
          }}
        >
          {[...labels, ...labels].map((l, idx) => (
            <span key={idx} className="flex items-center gap-10 font-display text-2xl italic text-platinum sm:text-3xl">
              {l}
              <span className="font-mono text-xs not-italic text-violet-300/70">·</span>
            </span>
          ))}
        </div>
      </div>
      <p className="text-center font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Compositor-only transform loop · Duration {params.speed}s
      </p>
    </div>
  );
}

function OrbitalScrubberPreview({ params }: { params: Params }) {
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<SVGGElement>(null);
  const [autoProgress, setAutoProgress] = useState(params.progress);

  useEffect(() => {
    if (params.autoCruise < 0.5) {
      setAutoProgress(params.progress);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = ((now - start) * 0.00018) % 1;
      setAutoProgress(Math.max(0.04, p));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [params.autoCruise, params.progress]);

  const progress = params.autoCruise > 0.5 ? autoProgress : params.progress;

  useEffect(() => {
    const path = pathRef.current;
    const glow = glowRef.current;
    const ship = shipRef.current;
    if (!path || !glow || !ship) return;
    const total = path.getTotalLength();
    const len = total * progress;
    const offset = `${Math.max(0, total - len)}`;
    path.style.strokeDasharray = `${total}`;
    path.style.strokeDashoffset = offset;
    glow.style.strokeDasharray = `${total}`;
    glow.style.strokeDashoffset = offset;

    const p = path.getPointAtLength(len);
    const ahead = path.getPointAtLength(Math.min(total, len + 3));
    const behind = path.getPointAtLength(Math.max(0, len - 3));
    const deg = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
    ship.setAttribute('transform', `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) rotate(${deg.toFixed(1)})`);
  }, [progress]);

  const d = 'M 48 190 C 160 20, 265 245, 395 95 C 475 5, 560 195, 650 75';

  return (
    <div className="relative flex h-full w-full items-center justify-center p-4 sm:p-8">
      <svg viewBox="0 0 700 260" className="h-full max-h-[320px] w-full" fill="none">
        <path ref={glowRef} d={d} stroke="#b99dff" strokeOpacity={0.28} strokeWidth={params.glowWidth * 1.4} strokeLinecap="round" />
        <path ref={pathRef} d={d} stroke="#f0ece6" strokeOpacity={0.9} strokeWidth={Math.max(1.4, params.glowWidth * 0.28)} strokeLinecap="round" />
        <g ref={shipRef}>
          <path d="M -20 0 L -8 -3.5 L -11 0 L -8 3.5 Z" fill="#b99dff" fillOpacity="0.85" />
          <path d="M 14 0 L -7 -7.5 L -3.5 0 L -7 7.5 Z" fill="#f0ece6" stroke="#060609" strokeWidth="0.8" />
        </g>
      </svg>
      <p className="pointer-events-none absolute bottom-4 left-5 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim tabular-nums">
        Trail revealed strictly behind spacecraft · {Math.round(progress * 100)}%
      </p>
    </div>
  );
}

function EditorialPlatePreview({ params }: { params: Params }) {
  const aspects = ['aspect-[16/10]', 'aspect-[4/3]', 'aspect-[21/9]'];
  const ratioClass = aspects[Math.round(params.aspect)] ?? aspects[0];

  return (
    <div className="flex h-full w-full items-center justify-center p-6 sm:p-10">
      <div className={`relative w-full max-w-lg overflow-hidden border border-white/[0.1] bg-obsidian-2 ${ratioClass}`}>
        <SpaceGeometryPlate
          variant="astrolabe"
          aspectClass="h-full w-full"
          label={params.showMeta > 0.5 ? 'Plate 01 · Astrolabe' : undefined}
          caption="Generative space geometry"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `linear-gradient(to top, rgba(6, 6, 9, ${params.vignette}), transparent 62%)` }}
        />
      </div>
    </div>
  );
}

function MetricLedgerPreview({ params }: { params: Params }) {
  const cols = Math.round(params.columns);
  const sample = [
    { label: 'Voice Turn Latency', value: '665 ms' },
    { label: 'Storefront Sync', value: '99.94%' },
    { label: 'CET Percentile', value: '93 %ile' },
    { label: 'Active Shaders', value: '06 GPU' },
  ].slice(0, cols);

  const gridMap: Record<number, string> = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'sm:grid-cols-4',
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-6 sm:p-12">
      <dl className={`grid w-full max-w-3xl border-y border-white/[0.1] ${gridMap[cols] ?? 'sm:grid-cols-3'}`}>
        {sample.map((item) => (
          <div
            key={item.label}
            className={`py-6 ${params.dividers > 0.5 ? 'sm:border-l sm:border-white/[0.09] sm:px-6 sm:first:border-l-0 sm:first:pl-0' : 'sm:pr-6'}`}
          >
            <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">{item.label}</dt>
            <dd className="mt-2 font-display text-3xl tabular-nums text-platinum">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function LabComponentPreview({ id, params }: { id: string; params: Params }) {
  switch (id) {
    case 'spotlight-card':
      return <SpotlightPreview params={params} />;
    case 'magnetic-button':
      return <MagneticPreview params={params} />;
    case 'constellation-linker':
      return <ConstellationPreview params={params} />;
    case 'reading-line':
      return <ReadingLinePreview params={params} />;
    case 'kinetic-marquee':
      return <MarqueePreview params={params} />;
    case 'orbital-scrubber':
      return <OrbitalScrubberPreview params={params} />;
    case 'editorial-plate':
      return <EditorialPlatePreview params={params} />;
    case 'metric-ledger':
      return <MetricLedgerPreview params={params} />;
    default:
      return null;
  }
}
