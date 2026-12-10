import { backgroundWGSL } from '@/gfx/shaders/background.wgsl';
import { backgroundFrag } from '@/gfx/shaders/fragments.glsl';
import { createFragmentRenderer } from '@/gfx/webgl';

export const BG_FLOATS = 52;

export type BackgroundRenderer = {
  kind: 'webgpu' | 'webgl';
  resize: (w: number, h: number) => void;
  render: (data: Float32Array) => void;
  dispose: () => void;
};

export async function createWebGPUBackground(canvas: HTMLCanvasElement, onLost?: () => void): Promise<BackgroundRenderer | null> {
  if (!navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) return null;
  const fallback =
    (adapter as GPUAdapter & { isFallbackAdapter?: boolean }).isFallbackAdapter === true ||
    (adapter.info as (GPUAdapterInfo & { isFallbackAdapter?: boolean }) | undefined)?.isFallbackAdapter === true;
  if (fallback) return null;
  const device = await adapter.requestDevice();
  const ctx = canvas.getContext('webgpu');
  if (!ctx) {
    device.destroy();
    return null;
  }
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device, format, alphaMode: 'opaque' });

  const module = device.createShaderModule({ code: backgroundWGSL });
  const info = await module.getCompilationInfo();
  if (info.messages.some((m) => m.type === 'error')) {
    console.warn('WGSL compile failed', info.messages);
    device.destroy();
    return null;
  }
  const pipeline = await device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
    primitive: { topology: 'triangle-list' },
  });
  const ubo = device.createBuffer({ size: BG_FLOATS * 4, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: ubo } }],
  });

  let lost = false;
  let disposed = false;
  void device.lost.then(() => {
    lost = true;
    if (!disposed) onLost?.();
  });

  return {
    kind: 'webgpu',
    resize(w, h) {
      canvas.width = w;
      canvas.height = h;
    },
    render(data) {
      if (lost || disposed || canvas.width === 0 || canvas.height === 0) return;
      try {
        device.queue.writeBuffer(ubo, 0, data.buffer, data.byteOffset, data.byteLength);
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({
          colorAttachments: [
            { view: ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 0.027, g: 0.027, b: 0.04, a: 1 } },
          ],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);
        pass.draw(3);
        pass.end();
        device.queue.submit([encoder.finish()]);
      } catch {
        lost = true;
        if (!disposed) onLost?.();
      }
    },
    dispose() {
      disposed = true;
      ubo.destroy();
      device.destroy();
    },
  };
}

export function createWebGLBackground(canvas: HTMLCanvasElement): BackgroundRenderer | null {
  const r = createFragmentRenderer(canvas, backgroundFrag);
  if (!r) return null;
  return {
    kind: 'webgl',
    resize: (w, h) => r.resize(w, h),
    render(d) {
      r.u4fv('u0', d.subarray(0, 4));
      r.u4fv('u1', d.subarray(4, 8));
      r.u4fv('u2', d.subarray(8, 12));
      r.u4fv('u3', d.subarray(12, 16));
      r.u4fv('u4', d.subarray(16, 20));
      r.u4fv('uTrail[0]', d.subarray(20, 52));
      r.render();
    },
    dispose: () => r.dispose(),
  };
}
