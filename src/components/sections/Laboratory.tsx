import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Camera, Check, ChevronDown, Orbit, RotateCcw } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Collapsible, ParamControls } from '@/components/sections/LabPanels';
import { experiments } from '@/gfx/lab/experiments';
import { defaultsOf, kindLabel, type LabPointer, type Params } from '@/gfx/lab/types';
import { useInView } from '@/lib/useInView';
import { useBus } from '@/lib/bus';
import { useAchievements } from '@/lib/achievements';

const quiet =
  'press inline-flex min-h-[44px] items-center gap-2 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted transition-colors hover:text-platinum disabled:opacity-40';
const pad = (n: number) => String(n).padStart(2, '0');

type Phase = 'idle' | 'leaving' | 'entering';
type Status = 'init' | 'ready' | 'failed';

export function Laboratory() {
  const bus = useBus();
  const { unlock } = useAchievements();
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [status, setStatus] = useState<Status>('init');
  const [values, setValues] = useState<Params>(() => defaultsOf(experiments[0].params));
  const [resetSignal, setResetSignal] = useState(0);
  const [panel, setPanel] = useState<'none' | 'controls' | 'how'>('none');
  const [applied, setApplied] = useState(bus.fx.applied);
  const [captured, setCaptured] = useState(false);
  const [stageRef, visible] = useInView<HTMLDivElement>({ threshold: 0.05 });
  const [sectionRef, near] = useInView<HTMLElement>({ rootMargin: '300px 0px' });

  const stored = useRef<Record<string, Params>>({});
  const pointer = useRef<LabPointer>({ x: 0.5, y: 0.5, inside: false, down: false });
  const captureRef = useRef<(() => string | null) | null>(null);
  const timer = useRef(0);
  const capturedTimer = useRef(0);
  const target = useRef(0);
  const activeRef = useRef(0);
  const visited = useRef(new Set<number>([0]));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const exp = experiments[active];
  const shown = experiments[selected];
  const params = useMemo(() => ({ current: stored.current[exp.id] ?? (stored.current[exp.id] = defaultsOf(exp.params)) }), [exp]);
  const Stage = exp.Component;

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(capturedTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!applied || !exp.fx) return;
    Object.assign(bus.fx, exp.fx(values));
  }, [applied, exp, values, bus]);

  const swap = useCallback(() => {
    const i = target.current;
    const next = experiments[i];
    if (activeRef.current !== i) setStatus('init');
    activeRef.current = i;
    setActive(i);
    setValues(stored.current[next.id] ?? defaultsOf(next.params));
    visited.current.add(i);
    if (visited.current.size === experiments.length) unlock('curator');
  }, [unlock]);

  const select = (i: number) => {
    setSelected(i);
    target.current = i;
    window.clearTimeout(timer.current);
    if (i === active && phase !== 'leaving') return;
    if (bus.reducedMotion) {
      swap();
      setPhase('idle');
      return;
    }
    setPhase('leaving');
    timer.current = window.setTimeout(() => {
      swap();
      setPhase('entering');
      timer.current = window.setTimeout(() => setPhase('idle'), 700);
    }, 420);
  };

  const selectRef = useRef(select);
  selectRef.current = select;
  useEffect(() => {
    const onLab = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (experiments[i]) selectRef.current(i);
    };
    window.addEventListener('sp:lab', onLab);
    return () => window.removeEventListener('sp:lab', onLab);
  }, []);

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? experiments.length - 1 : -1;
    if (!dir && jump < 0) return;
    e.preventDefault();
    const i = jump >= 0 ? jump : (selected + dir + experiments.length) % experiments.length;
    select(i);
    tabs.current[i]?.focus();
  };

  const onStatus = useCallback((s: 'ready' | 'failed') => setStatus(s), []);
  const onMilestone = useCallback((id: 'singularity' | 'abyss' | 'genesis') => unlock(id), [unlock]);

  const change = (key: string, v: number) => {
    const next = { ...values, [key]: v };
    stored.current[exp.id] = next;
    params.current = next;
    setValues(next);
    unlock('lab');
  };

  const reset = () => {
    const d = defaultsOf(exp.params);
    stored.current[exp.id] = d;
    params.current = d;
    setValues(d);
    setResetSignal((n) => n + 1);
  };

  const toggleUniverse = () => {
    const on = !applied;
    bus.fx.applied = on;
    if (on && exp.fx) {
      Object.assign(bus.fx, exp.fx(values));
      unlock('universe');
    }
    setApplied(on);
  };

  const capture = () => {
    const url = captureRef.current?.();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `invi-${exp.id}-${Date.now()}.png`;
    a.click();
    unlock('capture');
    setCaptured(true);
    window.clearTimeout(capturedTimer.current);
    capturedTimer.current = window.setTimeout(() => setCaptured(false), 1800);
  };

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    pointer.current.y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
  };

  const release = () => {
    pointer.current.down = false;
  };

  const togglePanel = (p: 'controls' | 'how') => setPanel((cur) => (cur === p ? 'none' : p));

  return (
    <section ref={sectionRef} id="laboratory" data-tint="0.9" className="section-pad relative" aria-labelledby="lab-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <SectionHeading
            index="06"
            eyebrow="The laboratory"
            className="md:col-span-8"
            title={
              <span id="lab-title">
                Five ways to <em>bend</em> <span className="text-outline font-sans font-bold not-italic tracking-[-0.04em]">a pixel</span>
              </span>
            }
          />
          <p className="text-base leading-relaxed text-platinum-muted md:col-span-4" data-animate>
            Live experiments running on your device. Each one says plainly whether it is real physics, exact maths, or a convincing trick.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Experiments"
          onKeyDown={onTabKey}
          className="no-scrollbar -mx-5 mt-10 flex gap-5 overflow-x-auto border-b border-white/10 px-5 sm:mt-12 md:mx-0 md:mt-14 md:grid md:grid-cols-5 md:gap-4 md:px-0"
          data-animate
        >
          {experiments.map((x, i) => {
            const on = i === selected;
            return (
              <button
                key={x.id}
                ref={(el) => (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={`lab-tab-${x.id}`}
                aria-selected={on}
                aria-controls="lab-stage"
                tabIndex={on ? 0 : -1}
                onClick={() => select(i)}
                className={`group relative min-h-[52px] shrink-0 pb-3.5 pt-1 text-left transition-colors duration-300 ${on ? 'text-platinum' : 'text-platinum-dim hover:text-platinum-muted'}`}
              >
                <span className="block font-mono text-[10px] tracking-[0.18em] tabular-nums">{pad(i + 1)}</span>
                <span className="mt-1 block whitespace-nowrap text-sm font-medium md:whitespace-normal">{x.name}</span>
                <span
                  className={`absolute inset-x-0 -bottom-px h-px origin-left bg-platinum transition-transform duration-500 ease-spring ${on ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'}`}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>

        <div className="mt-6" data-animate>
          <div
            ref={stageRef}
            id="lab-stage"
            role="tabpanel"
            aria-labelledby={`lab-tab-${exp.id}`}
            className={`editorial-plate aspect-[4/5] ${exp.id === 'geometry' || exp.id === 'spatial' ? 'touch-none' : 'touch-pan-y'} select-none bg-obsidian sm:aspect-[16/10] lg:aspect-[21/10]`}
            style={{ background: exp.fallback }}
            onPointerEnter={(e) => {
              pointer.current.inside = true;
              track(e);
            }}
            onPointerLeave={() => {
              pointer.current.inside = false;
              release();
            }}
            onPointerMove={track}
            onPointerDown={(e) => {
              track(e);
              pointer.current.inside = true;
              pointer.current.down = true;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={release}
            onPointerCancel={release}
            data-cursor={exp.cursor}
          >
            <div className={`lab-stage absolute inset-0 ${phase === 'leaving' ? 'is-leaving' : phase === 'entering' ? 'is-entering' : ''}`}>
              {near && status !== 'failed' && (
                <Suspense fallback={null}>
                  <Stage
                    key={exp.id}
                    params={params}
                    pointer={pointer}
                    running={visible}
                    resetSignal={resetSignal}
                    captureRef={captureRef}
                    onStatus={onStatus}
                    onMilestone={onMilestone}
                  />
                </Suspense>
              )}
              {status === 'failed' && (
                <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                  <p className="max-w-sm border border-white/10 bg-obsidian/90 p-4 text-sm text-platinum-muted">
                    Your browser doesn’t expose GPU graphics here, so this experiment can’t run live. What you see is a still impression of it.
                  </p>
                </div>
              )}
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 md:p-6">
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum/80">
                <span className={`h-1.5 w-1.5 rounded-full ${exp.kind === 'art' ? 'bg-warning-300' : 'bg-success-300'}`} aria-hidden />
                {kindLabel[exp.kind]}
              </span>
              {applied && (
                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-violet-100/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-300" aria-hidden />
                  backdrop linked
                </span>
              )}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/85 via-obsidian/30 to-transparent p-4 pt-20 md:p-6 md:pt-28">
              <div key={shown.id} className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2" aria-live="polite">
                <div>
                  <p className="font-display text-3xl leading-[1.05] text-platinum md:text-5xl">{shown.name}</p>
                  <p className="mt-1 font-display text-base italic text-platinum-muted md:text-xl">{shown.tagline}</p>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted">{shown.hint}</p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center">
              <button type="button" onClick={() => togglePanel('controls')} aria-expanded={panel === 'controls'} aria-controls="lab-controls" className={quiet}>
                Controls <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ease-spring ${panel === 'controls' ? 'rotate-180' : ''}`} />
              </button>
              <button type="button" onClick={() => togglePanel('how')} aria-expanded={panel === 'how'} aria-controls="lab-how" className={quiet}>
                How it works <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ease-spring ${panel === 'how' ? 'rotate-180' : ''}`} />
              </button>
            </div>
            <div className="flex w-full flex-wrap items-center gap-1 sm:w-auto">
              <button type="button" onClick={capture} disabled={status !== 'ready'} className={quiet}>
                {captured ? <Check className="h-3.5 w-3.5 text-success-300" /> : <Camera className="h-3.5 w-3.5" />}
                {captured ? 'Saved' : 'Capture'}
              </button>
              <button type="button" onClick={reset} className={quiet}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              {(exp.fx || applied) && (
                <button
                  type="button"
                  onClick={toggleUniverse}
                  aria-pressed={applied}
                  className={`press mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors duration-300 sm:ml-2 sm:mt-0 sm:w-auto ${
                    applied ? 'border border-violet-300/50 text-violet-100 hover:bg-violet-500/10' : 'bg-platinum text-obsidian hover:bg-white'
                  }`}
                >
                  <Orbit className="h-4 w-4" />
                  {applied ? 'Return the site to normal' : 'Let it take over the site'}
                </button>
              )}
            </div>
          </div>

          <Collapsible id="lab-controls" open={panel === 'controls'}>
            <ParamControls key={exp.id} defs={exp.params} values={values} onChange={change} />
          </Collapsible>

          <Collapsible id="lab-how" open={panel === 'how'}>
            <div className="grid gap-6 pb-2 pt-6 md:grid-cols-12">
              <div className="space-y-4 md:col-span-8">
                {exp.how.map((t) => (
                  <p key={t} className="text-base leading-relaxed text-platinum-muted">
                    {t}
                  </p>
                ))}
              </div>
              <p className="border-l border-white/15 pl-4 font-display text-lg italic leading-snug text-platinum md:col-span-4">{exp.honesty}</p>
            </div>
          </Collapsible>
        </div>
      </div>
    </section>
  );
}
