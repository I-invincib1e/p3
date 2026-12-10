import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { navLinks, person } from '@/config/site';
import { useGoSection } from '@/lib/navigation';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<string>('');
  const goSection = useGoSection();
  const { pathname } = useLocation();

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
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  const go = (id: string) => {
    setMenu(false);
    goSection(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ease-expo ${
        scrolled || menu ? 'border-b hairline bg-obsidian/95' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-5 md:px-10" aria-label="Primary">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            go('hero');
          }}
          className="shrink-0 whitespace-nowrap font-display text-xl leading-none text-platinum"
          aria-label={`${person.name}, home`}
        >
          {person.firstName} <span className="italic text-platinum-muted">{person.lastName}</span>
        </a>

        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks
            .filter((l) => l.topBar)
            .map((l) => (
              <li key={l.id}>
                <a
                  href={`/#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.id);
                  }}
                  aria-current={active === l.id ? 'true' : undefined}
                  className={`link-grow shrink-0 whitespace-nowrap text-[13px] transition-colors duration-300 ${active === l.id ? 'text-platinum' : 'text-platinum-muted hover:text-platinum'}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
        </ul>

        <button
          type="button"
          onClick={() => setMenu((m) => !m)}
          className="-mr-2 shrink-0 whitespace-nowrap p-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-platinum-muted transition-colors hover:text-platinum lg:hidden"
          aria-expanded={menu}
          aria-controls="mobile-menu"
        >
          {menu ? 'Close' : 'Menu'}
        </button>
      </nav>

      {menu && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-obsidian px-6 pb-10 pt-6 lg:hidden">
          <ul className="flex flex-col">
            {navLinks.map((l, i) => (
              <li key={l.id} className="mask-line">
                <a
                  href={`/#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.id);
                  }}
                  className="mask-rise block py-2 font-display text-5xl text-platinum"
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
