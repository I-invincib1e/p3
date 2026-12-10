import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useBus } from '@/lib/bus';
import { readLocal, removeLocal, writeLocal } from '@/lib/storage';

export const achievementList = [
  { id: 'boot', log: 'a second mind spun up somewhere below the fold' },
  { id: 'terminal', log: 'someone found the door behind the wallpaper' },
  { id: 'sudo', log: 'privilege requested. privilege politely declined' },
  { id: 'konami', log: 'up, up, down, down. the colours remember 1986' },
  { id: 'poke', log: 'the sculpture flinched. it will not forget' },
  { id: 'lab', log: 'a constant was changed. physics filed a complaint' },
  { id: 'capture', log: 'one frame left the building' },
  { id: 'universe', log: 'the experiment escaped containment' },
  { id: 'explorer', log: 'every room of the mind has been visited' },
  { id: 'time', log: 'you listened to the escapement' },
  { id: 'sound', log: 'the room started humming' },
  { id: 'project', log: 'went past the surface of a case file' },
  { id: 'console', log: 'an inspector was seen near the console' },
  { id: 'curator', log: 'all six experiments were woken, one at a time' },
  { id: 'singularity', log: 'mass was increased until light gave up' },
  { id: 'abyss', log: 'zoomed until the numbers ran out of decimals' },
  { id: 'genesis', log: 'something was seeded. it is still growing' },
] as const;

const ambient = new Set<string>(['boot', 'terminal']);
export const hasDiscoveries = (unlocked: Set<string>) => [...unlocked].some((id) => !ambient.has(id));

export type AchievementId = (typeof achievementList)[number]['id'];

const KEY = 'sp:achievements';

type Ctx = { unlocked: Set<AchievementId>; unlock: (id: AchievementId) => void; reset: () => void };

const AchievementsContext = createContext<Ctx | null>(null);

function load(): Set<AchievementId> {
  try {
    return new Set(JSON.parse(readLocal(KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export function AchievementsProvider({ children }: { children: ReactNode }) {
  const bus = useBus();
  const [unlocked, setUnlocked] = useState<Set<AchievementId>>(load);
  const [whisper, setWhisper] = useState<{ key: number; text: string } | null>(null);
  const ref = useRef(unlocked);
  ref.current = unlocked;

  const unlock = useCallback(
    (id: AchievementId) => {
      if (ref.current.has(id)) return;
      const next = new Set(ref.current).add(id);
      ref.current = next;
      setUnlocked(next);
      writeLocal(KEY, JSON.stringify([...next]));
      bus.pulse.value = 1;
      bus.tint.value += 0.5;
      setWhisper({ key: Date.now(), text: achievementList.find((a) => a.id === id)!.log });
    },
    [bus],
  );

  const reset = useCallback(() => {
    ref.current = new Set();
    setUnlocked(new Set());
    removeLocal(KEY);
  }, []);

  useEffect(() => {
    if (!whisper) return;
    const id = window.setTimeout(() => setWhisper(null), 4300);
    return () => window.clearTimeout(id);
  }, [whisper]);

  useEffect(() => {
    const w = window as Window & { invi?: Record<string, () => string> };
    w.invi = {
      hello: () => {
        unlock('console');
        return 'Hello, fellow inspector. Noted. Now close DevTools and go outside. (Or press ~)';
      },
    };
  }, [unlock]);

  useEffect(() => {
    console.log(
      '%cRushikesh Pawar (Invi)%c\nYou opened the console. Curiosity detected.\nType  invi.hello()  if you want to be noticed.',
      'font: italic 28px "Instrument Serif", serif; color: #b096ff;',
      'font: 12px "JetBrains Mono", monospace; color: #9b98a8; line-height: 1.6;',
    );
  }, []);

  const value = useMemo(() => ({ unlocked, unlock, reset }), [unlocked, unlock, reset]);

  return (
    <AchievementsContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-5 right-5 z-[80] max-w-[min(22rem,calc(100vw-2.5rem))]"
        aria-live="polite"
      >
        {whisper && (
          <p
            key={whisper.key}
            className="whisper border border-white/15 bg-obsidian-2/95 px-3.5 py-2 font-mono text-[11px] lowercase tracking-[0.14em] text-platinum shadow-xl"
          >
            {whisper.text}
          </p>
        )}
      </div>
    </AchievementsContext.Provider>
  );
}

export function useAchievements() {
  const c = useContext(AchievementsContext);
  if (!c) throw new Error('AchievementsProvider missing');
  return c;
}
