import { useEffect, useRef, useState } from 'react';
import type { Params } from '@/gfx/lab/types';
import { createLoop, resolvePriorityFpsCap, type Loop } from '@/lib/loop';
import { lambdaFromDecay60 } from '@/lib/damping';
import { useReducedMotion } from '@/lib/motion';
import { observeResize } from '@/lib/safeResizeObserver';

const REPULSOR_DAMP_LAMBDA = lambdaFromDecay60(0.78);

export function AuroraMeshPreview({ params }: { params: Params }) {
  const showOverlay = (params.heroOverlay ?? 1) > 0.5;
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#050508]">
      <style>{`
        @keyframes auroraDriftA {
          0% { transform: translate(-4%, -3%) scale(1); }
          100% { transform: translate(5%, 4%) scale(1.08); }
        }
      `}</style>
      <div
        className="pointer-events-none absolute -inset-[20%] blur-[72px] will-change-transform"
        style={{
          opacity: params.luminance,
          animation: `auroraDriftA ${params.speed}s ease-in-out infinite alternate`,
          backgroundImage: [
            `radial-gradient(${Math.round(params.spread * 68)}% ${Math.round(params.spread * 54)}% at 24% 30%, rgba(168, 139, 250, 0.72), transparent 72%)`,
            `radial-gradient(${Math.round(params.spread * 58)}% ${Math.round(params.spread * 50)}% at 78% 28%, rgba(240, 236, 230, 0.42), transparent 70%)`,
            `radial-gradient(${Math.round(params.spread * 62)}% ${Math.round(params.spread * 52)}% at 52% 82%, rgba(125, 211, 252, 0.36), transparent 72%)`,
          ].join(', '),
        }}
      />
      {params.grain > 0.5 && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 0.5px, transparent 0.5px)',
            backgroundSize: '4px 4px',
          }}
        />
      )}
      {showOverlay && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 sm:p-10">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
            <span className="text-platinum">Invi · Helios</span>
            <span>Zero-WebGL Site Backdrop</span>
          </div>
          <div className="my-auto max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-violet-200/85">
              Full-Viewport Atmospheric Field
            </p>
            <h3 className="mt-3 font-display text-4xl leading-[0.98] text-platinum sm:text-5xl">
              Aurora <em className="italic text-platinum-muted">Mesh Field</em>
            </h3>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-platinum-muted sm:text-sm">
              Compositor-only fixed site backdrop designed to sit behind an entire portfolio or Hero section with near-zero GPU overhead.
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">
            <span>fixed inset-0 -z-10</span>
            <span>CPU-safe fallback layer</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function OrbitalScrubberPreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<SVGGElement>(null);
  const [autoProgress, setAutoProgress] = useState(params.progress);

  useEffect(() => {
    if (params.autoCruise < 0.5 || reducedMotion) {
      setAutoProgress(params.progress);
      return;
    }
    let elapsed = 0;
    const loop = createLoop(
      (_, dt) => {
        elapsed += dt;
        const p = (elapsed * 0.18) % 1;
        setAutoProgress(Math.max(0.04, p));
      },
      {
        id: 'lab-preview-orbital-scrubber',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [params.autoCruise, params.progress, reducedMotion]);

  const progress = params.autoCruise > 0.5 && !reducedMotion ? autoProgress : params.progress;
  const amp = Math.round(115 * (params.curvature ?? 0.75));
  const d = `M 48 165 C 160 ${165 - amp}, 270 ${165 + amp}, 395 110 C 485 ${110 - Math.round(amp * 0.72)}, 565 ${145 + Math.round(amp * 0.52)}, 652 78`;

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
  }, [progress, d]);

  return (
    <div className="relative flex h-full w-full items-center justify-center p-6 sm:p-10">
      <svg viewBox="0 0 700 280" className="h-full max-h-[340px] w-full" fill="none">
        <path d={d} stroke="#ffffff" strokeOpacity={0.07} strokeDasharray="4 6" strokeWidth="1" />
        <path ref={glowRef} d={d} stroke="#b99dff" strokeOpacity={0.3} strokeWidth={params.glowWidth * 1.4} strokeLinecap="round" />
        <path ref={pathRef} d={d} stroke="#f0ece6" strokeOpacity={0.92} strokeWidth={Math.max(1.4, params.glowWidth * 0.28)} strokeLinecap="round" />
        <g ref={shipRef}>
          <path d="M -20 0 L -8 -3.5 L -11 0 L -8 3.5 Z" fill="#b99dff" fillOpacity="0.88" />
          <path d="M 14 0 L -7 -7.5 L -3.5 0 L -7 7.5 Z" fill="#f0ece6" stroke="#060609" strokeWidth="0.8" />
        </g>
      </svg>
      <p className="pointer-events-none absolute bottom-4 left-5 font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Tangent-aligned SVG probe · {Math.round(progress * 100)}%
      </p>
    </div>
  );
}

export function RepulsorGridPreview({ params }: { params: Params }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    loopRef.current?.wake();
  }, [params]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    type Dot = { bx: number; by: number; x: number; y: number; vx: number; vy: number };
    let dots: Dot[] = [];
    const pointer = { x: -999, y: -999, active: false };
    let lastSpacing = 0;
    let loop: Loop | null = null;

    const rebuild = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, canvas.clientWidth);
      const h = Math.max(200, canvas.clientHeight);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spacing = Math.max(16, Math.round(paramsRef.current.density));
      lastSpacing = spacing;
      dots = [];
      for (let y = spacing; y < h - spacing * 0.5; y += spacing) {
        for (let x = spacing; x < w - spacing * 0.5; x += spacing) {
          dots.push({ bx: x, by: y, x, y, vx: 0, vy: 0 });
        }
      }
      if (loop?.getState() === 'idle') loop.stepOnce();
      else loop?.wake();
    };
    rebuild();

    const unobserve = observeResize(canvas, rebuild);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
      loop?.wake();
    };
    const onLeave = () => {
      pointer.x = -999;
      pointer.y = -999;
      pointer.active = false;
      loop?.wake();
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    loop = createLoop(
      (_, dt) => {
        const p = paramsRef.current;
        if (Math.round(p.density) !== lastSpacing) rebuild();

        const radius = p.radius;
        const strength = p.attract > 0.5 ? -p.strength : p.strength;
        const stepScale = Math.min(dt * 60, 2);
        const dampMul = Math.exp(-REPULSOR_DAMP_LAMBDA * dt);
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

        let moving = false;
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
          d.vx = (d.vx + (tx - d.x) * 0.14 * stepScale) * dampMul;
          d.vy = (d.vy + (ty - d.y) * 0.14 * stepScale) * dampMul;
          d.x += d.vx * stepScale;
          d.y += d.vy * stepScale;

          if (Math.abs(d.x - tx) > 0.05 || Math.abs(d.y - ty) > 0.05 || Math.abs(d.vx) > 0.05 || Math.abs(d.vy) > 0.05) {
            moving = true;
          } else {
            d.x = tx;
            d.y = ty;
            d.vx = 0;
            d.vy = 0;
          }

          ctx.fillStyle = heat > 0.04 ? `rgba(185, 157, 255, ${(0.35 + heat * 0.65).toFixed(2)})` : 'rgba(240, 236, 230, 0.25)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, 1.5 + heat * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        return moving || pointer.active;
      },
      {
        id: 'lab-preview-repulsor-grid',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(60, 'preview'),
      },
    );
    loopRef.current = loop;
    loop.stepOnce();
    loop.start();

    return () => {
      loop?.stop();
      loopRef.current = null;
      unobserve();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="h-full w-full block cursor-crosshair" />
      <p className="pointer-events-none absolute bottom-4 left-5 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        Sweep cursor across field · {params.attract > 0.5 ? 'Gravity attract' : 'Magnetic repel'}
      </p>
    </div>
  );
}

export function ConstellationPreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const miniNodes = [
    { id: 'voice', label: 'Voice AI', x: 24, y: 36, links: ['api', 'ops'] },
    { id: 'api', label: 'REST / Webhooks', x: 54, y: 24, links: ['voice', 'saas', 'ops'] },
    { id: 'ops', label: 'Automation', x: 46, y: 74, links: ['voice', 'api', 'saas'] },
    { id: 'saas', label: 'SaaS Platform', x: 78, y: 48, links: ['api', 'ops'] },
  ];
  const [active, setActive] = useState('voice');
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (params.orbit < 0.5 || reducedMotion) return;
    let elapsed = 0;
    const loop = createLoop(
      (_, dt) => {
        elapsed += dt;
        setPhase(elapsed);
      },
      {
        id: 'lab-preview-constellation',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [params.orbit, reducedMotion]);

  const positioned = miniNodes.map((n, i) => ({
    ...n,
    cx: params.orbit > 0.5 && !reducedMotion ? n.x + Math.cos(phase + i * 1.4) * 1.8 : n.x,
    cy: params.orbit > 0.5 && !reducedMotion ? n.y + Math.sin(phase * 0.9 + i * 1.7) * 2.1 : n.y,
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

export function MarqueePreview({ params }: { params: Params }) {
  const labels = ['Voice AI Systems', 'Shopify Automation', 'FastAPI & Python', 'WebGL Shaders', 'SaaS Engineering', 'Systems Thinking'];
  return (
    <div className="flex h-full w-full flex-col justify-center gap-6 overflow-hidden">
      <div className="group overflow-hidden border-y border-white/[0.1] bg-obsidian-2/60 py-5">
        <div
          className="flex w-max gap-10 group-hover:[animation-play-state:paused]"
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
        Hover ribbon to brake · Compositor transform loop ({params.speed}s)
      </p>
    </div>
  );
}

function buildHarmonicPath(phase: number, harmonics: number, amp: number) {
  const pts = 72;
  const coords: string[] = [];
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const r =
      94 +
      Math.sin(a * harmonics + phase) * amp +
      Math.cos(a * Math.max(1, harmonics - 1) - phase * 1.35) * (amp * 0.48);
    coords.push(`${(160 + Math.cos(a) * r).toFixed(1)},${(160 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M ${coords.join(' L ')} Z`;
}

export function HarmonicBlobPreview({ params }: { params: Params }) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (reducedMotion || params.speed <= 0) return;
    let elapsed = 0;
    const loop = createLoop(
      (_, dt) => {
        elapsed += dt * 1.2 * params.speed;
        setPhase(elapsed);
      },
      {
        id: 'lab-preview-harmonic-blob',
        kind: 'preview',
        priority: 'preview',
        fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
      },
    );
    loop.start();
    return () => loop.stop();
  }, [params.speed, reducedMotion]);

  const outer = buildHarmonicPath(phase, Math.round(params.harmonics), params.amplitude);
  const inner = buildHarmonicPath(-phase * 0.85, Math.max(2, Math.round(params.harmonics) - 1), params.amplitude * 0.65);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6">
      <svg viewBox="0 0 320 320" className="h-72 w-72 sm:h-80 sm:w-80">
        <defs>
          <radialGradient id="lab-blob-grad" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#d8c8ff" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#6d56c4" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#1b1538" stopOpacity="0.12" />
          </radialGradient>
        </defs>
        <path d={outer} fill={params.wireframe > 0.5 ? 'none' : 'url(#lab-blob-grad)'} stroke="#c4b5fd" strokeWidth="1.4" />
        <path d={inner} fill="none" stroke="#f0ece6" strokeOpacity="0.45" strokeDasharray="3 4" strokeWidth="1" />
      </svg>
      <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum-dim">
        Fourier Order {Math.round(params.harmonics)} · Amplitude {params.amplitude}px
      </p>
    </div>
  );
}
