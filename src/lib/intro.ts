const KEY = 'sp:intro-seen';
const EVENT = 'sp:reboot';

export function hasSeenIntro() {
  return localStorage.getItem(KEY) === '1';
}

export function markIntroSeen() {
  localStorage.setItem(KEY, '1');
}

export function requestReboot() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function onReboot(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
