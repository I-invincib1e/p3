import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

type Engine = { ctx: AudioContext; master: GainNode };

function createEngine(): Engine {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.Q.value = 6;
  filter.connect(master);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.06;
  lfoGain.gain.value = 260;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();

  [55, 82.41, 110.3, 164.8].forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = i % 2 ? 'triangle' : 'sine';
    o.frequency.value = f;
    o.detune.value = (i - 1.5) * 7;
    const g = ctx.createGain();
    g.gain.value = 0.22 / (i + 1);
    o.connect(g).connect(filter);
    o.start();
  });

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 1800;
  band.Q.value = 0.7;
  const ng = ctx.createGain();
  ng.gain.value = 0.012;
  src.connect(band).connect(ng).connect(master);
  src.start();

  return { ctx, master };
}

type Ctx = { enabled: boolean; toggle: () => void; setEnabled: (on: boolean) => void };
const SoundContext = createContext<Ctx | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(false);
  const engine = useRef<Engine | null>(null);

  const setEnabled = useCallback((on: boolean) => {
    if (on && !engine.current) engine.current = createEngine();
    const e = engine.current;
    if (e) {
      const t = e.ctx.currentTime;
      e.master.gain.cancelScheduledValues(t);
      e.master.gain.setValueAtTime(e.master.gain.value, t);
      if (on) {
        void e.ctx.resume();
        e.master.gain.linearRampToValueAtTime(0.09, t + 2);
      } else {
        e.master.gain.linearRampToValueAtTime(0, t + 0.6);
      }
    }
    setEnabledState(on);
  }, []);

  useEffect(() => () => void engine.current?.ctx.close(), []);

  const value = useMemo(
    () => ({ enabled, setEnabled, toggle: () => setEnabled(!enabled) }),
    [enabled, setEnabled],
  );
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const c = useContext(SoundContext);
  if (!c) throw new Error('SoundProvider missing');
  return c;
}
