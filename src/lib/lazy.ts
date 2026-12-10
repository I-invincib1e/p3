import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

async function loadWithRetry<T>(loader: () => Promise<T>): Promise<T> {
  try {
    return await loader();
  } catch (firstError) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    try {
      return await loader();
    } catch {
      throw firstError;
    }
  }
}

/**
 * Lazy-load a named React component export with automatic single retry
 * and runtime export validation so broken chunks fail predictably.
 */
export function lazyNamed<
  TProps extends object = Record<string, never>,
  TKey extends string = string,
>(
  loader: () => Promise<Record<TKey, ComponentType<TProps>>>,
  exportName: TKey,
): LazyExoticComponent<ComponentType<TProps>> {
  return lazy(async () => {
    const mod = await loadWithRetry(loader);
    const comp = mod[exportName];
    if (!comp) {
      throw new Error(`Lazy module missing expected export "${exportName}"`);
    }
    return { default: comp };
  });
}

/**
 * Lazy-load a default React component export with automatic single retry.
 */
export function lazyDefault<TProps extends object = Record<string, never>>(
  loader: () => Promise<{ default: ComponentType<TProps> }>,
): LazyExoticComponent<ComponentType<TProps>> {
  return lazy(async () => {
    const mod = await loadWithRetry(loader);
    if (!mod?.default) {
      throw new Error('Lazy module missing default export');
    }
    return mod;
  });
}
