import { isMotionReduced } from '@/lib/motion';

export type Capabilities = {
  webgl: boolean;
  webgpu: boolean;
  softwareGl: boolean;
  reducedMotion: boolean;
  coarsePointer: boolean;
  lowPower: boolean;
};

function probeWebGL(): { webgl: boolean; softwareGl: boolean } {
  try {
    const c = document.createElement('canvas');
    const ctx = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | WebGL2RenderingContext | null;
    if (!ctx) return { webgl: false, softwareGl: true };
    const ext = ctx.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : ctx.RENDERER;
    const gpu = String(ctx.getParameter(param) ?? '');
    const softwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    ctx.getExtension('WEBGL_lose_context')?.loseContext();
    return { webgl: true, softwareGl };
  } catch {
    return { webgl: false, softwareGl: true };
  }
}

export function detectCapabilities(): Capabilities {
  const mm = (q: string) => window.matchMedia(q).matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const { webgl, softwareGl } = probeWebGL();
  return {
    webgl,
    webgpu: 'gpu' in navigator && !softwareGl,
    softwareGl,
    reducedMotion: isMotionReduced(),
    coarsePointer: mm('(pointer: coarse)'),
    lowPower: softwareGl || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4,
  };
}

