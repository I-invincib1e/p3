import { useEffect, useRef, type ReactNode } from 'react';
import type { ParamDef, Params } from '@/gfx/lab/types';

export function Collapsible({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.toggleAttribute('inert', !open);
  }, [open]);

  return (
    <div
      ref={ref}
      id={id}
      hidden={!open}
      aria-hidden={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-spring ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

export function ParamControls({
  defs,
  values,
  onChange,
  layout = 'grid',
}: {
  defs: ParamDef[];
  values: Params;
  onChange: (key: string, v: number) => void;
  layout?: 'grid' | 'column';
}) {
  const isColumn = layout === 'column';

  return (
    <div className={isColumn ? 'flex flex-col divide-y divide-white/[0.07]' : 'grid gap-x-8 gap-y-6 pb-2 pt-6 sm:grid-cols-2 lg:grid-cols-4'}>
      {defs.map((d) => {
        const v = values[d.key];
        if (d.toggle) {
          const on = v > 0.5;
          return (
            <div
              key={d.key}
              className={
                isColumn
                  ? 'flex items-center justify-between gap-4 py-4 first:pt-1'
                  : 'flex items-center justify-between gap-4 self-end border-b border-white/10 pb-3'
              }
            >
              <span id={`lab-${d.key}`} className="text-sm text-platinum">
                {d.label}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-labelledby={`lab-${d.key}`}
                onClick={() => onChange(d.key, on ? 0 : 1)}
                className="press relative inline-flex h-11 w-11 items-center justify-center shrink-0"
              >
                <span
                  className={`relative block h-5 w-9 rounded-full border transition-colors duration-300 ${on ? 'border-violet-300/60 bg-violet-400/30' : 'border-white/20 bg-white/5'}`}
                >
                  <span
                    className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-[left,background-color] duration-300 ease-expo ${on ? 'left-[calc(100%-0.9rem)] bg-platinum' : 'left-1 bg-platinum-muted'}`}
                    aria-hidden
                  />
                </span>
              </button>
            </div>
          );
        }
        if (d.options) {
          return (
            <fieldset key={d.key} className={isColumn ? 'py-4 first:pt-1' : 'sm:col-span-2'}>
              <legend className="mb-2.5 text-sm text-platinum">{d.label}</legend>
              <div className="flex flex-wrap gap-1.5">
                {d.options.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={v === i}
                    onClick={() => onChange(d.key, i)}
                    className={`press min-h-[44px] border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-300 ${
                      v === i ? 'border-violet-300/70 bg-violet-400/15 text-platinum' : 'border-white/10 text-platinum-muted hover:border-white/25 hover:text-platinum'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </fieldset>
          );
        }
        return (
          <label key={d.key} className={isColumn ? 'block py-4 first:pt-1' : 'block'}>
            <span className="mb-2 flex items-baseline justify-between gap-3">
              <span className="text-sm text-platinum">{d.label}</span>
              <span className="font-mono text-xs tabular-nums text-violet-200/90">{d.fmt ? d.fmt(v) : v}</span>
            </span>
            <input
              type="range"
              className="range w-full"
              min={d.min}
              max={d.max}
              step={d.step}
              aria-valuetext={d.fmt ? d.fmt(v) : String(v)}
              value={v}
              onChange={(e) => onChange(d.key, Number(e.target.value))}
            />
          </label>
        );
      })}
    </div>
  );
}
