import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { hasDiscoveries, useAchievements } from '@/lib/achievements';
import { useBus } from '@/lib/bus';
import { readLocal, writeLocal } from '@/lib/storage';
import { ClassifiedModule, IdentityModule, InventoryModule, LearningModule, QuestModule, TimeModule } from '@/components/sections/mentalOsApps';

type Module = { id: string; name: string; path: string; note: string; render: () => ReactNode };

const modules: Module[] = [
  { id: 'identity', name: 'Identity', path: 'character', note: 'Alias, traits & core directives', render: () => <IdentityModule /> },
  { id: 'inventory', name: 'Inventory', path: 'inventory', note: 'Equipped off-duty obsessions', render: () => <InventoryModule /> },
  { id: 'learning', name: 'Learning tree', path: 'skill_tree', note: 'Degrees & active study branches', render: () => <LearningModule /> },
  { id: 'quests', name: 'Quest log', path: 'quests', note: 'Procedural side-project ideas', render: () => <QuestModule /> },
  { id: 'time', name: 'Horology', path: 'escapement', note: 'Live mechanical dial & notes', render: () => <TimeModule /> },
];
const classified: Module = { id: 'classified', name: 'Classified', path: 'classified', note: 'Recovered discoveries', render: () => <ClassifiedModule /> };

const bootScript = [
  'invi/os — cognitive kernel',
  'mounting /dev/curiosity ............ ok',
  'loading automation.ko ............... ok',
  'restoring save file ................. ok',
  'starting question_defaults .......... ok',
];

const SKIP_KEY = 'sp:boot-skip';

function Corners() {
  return (
    <>
      <span className="os-frame-corner -left-px -top-px border-l border-t" aria-hidden />
      <span className="os-frame-corner -right-px -top-px border-r border-t" aria-hidden />
      <span className="os-frame-corner -bottom-px -left-px border-b border-l" aria-hidden />
      <span className="os-frame-corner -bottom-px -right-px border-b border-r" aria-hidden />
    </>
  );
}

export function MentalOS() {
  const [phase, setPhase] = useState<'off' | 'booting' | 'on'>('off');
  const [lines, setLines] = useState(0);
  const [tab, setTab] = useState('identity');
  const [visited, setVisited] = useState<Set<string>>(() => new Set(['identity']));
  const { unlocked, unlock } = useAchievements();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bus = useBus();

  const finish = () => {
    setPhase('on');
    unlock('boot');
  };

  const boot = (startTab?: string) => {
    if (startTab) {
      setTab(startTab);
      setVisited((s) => (s.has(startTab) ? s : new Set(s).add(startTab)));
    }
    if (readLocal(SKIP_KEY) || bus.reducedMotion) return finish();
    setLines(0);
    setPhase('booting');
  };

  const skip = () => {
    writeLocal(SKIP_KEY, '1');
    finish();
  };

  useEffect(() => {
    if (phase !== 'booting') return;
    const t = window.setTimeout(() => (lines >= bootScript.length ? finish() : setLines((n) => n + 1)), lines >= bootScript.length ? 380 : 190);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, lines]);

  useEffect(() => {
    if (modules.every((t) => visited.has(t.id))) unlock('explorer');
  }, [visited, unlock]);

  const all = hasDiscoveries(unlocked) ? [...modules, classified] : modules;
  const idx = Math.max(0, all.findIndex((t) => t.id === tab));
  const current = all[idx];

  const open = (i: number, focus = false) => {
    const m = all[i];
    if (!m) return;
    setTab(m.id);
    setVisited((s) => (s.has(m.id) ? s : new Set(s).add(m.id)));
    if (focus) tabRefs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    if (el.closest('input, textarea')) return;
    const n = Number(e.key);
    if (n >= 1 && n <= all.length) {
      open(n - 1, el.getAttribute('role') === 'tab');
      return;
    }
    if (el.getAttribute('role') !== 'tab') return;
    if (e.key === 'Home') {
      e.preventDefault();
      open(0, true);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      open(all.length - 1, true);
      return;
    }
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    open((idx + dir + all.length) % all.length, true);
  };

  return (
    <section id="mental-os" data-tint="0.7" data-calm="0.2" className="section-pad relative" aria-labelledby="os-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-6 sm:gap-8 md:grid-cols-12 md:items-end">
          <SectionHeading
            index="07"
            eyebrow="Mental OS"
            className="md:col-span-8"
            title={
              <span id="os-title">
                Inside the <em className="italic text-platinum-muted">runtime</em>
              </span>
            }
          />
          <p className="text-base leading-relaxed text-platinum-muted md:col-span-4" data-animate>
            Optional interactive character sheet behind Invi: traits, inventory, learning tree, procedural quests, and a live escapement dial.
          </p>
        </div>

        <div className="relative mt-10 border border-white/[0.09] bg-obsidian-2/55 sm:mt-14" style={{ boxShadow: '0 24px 48px rgb(0 0 0 / 0.35)' }} data-animate>
          <Corners />
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim sm:px-6">
            <span className="flex items-center gap-2.5">
              <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${phase === 'on' ? 'bg-violet-300' : 'bg-platinum-dim/60'}`} aria-hidden />
              <span className="text-platinum-muted">invi@mind</span>
              <span className="hidden text-platinum-dim sm:inline">~/save_file</span>
            </span>
            <span>{phase === 'on' ? `/${current.path}` : phase === 'booting' ? 'booting' : 'standby'}</span>
          </div>

          {phase === 'off' && (
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
              <div className="lg:col-span-5">
                <p className="eyebrow text-violet-200/90">Interactive save file</p>
                <h3 className="mt-3 font-display text-3xl leading-tight text-platinum sm:text-4xl">
                  Boot the <em className="italic text-platinum-muted">cognitive kernel</em>
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-platinum-muted sm:text-base">
                  Launch the lightweight personal OS to inspect how Invi approaches fundamentals, curiosity, side quests, and horology.
                </p>
                <button
                  type="button"
                  onClick={() => boot()}
                  className="press mt-7 inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian transition-colors hover:bg-white sm:w-auto"
                  data-cursor="Boot"
                >
                  Boot invi@mind
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <ul className="grid gap-px border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:col-span-7">
                {modules.map((m, i) => (
                  <li key={m.id} className="bg-obsidian-2">
                    <button
                      type="button"
                      onClick={() => boot(m.id)}
                      className="group flex min-h-[68px] w-full flex-col justify-between p-4 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
                        <span className="tabular-nums text-violet-300/80">0{i + 1}</span>
                        <span>/{m.path}</span>
                      </span>
                      <span className="mt-2 font-display text-xl text-platinum transition-colors group-hover:text-white">{m.name}</span>
                      <span className="mt-1 text-xs text-platinum-muted">{m.note}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {phase === 'booting' && (
            <div className="relative min-h-[380px] p-6 font-mono text-xs leading-relaxed md:p-10" aria-live="polite">
              {bootScript.slice(0, lines).map((l, i) => (
                <p key={i} className="boot-line text-platinum-muted">
                  <span className="text-platinum-dim">[{(i * 0.217).toFixed(3)}]</span> {l}
                </p>
              ))}
              <span className="caret" aria-hidden />
              <button
                type="button"
                onClick={skip}
                className="absolute bottom-3 right-3 inline-flex min-h-[44px] items-center px-3 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted transition-colors hover:text-platinum"
              >
                Skip
              </button>
            </div>
          )}

          {phase === 'on' && (
            <div className="os-in grid min-h-[400px] md:grid-cols-[220px_1fr]" onKeyDown={onKey}>
              <div
                role="tablist"
                aria-label="Mental OS modules"
                className="no-scrollbar flex gap-1 overflow-x-auto border-b border-white/[0.07] p-2 md:flex-col md:border-b-0 md:border-r md:p-3"
              >
                {all.map((t, i) => {
                  const on = current.id === t.id;
                  const secret = t.id === 'classified';
                  return (
                    <button
                      key={t.id}
                      ref={(el) => (tabRefs.current[i] = el)}
                      type="button"
                      role="tab"
                      id={`os-tab-${t.id}`}
                      aria-selected={on}
                      aria-controls="os-panel"
                      tabIndex={on ? 0 : -1}
                      onClick={() => open(i)}
                      className={`group relative flex min-h-[44px] shrink-0 items-center gap-3 px-3 py-2 text-left transition-colors duration-300 ${
                        on ? 'bg-white/[0.05] text-platinum' : secret ? 'text-violet-300/70 hover:text-violet-200' : 'text-platinum-muted hover:text-platinum'
                      }`}
                    >
                      <span className={`absolute inset-y-2 left-0 w-px transition-transform duration-300 ease-spring ${on ? 'scale-y-100 bg-violet-300' : 'scale-y-0 bg-white/30'}`} aria-hidden />
                      <span className={`flex h-5 w-5 items-center justify-center border font-mono text-[9px] ${on ? 'border-violet-300/50 text-violet-200' : 'border-white/10 text-platinum-dim'}`} aria-hidden>
                        {i + 1}
                      </span>
                      <span className="whitespace-nowrap text-[13px]">{t.name}</span>
                    </button>
                  );
                })}
                <p className="mt-auto hidden px-3 pt-6 font-mono text-[9px] uppercase tracking-[0.2em] text-platinum-dim md:block">Keys 1–{all.length} switch</p>
              </div>
              <div id="os-panel" role="tabpanel" aria-labelledby={`os-tab-${current.id}`} key={current.id} className="os-module p-5 sm:p-6 md:p-10">
                {current.render()}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
