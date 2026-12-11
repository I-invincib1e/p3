export type CelestialBodyTelemetry = {
  id: 'sol' | 'mercury' | 'earth' | 'mars' | 'saturn' | 'neptune';
  name: string;
  designation: string;
  au: number;
  velocityKms: number;
  raBaseHours: number;
  decBaseDeg: number;
  accent: string;
  coreColor: string;
  shadowColor: string;
  atmosphereColor: string;
  note: string;
};

export const CELESTIAL_BODIES: readonly CelestialBodyTelemetry[] = [
  {
    id: 'earth',
    name: 'Earth',
    designation: 'SOL-III',
    au: 1.0,
    velocityKms: 29.78,
    raBaseHours: 14.42,
    decBaseDeg: -14.2,
    accent: '#7cb5ff',
    coreColor: '#1d406b',
    shadowColor: '#050811',
    atmosphereColor: '#78beff',
    note: 'Nitrogen-oxygen Rayleigh limb scattering',
  },
  {
    id: 'mars',
    name: 'Mars',
    designation: 'SOL-IV',
    au: 1.524,
    velocityKms: 24.07,
    raBaseHours: 6.75,
    decBaseDeg: 23.4,
    accent: '#e07b54',
    coreColor: '#6d301f',
    shadowColor: '#0d0607',
    atmosphereColor: '#f0956a',
    note: 'Thin CO₂ dust horizon halo',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    designation: 'SOL-VI',
    au: 9.537,
    velocityKms: 9.68,
    raBaseHours: 23.18,
    decBaseDeg: -7.8,
    accent: '#ead4a2',
    coreColor: '#6c5a3c',
    shadowColor: '#0b0907',
    atmosphereColor: '#f5dfa9',
    note: 'Ammonia haze & golden equatorial bands',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    designation: 'SOL-VIII',
    au: 30.07,
    velocityKms: 5.43,
    raBaseHours: 23.95,
    decBaseDeg: -1.6,
    accent: '#6395ff',
    coreColor: '#1a3270',
    shadowColor: '#050712',
    atmosphereColor: '#7aa8ff',
    note: 'Deep methane azure limb glow',
  },
  {
    id: 'mercury',
    name: 'Mercury',
    designation: 'SOL-I',
    au: 0.387,
    velocityKms: 47.36,
    raBaseHours: 19.3,
    decBaseDeg: -22.1,
    accent: '#cfc7be',
    coreColor: '#4c4743',
    shadowColor: '#08080a',
    atmosphereColor: '#b99dff',
    note: 'Sodium exosphere hairline rim',
  },
] as const;

export type ReticleTelemetry = {
  body: CelestialBodyTelemetry;
  ra: string;
  dec: string;
  offsetArcminX: number;
  offsetArcminY: number;
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function formatRightAscension(hours: number): string {
  const normalized = ((hours % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const remMin = (normalized - h) * 60;
  const m = Math.floor(remMin);
  const s = Math.floor((remMin - m) * 60);
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function formatDeclination(degrees: number): string {
  const clamped = Math.max(-90, Math.min(90, degrees));
  const sign = clamped >= 0 ? '+' : '-';
  const abs = Math.abs(clamped);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}'`;
}

/**
 * Computes live HUD astronomical reticle coordinates from normalized pointer position.
 */
export function computeReticleCoords(
  normX: number,
  normY: number,
  bodyIndex: number,
): ReticleTelemetry {
  const safeIdx = Math.max(0, Math.min(CELESTIAL_BODIES.length - 1, Math.round(bodyIndex)));
  const body = CELESTIAL_BODIES[safeIdx];
  const dx = clamp01(normX) - 0.5;
  const dy = 0.5 - clamp01(normY);

  const raHours = body.raBaseHours + dx * 2.4;
  const decDeg = body.decBaseDeg + dy * 18;

  return {
    body,
    ra: formatRightAscension(raHours),
    dec: formatDeclination(decDeg),
    offsetArcminX: Math.round(dx * 120),
    offsetArcminY: Math.round(dy * 120),
  };
}

export type CosmicScaleStop = {
  exponent: number;
  label: string;
  region: string;
  note: string;
};

export const COSMIC_SCALE_STOPS: readonly CosmicScaleStop[] = [
  { exponent: 0, label: 'Human Horizon', region: '10⁰ m', note: 'Desk, instrument, and screen scale' },
  { exponent: 4, label: 'Stratosphere', region: '10⁴ m', note: 'High-altitude horizon & weather band' },
  { exponent: 7, label: 'Orbital Shell', region: '10⁷ m', note: 'Earth diameter & low-orbit relays' },
  { exponent: 11, label: 'Inner System', region: '10¹¹ m', note: 'Earth–Sun 1 AU baseline (~150M km)' },
  { exponent: 13, label: 'Heliosphere', region: '10¹³ m', note: 'Neptune & Kuiper Belt frontier' },
  { exponent: 16, label: 'Local Stars', region: '10¹⁶ m', note: 'Proxima Centauri (~4.24 light-years)' },
  { exponent: 21, label: 'Milky Way', region: '10²¹ m', note: 'Galactic disc (~105,700 light-years)' },
] as const;

export type CosmicScaleReadout = {
  exponent: number;
  meters: number;
  formattedDistance: string;
  activeStop: CosmicScaleStop;
  /** Fractional progress within current order of magnitude [0, 1) for ring zoom */
  ringPhase: number;
};

const METERS_PER_AU = 1.495978707e11;
const METERS_PER_LY = 9.4607304725808e15;

export function formatCosmicDistance(exponent: number): string {
  const clamped = Math.max(0, Math.min(21, exponent));
  const meters = Math.pow(10, clamped);
  if (meters < 1_000) return `${meters.toFixed(1)} m`;
  if (meters < 1e10) return `${(meters / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })} km`;
  if (meters < METERS_PER_LY * 0.25) {
    const au = meters / METERS_PER_AU;
    return `${au < 10 ? au.toFixed(2) : Math.round(au).toLocaleString('en-US')} AU`;
  }
  const ly = meters / METERS_PER_LY;
  return `${ly < 100 ? ly.toFixed(2) : Math.round(ly).toLocaleString('en-US')} ly`;
}

export function resolveCosmicScale(exponent: number): CosmicScaleReadout {
  const clamped = Math.max(0, Math.min(21, exponent));
  let nearest = COSMIC_SCALE_STOPS[0];
  let bestDist = Number.POSITIVE_INFINITY;

  for (const stop of COSMIC_SCALE_STOPS) {
    const dist = Math.abs(stop.exponent - clamped);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = stop;
    }
  }

  return {
    exponent: clamped,
    meters: Math.pow(10, clamped),
    formattedDistance: formatCosmicDistance(clamped),
    activeStop: nearest,
    ringPhase: clamped - Math.floor(clamped),
  };
}
