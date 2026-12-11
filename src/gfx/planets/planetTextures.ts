/**
 * On-demand per-planet WebP texture loader.
 *
 * Uses dynamic `import()` per planet and tier (`compact` 512px vs `full` 1024px)
 * so routes only download the single WebP texture they actually render, keeping
 * the entry bundle completely free of planetary raster imports.
 */

export {
  PLANET_ORDER,
  PLANETS,
  resolvePlanetTextureTier,
  type PlanetEdge,
  type PlanetId,
  type PlanetMetadata,
  type PlanetSpec,
  type PlanetTextureTier,
  type PlanetVariant,
} from '@/gfx/planets/planetMetadata';

import type { PlanetId, PlanetTextureTier } from '@/gfx/planets/planetMetadata';

type AssetModule = { default: string };

const FULL_LOADERS: Record<PlanetId, () => Promise<AssetModule>> = {
  sun: () => import('@/assets/images/planets/sun.webp'),
  mercury: () => import('@/assets/images/planets/mercury.webp'),
  earth: () => import('@/assets/images/planets/earth.webp'),
  mars: () => import('@/assets/images/planets/mars.webp'),
  jupiter: () => import('@/assets/images/planets/jupiter.webp'),
  saturn: () => import('@/assets/images/planets/saturn.webp'),
  uranus: () => import('@/assets/images/planets/uranus.webp'),
  neptune: () => import('@/assets/images/planets/neptune.webp'),
};

const COMPACT_LOADERS: Record<PlanetId, () => Promise<AssetModule>> = {
  sun: () => import('@/assets/images/planets/sun-sm.webp'),
  mercury: () => import('@/assets/images/planets/mercury-sm.webp'),
  earth: () => import('@/assets/images/planets/earth-sm.webp'),
  mars: () => import('@/assets/images/planets/mars-sm.webp'),
  jupiter: () => import('@/assets/images/planets/jupiter-sm.webp'),
  saturn: () => import('@/assets/images/planets/saturn-sm.webp'),
  uranus: () => import('@/assets/images/planets/uranus-sm.webp'),
  neptune: () => import('@/assets/images/planets/neptune-sm.webp'),
};

const resolvedCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

function cacheKey(planet: PlanetId, tier: PlanetTextureTier) {
  return `${planet}:${tier}`;
}

export function getCachedPlanetTextureUrl(
  planet: PlanetId,
  tier: PlanetTextureTier,
): string | null {
  return resolvedCache.get(cacheKey(planet, tier)) ?? null;
}

export function loadPlanetTextureUrl(
  planet: PlanetId,
  tier: PlanetTextureTier = 'compact',
): Promise<string> {
  const key = cacheKey(planet, tier);
  const hit = resolvedCache.get(key);
  if (hit) return Promise.resolve(hit);

  const pending = inflightCache.get(key);
  if (pending) return pending;

  const loader = tier === 'full' ? FULL_LOADERS[planet] : COMPACT_LOADERS[planet];
  const promise = loader().then((mod) => {
    resolvedCache.set(key, mod.default);
    inflightCache.delete(key);
    return mod.default;
  });
  inflightCache.set(key, promise);
  return promise;
}
