import { useEffect, useRef, useState } from 'react';
import { Settings2 } from 'lucide-react';
import { useQuality, type QualityMode } from '@/lib/quality';
import { useSound } from '@/lib/sound';
import { useBus } from '@/lib/bus';
import { useAchievements } from '@/lib/achievements';
import { getMotionPref, isMotionReduced, setMotionPref, type MotionPref } from '@/lib/motion';

const qualityModes: { id: QualityMode; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Med' },
  { id: 'high', label: 'High' },
];

const motionModes: { id: MotionPref; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'reduce', label: 'Reduced' },
  { id: 'full', label: 'Full' },
];

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div>
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">{label}</p>
      <div role="radiogroup" aria-label={label} className="grid gap-px bg-white/[0.06]" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={`press min-h-[44px] bg-obsidian-2 px-2 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-200 ${
              value === o.id ? 'text-platinum' : 'text-platinum-dim hover:text-platinum-muted'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SettingsDock() {
  const [open, setOpen] = useState(false);
  const [motion, setMotion] = useState<MotionPref>(getMotionPref);
  const { mode, setMode } = useQuality();
  const sound = useSound();
  const bus = useBus();
  const { unlock } = useAchievements();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const changeMotion = (m: MotionPref) => {
    setMotion(m);
    setMotionPref(m);
    bus.reducedMotion = isMotionReduced(m);
  };

  return (
    <div ref={root} className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[70] flex flex-col items-end md:bottom-6 md:right-6">
      {open && (
        <div
          id="settings-panel"
          role="dialog"
          aria-label="Display settings"
          className="drawer-up mb-3 w-[min(17rem,calc(100vw-2rem))] space-y-5 border hairline bg-obsidian-2/95 p-4"
          style={{ boxShadow: '0 24px 48px rgb(0 0 0 / 0.5)' }}
        >
          <Segmented label="Graphics" value={mode} options={qualityModes} onChange={setMode} />
          <Segmented label="Motion" value={motion} options={motionModes} onChange={changeMotion} />
          <div className="flex min-h-[44px] items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">Ambient sound</p>
            <button
              type="button"
              role="switch"
              aria-checked={sound.enabled}
              onClick={() => {
                if (!sound.enabled) unlock('sound');
                sound.toggle();
              }}
              className="press relative inline-flex h-11 w-11 items-center justify-end"
              aria-label="Ambient sound"
            >
              <span className="relative block h-5 w-9 border hairline bg-obsidian transition-colors">
                <span
                  className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 transition-[left,background-color] duration-300 ease-expo ${sound.enabled ? 'left-[calc(100%-0.9rem)] bg-platinum' : 'left-1 bg-platinum-dim'}`}
                />
              </span>
            </button>
          </div>
        </div>
      )}
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="settings-panel"
        aria-label="Display settings"
        className="press group grid h-11 w-11 place-items-center border border-white/[0.08] bg-obsidian/85 text-platinum-muted transition-colors duration-300 hover:border-white/25 hover:text-platinum"
      >
        <Settings2 className={`h-4 w-4 transition-transform duration-500 ease-expo ${open ? 'rotate-90 text-platinum' : 'group-hover:rotate-45'}`} aria-hidden />
      </button>
    </div>
  );
}
