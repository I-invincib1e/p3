import { isMotionReduced } from '@/lib/motion';

const SCROLL_KEY = 'sp:home-scroll';

export const prefersReducedMotion = () => isMotionReduced();

export function saveHomeScroll() {
  sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
}

export function hasHomeScroll() {
  return sessionStorage.getItem(SCROLL_KEY) !== null;
}

export function consumeHomeScroll(): number | null {
  const v = sessionStorage.getItem(SCROLL_KEY);
  sessionStorage.removeItem(SCROLL_KEY);
  return v === null ? null : Number(v);
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  return true;
}
