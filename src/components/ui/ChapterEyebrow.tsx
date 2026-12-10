import { getSiteRoute } from '@/config/site';
import { PLANETS, type PlanetId } from '@/gfx/planets/planetTextures';

type Props = {
  /** Route path or id from src/config/site.ts (siteRoutes) */
  route: string;
  /** Render context: page section eyebrow, subpage breadcrumb, or bottom next-chapter rail */
  variant?: 'eyebrow' | 'breadcrumb' | 'next';
  /** Omit the chapter number when the surrounding breadcrumb already displays it */
  planetOnly?: boolean;
  /** Override planet display for secondary sections on a multi-section route (never alters chapter number) */
  planetOverride?: PlanetId;
  /** Optional trailing text for section eyebrows */
  suffix?: string;
  /** Optional longer label shown on sm+ screens for breadcrumbs (mobile always uses compact "NN · ShortLabel") */
  desktopLabel?: string;
  /** Prefix label for variant="next" */
  nextPrefix?: string;
  className?: string;
};

/**
 * Single source of truth for chapter numbering, route names, and planetary labels across all pages,
 * breadcrumbs, section eyebrows, and "Next chapter" transitions.
 */
export function ChapterEyebrow({
  route,
  variant = 'eyebrow',
  planetOnly = false,
  planetOverride,
  suffix,
  desktopLabel,
  nextPrefix = 'Next chapter',
  className = '',
}: Props) {
  const chapter = getSiteRoute(route);
  const planet = PLANETS[planetOverride ?? chapter.planet];

  if (variant === 'breadcrumb') {
    const fullLabel = desktopLabel ?? `${chapter.label} · ${chapter.planetName}`;
    return (
      <span className={`min-w-0 truncate text-right tabular-nums text-platinum-dim ${className}`}>
        <span className="text-violet-200">{chapter.index}</span>
        <span className="sm:hidden"> · {chapter.shortLabel}</span>
        <span className="hidden sm:inline"> · {fullLabel}</span>
      </span>
    );
  }

  if (variant === 'next') {
    return (
      <p className={`font-mono text-[10px] uppercase tracking-[0.24em] text-violet-200/85 tabular-nums ${className}`}>
        {nextPrefix} · {chapter.index} · {planet.name}
      </p>
    );
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-2.5 ${className}`}>
      {!planetOnly && (
        <>
          <span className="tabular-nums" style={{ color: planet.accent }}>
            {chapter.index}
          </span>
          <span className="h-px w-6 bg-white/20" aria-hidden />
        </>
      )}
      <span className="text-platinum-muted">
        {planet.name} · {planet.au}
        {suffix ? ` · ${suffix}` : ''}
      </span>
    </span>
  );
}
