import { Link, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { person, siteRoutes } from '@/config/site';
import { useTerminal } from '@/components/ui/Terminal';

export function Footer() {
  const { setOpen } = useTerminal();
  const { pathname } = useLocation();

  return (
    <footer className="relative z-10 border-t border-white/[0.08] px-5 pb-[max(4.5rem,env(safe-area-inset-bottom))] pt-8 sm:px-7 md:px-10 md:pb-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim lg:flex-row lg:items-center lg:justify-between">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-platinum-muted">© {new Date().getFullYear()} {person.name}</span>
          <span aria-hidden>·</span>
          <span>{person.location}</span>
        </p>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {siteRoutes.map((item) => {
            const active = item.route === '/' ? pathname === '/' : pathname.startsWith(item.route);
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

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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

