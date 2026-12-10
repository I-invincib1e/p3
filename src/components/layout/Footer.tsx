import { ArrowUp } from 'lucide-react';
import { person } from '@/config/site';
import { useTerminal } from '@/components/ui/Terminal';
import { useGoSection } from '@/lib/navigation';

export function Footer() {
  const { setOpen } = useTerminal();
  const goSection = useGoSection();

  return (
    <footer className="relative z-10 border-t border-white/[0.08] px-5 pb-[max(4.5rem,env(safe-area-inset-bottom))] pt-8 sm:px-7 md:px-10 md:pb-10">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-platinum-muted">© {new Date().getFullYear()} {person.name}</span>
          <span aria-hidden>·</span>
          <span>{person.location}</span>
        </p>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => goSection('hero')}
            className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-platinum-muted transition-colors hover:text-platinum"
          >
            Top <ArrowUp className="h-3 w-3" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 text-platinum-dim transition-colors hover:text-platinum"
            aria-label="Open interactive terminal"
          >
            ~/{person.alias.toLowerCase()}
          </button>
        </div>
      </div>
    </footer>
  );
}
