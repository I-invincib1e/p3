import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { completeTerminalInput, runCommand, type Line, type TermCtx } from '@/lib/terminalCommands';
import { useAchievements } from '@/lib/achievements';
import { useQuality, useQualityStore } from '@/lib/quality';
import { useSound } from '@/lib/sound';
import { useBus } from '@/lib/bus';
import { useGoSection, useOpenProjectPage } from '@/lib/navigation';
import { copyText } from '@/lib/clipboard';
import { requestReboot } from '@/lib/intro';
import { lazyNamed } from '@/lib/lazy';
import { person } from '@/config/site';

const PerfObservatory = lazyNamed(() => import('@/components/ui/PerfObservatory'), 'PerfObservatory');

type Ctx = {
  open: boolean;
  setOpen: (o: boolean) => void;
  toggleOverdrive: () => boolean;
  observatoryOpen: boolean;
  setObservatoryOpen: (next: boolean | 'toggle') => boolean;
};
const TerminalContext = createContext<Ctx | null>(null);

export function useTerminal() {
  const c = useContext(TerminalContext);
  if (!c) throw new Error('TerminalProvider missing');
  return c;
}

const toneClass: Record<string, string> = {
  plain: 'text-platinum/90',
  muted: 'text-platinum-muted',
  accent: 'text-violet-300',
  ok: 'text-success-300',
  warn: 'text-warning-300',
  err: 'text-error-300',
};

const greeting: Line[] = [
  { text: `${person.alias.toLowerCase()}-os terminal v0.1 — you found the back door.`, tone: 'accent' },
  { text: 'Type `help` to begin. Press Esc to leave.', tone: 'muted' },
];

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

export function TerminalProvider({ children }: { children: ReactNode }) {
  const [open, setOpenState] = useState(false);
  const [observatoryOpen, setObservatoryState] = useState(false);
  const observatoryOpenRef = useRef(false);
  const bus = useBus();
  const { unlock } = useAchievements();

  const setOpen = useCallback(
    (o: boolean) => {
      setOpenState(o);
      if (o) unlock('terminal');
    },
    [unlock],
  );

  const setObservatoryOpen = useCallback((next: boolean | 'toggle') => {
    const resolved = next === 'toggle' ? !observatoryOpenRef.current : next;
    observatoryOpenRef.current = resolved;
    setObservatoryState(resolved);
    return resolved;
  }, []);

  const toggleOverdrive = useCallback(() => {
    bus.overdrive.on = !bus.overdrive.on;
    if (bus.overdrive.on) unlock('konami');
    return bus.overdrive.on;
  }, [bus, unlock]);

  useEffect(() => {
    let seq: string[] = [];
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable;
      if (!typing && (e.key === '`' || e.key === '~')) {
        e.preventDefault();
        setOpenState((o) => {
          if (!o) unlock('terminal');
          return !o;
        });
        return;
      }
      if (typing) return;
      seq = [...seq, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length);
      if (seq.join() === KONAMI.join()) {
        seq = [];
        toggleOverdrive();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleOverdrive, unlock]);

  const value = useMemo(
    () => ({ open, setOpen, toggleOverdrive, observatoryOpen, setObservatoryOpen }),
    [open, setOpen, toggleOverdrive, observatoryOpen, setObservatoryOpen],
  );
  return (
    <TerminalContext.Provider value={value}>
      {children}
      {observatoryOpen && (
        <Suspense fallback={null}>
          <PerfObservatory onClose={() => setObservatoryOpen(false)} />
        </Suspense>
      )}
      {open && <TerminalPanel />}
    </TerminalContext.Provider>
  );
}

function TerminalPanel() {
  const { setOpen, toggleOverdrive, setObservatoryOpen } = useTerminal();
  const { unlock, unlocked } = useAchievements();
  const quality = useQuality();
  const store = useQualityStore();
  const sound = useSound();
  const routerNavigate = useNavigate();
  const goSection = useGoSection();
  const openProject = useOpenProjectPage();
  const [lines, setLines] = useState<Line[]>(greeting);
  const [value, setValue] = useState('');
  const history = useRef<string[]>([]);
  const hIndex = useRef(-1);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const qualityRef = useRef(quality);
  qualityRef.current = quality;
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;
  const closeTimer = useRef(0);
  const rebootTimer = useRef(0);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    input.current?.focus();
    return () => {
      window.clearTimeout(closeTimer.current);
      window.clearTimeout(rebootTimer.current);
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  const ctx: TermCtx = {
    navigate: (to) =>
      to.startsWith('/projects/')
        ? openProject(to.split('/').pop()!)
        : to.startsWith('/')
          ? routerNavigate(to)
          : goSection(to),
    goSection,
    setQuality: quality.setMode,
    qualityInfo: () => `quality: ${qualityRef.current.mode} (rendering at ${qualityRef.current.tier})`,
    renderer: () => qualityRef.current.renderer,
    fps: () => store.fps(),
    reboot: () => {
      window.clearTimeout(rebootTimer.current);
      rebootTimer.current = window.setTimeout(() => {
        setOpen(false);
        requestReboot();
        if (window.location.pathname !== '/') goSection('hero');
      }, 700);
    },
    sound: (on) => {
      if (on) unlock('sound');
      sound.setEnabled(on);
    },
    unlock,
    unlocked: () => unlockedRef.current,
    toggleOverdrive,
    setObservatoryOpen,
    close: () => {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = window.setTimeout(() => setOpen(false), 450);
    },
    copy: (t) => void copyText(t),
  };

  const submit = () => {
    const cmd = value;
    setValue('');
    hIndex.current = -1;
    if (cmd.trim()) history.current = [cmd, ...history.current].slice(0, 50);
    const out = runCommand(cmd, ctx);
    if (out === 'clear') setLines([]);
    else setLines((l) => [...l, { text: `› ${cmd}`, tone: 'muted' }, ...out]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit();
    else if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = history.current;
      hIndex.current = Math.max(-1, Math.min(h.length - 1, hIndex.current + (e.key === 'ArrowUp' ? 1 : -1)));
      setValue(hIndex.current >= 0 ? h[hIndex.current] : '');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const { replacement, candidates } = completeTerminalInput(value);
      if (replacement) setValue(replacement);
      else if (candidates.length > 1) setLines((l) => [...l, { text: candidates.join('   '), tone: 'muted' }]);
    }
  };

  const quickRun = (cmd: string) => {
    history.current = [cmd, ...history.current].slice(0, 50);
    const out = runCommand(cmd, ctx);
    if (out === 'clear') setLines([]);
    else setLines((l) => [...l, { text: `› ${cmd}`, tone: 'muted' }, ...out]);
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[90] flex justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-6"
      role="dialog"
      aria-modal="false"
      aria-label="Interactive terminal"
    >
      <div
        className="boot-line w-full max-w-3xl border border-violet-400/25 bg-obsidian/95"
        style={{ boxShadow: '0 24px 48px rgb(0 0 0 / 0.5), 0 0 60px rgb(134 92 255 / 0.12)' }}
        onClick={() => input.current?.focus()}
      >
        <div className="flex items-center justify-between border-b hairline px-4 py-1.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-platinum-muted">~/{person.alias.toLowerCase()} — zsh-ish</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-platinum-muted transition-colors hover:text-platinum"
            aria-label="Close terminal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div ref={scroller} className="h-56 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed sm:h-64 md:h-80" aria-live="polite">
          {lines.map((l, i) => (
            <p key={i} className={`whitespace-pre-wrap break-words ${toneClass[l.tone ?? 'plain']}`}>
              {l.text}
            </p>
          ))}
        </div>
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t hairline px-4 py-2 sm:hidden">
          {['help', 'about', 'experience', 'projects', 'clear'].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                quickRun(cmd);
              }}
              className="min-h-[36px] shrink-0 border border-white/10 px-2.5 py-1 font-mono text-[11px] text-platinum-muted transition-colors hover:border-violet-300/50 hover:text-platinum"
            >
              {cmd}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t hairline px-4 py-2.5 font-mono">
          <label className="flex flex-1 items-center gap-2">
            <span className="text-violet-300" aria-hidden>
              ›
            </span>
            <span className="sr-only">Command</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              className="min-h-[40px] flex-1 bg-transparent text-base text-platinum caret-violet-300 outline-none placeholder:text-platinum-dim sm:text-[13px]"
              placeholder="type a command…"
            />
          </label>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              submit();
            }}
            className="min-h-[40px] border border-white/15 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60 sm:hidden"
          >
            Run
          </button>
        </div>
      </div>
    </div>
  );
}
