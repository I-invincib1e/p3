import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Terminal as TerminalIcon } from 'lucide-react';
import { contact, navLinks, person } from '@/config/site';
import { useGoSection } from '@/lib/navigation';
import { useTerminal } from '@/components/ui/Terminal';
import { isReal } from '@/components/ui/Txt';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<string>('');
  const goSection = useGoSection();
  const navigate = useNavigate();
  const { setOpen: openTerminal } = useTerminal();
  const { pathname } = useLocation();
  const github = contact.socials.find((s) => s.id === 'github' && isReal(s.url));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (pathname !== '/') return setActive('');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    const els = navLinks.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  const go = (id: string, route?: string) => {
    setMenu(false);
    if (route) {
      navigate(route);
      return;
    }
    goSection(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ease-expo ${
        scrolled || menu ? 'border-b hairline bg-obsidian/95' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-7 md:h-16 md:px-10" aria-label="Primary">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            go('hero');
          }}
          className="inline-flex min-h-[44px] shrink-0 items-baseline gap-2 whitespace-nowrap leading-none text-platinum"
          aria-label={`${person.name} (${person.alias}), home`}
        >
          <span className="font-display text-xl italic tracking-[-0.02em] text-platinum sm:text-[1.35rem]">{person.alias.toLowerCase()}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">/ rp</span>
        </a>

        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks
            .filter((l) => l.topBar)
            .map((l) => {
              const route = 'route' in l ? l.route : undefined;
              const isCurrent = route ? pathname === route : active === l.id;
              return (
                <li key={l.id}>
                  <a
                    href={route ?? `/#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(l.id, route);
                    }}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`link-grow shrink-0 whitespace-nowrap text-[13px] transition-colors duration-300 ${
                      isCurrent ? 'text-platinum' : 'text-platinum-muted hover:text-platinum'
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              );
            })}
        </ul>

        <button
          type="button"
          onClick={() => setMenu((m) => !m)}
          className="-mr-2 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap px-3 font-mono text-[11px] uppercase tracking-[0.22em] text-platinum-muted transition-colors hover:text-platinum lg:hidden"
          aria-expanded={menu}
          aria-controls="mobile-menu"
        >
          {menu ? 'Close' : 'Menu'}
        </button>
      </nav>

      {menu && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-14 flex flex-col justify-between overflow-y-auto bg-obsidian px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 sm:px-7 md:top-16 lg:hidden"
        >
          <ul className="flex flex-col border-t border-white/[0.08]">
            {navLinks.map((l, i) => {
              const route = 'route' in l ? l.route : undefined;
              const isCurrent = route ? pathname === route : active === l.id;
              return (
                <li key={l.id} className="mask-line border-b border-white/[0.07]">
                  <a
                    href={route ?? `/#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(l.id, route);
                    }}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`mask-rise flex min-h-[54px] items-baseline justify-between gap-4 py-2.5 transition-colors ${
                      isCurrent ? 'text-violet-200' : 'text-platinum hover:text-white'
                    }`}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <span className="font-display text-[clamp(1.9rem,9vw,2.85rem)] leading-tight">{l.label}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim tabular-nums">
                      {l.index} · {l.planet}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 space-y-5 border-t border-white/[0.08] pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted">{person.availability}</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMenu(false);
                  openTerminal(true);
                }}
                className="press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-white/15 bg-obsidian-2 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60"
              >
                <TerminalIcon className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                ~/{person.alias.toLowerCase()} terminal
              </button>
              {github && (
                <a
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-white/[0.1] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-platinum-muted transition-colors hover:border-white/25 hover:text-platinum"
                >
                  GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
