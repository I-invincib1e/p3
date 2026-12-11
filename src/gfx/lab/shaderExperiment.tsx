import { useEffect, useRef } from 'react';
import type { FragmentRenderer } from '@/gfx/webgl';
import { useShaderCanvas } from '@/gfx/useShaderCanvas';
import type { ExperimentProps, LabPointer, Params } from '@/gfx/lab/types';
import { useBus } from '@/lib/bus';
import { useQualityStore, type TierSettings } from '@/lib/quality';

export type ShaderFrame<S> = (ctx: {
  r: FragmentRenderer;
  p: Params;
  s: S;
  dt: number;
  pointer: LabPointer;
  reduced: boolean;
  q: TierSettings;
  milestone: ExperimentProps['onMilestone'];
}) => void;

export function shaderExperiment<S extends object>(frag: string, init: () => S, frame: ShaderFrame<S>) {
  return function ShaderExperiment({ params, pointer, running, resetSignal, captureRef, onStatus, onMilestone }: ExperimentProps) {
    const bus = useBus();
    const store = useQualityStore();
    const state = useRef<S>(init());
    const milestone = useRef(onMilestone);
    milestone.current = onMilestone;

    const { hostRef, rendererRef, status } = useShaderCanvas(frag, {
      running,
      kind: 'experiment',
      priority: 'experiment',
      onFrame: (r, dt) =>
        frame({ r, p: params.current, s: state.current, dt, pointer: pointer.current, reduced: bus.reducedMotion, q: store.settings(), milestone: milestone.current }),
    });

    useEffect(() => {
      if (resetSignal) state.current = init();
    }, [resetSignal]);

    useEffect(() => {
      if (status === 'init') return;
      onStatus(status);
      captureRef.current =
        status === 'ready'
          ? () => {
              const r = rendererRef.current;
              if (!r || r.isLost()) return null;
              frame({ r, p: params.current, s: state.current, dt: 0, pointer: pointer.current, reduced: true, q: store.settings(), milestone: undefined });
              r.render();
              return r.canvas.toDataURL('image/png');
            }
          : null;
      return () => {
        captureRef.current = null;
      };
    }, [status, onStatus, captureRef, rendererRef, params, pointer, store]);

    return <div ref={hostRef} className="absolute inset-0 h-full w-full" />;
  };
}
