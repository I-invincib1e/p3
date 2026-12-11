/**
 * Scoped DOM mutation helper for discovering dynamically mounted / lazy-loaded
 * elements inside a bounded container (e.g. `<main>`) without rescanning the
 * entire `document.body` on every unrelated UI mutation.
 */

export function collectMatchingElements<T extends Element = Element>(
  root: ParentNode,
  selector: string,
): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

export function observeScopedMatches<T extends Element = Element>(
  root: Element,
  selector: string,
  onAdded: (elements: T[]) => void,
  onRemoved?: (elements: T[]) => void,
): () => void {
  const initial = collectMatchingElements<T>(root, selector);
  if (initial.length > 0) {
    onAdded(initial);
  }

  const mo = new MutationObserver((mutations) => {
    let added: T[] | null = null;
    let removed: T[] | null = null;

    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.addedNodes.length > 0) {
        for (let j = 0; j < m.addedNodes.length; j++) {
          const node = m.addedNodes[j];
          if (!(node instanceof Element)) continue;
          if (node.matches(selector)) {
            (added ??= []).push(node as unknown as T);
          }
          if (node.firstElementChild) {
            const nested = node.querySelectorAll<T>(selector);
            if (nested.length > 0) {
              const target = (added ??= []);
              for (let k = 0; k < nested.length; k++) target.push(nested[k]);
            }
          }
        }
      }
      if (onRemoved && m.removedNodes.length > 0) {
        for (let j = 0; j < m.removedNodes.length; j++) {
          const node = m.removedNodes[j];
          if (!(node instanceof Element)) continue;
          if (node.matches(selector)) {
            (removed ??= []).push(node as unknown as T);
          }
          if (node.firstElementChild) {
            const nested = node.querySelectorAll<T>(selector);
            if (nested.length > 0) {
              const target = (removed ??= []);
              for (let k = 0; k < nested.length; k++) target.push(nested[k]);
            }
          }
        }
      }
    }

    if (removed && removed.length > 0) onRemoved?.(removed);
    if (added && added.length > 0) onAdded(added);
  });

  mo.observe(root, { childList: true, subtree: true });
  return () => mo.disconnect();
}
