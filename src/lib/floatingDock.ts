export type DockAction = {
  label: string;
  to: string;
};

export type DockVisibilityInput = {
  pathname: string;
  scrollY: number;
  viewportWidth: number;
  footerVisible: boolean;
  menuOpen: boolean;
  terminalOpen: boolean;
};

/**
 * Resolves whether the floating bottom command dock should be visible.
 * Guarantees zero overlap with full-screen workbenches, overlays, the footer,
 * and narrow-viewport hero bottom bars.
 */
export function resolveDockVisibility(input: DockVisibilityInput): boolean {
  if (input.pathname === '/lab/interfaces') return false;
  if (input.menuOpen || input.terminalOpen) return false;
  if (input.footerVisible) return false;

  // On narrow viewports (< 1024px) while sitting at the very top of the Home hero,
  // wait until the user scrolls past the hero footer row so nothing collides.
  if (input.pathname === '/' && input.viewportWidth < 1024 && input.scrollY < 140) {
    return false;
  }

  return true;
}

/**
 * Matches an active route in the floating dock using exact-or-child semantics,
 * mapping case studies under `/projects/:slug` to `/work` and sub-labs to `/lab`.
 */
export function resolveActiveDockRoute(pathname: string): string {
  if (pathname === '/') return '/';
  if (pathname === '/work' || pathname.startsWith('/work/') || pathname.startsWith('/projects/')) {
    return '/work';
  }
  if (pathname === '/lab' || pathname.startsWith('/lab/')) {
    return '/lab';
  }
  if (pathname === '/about' || pathname.startsWith('/about/')) {
    return '/about';
  }
  if (pathname === '/contact' || pathname.startsWith('/contact/')) {
    return '/contact';
  }
  return '/';
}

/**
 * Returns the context-aware high-contrast right-hand primary CTA block,
 * inspired by Awwwards' "Visit Sotd." dock action, tailored to the current chapter.
 */
export function resolveDockAction(pathname: string): DockAction {
  const active = resolveActiveDockRoute(pathname);
  switch (active) {
    case '/':
      return { label: 'View Work', to: '/work' };
    case '/work':
      return { label: 'Open LAB', to: '/lab' };
    case '/lab':
      return { label: 'Contact', to: '/contact' };
    case '/about':
      return { label: 'Contact', to: '/contact' };
    case '/contact':
      return { label: 'View Work', to: '/work' };
    default:
      return { label: 'View Work', to: '/work' };
  }
}

/**
 * Computes clamped 0..1 page scroll progress for the dock's top hairline indicator.
 */
export function computeScrollProgress(
  scrollY: number,
  documentHeight: number,
  viewportHeight: number,
): number {
  const scrollable = documentHeight - viewportHeight;
  if (scrollable <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / scrollable));
}
