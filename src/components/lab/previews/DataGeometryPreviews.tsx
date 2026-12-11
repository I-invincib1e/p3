import { useEffect, useState, type MouseEvent } from 'react';
import type { Params } from '@/gfx/lab/types';
import { createLoop, resolvePriorityFpsCap } from '@/lib/loop';
import { useReducedMotion } from '@/lib/motion';

/* ========================= DATA DISPLAY (3) ========================= */

export function MetricLedgerPreview({ params }: { params: Params }) {
  const cols = Math.round(params.columns);
  const sample = [
    { label: 'Voice Turn Latency', value: '665 ms', delta: '-38% p95' },
    { label: 'Storefront Sync', value: '99.94%', delta: '+0.4% SLA' },
    { label: 'CET Percentile', value: '93 %ile', delta: 'BAMU MCA' },
    { label: 'Lab Modules', value: '67 Live', delta: '9 categories' },
  ].slice(0, cols);

  const gridMap: Record<number, string> = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'sm:grid-cols-4',
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-8 sm:p-12">
      <dl className={`grid w-full max-w-3xl border-y border-white/[0.11] ${gridMap[cols] ?? 'sm:grid-cols-3'}`}>
        {sample.map((item) => (
          <div
            key={item.label}
            className={`py-6 ${
              params.dividers > 0.5 ? 'sm:border-l sm:border-white/[0.09] sm:px-6 sm:first:border-l-0 sm:first:pl-0' : 'sm:pr-6'
            }`}
          >
            <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">{item.label}</dt>
            <dd className="mt-2 font-display text-3xl tabular-nums text-platinum">{item.value}</dd>
            {params.deltas > 0.5 && (
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-violet-200/80">{item.delta}</p>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}

const PIPELINE_STAGES = [
  { name: 'ASR Stream', ms: 145, share: 22, detail: 'Deepgram bidirectional audio ingress' },
  { name: 'LLM Reason', ms: 260, share: 39, detail: 'Intent routing & guardrailed token stream' },
  { name: 'Tool Hook', ms: 140, share: 21, detail: 'CRM lookup & webhook dispatch' },
  { name: 'TTS Audio', ms: 120, share: 18, detail: 'Chunked neural voice synthesis' },
];

export function PipelineStageBarPreview({ params }: { params: Params }) {
  const [active, setActive] = useState(Math.round(params.activeStage));

  useEffect(() => {
    setActive(Math.round(params.activeStage));
  }, [params.activeStage]);

  useEffect(() => {
    if (params.autoCycle < 0.5) return;
    const id = window.setInterval(() => {
      setActive((s) => (s + 1) % PIPELINE_STAGES.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [params.autoCycle]);

  const current = PIPELINE_STAGES[active] ?? PIPELINE_STAGES[0];

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="w-full max-w-xl border border-white/[0.11] bg-obsidian-2/95 p-7">
        <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
          <span className="text-violet-200">End-to-End Turn Budget</span>
          <span className="tabular-nums text-platinum">665 ms total</span>
        </div>

        <div className="mt-5 flex h-3 w-full gap-1">
          {PIPELINE_STAGES.map((stage, i) => (
            <button
              key={stage.name}
              type="button"
              onClick={() => setActive(i)}
              style={{ width: `${stage.share}%` }}
              className={`h-full transition-colors duration-300 ${
                active === i ? 'bg-violet-300' : 'bg-white/[0.14] hover:bg-white/[0.26]'
              }`}
              aria-label={`Inspect ${stage.name}`}
            />
          ))}
        </div>

        <div className="mt-5 grid grid-cols-4 gap-3 border-t border-white/[0.08] pt-4">
          {PIPELINE_STAGES.map((stage, i) => (
            <button
              key={stage.name}
              type="button"
              onClick={() => setActive(i)}
              className={`text-left transition-colors ${active === i ? 'text-platinum' : 'text-platinum-dim hover:text-platinum-muted'}`}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.16em]">{stage.name}</p>
              {params.showMs > 0.5 && (
                <p className="mt-1 font-mono text-sm tabular-nums">{stage.ms} ms</p>
              )}
            </button>
          ))}
        </div>

        <p className="mt-4 border-t border-white/[0.07] pt-3 text-xs text-platinum-muted">
          <span className="font-mono uppercase tracking-[0.16em] text-violet-200">{current.name}:</span> {current.detail}
        </p>
      </div>
    </div>
  );
}

const SPARK_SERIES = [42, 48, 45, 59, 64, 58, 72, 69, 77, 84, 79, 91, 88, 95, 92, 98, 94, 102, 99, 106, 104, 110, 107, 114];

function buildSmoothPath(pts: { x: number; y: number }[], smooth: boolean) {
  if (!smooth || pts.length < 3) {
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const mx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` Q ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}, ${mx} ${((p0.y + p1.y) / 2).toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export function SparklineTelemetryPreview({ params }: { params: Params }) {
  const data = SPARK_SERIES.slice(0, Math.round(params.points));
  const [hoverIdx, setHoverIdx] = useState(data.length - 1);
  const safeIdx = Math.min(hoverIdx, data.length - 1);

  const w = 480;
  const h = 150;
  const minVal = Math.min(...data) - 8;
  const maxVal = Math.max(...data) + 8;

  const pts = data.map((val, i) => ({
    x: (i / Math.max(1, data.length - 1)) * w,
    y: h - ((val - minVal) / (maxVal - minVal)) * (h - 24) - 12,
    val,
  }));

  const line = buildSmoothPath(pts, params.smooth > 0.5);
  const active = pts[safeIdx] ?? pts[pts.length - 1];

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    setHoverIdx(Math.round(ratio * (pts.length - 1)));
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="w-full max-w-lg border border-white/[0.11] bg-obsidian-2/95 p-7">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">API Throughput</p>
            <p className="mt-1 font-mono text-[10px] tabular-nums uppercase tracking-[0.18em] text-violet-200/80">
              Sample #{String(safeIdx + 1).padStart(2, '0')} / {data.length}
            </p>
          </div>
          <p className="font-display text-3xl tabular-nums text-platinum">{active.val}.4 req/s</p>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} onMouseMove={onMove} className="mt-5 h-40 w-full cursor-crosshair overflow-visible">
          <defs>
            <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b99dff" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#b99dff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {params.fill > 0.5 && <path d={`${line} L ${w} ${h} L 0 ${h} Z`} fill="url(#spark-fill)" />}
          <path d={line} fill="none" stroke="#c4b5fd" strokeWidth="1.9" />
          <line x1={active.x} y1={0} x2={active.x} y2={h} stroke="rgba(240,236,230,0.22)" strokeDasharray="3 3" />
          <circle cx={active.x} cy={active.y} r="4.5" fill="#f0ece6" stroke="#b99dff" strokeWidth="2" />
        </svg>

        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
          Hover chart to scrub nearest telemetry point
        </p>
      </div>
    </div>
  );
}

/* ========================= SPACE GEOMETRY (4) ========================= */

export function SiderealAstrolabePreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const [pointerAngle, setPointerAngle] = useState(32);
  const [spinDeg, setSpinDeg] = useState(0);

  useEffect(() => {
    if (params.speed <= 0 || reducedMotion) return;
    let deg = 0;
    const loop = createLoop(
      (_, dt) => {
        deg = (deg + dt * 15 * params.speed) % 360;
        setSpinDeg(deg);
      },
      {
        id: 'lab-preview-astrolabe',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [params.speed, reducedMotion]);

  const tickCount = Math.round(params.ticks);
  const ticks = Array.from({ length: tickCount }, (_, i) => i * (360 / tickCount));

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    if (params.trackPointer < 0.5) return;
    const r = e.currentTarget.getBoundingClientRect();
    const deg = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    setPointerAngle(deg);
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6">
      <svg viewBox="0 0 400 400" onMouseMove={onMove} className="h-[340px] w-[340px] cursor-crosshair sm:h-[380px] sm:w-[380px]">
        <circle cx="200" cy="200" r="164" fill="none" stroke="rgba(240,236,230,0.16)" strokeWidth="1" />
        <circle cx="200" cy="200" r="144" fill="none" stroke="rgba(240,236,230,0.08)" strokeWidth="1" />

        {ticks.map((deg, idx) => (
          <line
            key={deg}
            x1="200"
            y1={idx % 6 === 0 ? 36 : 44}
            x2="200"
            y2="54"
            stroke={idx % 6 === 0 ? '#f0ece6' : 'rgba(240,236,230,0.34)'}
            strokeWidth={idx % 6 === 0 ? 1.2 : 0.7}
            transform={`rotate(${deg} 200 200)`}
          />
        ))}

        {/* Counter-rotating ecliptic rete */}
        <g transform={`rotate(${spinDeg.toFixed(2)} 200 200)`}>
          <circle cx="200" cy="182" r="106" fill="none" stroke="rgba(185,157,255,0.45)" strokeWidth="1" />
          <circle cx="200" cy="182" r="88" fill="none" stroke="rgba(185,157,255,0.22)" strokeDasharray="3 5" strokeWidth="0.8" />
          <circle cx="200" cy="76" r="3" fill="#c4b5fd" />
        </g>

        <g transform={`rotate(${(-spinDeg * 0.6).toFixed(2)} 200 200)`}>
          <ellipse cx="200" cy="200" rx="130" ry="62" fill="none" stroke="rgba(240,236,230,0.14)" strokeWidth="0.9" />
        </g>

        {/* Pointer-linked declination alidade */}
        <g transform={`rotate(${pointerAngle.toFixed(1)} 200 200)`}>
          <line x1="56" y1="200" x2="344" y2="200" stroke="#c4b5fd" strokeOpacity="0.85" strokeWidth="1.1" />
          <circle cx="344" cy="200" r="4" fill="#f0ece6" />
          <circle cx="56" cy="200" r="2.5" fill="#c4b5fd" />
        </g>

        <circle cx="200" cy="200" r="6" fill="#060609" stroke="#f0ece6" strokeWidth="1.5" />
      </svg>
      <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Bearing {((pointerAngle + 360) % 360).toFixed(1)}° · {tickCount} azimuth graduations
      </p>
    </div>
  );
}

function lissajousPoints(fx: number, fy: number, phase: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 180; i++) {
    const t = (i / 180) * Math.PI * 2;
    const x = 260 + Math.sin(fx * t + phase) * 205;
    const y = 160 + Math.sin(fy * t) * 122;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export function HarmonicWaveguidePreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (params.speed <= 0 || reducedMotion) return;
    let elapsed = 0;
    const loop = createLoop(
      (_, dt) => {
        elapsed += dt * 0.7 * params.speed;
        setPhase(elapsed);
      },
      {
        id: 'lab-preview-waveguide',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [params.speed, reducedMotion]);

  const ribbons = Math.round(params.ribbons);
  const fx = Math.round(params.freqX);
  const fy = Math.round(params.freqY);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6">
      <svg viewBox="0 0 520 320" className="h-full max-h-[360px] w-full max-w-2xl">
        <line x1="20" y1="160" x2="500" y2="160" stroke="rgba(255,255,255,0.06)" />
        <line x1="260" y1="16" x2="260" y2="304" stroke="rgba(255,255,255,0.06)" />
        {Array.from({ length: ribbons }, (_, i) => (
          <polyline
            key={i}
            points={lissajousPoints(fx, fy, phase + i * 0.22)}
            fill="none"
            stroke={i === 0 ? '#f0ece6' : '#c4b5fd'}
            strokeOpacity={Math.max(0.14, 0.88 - i * 0.09)}
            strokeWidth={i === 0 ? 1.5 : 0.9}
          />
        ))}
      </svg>
      <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Harmonic ratio {fx}:{fy} · {ribbons} coupled phase ribbons
      </p>
    </div>
  );
}

export function PulsarLatticePreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    let elapsed = 0;
    const loop = createLoop(
      (_, dt) => {
        elapsed = (elapsed + dt * 0.5) % 1;
        setPulse(elapsed);
      },
      {
        id: 'lab-preview-pulsar',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion]);

  const count = Math.round(params.gridLines);
  const warp = params.warp;
  const project = (u: number, v: number) => {
    const dx = u - 0.5;
    const dy = v - 0.5;
    const d = Math.hypot(dx, dy);
    const dip = Math.exp(-d * d * 11) * 74 * warp;
    return [44 + u * 432, 46 + v * 204 + dip];
  };

  const rows = Array.from({ length: count }, (_, r) => {
    const v = r / (count - 1);
    return Array.from({ length: 30 }, (_, c) => project(c / 29, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  });
  const cols = Array.from({ length: count }, (_, c) => {
    const u = c / (count - 1);
    return Array.from({ length: 24 }, (_, r) => project(u, r / 23).map((n) => n.toFixed(1)).join(',')).join(' ');
  });

  const wellY = 148 + 70 * warp;
  const ringCount = Math.round(params.rings);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6">
      <svg viewBox="0 0 520 340" className="h-full max-h-[370px] w-full max-w-2xl">
        {rows.map((pts, i) => (
          <polyline key={`r-${i}`} points={pts} fill="none" stroke="#f0ece6" strokeOpacity="0.18" strokeWidth="0.85" />
        ))}
        {cols.map((pts, i) => (
          <polyline key={`c-${i}`} points={pts} fill="none" stroke="#c4b5fd" strokeOpacity="0.16" strokeWidth="0.8" />
        ))}
        {Array.from({ length: ringCount }, (_, i) => {
          const frac = (i / ringCount + pulse) % 1;
          return (
            <ellipse
              key={i}
              cx="260"
              cy={wellY}
              rx={16 + frac * 175}
              ry={6 + frac * 54}
              fill="none"
              stroke="#c4b5fd"
              strokeOpacity={(1 - frac) * 0.72}
              strokeWidth="1.1"
            />
          );
        })}
        <circle cx="260" cy={wellY} r="4.5" fill="#f0ece6" />
      </svg>
      <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Gravitational curvature {Math.round(warp * 100)}% · {count}×{count} mesh
      </p>
    </div>
  );
}

const ORRERY_BODIES = [
  { name: 'MER', r: 36, speed: 2.7, color: '#cfc7be', size: 3 },
  { name: 'VEN', r: 58, speed: 1.75, color: '#e8c488', size: 4 },
  { name: 'EAR', r: 84, speed: 1.15, color: '#78b9ff', size: 4.5 },
  { name: 'MAR', r: 110, speed: 0.78, color: '#e07b54', size: 3.6 },
  { name: 'JUP', r: 142, speed: 0.42, color: '#d8b48e', size: 6.5 },
  { name: 'SAT', r: 168, speed: 0.28, color: '#ead4a2', size: 5.5 },
];

export function EphemerisOrreryPreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const [t, setT] = useState(0);

  useEffect(() => {
    if (reducedMotion || params.timeScale <= 0) return;
    let elapsed = 0;
    const loop = createLoop(
      (_, dt) => {
        elapsed += dt * 0.55 * params.timeScale;
        setT(elapsed);
      },
      {
        id: 'lab-preview-orrery',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [params.timeScale, reducedMotion]);

  const coords = ORRERY_BODIES.map((b, i) => ({
    ...b,
    x: 200 + Math.cos(t * b.speed + i * 1.15) * b.r,
    y: 200 + Math.sin(t * b.speed + i * 1.15) * b.r,
  }));

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6">
      <svg viewBox="0 0 400 400" className="h-[340px] w-[340px] sm:h-[380px] sm:w-[380px]">
        <defs>
          <radialGradient id="orrery-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4d6" />
            <stop offset="55%" stopColor="#ffae42" />
            <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="200" cy="200" r="24" fill="url(#orrery-sun)" opacity="0.6" />
        <circle cx="200" cy="200" r="9.5" fill="#ffd28a" />

        {coords.map((p, i) => (
          <g key={p.name}>
            <circle cx="200" cy="200" r={p.r} fill="none" stroke="rgba(240,236,230,0.12)" strokeWidth="0.9" />
            {params.conjunctions > 0.5 && i > 0 && (
              <line
                x1={coords[i - 1].x}
                y1={coords[i - 1].y}
                x2={p.x}
                y2={p.y}
                stroke="#c4b5fd"
                strokeOpacity="0.32"
                strokeDasharray="2 3"
                strokeWidth="0.9"
              />
            )}
            <circle cx={p.x} cy={p.y} r={p.size} fill={p.color} />
            {params.labels > 0.5 && (
              <text
                x={p.x + p.size + 5}
                y={p.y + 3}
                fill="rgba(240,236,230,0.7)"
                fontSize="8.5"
                fontFamily="monospace"
                letterSpacing="0.12em"
              >
                {p.name}
              </text>
            )}
          </g>
        ))}
      </svg>
      <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Keplerian relative periods · {params.timeScale.toFixed(1)}× speed
      </p>
    </div>
  );
}
