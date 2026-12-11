import { useEffect, useRef, useState } from 'react';
import {
  PLANETS,
  resolvePlanetTextureTier,
  type PlanetEdge,
  type PlanetId,
  type PlanetTextureTier,
  type PlanetVariant,
} from '@/gfx/planets/planetMetadata';
import {
  getCachedPlanetTextureUrl,
  loadPlanetTextureUrl,
} from '@/gfx/planets/planetTextures';
import { useReducedMotion } from '@/lib/motion';
import { useInView } from '@/lib/useInView';

export type { PlanetVariant };

const variantBox: Record<PlanetVariant, string> = {
  'hero-half': 'h-[210px] w-[210px] sm:h-[300px] sm:w-[300px] md:h-[380px] md:w-[380px] lg:h-[480px] lg:w-[480px] xl:h-[540px] xl:w-[540px]',
  'edge-half': 'h-[210px] w-[210px] sm:h-[290px] sm:w-[290px] lg:h-[390px] lg:w-[390px]',
  'edge-rings': 'aspect-[16/9] w-[300px] sm:w-[420px] lg:w-[540px]',
  'gravity-core': 'h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] lg:h-[410px] lg:w-[410px]',
  anchor: 'h-[190px] w-[190px] sm:h-[235px] sm:w-[235px] lg:h-[270px] lg:w-[270px]',
  wide: 'aspect-[16/9] w-[280px] sm:w-[370px] lg:w-[440px]',
  compact: 'aspect-[16/9] w-[180px] sm:w-[220px]',
};

/** Stationary directional shadow terminator keeps sunlit limbs consistent while surface texture rotates slowly underneath */
function terminatorFor(edge: PlanetEdge, luminous?: boolean, wide?: boolean) {
  if (luminous || wide) return undefined;
  if (edge === 'left') {
    return 'radial-gradient(circle at 72% 42%, transparent 32%, rgba(6, 6, 9, 0.34) 64%, rgba(6, 6, 9, 0.86) 88%)';
  }
  if (edge === 'right') {
    return 'radial-gradient(circle at 28% 42%, transparent 32%, rgba(6, 6, 9, 0.34) 64%, rgba(6, 6, 9, 0.86) 88%)';
  }
  return 'radial-gradient(circle at 36% 36%, transparent 36%, rgba(6, 6, 9, 0.28) 68%, rgba(6, 6, 9, 0.72) 92%)';
}

export function PlanetSphere({
  planet,
  variant = 'edge-half',
  edge,
  className = '',
  showMeta = false,
  anchor = true,
  parallax = 26,
  quality = 'auto',
}: {
  planet: PlanetId;
  variant?: PlanetVariant;
  /** Overrides default viewport edge alignment; places OrbitalTrail anchor on the visible inner limb */
  edge?: PlanetEdge;
  className?: string;
  showMeta?: boolean;
  /** Marks the visible limb/core coordinate that OrbitalTrail routes the spacecraft through */
  anchor?: boolean;
  parallax?: number;
  /** Selects compact decorative WebP vs full-resolution LAB WebP */
  quality?: 'auto' | PlanetTextureTier;
}) {
  const spec = PLANETS[planet];
  const resolvedEdge = edge ?? spec.edge;
  const resolvedVariant: PlanetVariant = spec.wide && variant === 'edge-half' ? 'edge-rings' : variant;
  const tier = resolvePlanetTextureTier(resolvedVariant, quality);
  const reducedMotion = useReducedMotion();
  const [visRef, inView] = useInView<HTMLDivElement>({ rootMargin: '260px' });
  const driftRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [src, setSrc] = useState<string | null>(() => getCachedPlanetTextureUrl(planet, tier));
  const [loaded, setLoaded] = useState(false);

  // Lazy-fetch only this planet's WebP chunk when it approaches viewport (or immediately for compact/hero)
  const shouldFetch = inView || resolvedVariant === 'compact' || resolvedVariant === 'hero-half';

  useEffect(() => {
    const cached = getCachedPlanetTextureUrl(planet, tier);
    if (cached) {
      setSrc(cached);
      return;
    }
    setSrc(null);
    setLoaded(false);
    if (!shouldFetch) return;

    let cancelled = false;
    void loadPlanetTextureUrl(planet, tier).then((url) => {
      if (!cancelled) setSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [planet, tier, shouldFetch]);

  useEffect(() => {
    if (src && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  // Ultra-gentle GPU-composited scroll drift, automatically paused when offscreen or reduced-motion
  useEffect(() => {
    if (reducedMotion || parallax === 0 || !inView) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = visRef.current;
      const drift = driftRef.current;
      if (!el || !drift) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerNorm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const clamped = Math.max(-1, Math.min(1, centerNorm));
      const offsetY = clamped * -parallax;
      drift.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion, parallax, inView, visRef]);

  const isHalfEdge = resolvedVariant === 'hero-half' || resolvedVariant === 'edge-half' || resolvedVariant === 'edge-rings';

  // Position the orbital trail anchor right on the visible inner limb of half-cropped planets
  const anchorPosition =
    isHalfEdge && resolvedEdge === 'left'
      ? 'left-[79%] top-1/2'
      : isHalfEdge && resolvedEdge === 'right'
        ? resolvedVariant === 'edge-rings'
          ? 'left-[22%] top-1/2'
          : 'left-[21%] top-1/2'
        : 'left-1/2 top-1/2';

  const shouldAnimate = inView && !reducedMotion;
  const spinAnimation =
    spec.spinSeconds > 0
      ? `${spec.spinDirection === 1 ? 'planet-spin' : 'planet-spin-reverse'} ${spec.spinSeconds}s linear infinite`
      : 'saturn-precess 26s ease-in-out infinite';

  const terminator = terminatorFor(resolvedEdge, spec.luminous, spec.wide);

  return (
    <div ref={visRef} className={`pointer-events-none relative inline-flex flex-col items-center select-none ${className}`} aria-hidden={!showMeta}>
      <div className={`relative flex items-center justify-center ${variantBox[resolvedVariant]}`}>
        {/* Visible limb coordinate read by OrbitalTrail so spacecraft arcs graze each horizon cleanly */}
        {anchor && (
          <span
            data-planet-anchor={planet}
            className={`pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 ${anchorPosition}`}
          />
        )}

        {/* Restrained atmospheric corona halo matched to the planet accent */}
        <div
          className="pointer-events-none absolute inset-[11%] rounded-full opacity-[0.22] blur-3xl transition-opacity duration-700"
          style={{ background: spec.accent, opacity: loaded ? (spec.luminous ? 0.34 : 0.2) : 0.08 }}
        />

        {/* Crisp obsidian circular loading placeholder while image decodes */}
        {!loaded && (
          <div
            className="pointer-events-none absolute inset-[16%] rounded-full border border-white/[0.06] bg-obsidian-2/50"
          />
        )}

        {/* Scroll-drift layer (translate3d) */}
        <div ref={driftRef} className="relative h-full w-full will-change-transform">
          {/* Ultra-slow continuous axial rotation layer (compositor-only rotate, paused offscreen) */}
          <div
            className="h-full w-full will-change-transform"
            style={{
              animation: reducedMotion ? 'none' : spinAnimation,
              animationPlayState: shouldAnimate ? 'running' : 'paused',
            }}
          >
            {src && (
              <img
                ref={imgRef}
                src={src}
                alt={spec.alt}
                loading={resolvedVariant === 'hero-half' ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                onLoad={() => setLoaded(true)}
                className={`h-full w-full object-contain mix-blend-screen transition-opacity duration-700 ease-out ${
                  loaded ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  WebkitMaskImage: spec.mask,
                  maskImage: spec.mask,
                }}
              />
            )}
          </div>

          {/* Stationary directional sunlight terminator over the rotating surface */}
          {terminator && (
            <div
              className="pointer-events-none absolute inset-[12%] rounded-full"
              style={{ background: terminator }}
            />
          )}
        </div>
      </div>

      {showMeta && (
        <p className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
          <span className="tabular-nums" style={{ color: spec.accent }}>
            {spec.index}
          </span>
          <span className="h-px w-3 bg-white/15" aria-hidden />
          <span>{spec.name}</span>
          <span className="tabular-nums text-platinum-dim">· {spec.au}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Reusable edge-cropped horizon placement wrapper so half-hemisphere planets sit cleanly at
 * alternating viewport edges without pushing layout or causing horizontal scrollbars.
 */
export function HorizonPlanet({
  planet,
  variant = 'edge-half',
  edge,
  topClass = 'top-12 md:top-16',
  opacityClass = 'opacity-55 sm:opacity-75 lg:opacity-90',
  parallax = 26,
  quality = 'auto',
}: {
  planet: PlanetId;
  variant?: PlanetVariant;
  edge?: PlanetEdge;
  topClass?: string;
  opacityClass?: string;
  parallax?: number;
  quality?: 'auto' | PlanetTextureTier;
}) {
  const resolvedEdge = edge ?? PLANETS[planet].edge;
  const edgePosition =
    resolvedEdge === 'left'
      ? variant === 'hero-half'
        ? 'left-0 -translate-x-[58%] sm:-translate-x-[52%] md:-translate-x-[50%] lg:-translate-x-[48%] xl:-translate-x-[46%]'
        : 'left-0 -translate-x-[64%] sm:-translate-x-[60%] lg:-translate-x-[56%]'
      : variant === 'edge-rings'
        ? 'right-0 translate-x-[48%] sm:translate-x-[45%] lg:translate-x-[42%]'
        : 'right-0 translate-x-[64%] sm:translate-x-[60%] lg:translate-x-[56%]';

  return (
    <div className={`pointer-events-none absolute z-[1] ${topClass} ${edgePosition} ${opacityClass}`} aria-hidden>
      <PlanetSphere planet={planet} variant={variant} edge={resolvedEdge} parallax={parallax} quality={quality} />
    </div>
  );
}
