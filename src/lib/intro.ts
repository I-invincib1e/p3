import { readLocal, removeLocal, writeLocal } from '@/lib/storage';

const KEY = 'sp:intro-seen';
const EVENT = 'sp:reboot';

export function hasSeenIntro() {
  return readLocal(KEY) === '1';
}

export function markIntroSeen() {
  writeLocal(KEY, '1');
}

export function requestReboot() {
  removeLocal(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function onReboot(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
