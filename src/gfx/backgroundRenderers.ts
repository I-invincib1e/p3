import { backgroundWGSL } from '@/gfx/shaders/background.wgsl';
import { backgroundFrag } from '@/gfx/shaders/fragments.glsl';
import {
  BG_FLOATS,
  createBackgroundUniformViews,
  type BackgroundUniformViews,
} from '@/gfx/backgroundUniforms';
import type { WebGPUDeviceLostReason } from '@/gfx/contextRecovery';
import { createFragmentRenderer } from '@/gfx/webgl';
import { perfStore } from '@/lib/perf';

export { BG_FLOATS };

export type BackgroundRenderer = {
  kind: 'webgpu' | 'webgl';
  resize: (w: number, h: number) => void;
  render: (data: Float32Array) => void;
  dispose: () => void;
};

export type WebGPUBackgroundOptions = {
  onLost?: (reason: WebGPUDeviceLostReason) => void;
  isCancelled?: () => boolean;
};

export type WebGLBackgroundOptions = {
  onContextLost?: () => void;
  onContextRestored?: () => void;
};

export async function createWebGPUBackground(
  canvas: HTMLCanvasElement,
  opts: WebGPUBackgroundOptions = {},
): Promise<BackgroundRenderer | null> {
  if (!navigator.gpu || opts.isCancelled?.()) return null;
  // Always request a fresh adapter before requesting a device
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter || opts.isCancelled?.()) return null;
  const fallback =
    (adapter as GPUAdapter & { isFallbackAdapter?: boolean }).isFallbackAdapter === true ||
    (adapter.info as (GPUAdapterInfo & { isFallbackAdapter?: boolean }) | undefined)?.isFallbackAdapter === true;
  if (fallback) return null;

  const device = await adapter.requestDevice();
  if (opts.isCancelled?.()) {
    device.destroy();
    return null;
  }

  const ctx = canvas.getContext('webgpu');
  if (!ctx) {
    device.destroy();
    return null;
  }
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device, format, alphaMode: 'opaque' });

  const module = device.createShaderModule({ code: backgroundWGSL });
  const info = await module.getCompilationInfo();
  if (opts.isCancelled?.() || info.messages.some((m) => m.type === 'error')) {
    if (!opts.isCancelled?.()) console.warn('WGSL compile failed', info.messages);
    device.destroy();
    return null;
  }

  let pipeline: GPURenderPipeline;
  try {
    pipeline = await device.createRenderPipelineAsync({
      layout: 'auto',
      vertex: { module, entryPoint: 'vs' },
      fragment: { module, entryPoint: 'fs', targets: [{ format }] },
      primitive: { topology: 'triangle-list' },
    });
  } catch (e) {
    console.warn('WebGPU pipeline creation failed', e);
    device.destroy();
    return null;
  }

  if (opts.isCancelled?.()) {
    device.destroy();
    return null;
  }

  const ubo = device.createBuffer({
    size: BG_FLOATS * 4,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: ubo } }],
  });

  let lost = false;
  let disposed = false;
  perfStore.trackContext('webgpu', 1);
  void device.lost.then((lostInfo) => {
    lost = true;
    const reason: WebGPUDeviceLostReason = lostInfo?.reason ?? 'unknown';
    if (!disposed && reason !== 'destroyed') {
      opts.onLost?.(reason);
    }
  });

  return {
    kind: 'webgpu',
    resize(w, h) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    },
    render(data) {
      if (lost || disposed || canvas.width === 0 || canvas.height === 0) return;
      try {
        device.queue.writeBuffer(ubo, 0, data.buffer, data.byteOffset, data.byteLength);
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({
          colorAttachments: [
            {
              view: ctx.getCurrentTexture().createView(),
              loadOp: 'clear',
              storeOp: 'store',
              clearValue: { r: 0.027, g: 0.027, b: 0.04, a: 1 },
            },
          ],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);
        pass.draw(3);
        pass.end();
        device.queue.submit([encoder.finish()]);
      } catch {
        if (!lost && !disposed) {
          lost = true;
          opts.onLost?.('unknown');
        }
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      perfStore.trackContext('webgpu', -1);
      ubo.destroy();
      device.destroy();
    },
  };
}

export function createWebGLBackground(
  canvas: HTMLCanvasElement,
  opts: WebGLBackgroundOptions = {},
): BackgroundRenderer | null {
  const r = createFragmentRenderer(canvas, backgroundFrag, {
    onContextLost: opts.onContextLost,
    onContextRestored: opts.onContextRestored,
  });
  if (!r) return null;

  let cachedBuffer: Float32Array | null = null;
  let views: BackgroundUniformViews | null = null;

  return {
    kind: 'webgl',
    resize: (w, h) => r.resize(w, h),
    render(d) {
      if (r.isLost()) return;
      if (cachedBuffer !== d || !views) {
        cachedBuffer = d;
        views = createBackgroundUniformViews(d);
      }
      r.u4fv('u0', views.u0);
      r.u4fv('u1', views.u1);
      r.u4fv('u2', views.u2);
      r.u4fv('u3', views.u3);
      r.u4fv('u4', views.u4);
      r.u4fv('uTrail[0]', views.uTrail);
      r.render();
    },
    dispose: () => {
      cachedBuffer = null;
      views = null;
      r.dispose();
    },
  };
}
