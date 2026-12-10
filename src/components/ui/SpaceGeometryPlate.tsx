import { useInView } from '@/lib/useInView';
import { useReducedMotion } from '@/lib/motion';

export type SpaceGeometryVariant = 'astrolabe' | 'harmonics' | 'pulsar';

const ticks72 = Array.from({ length: 72 }, (_, i) => {
  const angle = (i * 5 * Math.PI) / 180;
  const major = i % 6 === 0;
  const r1 = major ? 124 : 130;
  const r2 = 136;
  return {
    x1: 200 + Math.cos(angle) * r1,
    y1: 150 + Math.sin(angle) * r1,
    x2: 200 + Math.cos(angle) * r2,
    y2: 150 + Math.sin(angle) * r2,
    major,
  };
});

const harmonicCurves = Array.from({ length: 7 }, (_, row) => {
  const pts: string[] = [];
  const amp = 20 + row * 7.5;
  const phase = row * 0.52;
  const freq = 1.65 + row * 0.14;
  for (let i = 0; i <= 64; i++) {
    const x = 18 + (i / 64) * 364;
    const t = (i / 64) * Math.PI * 2;
    const env = Math.sin((i / 64) * Math.PI);
    const y = 150 + Math.sin(t * freq + phase) * amp * (0.25 + 0.75 * env);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return { d: pts.join(' '), opacity: 0.14 + (row === 3 ? 0.44 : row * 0.045), violet: row === 3 || row === 5 };
});

const fieldStars = Array.from({ length: 34 }, (_, i) => {
  const s1 = Math.sin(i * 19.19 + 0.7) * 43758.5453;
  const s2 = Math.sin(i * 91.73 + 2.3) * 24634.6345;
  return {
    x: 16 + (s1 - Math.floor(s1)) * 368,
    y: 16 + (s2 - Math.floor(s2)) * 268,
    r: 0.55 + (i % 3) * 0.38,
    o: 0.18 + (i % 5) * 0.1,
  };
});

function AstrolabeSvg({ animate }: { animate: boolean }) {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden>
      <defs>
        <radialGradient id="astro-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#b99dff" stopOpacity="0.18" />
          <stop offset="52%" stopColor="#e8b36d" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#060609" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="300" fill="#08070d" />
      <rect width="400" height="300" fill="url(#astro-glow)" />

      {fieldStars.map((st, idx) => (
        <circle key={idx} cx={st.x} cy={st.y} r={st.r} fill="#f0ece6" fillOpacity={st.o} />
      ))}

      {/* Celestial coordinate axes */}
      <line x1="28" y1="150" x2="372" y2="150" stroke="#f0ece6" strokeOpacity="0.09" strokeWidth="0.7" />
      <line x1="200" y1="12" x2="200" y2="288" stroke="#f0ece6" strokeOpacity="0.09" strokeWidth="0.7" />

      {/* Outer degree dial */}
      <circle cx="200" cy="150" r="136" stroke="#f0ece6" strokeOpacity="0.16" strokeWidth="0.8" />
      <circle cx="200" cy="150" r="118" stroke="#f0ece6" strokeOpacity="0.08" strokeWidth="0.6" strokeDasharray="2 4" />
      {ticks72.map((t, idx) => (
        <line
          key={idx}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.major ? '#f0ece6' : '#b99dff'}
          strokeOpacity={t.major ? 0.42 : 0.18}
          strokeWidth={t.major ? 0.9 : 0.55}
        />
      ))}

      {/* Slowly rotating astrolabe rete */}
      <g
        style={{
          transformOrigin: '200px 150px',
          animation: 'planet-spin 96s linear infinite',
          animationPlayState: animate ? 'running' : 'paused',
        }}
      >
        <ellipse cx="200" cy="150" rx="102" ry="54" transform="rotate(-24 200 150)" stroke="#b99dff" strokeOpacity="0.46" strokeWidth="0.9" />
        <ellipse cx="200" cy="150" rx="84" ry="84" stroke="#f0ece6" strokeOpacity="0.24" strokeWidth="0.75" strokeDasharray="6 6" />
        <circle cx="200" cy="150" r="46" stroke="#e8b36d" strokeOpacity="0.42" strokeWidth="0.85" />
        <line x1="112" y1="98" x2="288" y2="202" stroke="#f0ece6" strokeOpacity="0.22" strokeWidth="0.75" />
        <circle cx="288" cy="202" r="3" fill="#e8b36d" />
        <circle cx="112" cy="98" r="2.2" fill="#b99dff" />
      </g>

      {/* Counter-rotating inner vernier */}
      <g
        style={{
          transformOrigin: '200px 150px',
          animation: 'planet-spin-reverse 64s linear infinite',
          animationPlayState: animate ? 'running' : 'paused',
        }}
      >
        <ellipse cx="200" cy="150" rx="68" ry="26" transform="rotate(32 200 150)" stroke="#f0ece6" strokeOpacity="0.34" strokeWidth="0.8" />
        <circle cx="256" cy="184" r="2.4" fill="#f0ece6" />
      </g>

      {/* Core singularity reticle */}
      <circle cx="200" cy="150" r="14" stroke="#b99dff" strokeOpacity="0.55" strokeWidth="0.8" />
      <circle cx="200" cy="150" r="3.2" fill="#f0ece6" />
    </svg>
  );
}

function HarmonicsSvg({ animate }: { animate: boolean }) {
  const meridians = [52, 110, 168, 232, 290, 348];
  const nodes = [
    { x: 110, y: 122, color: '#8cbef2' },
    { x: 168, y: 171, color: '#f0ece6' },
    { x: 232, y: 114, color: '#b99dff' },
    { x: 290, y: 168, color: '#e8b36d' },
  ];

  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden>
      <defs>
        <radialGradient id="harm-glow" cx="56%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#8cbef2" stopOpacity="0.18" />
          <stop offset="55%" stopColor="#b99dff" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#060609" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="300" fill="#08080e" />
      <rect width="400" height="300" fill="url(#harm-glow)" />

      {fieldStars.slice(0, 22).map((st, idx) => (
        <circle key={idx} cx={st.x} cy={st.y} r={st.r} fill="#f0ece6" fillOpacity={st.o * 0.85} />
      ))}

      {/* Precision meridian grid */}
      {meridians.map((x) => (
        <line key={x} x1={x} y1="22" x2={x} y2="278" stroke="#f0ece6" strokeOpacity="0.065" strokeWidth="0.7" />
      ))}
      <line x1="18" y1="150" x2="382" y2="150" stroke="#f0ece6" strokeOpacity="0.14" strokeWidth="0.7" strokeDasharray="3 5" />

      {/* Rotating orbital backdrop ring */}
      <g
        style={{
          transformOrigin: '200px 150px',
          animation: 'planet-spin 110s linear infinite',
          animationPlayState: animate ? 'running' : 'paused',
        }}
      >
        <circle cx="200" cy="150" r="108" stroke="#8cbef2" strokeOpacity="0.16" strokeWidth="0.8" strokeDasharray="10 8" />
        <ellipse cx="200" cy="150" rx="142" ry="62" transform="rotate(-14 200 150)" stroke="#b99dff" strokeOpacity="0.2" strokeWidth="0.75" />
      </g>

      {/* Multi-orbit harmonic phase curves */}
      {harmonicCurves.map((c, idx) => (
        <path
          key={idx}
          d={c.d}
          stroke={c.violet ? '#b99dff' : '#f0ece6'}
          strokeOpacity={c.opacity}
          strokeWidth={idx === 3 ? 1.35 : 0.75}
        />
      ))}

      {/* Coupled telemetry nodes */}
      {nodes.map((n, idx) => (
        <g key={idx}>
          <circle cx={n.x} cy={n.y} r="9" stroke={n.color} strokeOpacity="0.32" strokeWidth="0.75" />
          <circle cx={n.x} cy={n.y} r="2.8" fill={n.color} />
        </g>
      ))}
    </svg>
  );
}

function PulsarSvg({ animate }: { animate: boolean }) {
  const rings = [24, 46, 72, 102, 136, 174];
  const rays = Array.from({ length: 12 }, (_, i) => {
    const rad = (i * 30 * Math.PI) / 180;
    return {
      x1: 200 + Math.cos(rad) * 24,
      y1: 146 + Math.sin(rad) * 24,
      x2: 200 + Math.cos(rad) * 185,
      y2: 146 + Math.sin(rad) * 185,
      accent: i % 3 === 0,
    };
  });

  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden>
      <defs>
        <radialGradient id="pulsar-glow" cx="50%" cy="49%" r="58%">
          <stop offset="0%" stopColor="#8d9bf0" stopOpacity="0.26" />
          <stop offset="48%" stopColor="#b99dff" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#060609" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="300" fill="#07070d" />
      <rect width="400" height="300" fill="url(#pulsar-glow)" />

      {fieldStars.map((st, idx) => (
        <circle key={idx} cx={st.x} cy={st.y} r={st.r} fill="#f0ece6" fillOpacity={st.o} />
      ))}

      {/* Perspective horizon coordinate lattice */}
      {rays.map((r, idx) => (
        <line
          key={idx}
          x1={r.x1}
          y1={r.y1}
          x2={r.x2}
          y2={r.y2}
          stroke={r.accent ? '#b99dff' : '#f0ece6'}
          strokeOpacity={r.accent ? 0.18 : 0.07}
          strokeWidth={r.accent ? 0.85 : 0.6}
        />
      ))}

      {/* Concentric gravitational field contours */}
      {rings.map((r, idx) => (
        <circle
          key={r}
          cx="200"
          cy="146"
          r={r}
          stroke={idx % 2 === 0 ? '#f0ece6' : '#8d9bf0'}
          strokeOpacity={0.34 - idx * 0.04}
          strokeWidth={idx === 0 ? 1.1 : 0.75}
          strokeDasharray={idx === 2 || idx === 4 ? '4 6' : undefined}
        />
      ))}

      {/* Slowly sweeping pulsar beacon orbital */}
      <g
        style={{
          transformOrigin: '200px 146px',
          animation: 'planet-spin 84s linear infinite',
          animationPlayState: animate ? 'running' : 'paused',
        }}
      >
        <ellipse cx="200" cy="146" rx="136" ry="44" transform="rotate(-18 200 146)" stroke="#b99dff" strokeOpacity="0.45" strokeWidth="0.9" />
        <circle cx="328" cy="105" r="3" fill="#f0ece6" />
        <circle cx="72" cy="187" r="2.5" fill="#8d9bf0" />
      </g>

      {/* Pulsar core */}
      <circle cx="200" cy="146" r="6" fill="#b99dff" fillOpacity="0.35" />
      <circle cx="200" cy="146" r="2.8" fill="#f0ece6" />
    </svg>
  );
}

/**
 * Reusable generative astronomical geometry plate — replaces generic raster photography with
 * crisp mathematical vector instruments aligned to the obsidian / warm-platinum / violet-silver palette.
 */
export function SpaceGeometryPlate({
  variant,
  label,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: {
  variant: SpaceGeometryVariant;
  label?: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
}) {
  const [visRef, inView] = useInView<HTMLElement>({ rootMargin: '160px' });
  const reducedMotion = useReducedMotion();
  const animate = inView && !reducedMotion;

  return (
    <figure ref={visRef} className={`relative overflow-hidden bg-obsidian-2 ${aspectClass} ${className}`}>
      {variant === 'astrolabe' && <AstrolabeSvg animate={animate} />}
      {variant === 'harmonics' && <HarmonicsSvg animate={animate} />}
      {variant === 'pulsar' && <PulsarSvg animate={animate} />}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/15" aria-hidden />

      {(label || caption) && (
        <figcaption className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
          <span>{label}</span>
          {caption && <span className="text-right text-platinum/85">{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
