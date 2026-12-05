import { isMotionReduced } from '@/lib/motion';

export type Capabilities = {
  webgl: boolean;
  webgpu: boolean;
  reducedMotion: boolean;
  coarsePointer: boolean;
  lowPower: boolean;
};

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const ctx = c.getContext('webgl2') || c.getContext('webgl');
    const ok = !!ctx;
    (ctx as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function detectCapabilities(): Capabilities {
  const mm = (q: string) => window.matchMedia(q).matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    webgl: hasWebGL(),
    webgpu: 'gpu' in navigator,
    reducedMotion: isMotionReduced(),
    coarsePointer: mm('(pointer: coarse)'),
    lowPower: (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4,
  };
}
