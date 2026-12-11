import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { detectCapabilities, type Capabilities } from '@/lib/capabilities';
import { readLocal, writeLocal } from '@/lib/storage';
import { perfStore, type PerfQualityTransition } from '@/lib/perf';
import {
  createGovernorState,
  evaluateQualitySample,
  type QualityGovernorState,
  type QualitySample,
} from '@/lib/qualityGovernor';

export type QualityMode = 'auto' | 'low' | 'medium' | 'high';
export type Tier = 'low' | 'medium' | 'high';
export type RendererKind = 'pending' | 'webgpu' | 'webgl' | 'static';

export type TierSettings = {
  dpr: number;
  bgScale: number;
  octaves: number;
  sculptDetail: number;
  particles: number;
  fpsCap: number;
  previewScale: number;
};

export const tierSettings: Record<Tier, TierSettings> = {
  low: { dpr: 1, bgScale: 0.3, octaves: 3, sculptDetail: 18, particles: 500, fpsCap: 30, previewScale: 0.5 },
  medium: { dpr: 1.5, bgScale: 0.42, octaves: 4, sculptDetail: 40, particles: 1400, fpsCap: 60, previewScale: 0.75 },
  high: { dpr: 2, bgScale: 0.6, octaves: 5, sculptDetail: 72, particles: 2800, fpsCap: 60, previewScale: 1 },
};

const STORAGE_KEY = 'sp:quality';
const MAX_TRANSITIONS = 12;

type Snapshot = { mode: QualityMode; tier: Tier; renderer: RendererKind; caps: Capabilities };

const softwareTierSettings: Record<Tier, TierSettings> = {
  low: { ...tierSettings.low, dpr: 1, fpsCap: Math.min(tierSettings.low.fpsCap, 30) },
  medium: { ...tierSettings.medium, dpr: 1, fpsCap: Math.min(tierSettings.medium.fpsCap, 30) },
  high: { ...tierSettings.high, dpr: 1, fpsCap: Math.min(tierSettings.high.fpsCap, 30) },
};

function resolveSettings(tier: Tier, softwareGl: boolean): TierSettings {
  return softwareGl ? softwareTierSettings[tier] : tierSettings[tier];
}

function createQualityStore() {
  const caps = detectCapabilities();
  const maxAuto: Tier = caps.softwareGl ? 'low' : caps.coarsePointer ? 'medium' : 'high';
  const autoStart: Tier = caps.coarsePointer || caps.lowPower ? 'low' : 'medium';
  const saved = readLocal(STORAGE_KEY) as QualityMode | null;
  const mode: QualityMode = saved && ['auto', 'low', 'medium', 'high'].includes(saved) ? saved : 'auto';
  const initialTier: Tier = mode === 'auto' ? autoStart : mode;

  let snap: Snapshot = { mode, tier: initialTier, renderer: 'pending', caps };
  let govState: QualityGovernorState = createGovernorState(mode, initialTier);
  const listeners = new Set<() => void>();
  const transitions: PerfQualityTransition[] = [];
  let lastFps = 0;
  let lastSample: QualitySample | null = null;

  const syncPerf = () => {
    perfStore.setQuality({
      mode: snap.mode,
      tier: snap.tier,
      maxAuto,
      softwareGl: caps.softwareGl,
    });
    perfStore.setBackend(snap.renderer);
  };
  syncPerf();

  const recordTransition = (transition: PerfQualityTransition) => {
    transitions.push(transition);
    if (transitions.length > MAX_TRANSITIONS) transitions.shift();
    perfStore.recordTransition(transition);
  };

  const set = (patch: Partial<Snapshot>) => {
    snap = { ...snap, ...patch };
    syncPerf();
    listeners.forEach((l) => l());
  };

  return {
    get: () => snap,
    settings: () => resolveSettings(snap.tier, caps.softwareGl),
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    setMode(m: QualityMode) {
      writeLocal(STORAGE_KEY, m);
      const nextTier: Tier = m === 'auto' ? autoStart : m;
      const prevTier = snap.tier;
      const prevMode = snap.mode;
      govState = createGovernorState(m, nextTier);
      set({ mode: m, tier: nextTier });
      if (prevMode !== m || prevTier !== nextTier) {
        recordTransition({
          at: Date.now(),
          from: prevTier,
          to: nextTier,
          mode: m,
          reason: m === 'auto' ? `Switched to auto governor (initial tier ${nextTier})` : `Manual quality mode set to ${m}`,
        });
      }
    },
    setRenderer(r: RendererKind) {
      if (snap.renderer !== r) set({ renderer: r });
    },
    fps() {
      return lastFps;
    },
    lastMetrics() {
      return lastSample;
    },
    transitions() {
      return transitions;
    },
    reportMetrics(sample: QualitySample) {
      lastSample = sample;
      lastFps = sample.submittedFps;
      const decision = evaluateQualitySample(govState, sample, { maxAuto });
      govState = decision.state;
      if (decision.changed && decision.transition) {
        set({ tier: govState.tier });
        recordTransition(decision.transition);
      }
    },
    reportFps(fps: number) {
      const targetFps = resolveSettings(snap.tier, caps.softwareGl).fpsCap;
      this.reportMetrics({ submittedFps: fps, targetFps });
    },
  };
}

export type QualityStore = ReturnType<typeof createQualityStore>;

const QualityContext = createContext<QualityStore | null>(null);

export function QualityProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createQualityStore);
  return <QualityContext.Provider value={store}>{children}</QualityContext.Provider>;
}

export function useQualityStore() {
  const s = useContext(QualityContext);
  if (!s) throw new Error('QualityProvider missing');
  return s;
}

export function useQuality() {
  const store = useQualityStore();
  const snap = useSyncExternalStore(store.subscribe, store.get, store.get);
  return { ...snap, settings: store.settings(), setMode: store.setMode };
}
