import { Link, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { person, mainRoutes } from '@/config/site';
import { useTerminal } from '@/components/ui/Terminal';

export function Footer() {
  const { setOpen } = useTerminal();
  const { pathname } = useLocation();

  return (
    <footer className="relative z-10 border-t border-white/[0.08] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8 sm:px-7 md:px-10 md:pb-10">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-4 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        <p className="flex min-w-0 items-center gap-x-3 whitespace-nowrap">
          <span className="text-platinum-muted">© {new Date().getFullYear()} {person.name}</span>
          <span className="hidden xl:inline" aria-hidden>·</span>
          <span className="hidden xl:inline">{person.location}</span>
        </p>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {mainRoutes.map((item) => {
            const active =
              item.route === '/'
                ? pathname === '/'
                : pathname === item.route || pathname.startsWith(`${item.route}/`);
            return (
              <Link
                key={item.route}
                to={item.route}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap transition-colors ${
                  active ? 'text-platinum' : 'text-platinum-dim hover:text-platinum'
                }`}
              >
                {item.shortLabel}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 flex-nowrap items-center gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap px-2 text-platinum-muted transition-colors hover:text-platinum"
          >
            Top <ArrowUp className="h-3 w-3 shrink-0" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap px-2 text-platinum-dim transition-colors hover:text-platinum"
            aria-label="Open interactive terminal"
          >
            ~/{person.alias.toLowerCase()}
          </button>
        </div>
      </div>
    </footer>
  );
}

