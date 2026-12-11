import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { buildPreviewFrag } from '@/gfx/shaders/fragments.glsl';
import { useShaderCanvas } from '@/gfx/useShaderCanvas';
import { useInView } from '@/lib/useInView';
import { useBus } from '@/lib/bus';
import { dampSnap, lambdaFromLerp60 } from '@/lib/damping';
import { subscribeMotion } from '@/lib/motion';

const HOVER_LAMBDA = lambdaFromLerp60(0.08);

const fallbackTint = [
  'radial-gradient(62% 54% at 32% 48%, rgb(185 157 255 / 0.34), transparent 72%), radial-gradient(48% 58% at 72% 44%, rgb(232 179 109 / 0.26), transparent 68%), linear-gradient(135deg, #090810 0%, #141022 100%)',
  'radial-gradient(58% 56% at 62% 42%, rgb(155 213 222 / 0.32), transparent 68%), conic-gradient(from 210deg at 36% 60%, rgb(155 213 222 / 0.16), rgb(185 157 255 / 0.24), transparent 55%), linear-gradient(145deg, #080b12 0%, #0e1622 100%)',
  'repeating-linear-gradient(125deg, rgb(240 236 230 / 0.05) 0px, rgb(240 236 230 / 0.05) 1px, transparent 1px, transparent 28px), radial-gradient(56% 52% at 50% 45%, rgb(185 157 255 / 0.26), transparent 72%), linear-gradient(160deg, #0a0910 0%, #171323 100%)',
  'radial-gradient(44% 44% at 50% 50%, rgb(242 172 212 / 0.28), transparent 68%), radial-gradient(64% 58% at 30% 65%, rgb(157 122 255 / 0.26), transparent 72%), linear-gradient(140deg, #0b0812 0%, #171024 100%)',
  'conic-gradient(from 120deg at 50% 50%, rgb(140 190 242 / 0.26), rgb(185 157 255 / 0.34), rgb(240 180 205 / 0.26), rgb(140 190 242 / 0.26)), linear-gradient(135deg, #08080f 0%, #151224 100%)',
];

type Props = { mode: number; image?: string; alt?: string; className?: string; intensity?: number };

function PreviewCanvas({
  mode,
  image,
  alt,
  visible,
  intensity,
}: {
  mode: number;
  image?: string;
  alt?: string;
  visible: boolean;
  intensity: number;
}) {
  const bus = useBus();
  const frag = useMemo(() => buildPreviewFrag(mode), [mode]);
  const state = useRef({
    time: Math.random() * 50,
    reveal: 0,
    hover: 0,
    hoverTarget: 0,
    mx: 0.5,
    my: 0.5,
    hasTex: 0,
  });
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

  const { hostRef, rendererRef, loopRef, status } = useShaderCanvas(frag, {
    running: visible,
    kind: 'preview',
    priority: 'preview',
    onInit: (r) => {
      r.u1f('uMode', mode);
      r.u1f('uHasTex', state.current.hasTex);
      if (bus.reducedMotion) state.current.reveal = 1.2;
      if (image && state.current.hasTex === 0) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => {
          if (!mountedRef.current || rendererRef.current !== r || r.isLost()) return;
          r.setTexture(img);
          state.current.hasTex = 1;
          loopRef.current?.wake();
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
      s.hover = dampSnap(s.hover, s.hoverTarget, HOVER_LAMBDA, dt, 1e-4);
      r.u1f('uTime', s.time);
      r.u1f('uReveal', s.reveal);
      r.u1f('uHover', s.hover);
      r.u1f('uHasTex', s.hasTex);
      r.u2f('uMouse', s.mx, s.my);

      // Under reduced motion, sleep at 0 Hz once reveal and hover have settled
      if (bus.reducedMotion && s.reveal >= 1.2 && s.hover === s.hoverTarget) {
        return false;
      }
      return true;
    },
  });

  useEffect(() => {
    return subscribeMotion(() => {
      if (visibleRef.current) loopRef.current?.wake();
    });
  }, [loopRef]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.current.mx = (e.clientX - rect.left) / rect.width;
    state.current.my = 1 - (e.clientY - rect.top) / rect.height;
    loopRef.current?.wake();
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
    <div
      ref={hostRef}
      className="absolute inset-0 h-full w-full"
      onPointerMove={onMove}
      onPointerEnter={() => {
        state.current.hoverTarget = 1;
        loopRef.current?.wake();
      }}
      onPointerLeave={() => {
        state.current.hoverTarget = 0;
        loopRef.current?.wake();
      }}
    />
  );
}

export function ShaderPreview({ mode, image, alt, className = '', intensity = 1 }: Props) {
  const [nearRef, near] = useInView<HTMLDivElement>({ rootMargin: '550px 0px', threshold: 0 });
  const [visRef, visible] = useInView<HTMLDivElement>({ rootMargin: '300px 0px', threshold: 0 });
  return (
    <div ref={nearRef} className={`relative overflow-hidden bg-obsidian-2 ${className}`} aria-hidden={!alt}>
      <div ref={visRef} className="absolute inset-0" style={{ background: fallbackTint[mode] }} />
      {near && <PreviewCanvas mode={mode} image={image} alt={alt} visible={visible} intensity={intensity} />}
    </div>
  );
}
