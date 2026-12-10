import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { hasDiscoveries, useAchievements } from '@/lib/achievements';
import { useBus } from '@/lib/bus';
import { readLocal, writeLocal } from '@/lib/storage';
import { ClassifiedModule, IdentityModule, InventoryModule, LearningModule, QuestModule, TimeModule } from '@/components/sections/mentalOsApps';

type Module = { id: string; name: string; path: string; render: () => ReactNode };

const modules: Module[] = [
  { id: 'identity', name: 'Identity', path: 'character', render: () => <IdentityModule /> },
  { id: 'inventory', name: 'Inventory', path: 'inventory', render: () => <InventoryModule /> },
  { id: 'learning', name: 'Learning tree', path: 'skill_tree', render: () => <LearningModule /> },
  { id: 'quests', name: 'Quest log', path: 'quests', render: () => <QuestModule /> },
  { id: 'time', name: 'Horology', path: 'escapement', render: () => <TimeModule /> },
];
const classified: Module = { id: 'classified', name: 'Classified', path: 'classified', render: () => <ClassifiedModule /> };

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

  const boot = () => {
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
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <SectionHeading
            index="07"
            eyebrow="Mental OS"
            variant="mono"
            className="md:col-span-8"
            title={
              <span id="os-title">
                ~/mind <span className="text-platinum-dim">--load</span> <span className="text-outline">save_file</span>
              </span>
            }
          />
          <p className="text-base leading-relaxed text-platinum-muted md:col-span-4" data-animate>
            Optional. The character sheet behind Invi: traits, inventory, what is being learned, and a few side quests nobody asked for.
          </p>
        </div>

        <div className="relative mt-12 border border-white/[0.08] bg-obsidian/70 md:mt-14" style={{ boxShadow: '0 24px 48px rgb(0 0 0 / 0.3)' }} data-animate>
          <Corners />
          <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim">
            <span className="flex items-center gap-2">
              <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${phase === 'on' ? 'bg-violet-300' : 'bg-platinum-dim/50'}`} aria-hidden />
              invi@mind
            </span>
            <span>{phase === 'on' ? `/${current.path}` : phase === 'booting' ? 'booting' : 'standby'}</span>
          </div>

          {phase === 'off' && (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-5 p-8">
              <button
                type="button"
                onClick={boot}
                className="press group flex h-20 w-20 items-center justify-center rounded-full border border-white/15 transition-[border-color,box-shadow,transform] duration-500 ease-spring hover:scale-105 hover:border-violet-400/50 hover:shadow-[0_0_48px_rgb(134_92_255/0.3)]"
                aria-label="Boot Mental OS"
                data-cursor="Boot"
              >
                <span className="h-2 w-2 rounded-full bg-platinum transition-colors group-hover:bg-violet-200" aria-hidden />
              </button>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-platinum-muted">Press to load save</p>
            </div>
          )}

          {phase === 'booting' && (
            <div className="relative min-h-[400px] p-6 font-mono text-xs leading-relaxed md:p-10" aria-live="polite">
              {bootScript.slice(0, lines).map((l, i) => (
                <p key={i} className="boot-line text-platinum-muted">
                  <span className="text-platinum-dim">[{(i * 0.217).toFixed(3)}]</span> {l}
                </p>
              ))}
              <span className="caret" aria-hidden />
              <button
                type="button"
                onClick={skip}
                className="absolute bottom-5 right-5 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted transition-colors hover:text-platinum"
              >
                Skip
              </button>
            </div>
          )}

          {phase === 'on' && (
            <div className="os-in grid min-h-[400px] md:grid-cols-[210px_1fr]" onKeyDown={onKey}>
              <div role="tablist" aria-label="Mental OS modules" className="no-scrollbar flex overflow-x-auto border-b border-white/[0.06] p-2 md:flex-col md:border-b-0 md:border-r md:p-3">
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
                      className={`group relative flex shrink-0 items-center gap-3 px-3 py-2.5 text-left transition-colors duration-300 ${
                        on ? 'bg-white/[0.04] text-platinum' : secret ? 'text-violet-300/70 hover:text-violet-200' : 'text-platinum-muted hover:text-platinum'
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
              <div id="os-panel" role="tabpanel" aria-labelledby={`os-tab-${current.id}`} key={current.id} className="os-module p-6 md:p-10">
                {current.render()}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
