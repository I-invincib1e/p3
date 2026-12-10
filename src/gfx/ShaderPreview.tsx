import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { previewFrag } from '@/gfx/shaders/fragments.glsl';
import { useShaderCanvas } from '@/gfx/useShaderCanvas';
import { useInView } from '@/lib/useInView';
import { useBus } from '@/lib/bus';

const fallbackTint = [
  'radial-gradient(60% 60% at 50% 50%, rgb(176 150 255 / 0.35), transparent 70%)',
  'radial-gradient(60% 60% at 40% 40%, rgb(127 231 255 / 0.25), transparent 70%)',
  'radial-gradient(50% 50% at 50% 50%, rgb(255 158 199 / 0.3), transparent 70%)',
  'conic-gradient(from 120deg at 50% 50%, rgb(127 231 255 / 0.25), rgb(176 150 255 / 0.3), rgb(255 158 199 / 0.25), rgb(127 231 255 / 0.25))',
];

type Props = { mode: number; image?: string; alt?: string; className?: string; intensity?: number };

function PreviewCanvas({ mode, image, alt, visible, intensity }: { mode: number; image?: string; alt?: string; visible: boolean; intensity: number }) {
  const bus = useBus();
  const state = useRef({ time: Math.random() * 50, reveal: 0, hover: 0, hoverTarget: 0, mx: 0.5, my: 0.5, hasTex: 0 });
  const visibleRef = useRef(visible);
  const mountedRef = useRef(true);
  const [imgFailed, setImgFailed] = useState(false);
  visibleRef.current = visible;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const { canvasRef, rendererRef, status } = useShaderCanvas(previewFrag, {
    running: visible,
    onInit: (r) => {
      r.u1f('uMode', mode);
      r.u1f('uHasTex', 0);
      if (bus.reducedMotion) state.current.reveal = 1.2;
      if (image) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => {
          if (!mountedRef.current || rendererRef.current !== r || r.gl.isContextLost()) return;
          r.setTexture(img);
          state.current.hasTex = 1;
        };
        img.onerror = () => {
          if (mountedRef.current) setImgFailed(true);
        };
        img.src = image;
      }
    },
    onFrame: (r, dt) => {
      const s = state.current;
      if (!bus.reducedMotion) s.time += dt * (1 + s.hover * 0.6) * intensity;
      if (visibleRef.current && s.reveal < 1.2) s.reveal = Math.min(1.2, s.reveal + dt * 0.75);
      s.hover += (s.hoverTarget - s.hover) * 0.08;
      r.u1f('uTime', s.time);
      r.u1f('uReveal', s.reveal);
      r.u1f('uHover', s.hover);
      r.u1f('uHasTex', s.hasTex);
      r.u2f('uMouse', s.mx, s.my);
    },
  });

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.current.mx = (e.clientX - rect.left) / rect.width;
    state.current.my = 1 - (e.clientY - rect.top) / rect.height;
  };

  if (status === 'failed') {
    if (image && !imgFailed) {
      return (
        <img
          src={image}
          alt={alt ?? ''}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      );
    }
    return <div className="absolute inset-0" style={{ background: fallbackTint[mode] }} />;
  }

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      onPointerMove={onMove}
      onPointerEnter={() => (state.current.hoverTarget = 1)}
      onPointerLeave={() => (state.current.hoverTarget = 0)}
    />
  );
}

export function ShaderPreview({ mode, image, alt, className = '', intensity = 1 }: Props) {
  const [nearRef, near] = useInView<HTMLDivElement>({ rootMargin: '300px' });
  const [visRef, visible] = useInView<HTMLDivElement>({ threshold: 0.15 });
  return (
    <div ref={nearRef} className={`relative overflow-hidden bg-obsidian-2 ${className}`} aria-hidden={!alt}>
      <div ref={visRef} className="absolute inset-0" style={{ background: fallbackTint[mode], opacity: 0.35 }} />
      {near && <PreviewCanvas mode={mode} image={image} alt={alt} visible={visible} intensity={intensity} />}
    </div>
  );
}
