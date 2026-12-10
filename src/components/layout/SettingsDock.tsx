import { useState } from 'react';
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

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted">{label}</p>
      <div
        role="radiogroup"
        aria-label={label}
        className="grid gap-px bg-white/[0.08]"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={`press min-h-[38px] bg-obsidian-2 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-200 ${
              value === o.id ? 'bg-white/[0.09] text-platinum' : 'text-platinum-muted hover:text-platinum'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Reusable Graphics / Motion / Ambient sound settings section mounted inside the Menu drawer.
 */
export function SettingsControls({ className = '' }: { className?: string }) {
  const [motion, setMotion] = useState<MotionPref>(getMotionPref);
  const { mode, setMode } = useQuality();
  const sound = useSound();
  const bus = useBus();
  const { unlock } = useAchievements();

  const changeMotion = (m: MotionPref) => {
    setMotion(m);
    setMotionPref(m);
    bus.reducedMotion = isMotionReduced(m);
  };

  return (
    <div className={`space-y-3.5 ${className}`} aria-label="Display settings">
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Graphics" value={mode} options={qualityModes} onChange={setMode} />
        <Segmented label="Motion" value={motion} options={motionModes} onChange={changeMotion} />
      </div>
      <div className="flex min-h-[40px] items-center justify-between border-t border-white/[0.07] pt-2.5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted">Ambient sound</p>
        <button
          type="button"
          role="switch"
          aria-checked={sound.enabled}
          onClick={() => {
            if (!sound.enabled) unlock('sound');
            sound.toggle();
          }}
          className="press relative inline-flex h-10 w-11 items-center justify-end"
          aria-label="Ambient sound"
        >
          <span className="relative block h-5 w-9 border hairline bg-obsidian transition-colors">
            <span
              className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 transition-[left,background-color] duration-300 ease-expo ${
                sound.enabled ? 'left-[calc(100%-0.9rem)] bg-platinum' : 'left-1 bg-platinum-dim'
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
