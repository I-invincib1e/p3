import { useEffect, useState, type MouseEvent } from 'react';
import type { Params } from '@/gfx/lab/types';
import {
  CELESTIAL_BODIES,
  COSMIC_SCALE_STOPS,
  computeReticleCoords,
  resolveCosmicScale,
} from '@/lib/celestialMath';

/* ========================= 1. VARIABLE FONT PLAYGROUND (Pangram Pangram inspired) ========================= */

const SPECIMEN_PRESETS = [
  'Orbital Precision',
  'Quiet Telemetry',
  'Helios System 0.2',
  'Light Takes Time',
];

export function VariableFontPlaygroundPreview({ params }: { params: Params }) {
  const [text, setText] = useState(SPECIMEN_PRESETS[0]);
  const weight = Math.round(params.weight ?? 520);
  const softness = Math.round(params.softness ?? 35);
  const tracking = params.tracking ?? -0.03;
  const italic = (params.italic ?? 0) > 0.5;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-6 p-6 sm:p-10">
      {/* Top Axis Telemetry Ledger */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
        <span className="text-violet-300">Fraunces Variable · Pure CSS Axes</span>
        <span className="tabular-nums text-platinum-muted">
          WGHT {weight} · SOFT {softness} · TRK {tracking.toFixed(2)}em
        </span>
      </div>

      {/* Live Editable Specimen Field */}
      <div className="flex flex-1 flex-col items-center justify-center py-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Live variable typography specimen"
          className={`w-full bg-transparent text-center font-display text-[clamp(2.2rem,5.5vw,4.25rem)] leading-[1.06] text-platinum outline-none transition-[letter-spacing] duration-150 focus-visible:outline-none ${
            italic ? 'italic' : ''
          }`}
          style={{
            fontWeight: weight,
            letterSpacing: `${tracking}em`,
            fontVariationSettings: `'wght' ${weight}, 'SOFT' ${softness}, 'opsz' 96`,
          }}
        />
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
          Click specimen text to edit live · Drag inspector sliders to morph axes
        </p>
      </div>

      {/* Preset Selector Strip (Zero-pill architectural hairline buttons) */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/[0.08] pt-4">
        {SPECIMEN_PRESETS.map((phrase, idx) => {
          const active = text === phrase;
          return (
            <button
              key={phrase}
              type="button"
              onClick={() => setText(phrase)}
              className={`min-h-[36px] border px-3 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                active
                  ? 'border-violet-300/55 bg-[#161420] text-platinum'
                  : 'border-white/[0.09] bg-obsidian-2/80 text-platinum-dim hover:border-white/25 hover:text-platinum-muted'
              }`}
            >
              0{idx + 1} {phrase}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ========================= 2. CELESTIAL TELEMETRY HUD (NASA Eyes / Astro inspired) ========================= */

export function CelestialTelemetryHudPreview({ params }: { params: Params }) {
  const [bodyIdx, setBodyIdx] = useState(Math.round(params.body ?? 0));
  const [pos, setPos] = useState({ x: 0.54, y: 0.46 });

  useEffect(() => {
    setBodyIdx(Math.round(params.body ?? 0));
  }, [params.body]);

  const activeIdx = Math.max(0, Math.min(CELESTIAL_BODIES.length - 1, bodyIdx));
  const showCrosshair = (params.crosshair ?? 1) > 0.5;
  const showGrid = (params.grid ?? 1) > 0.5;
  const telemetry = computeReticleCoords(pos.x, pos.y, activeIdx);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    });
  };

  return (
    <div className="flex h-full w-full flex-col justify-between gap-4 p-5 sm:p-8">
      {/* Target Body Selector Rail */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {CELESTIAL_BODIES.map((body, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={body.id}
                type="button"
                onClick={() => setBodyIdx(idx)}
                className={`min-h-[36px] border px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? 'border-white/30 bg-[#161420] text-platinum'
                    : 'border-white/[0.08] bg-obsidian-2/70 text-platinum-dim hover:text-platinum-muted'
                }`}
              >
                <span style={{ color: active ? body.accent : undefined }}>{body.name}</span>
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[10px] tabular-nums uppercase tracking-[0.2em] text-platinum-dim">
          {telemetry.body.designation} · TELEMETRY LOCK
        </span>
      </div>

      {/* Interactive 1px Crosshair Sky Aperture */}
      <div
        onMouseMove={onMove}
        onMouseLeave={() => setPos({ x: 0.5, y: 0.5 })}
        className="relative flex-1 min-h-[210px] cursor-crosshair overflow-hidden border border-white/[0.12] bg-[#07060c]"
      >
        {/* Optional Coordinate Grid */}
        {showGrid && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(240,236,230,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(240,236,230,0.08) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
        )}

        {/* Corner Registration Brackets */}
        <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-white/35" />
        <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-white/35" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/35" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/35" />

        {/* Subtle Target Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300"
          style={{
            left: '50%',
            top: '50%',
            background: `radial-gradient(circle, ${telemetry.body.accent}33 0%, ${telemetry.body.accent}0a 48%, transparent 72%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: telemetry.body.accent }}
        />

        {/* Hairline 1px Pointer Crosshairs */}
        {showCrosshair && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-px bg-white/[0.16]"
              style={{ top: `${pos.y * 100}%` }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-px bg-white/[0.16]"
              style={{ left: `${pos.x * 100}%` }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 border border-violet-300/65"
              style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
            />
          </>
        )}

        {/* Top-Left Live Offset Tag */}
        <div className="pointer-events-none absolute left-5 top-4 font-mono text-[10px] tabular-nums uppercase tracking-[0.18em] text-platinum-muted">
          Δ {telemetry.offsetArcminX >= 0 ? '+' : ''}{telemetry.offsetArcminX}′ / {telemetry.offsetArcminY >= 0 ? '+' : ''}{telemetry.offsetArcminY}′
        </div>
      </div>

      {/* Bottom Tabular Astronomical Readout Ledger */}
      <dl className="grid grid-cols-2 gap-3 border-t border-white/[0.1] pt-3 sm:grid-cols-4">
        <div>
          <dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">Distance</dt>
          <dd className="mt-1 font-mono text-sm tabular-nums text-platinum">{telemetry.body.au.toFixed(3)} AU</dd>
        </div>
        <div>
          <dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">Orbital Vel</dt>
          <dd className="mt-1 font-mono text-sm tabular-nums text-platinum">{telemetry.body.velocityKms.toFixed(2)} km/s</dd>
        </div>
        <div>
          <dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">Right Asc (RA)</dt>
          <dd className="mt-1 font-mono text-sm tabular-nums text-violet-200">{telemetry.ra}</dd>
        </div>
        <div>
          <dt className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">Declination (DEC)</dt>
          <dd className="mt-1 font-mono text-sm tabular-nums text-violet-200">{telemetry.dec}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ========================= 3. FRESNEL ATMOSPHERE ORB (Solar Journey inspired, Pure CSS/SVG) ========================= */

export function FresnelAtmosphereOrbPreview({ params }: { params: Params }) {
  const [light, setLight] = useState({ x: 32, y: 28 });
  const bodyIdx = Math.max(0, Math.min(CELESTIAL_BODIES.length - 1, Math.round(params.body ?? 0)));
  const body = CELESTIAL_BODIES[bodyIdx];
  const rim = params.rim ?? 0.78;
  const spread = params.spread ?? 1.12;
  const interactiveLight = (params.trackLight ?? 1) > 0.5;

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactiveLight) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(12, Math.min(88, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.max(12, Math.min(88, ((e.clientY - r.top) / r.height) * 100));
    setLight({ x, y });
  };

  const lx = interactiveLight ? light.x : 30;
  const ly = interactiveLight ? light.y : 28;
  const haloPx = Math.round(28 * spread * rim);

  return (
    <div
      onMouseMove={onMove}
      className="flex h-full w-full flex-col items-center justify-center gap-6 p-6 sm:p-8"
    >
      <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
        {/* Outer Atmospheric Scattering Corona */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-transform duration-300"
          style={{
            transform: `scale(${spread.toFixed(2)})`,
            background: `radial-gradient(circle at ${lx}% ${ly}%, ${body.atmosphereColor}38 0%, ${body.atmosphereColor}10 42%, transparent 64%)`,
          }}
        />

        {/* Planetary Sphere with Pure CSS Fresnel Rim + Solar Terminator */}
        <div
          className="relative h-52 w-52 overflow-hidden rounded-full sm:h-60 sm:w-60"
          style={{
            background: `radial-gradient(circle at ${lx}% ${ly}%, ${body.accent} 0%, ${body.coreColor} 42%, ${body.shadowColor} 84%)`,
            boxShadow: `inset 0 0 ${Math.round(34 * rim)}px ${body.atmosphereColor}, 0 0 ${haloPx}px ${body.atmosphereColor}66`,
          }}
        >
          {/* Back-Side Fresnel Limb Brightening Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle at 50% 50%, transparent 62%, ${body.atmosphereColor}66 86%, ${body.atmosphereColor}cc 100%)`,
              opacity: rim,
            }}
          />
          {/* Subtle Latitude/Longitude Calibration Hairlines (Pure SVG) */}
          <svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          >
            <ellipse cx="100" cy="100" rx="96" ry="34" fill="none" stroke="#f0ece6" strokeWidth="0.6" strokeDasharray="2 4" />
            <ellipse cx="100" cy="100" rx="46" ry="96" fill="none" stroke="#f0ece6" strokeWidth="0.6" strokeDasharray="2 4" />
          </svg>
        </div>
      </div>

      <div className="text-center">
        <p className="font-mono text-[10px] tabular-nums uppercase tracking-[0.22em] text-platinum">
          {body.name} ({body.designation}) · Fresnel Rim {Math.round(rim * 100)}%
        </p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim">
          {body.note} · Zero WebGL / Pure CSS &amp; SVG
        </p>
      </div>
    </div>
  );
}

/* ========================= 4. LOGARITHMIC SCALE SCRUBBER (100,000 Stars / In Space We Trust inspired) ========================= */

export function LogarithmicScaleScrubberPreview({ params }: { params: Params }) {
  const [exponent, setExponent] = useState(params.exponent ?? 11);

  useEffect(() => {
    setExponent(params.exponent ?? 11);
  }, [params.exponent]);
  const rings = Math.round(params.rings ?? 5);
  const showStops = (params.stops ?? 1) > 0.5;
  const readout = resolveCosmicScale(exponent);

  return (
    <div className="flex h-full w-full flex-col justify-between gap-5 p-6 sm:p-8">
      {/* Top Logarithmic Readout */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.1] pb-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-300">
            Logarithmic Scale Aperture · 10^{readout.exponent.toFixed(1)} m
          </p>
          <p className="mt-1 font-display text-2xl text-platinum sm:text-3xl">
            {readout.activeStop.label}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg tabular-nums text-platinum">{readout.formattedDistance}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-platinum-dim">
            {readout.activeStop.note}
          </p>
        </div>
      </div>

      {/* Concentric SVG Scale Aperture (Pure CSS Transform Scaling, Zero rAF) */}
      <div className="relative flex flex-1 min-h-[175px] items-center justify-center overflow-hidden border border-white/[0.09] bg-[#07060c]">
        <svg viewBox="0 0 420 200" className="h-full w-full max-w-xl" aria-hidden="true">
          <line x1="20" y1="100" x2="400" y2="100" stroke="rgba(240,236,230,0.08)" strokeWidth="1" />
          <line x1="210" y1="12" x2="210" y2="188" stroke="rgba(240,236,230,0.08)" strokeWidth="1" />
          {Array.from({ length: rings }, (_, i) => {
            const frac = ((i + 1 - readout.ringPhase) / rings + 1) % 1;
            const radius = 14 + Math.pow(frac, 1.55) * 145;
            const opacity = Math.sin(frac * Math.PI) * 0.72;
            return (
              <circle
                key={i}
                cx="210"
                cy="100"
                r={radius.toFixed(1)}
                fill="none"
                stroke={i === 0 ? '#f0ece6' : '#b99dff'}
                strokeOpacity={opacity.toFixed(2)}
                strokeWidth={i === 0 ? 1.2 : 0.85}
                strokeDasharray={i % 2 === 1 ? '3 5' : undefined}
              />
            );
          })}
          <circle cx="210" cy="100" r="3.5" fill="#f0ece6" />
        </svg>
        <span className="pointer-events-none absolute bottom-2.5 right-3.5 font-mono text-[9.5px] tabular-nums uppercase tracking-[0.2em] text-platinum-dim">
          ORDER 10^{Math.floor(readout.exponent)} → 10^{Math.min(21, Math.floor(readout.exponent) + 1)} M
        </span>
      </div>

      {/* Calibrated Logarithmic Range Scrubber & Landmark Stops */}
      <div>
        <label className="block">
          <span className="sr-only">Scrub cosmic scale order of magnitude</span>
          <input
            type="range"
            min={0}
            max={21}
            step={0.1}
            value={exponent}
            onChange={(e) => setExponent(Number(e.target.value))}
            className="range"
          />
        </label>

        {showStops && (
          <div className="mt-2 grid grid-cols-4 gap-1 sm:grid-cols-7">
            {COSMIC_SCALE_STOPS.map((stop) => {
              const isNear = stop.exponent === readout.activeStop.exponent;
              return (
                <button
                  key={stop.exponent}
                  type="button"
                  onClick={() => setExponent(stop.exponent)}
                  className={`min-h-[38px] border px-1.5 py-1 text-center font-mono text-[9.5px] tabular-nums transition-colors ${
                    isNear
                      ? 'border-violet-300/55 bg-[#161420] text-platinum'
                      : 'border-transparent text-platinum-dim hover:border-white/15 hover:text-platinum-muted'
                  }`}
                >
                  <span className="block text-violet-300/90">{stop.region}</span>
                  <span className="mt-0.5 hidden truncate sm:block">{stop.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
