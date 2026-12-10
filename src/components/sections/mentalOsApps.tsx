import { useEffect, useRef, useState } from 'react';
import { BookOpen, Brain, Gamepad2, Lock, Rocket, Watch, type LucideIcon } from 'lucide-react';
import { ideaSeeds, inventory, learning, learningStatus, traits } from '@/config/mentalOs';
import { education, interests, person } from '@/config/site';
import { achievementList, useAchievements } from '@/lib/achievements';
import { isReal } from '@/components/ui/Txt';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const label = 'font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim';

export function IdentityModule() {
  const [sel, setSel] = useState(0);
  const [denied, setDenied] = useState<string | null>(null);
  const t = traits[sel];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <p className={label}>Character · alias</p>
        <p className="mt-3 font-display text-4xl leading-none text-platinum md:text-5xl">{person.alias}</p>
        <dl className="mt-6 space-y-3 font-mono text-[11px]">
          <div className="flex justify-between gap-4 border-t border-white/[0.06] pt-3">
            <dt className="text-platinum-dim">name</dt>
            <dd className="text-right text-platinum">{person.name}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-white/[0.06] pt-3">
            <dt className="text-platinum-dim">class</dt>
            <dd className="text-right text-platinum">{person.title.join(' / ')}</dd>
          </div>
          {isReal(person.location) && (
            <div className="flex justify-between gap-4 border-t border-white/[0.06] pt-3">
              <dt className="text-platinum-dim">origin</dt>
              <dd className="text-right text-platinum">{person.location}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4 border-t border-white/[0.06] pt-3">
            <dt className="text-platinum-dim">status</dt>
            <dd className="text-right text-violet-200">Open to roles &amp; freelance</dd>
          </div>
        </dl>
      </div>

      <div>
        <p className={label}>Traits · {traits.length} equipped</p>
        <ul className="mt-3" role="listbox" aria-label="Traits">
          {traits.map((x, i) => (
            <li key={x.name}>
              <button
                type="button"
                role="option"
                aria-selected={i === sel}
                onClick={() => {
                  setSel(i);
                  setDenied(null);
                }}
                className={`flex min-h-[44px] w-full items-center justify-between gap-4 border-t border-white/[0.06] py-2.5 text-left transition-colors duration-300 ${
                  i === sel ? 'text-platinum' : 'text-platinum-muted hover:text-platinum'
                }`}
              >
                <span className="flex items-baseline gap-3 text-sm">
                  <span className={`font-mono text-[10px] ${i === sel ? 'text-violet-300' : 'text-transparent'}`} aria-hidden>
                    ▸
                  </span>
                  {x.name}
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-platinum-dim">{x.type}</span>
              </button>
            </li>
          ))}
        </ul>
        <div key={t.name} className="boot-line mt-4 flex flex-wrap items-end justify-between gap-4 border-l border-violet-300/40 pl-4">
          <p className="max-w-sm text-sm leading-relaxed text-platinum-muted">{t.note}</p>
          <button
            type="button"
            onClick={() => setDenied(t.name)}
            className="inline-flex min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim transition-colors hover:text-error-300"
          >
            Unequip
          </button>
        </div>
        <p key={denied ?? 'idle'} className={`mt-3 min-h-[1.5em] font-mono text-[11px] ${denied ? 'boot-line text-warning-300' : ''}`} role="status">
          {denied && `EPERM: “${denied}” is a core personality trait and cannot be removed.`}
        </p>
      </div>
    </div>
  );
}

const itemIcons: Record<string, LucideIcon> = { Horology: Watch, Gaming: Gamepad2, 'Science fiction': Rocket, Storytelling: BookOpen, Psychology: Brain };
const SLOTS = 8;

export function InventoryModule() {
  const [sel, setSel] = useState(0);
  const item = interests[sel];
  const info = item ? inventory[item.name] : undefined;

  return (
    <div className="grid gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
      <div className="grid grid-cols-4 gap-2 sm:max-w-[300px]" role="listbox" aria-label="Inventory">
        {Array.from({ length: SLOTS }, (_, i) => {
          const it = interests[i];
          const Icon = it ? (itemIcons[it.name] ?? BookOpen) : Lock;
          const on = i === sel;
          return (
            <button
              key={i}
              type="button"
              role="option"
              aria-selected={on}
              aria-label={it ? it.name : 'Empty slot'}
              onClick={() => setSel(i)}
              className={`press relative flex aspect-square min-h-[56px] w-full items-center justify-center border transition-[border-color,background-color,box-shadow] duration-300 md:h-[72px] md:w-[72px] ${
                on ? 'border-violet-300/60 bg-violet-400/10 shadow-[0_0_24px_rgb(185_157_255/0.2)]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
              }`}
            >
              <Icon className={`h-5 w-5 ${it ? (on ? 'text-platinum' : 'text-platinum-muted') : 'text-platinum-dim/50'}`} strokeWidth={1.4} />
              <span className="absolute bottom-1 right-1.5 font-mono text-[9px] text-platinum-dim">{i + 1}</span>
            </button>
          );
        })}
      </div>

      <div key={sel} className="boot-line min-h-[150px]">
        {item && info ? (
          <>
            <p className={label}>{info.kind}</p>
            <p className="mt-2 font-display text-3xl leading-tight text-platinum">{item.name}</p>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-violet-200/80">Effect</p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-platinum-muted">{info.effect}</p>
          </>
        ) : (
          <>
            <p className={label}>Empty slot</p>
            <p className="mt-2 font-display text-2xl italic leading-snug text-platinum-muted">Reserved for whatever turns into an obsession next.</p>
          </>
        )}
      </div>
    </div>
  );
}

const statusDot: Record<string, string> = {
  completed: 'bg-success-300',
  pursuing: 'bg-violet-300',
  'in progress': 'bg-violet-300',
  exploring: 'bg-platinum',
  practising: 'bg-warning-300',
  queued: 'bg-platinum-dim',
};

type Node = { item: string; status: string };

function TreeNode({ n, on, onSelect }: { n: Node; on: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onSelect}
      className={`relative flex w-full items-center gap-3 border px-3 py-2.5 text-left text-sm transition-[border-color,background-color,color] duration-300 ${
        on ? 'border-violet-300/50 bg-violet-400/10 text-platinum' : 'border-white/[0.08] bg-obsidian text-platinum-muted hover:border-white/20 hover:text-platinum'
      }`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDot[n.status] ?? 'bg-platinum-dim'}`} aria-hidden />
      <span className="leading-snug">{n.item}</span>
    </button>
  );
}

export function LearningModule() {
  const trunk: Node[] = education.map((e) => ({ item: e.degree, status: e.status.toLowerCase() }));
  const branches: Node[] = learning.filter((l) => isReal(l.item));
  const all = [...trunk, ...branches];
  const [sel, setSel] = useState(trunk.length - 1);
  const cur = all[sel] ?? all[0];

  return (
    <div>
      <div className="mx-auto flex max-w-sm flex-col items-stretch">
        {trunk.map((n, i) => (
          <div key={n.item} className="flex flex-col items-center">
            {i > 0 && <span className="h-5 w-px bg-white/15" aria-hidden />}
            <TreeNode n={n} on={sel === i} onSelect={() => setSel(i)} />
          </div>
        ))}
        {branches.length > 0 && <span className="mx-auto h-5 w-px bg-white/15" aria-hidden />}
      </div>
      {branches.length > 0 && (
        <div className="relative grid gap-3 sm:gap-4" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(150px, 1fr))` }}>
          {branches.length > 1 && (
            <span className="absolute top-0 hidden h-px bg-white/15 sm:block" style={{ left: `${50 / branches.length}%`, right: `${50 / branches.length}%` }} aria-hidden />
          )}
          {branches.map((n, i) => (
            <div key={n.item} className="flex flex-col items-center">
              <span className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden />
              <TreeNode n={n} on={sel === trunk.length + i} onSelect={() => setSel(trunk.length + i)} />
            </div>
          ))}
        </div>
      )}
      {cur && (
        <p key={sel} className="boot-line mt-6 font-mono text-[11px] leading-relaxed text-platinum-muted" role="status">
          <span className="uppercase tracking-[0.16em] text-platinum">{cur.status}</span>
          <span className="text-platinum-dim"> — </span>
          {learningStatus[cur.status] ?? ''}
        </p>
      )}
    </div>
  );
}

type Quest = { id: number; text: string; accepted: boolean };

export function QuestModule() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const nextId = useRef(1);

  const offer = () => {
    const id = nextId.current++;
    setQuests((q) => {
      const offered = q.filter((x) => !x.accepted);
      const drop = offered.length >= 3 ? offered[offered.length - 1] : null;
      return [{ id, text: `${pick(ideaSeeds.a)} ${pick(ideaSeeds.b)}.`, accepted: false }, ...q.filter((x) => x !== drop)];
    });
  };
  const accept = (id: number) => setQuests((q) => q.map((x) => (x.id === id ? { ...x, accepted: true } : x)));
  const decline = (id: number) => setQuests((q) => q.filter((x) => x.id !== id));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className={label}>Quest log</p>
        <button type="button" onClick={offer} className="link-grow inline-flex min-h-[44px] items-center font-mono text-[11px] uppercase tracking-[0.2em] text-violet-200">
          {quests.length ? 'Another quest' : 'Request a quest'}
        </button>
      </div>
      <ul className="mt-4" aria-live="polite">
        {quests.length === 0 && <li className="border-t border-white/[0.06] py-6 font-display text-2xl italic text-platinum-dim">No quests yet. Curiosity idle, which is rare.</li>}
        {quests.map((q) => (
          <li key={q.id} className="boot-line flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/[0.06] py-3.5">
            <p className={`max-w-xl font-display text-xl leading-snug ${q.accepted ? 'text-platinum' : 'text-platinum-muted'}`}>{q.text}</p>
            {q.accepted ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-success-300">Accepted · filed under someday</span>
            ) : (
              <span className="flex gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                <button type="button" onClick={() => accept(q.id)} className="min-h-[44px] px-2 text-platinum transition-colors hover:text-violet-200">
                  Accept
                </button>
                <button type="button" onClick={() => decline(q.id)} className="min-h-[44px] px-2 text-platinum-dim transition-colors hover:text-platinum-muted">
                  Decline
                </button>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

const thoughts = [
  'Time is the only truly non-renewable resource.',
  'A tourbillon: 300 parts to fight gravity. Relatable.',
  'Every good system has an escapement.',
  'Precision is a form of respect.',
];

const localTimeZone = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return 'Local time';
  }
})();

export function TimeModule() {
  const [now, setNow] = useState(() => new Date());
  const [thought, setThought] = useState<number | null>(null);
  const { unlock } = useAchievements();

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const s = now.getSeconds();
  const m = now.getMinutes();
  const h = now.getHours() % 12;
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
      <button
        type="button"
        onClick={() => {
          unlock('time');
          setThought((q) => ((q ?? -1) + 1) % thoughts.length);
        }}
        className="group shrink-0 text-platinum-muted transition-colors hover:text-platinum"
        aria-label="Listen to the escapement"
      >
        <svg viewBox="0 0 100 100" className="h-36 w-36" aria-hidden>
          <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.25" />
          {Array.from({ length: 60 }, (_, i) => (
            <line key={i} x1="50" y1="6" x2="50" y2={i % 5 ? 8 : 11} stroke="currentColor" strokeOpacity={i % 5 ? 0.25 : 0.7} transform={`rotate(${i * 6} 50 50)`} />
          ))}
          <g className="glyph-spin-slow" style={{ transformOrigin: '50px 68px' }}>
            <circle cx="50" cy="68" r="8" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeDasharray="2 2" />
          </g>
          <line x1="50" y1="50" x2="50" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform={`rotate(${(h + m / 60) * 30} 50 50)`} />
          <line x1="50" y1="50" x2="50" y2="16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" transform={`rotate(${(m + s / 60) * 6} 50 50)`} />
          <line x1="50" y1="58" x2="50" y2="12" stroke="#9b7bff" strokeWidth="0.6" transform={`rotate(${s * 6} 50 50)`} />
          <circle cx="50" cy="50" r="1.6" fill="#9b7bff" />
        </svg>
      </button>
      <div>
        <p className="font-mono text-3xl tabular-nums text-platinum md:text-4xl">
          {pad(now.getHours())}:{pad(m)}
          <span className="text-platinum-dim">:{pad(s)}</span>
        </p>
        <p className={`mt-1 ${label}`}>{localTimeZone}</p>
        <p key={thought ?? 'none'} className={`mt-5 max-w-xs font-display text-lg italic leading-snug ${thought === null ? 'text-platinum-dim' : 'boot-line text-platinum'}`} role="status">
          {thought === null ? 'Tap the dial.' : thoughts[thought]}
        </p>
      </div>
    </div>
  );
}

export function ClassifiedModule() {
  const { unlocked } = useAchievements();
  const found = achievementList.filter((a) => unlocked.has(a.id));
  return (
    <div>
      <p className={label}>Recovered fragments</p>
      <ul className="mt-4 space-y-2 font-mono text-[12px] leading-relaxed">
        {found.map((a) => (
          <li key={a.id} className="flex gap-3 text-platinum-muted">
            <span className="text-violet-300/70" aria-hidden>
              &gt;
            </span>
            {a.log}
          </li>
        ))}
        <li className="pt-2 text-platinum-dim">
          <span className="caret" aria-hidden />
        </li>
      </ul>
    </div>
  );
}
