const KEY = 'sp:motion';

export type MotionPref = 'system' | 'reduce' | 'full';

export function getMotionPref(): MotionPref {
  const v = localStorage.getItem(KEY);
  return v === 'reduce' || v === 'full' ? v : 'system';
}

export function isMotionReduced(pref: MotionPref = getMotionPref()) {
  if (pref === 'system') return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return pref === 'reduce';
}

export function setMotionPref(pref: MotionPref) {
  if (pref === 'system') localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, pref);
  applyMotionClass();
}

export function applyMotionClass() {
  const root = document.documentElement;
  root.classList.toggle('reduce-motion', isMotionReduced());
  root.classList.toggle('motion-full', getMotionPref() === 'full');
}
