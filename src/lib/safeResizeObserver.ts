/**
 * Wraps ResizeObserver so callbacks are coalesced and executed on the next
 * animation frame rather than synchronously during layout delivery.
 * Prevents "ResizeObserver loop completed with undelivered notifications."
 */
export function observeResize(
  target: Element,
  onResize: (entries: ResizeObserverEntry[]) => void,
): () => void {
  let raf = 0;
  let latestEntries: ResizeObserverEntry[] = [];

  const ro = new ResizeObserver((entries) => {
    latestEntries = entries;
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      onResize(latestEntries);
    });
  });

  ro.observe(target);

  return () => {
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
    ro.disconnect();
  };
}
