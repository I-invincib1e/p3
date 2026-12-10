import { useSyncExternalStore } from 'react';
import { readLocal, removeLocal, writeLocal } from '@/lib/storage';

const KEY = 'sp:motion';

export type MotionPref = 'system' | 'reduce' | 'full';

const listeners = new Set<() => void>();
let mediaListening = false;

function notify() {
  listeners.forEach((l) => l());
}

function ensureMediaListener() {
  if (mediaListening || typeof window === 'undefined') return;
  mediaListening = true;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onChange = () => {
    if (getMotionPref() === 'system') {
      applyMotionClass();
      notify();
    }
  };
  mq.addEventListener?.('change', onChange);
}

export function getMotionPref(): MotionPref {
  const v = readLocal(KEY);
  return v === 'reduce' || v === 'full' ? v : 'system';
}

export function isMotionReduced(pref: MotionPref = getMotionPref()) {
  if (pref === 'system') return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return pref === 'reduce';
}

export function setMotionPref(pref: MotionPref) {
  if (pref === 'system') removeLocal(KEY);
  else writeLocal(KEY, pref);
  applyMotionClass();
  notify();
}

export function applyMotionClass() {
  const root = document.documentElement;
  root.classList.toggle('reduce-motion', isMotionReduced());
  root.classList.toggle('motion-full', getMotionPref() === 'full');
}

export function subscribeMotion(listener: () => void) {
  ensureMediaListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, () => isMotionReduced(), () => false);
}

