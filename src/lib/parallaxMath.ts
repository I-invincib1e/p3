/**
 * Pure layout-free parallax & single-pass display font-fit math.
 *
 * Eliminates the transformed-rect feedback loop (`getBoundingClientRect()`
 * returning an already-translated box) and allows scroll updates to compute
 * offsets purely from cached untransformed document coordinates with zero DOM reads.
 */

export type ParallaxOffsetResult = {
  inRange: boolean;
  offset: number;
};

/**
 * Recovers an element's untransformed top position in document coordinates
 * by removing any previously applied vertical `translate` offset.
 */
export function recoverUntransformedDocTop(
  rectTop: number,
  appliedOffset: number,
  scrollY: number,
): number {
  return rectTop - appliedOffset + scrollY;
}

/**
 * Computes the vertical parallax offset (in px) from an element's cached
 * untransformed document top and height. Pure arithmetic — no DOM layout reads.
 */
export function computeParallaxOffset(
  docTop: number,
  height: number,
  scrollY: number,
  viewportHeight: number,
  depth: number,
  marginPx = 200,
): ParallaxOffsetResult {
  if (!Number.isFinite(depth) || depth === 0 || viewportHeight <= 0) {
    return { inRange: false, offset: 0 };
  }
  const top = docTop - scrollY;
  const bottom = top + height;
  if (bottom < -marginPx || top > viewportHeight + marginPx) {
    return { inRange: false, offset: 0 };
  }
  const offset = (top + height * 0.5 - viewportHeight * 0.5) * depth;
  return { inRange: true, offset };
}

/**
 * Computes the target font size (px) needed to fit text width into `availableWidth`
 * in a single linear scaling step, clamped to safe bounds.
 */
export function computeFittedFontSize(
  availableWidth: number,
  currentFontSize: number,
  measuredWidth: number,
  minSize = 16,
  maxSize = 480,
): number | null {
  if (availableWidth <= 0 || currentFontSize <= 0 || measuredWidth <= 0) {
    return null;
  }
  const scaled = currentFontSize * (availableWidth / measuredWidth);
  return Math.max(minSize, Math.min(maxSize, scaled));
}
