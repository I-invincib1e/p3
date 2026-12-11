export type WorkViewMode = 'grid' | 'filmstrip' | 'index';

export type WorkViewModeDef = {
  id: WorkViewMode;
  code: '01' | '02' | '03';
  label: string;
  shortLabel: string;
  description: string;
};

export const WORK_VIEW_MODES: readonly WorkViewModeDef[] = [
  {
    id: 'grid',
    code: '01',
    label: 'Editorial Grid',
    shortLabel: 'Grid',
    description: 'Asymmetric 12-column architectural plate grid',
  },
  {
    id: 'filmstrip',
    code: '02',
    label: 'Horology Filmstrip',
    shortLabel: 'Filmstrip',
    description: 'Horizontal showcase with calibrated vernier dial and center crosshair',
  },
  {
    id: 'index',
    code: '03',
    label: 'Spec Index',
    shortLabel: 'Index',
    description: 'Compact monograph specification list for rapid scanning',
  },
] as const;

export type VernierTickKind = 'major' | 'mid' | 'sub';

export type VernierTick = {
  id: number;
  kind: VernierTickKind;
  /** Normalized horizontal coordinate in [0, 1] */
  position: number;
  /** Present only on major project index ticks */
  itemIndex?: number;
  /** Two-digit chapter code on major ticks ("01", "02", ...) */
  code?: string;
};

export function clampSlideIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, Math.round(index)));
}

export function stepSlideIndex(current: number, delta: number, total: number, wrap = false): number {
  if (total <= 0) return 0;
  if (wrap) {
    return ((current + delta) % total + total) % total;
  }
  return clampSlideIndex(current + delta, total);
}

/**
 * Generates precision horology vernier dial markings between 0 and 1.
 * Every case study sits on a major tick; gaps between studies are subdivided
 * into calibrated half-beat ("mid") and micro-beat ("sub") hairlines.
 */
export function buildVernierTicks(totalItems: number, subdivisionsPerGap = 8): VernierTick[] {
  if (totalItems <= 0) return [];
  if (totalItems === 1) {
    return [
      {
        id: 0,
        kind: 'major',
        position: 0.5,
        itemIndex: 0,
        code: '01',
      },
    ];
  }

  const subs = Math.max(2, Math.floor(subdivisionsPerGap));
  const totalSegments = (totalItems - 1) * subs;
  const ticks: VernierTick[] = [];

  for (let i = 0; i <= totalSegments; i += 1) {
    const position = i / totalSegments;
    const isMajor = i % subs === 0;
    if (isMajor) {
      const itemIndex = i / subs;
      ticks.push({
        id: i,
        kind: 'major',
        position,
        itemIndex,
        code: String(itemIndex + 1).padStart(2, '0'),
      });
    } else {
      const withinGap = i % subs;
      const isMid = subs % 2 === 0 && withinGap === subs / 2;
      ticks.push({
        id: i,
        kind: isMid ? 'mid' : 'sub',
        position,
      });
    }
  }

  return ticks;
}

/**
 * Resolves the active centered slide from a filmstrip scroll offset.
 */
export function resolveActiveSlideFromScroll(
  scrollLeft: number,
  slideStride: number,
  totalItems: number,
): number {
  if (totalItems <= 1 || slideStride <= 0) return 0;
  const raw = Math.round(scrollLeft / slideStride);
  return clampSlideIndex(raw, totalItems);
}

/**
 * Normalized [0, 1] vernier needle position for the active case study.
 */
export function computeVernierProgress(activeIndex: number, totalItems: number): number {
  if (totalItems <= 1) return 0.5;
  return clampSlideIndex(activeIndex, totalItems) / (totalItems - 1);
}
