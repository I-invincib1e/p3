import { isMotionReduced } from '@/lib/motion';
import { readSession, removeSession, writeSession } from '@/lib/storage';

const SCROLL_KEY = 'sp:home-scroll';

export const prefersReducedMotion = () => isMotionReduced();

export function saveHomeScroll() {
  writeSession(SCROLL_KEY, String(window.scrollY));
}

export function clearHomeScroll() {
  removeSession(SCROLL_KEY);
}

export function hasHomeScroll() {
  return readSession(SCROLL_KEY) !== null;
}

export function consumeHomeScroll(): number | null {
  const v = readSession(SCROLL_KEY);
  removeSession(SCROLL_KEY);
  return v === null ? null : Number(v);
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  return true;
}

