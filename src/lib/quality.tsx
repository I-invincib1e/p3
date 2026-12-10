import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { detectCapabilities, type Capabilities } from '@/lib/capabilities';
import { readLocal, writeLocal } from '@/lib/storage';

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

const ORDER: Tier[] = ['low', 'medium', 'high'];
const STORAGE_KEY = 'sp:quality';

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

  let snap: Snapshot = { mode, tier: mode === 'auto' ? autoStart : mode, renderer: 'pending', caps };
  const listeners = new Set<() => void>();
  let slow = 0;
  let fast = 0;
  let cooldown = 0;
  let lastFps = 0;

  const set = (patch: Partial<Snapshot>) => {
    snap = { ...snap, ...patch };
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
      slow = fast = 0;
      set({ mode: m, tier: m === 'auto' ? autoStart : m });
    },
    setRenderer(r: RendererKind) {
      if (snap.renderer !== r) set({ renderer: r });
    },
    fps() {
      return lastFps;
    },
    reportFps(fps: number) {
      lastFps = fps;
      if (snap.mode !== 'auto') return;
      if (cooldown > 0) {
        cooldown--;
        return;
      }
      const i = ORDER.indexOf(snap.tier);
      if (fps < 47) {
        fast = 0;
        if (++slow >= 2 && i > 0) {
          slow = 0;
          cooldown = 3;
          set({ tier: ORDER[i - 1] });
        }
      } else if (fps > 57) {
        slow = 0;
        if (++fast >= 6 && ORDER[i] !== maxAuto) {
          fast = 0;
          cooldown = 3;
          set({ tier: ORDER[i + 1] });
        }
      } else {
        slow = fast = 0;
      }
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
