/**
 * Pure timing policy for the editorial PageTransition curtain.
 *
 * Cuts mandatory first-visit blocking from 4800ms down to 900ms while preserving
 * an unhurried cinematic replay when explicitly invoked via the terminal `reboot`
 * command, and instant 0ms reveal under reduced motion or `?autostart=1`.
 */

export type IntroTimingInput = {
  firstVisit: boolean;
  isReboot: boolean;
  reducedMotion: boolean;
  autostart: boolean;
};

export const INTRO_FIRST_VISIT_MS = 900;
export const INTRO_REPEAT_VISIT_MS = 220;
export const INTRO_CINEMATIC_REBOOT_MS = 2400;
export const ROUTE_TRANSITION_HOLD_MS = 180;

export function isAutostartRequested(search: string): boolean {
  if (!search) return false;
  try {
    const params = new URLSearchParams(search);
    const val = params.get('autostart');
    return val === '1' || val === 'true';
  } catch {
    return false;
  }
}

export function resolveIntroHoldMs(input: IntroTimingInput): number {
  if (input.reducedMotion) return 0;
  if (input.isReboot) return INTRO_CINEMATIC_REBOOT_MS;
  if (input.autostart) return 0;
  return input.firstVisit ? INTRO_FIRST_VISIT_MS : INTRO_REPEAT_VISIT_MS;
}
