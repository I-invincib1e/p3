import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Terminal as TerminalIcon } from 'lucide-react';
import { contact, person, mainRoutes, siteRoutes, type SiteRouteItem } from '@/config/site';
import { PLANETS } from '@/gfx/planets/planetMetadata';
import { PlanetSphere } from '@/gfx/planets/PlanetSphere';
import { SettingsControls } from '@/components/layout/SettingsDock';
import { useTerminal } from '@/components/ui/Terminal';
import { isReal } from '@/components/ui/Txt';

function resolveCurrentRoute(pathname: string): SiteRouteItem {
  if (pathname.startsWith('/lab')) return siteRoutes.find((r) => r.id === 'lab')!;
  if (pathname.startsWith('/projects/')) {
    return siteRoutes.find((r) => r.id === 'work') ?? siteRoutes[0];
  }
  return siteRoutes.find((r) => r.route === pathname) ?? siteRoutes[0];
}

export function Navbar() {
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { setOpen: openTerminal } = useTerminal();

  const currentRoute = useMemo(() => resolveCurrentRoute(pathname), [pathname]);
  const [previewRoute, setPreviewRoute] = useState<SiteRouteItem>(currentRoute);
  const github = contact.socials.find((s) => s.id === 'github' && isReal(s.url));

  useEffect(() => {
    setPreviewRoute(currentRoute);
  }, [currentRoute]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    drawer.current?.toggleAttribute('inert', !menuOpen);
    document.documentElement.dataset.menuOpen = menuOpen ? 'true' : 'false';
    window.dispatchEvent(new Event('helios:menu-toggle'));
    if (!menuOpen) return;
    drawer.current?.querySelector<HTMLElement>('a[href], button')?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); }
      if (e.key === 'Tab' && drawer.current) {
        const controls = [menuButton.current, ...Array.from(drawer.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select'))].filter((element): element is HTMLElement => Boolean(element) && element!.getClientRects().length > 0);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleNavigate = (route: string) => {
    setMenuOpen(false);
    if (pathname === route) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate(route);
  };

  const previewPlanet = PLANETS[previewRoute.planet];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ease-expo ${
          scrolled || menuOpen || pathname === '/lab'
            ? 'border-b hairline bg-[#060609]'
            : 'border-b border-transparent bg-[#060609]/80'
        }`}
      >
        <nav
          className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-7 md:h-16 md:px-10"
          aria-label="Primary"
        >
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap font-display text-xl italic tracking-[-0.02em] text-platinum transition-colors hover:text-white sm:text-[1.4rem]"
            aria-label={`${person.name} (${person.alias}), home`}
          >
            {person.alias.toLowerCase()}
          </Link>

          {/* Zone 2: Quiet Active Route Indicator (Desktop) */}
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.24em] text-platinum-dim md:block">
            <span className="tabular-nums text-violet-200/85">{currentRoute.index}</span>
            <span className="mx-2 text-white/20">/</span>
            <span className="text-platinum-muted">{currentRoute.label}</span>
          </p>

          {/* Zone 3: Minimal Menu / Close Trigger */}
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="site-navigation-drawer"
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-3 whitespace-nowrap border border-white/[0.14] bg-obsidian-2 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-platinum transition-colors duration-300 hover:border-violet-300/60 hover:text-white"
          >
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
            <span className="relative flex h-3 w-4 flex-col justify-between" aria-hidden>
              <span
                className={`block h-px w-full bg-current transition-transform duration-300 ease-expo ${
                  menuOpen ? 'translate-y-[5.5px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-px w-full bg-current transition-transform duration-300 ease-expo ${
                  menuOpen ? '-translate-y-[5.5px] -rotate-45' : 'w-3 self-end group-hover:w-full'
                }`}
              />
            </span>
          </button>
        </nav>
      </header>

      {/* Full-Screen Architectural Slide-Out Navigation Drawer */}
      <div
        ref={drawer}
        id="site-navigation-drawer"
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 flex h-[100dvh] flex-col bg-[#060609] pt-14 transition-[transform,opacity] duration-300 ease-expo md:pt-16 ${
          menuOpen ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0'
        }`}
      >
        <div className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col justify-between overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-7 md:px-10 md:pt-6">
          <div className="grid flex-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Column: Editorial Numbered Route List */}
            <div className="lg:col-span-7">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.24em] text-platinum-dim">
                Navigation · {String(mainRoutes.length).padStart(2, '0')} Chapters
              </p>
              <ul className="border-t border-white/[0.08]">
                {mainRoutes.map((item, i) => {
                  const isCurrent = currentRoute.id === item.id;
                  const isHovered = previewRoute.id === item.id;
                  return (
                    <li key={item.id} className="border-b border-white/[0.07]">
                      <Link
                        to={item.route}
                        onMouseEnter={() => setPreviewRoute(item)}
                        onFocus={() => setPreviewRoute(item)}
                        onClick={() => setMenuOpen(false)}
                        aria-current={isCurrent ? 'page' : undefined}
                        style={{ transitionDelay: menuOpen ? `${i * 25}ms` : '0ms' }}
                        className={`group flex w-full items-baseline justify-between gap-4 py-3 text-left transition-all duration-300 lg:py-3.5 ${
                          isCurrent
                            ? 'text-violet-200'
                            : isHovered
                              ? 'text-white'
                              : 'text-platinum-muted hover:text-platinum'
                        }`}
                      >
                        <span className="flex items-baseline gap-4 sm:gap-6">
                          <span className="font-mono text-xs tabular-nums tracking-[0.2em] text-platinum-dim">
                            {item.index}
                          </span>
                          <span className="font-display text-[clamp(1.6rem,3.6vw,2.75rem)] leading-[1.04] tracking-[-0.02em] transition-transform duration-300 ease-expo group-hover:translate-x-2">
                            {item.label}
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
                          <span className="hidden sm:inline">{item.planetLabel}</span>
                          <ArrowRight
                            className={`h-4 w-4 transition-transform duration-300 ${
                              isHovered ? 'translate-x-1 text-violet-300' : 'text-platinum-dim'
                            }`}
                            aria-hidden
                          />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right Column: Live Planet Preview (Desktop) + Embedded Settings Section */}
            <aside aria-label="Route preview and settings" className="flex flex-col gap-5 lg:col-span-5">
              <div className="hidden border border-white/[0.09] bg-obsidian-2 p-6 lg:flex lg:flex-col lg:justify-between">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] uppercase tracking-[0.22em]">
                  <span className="tabular-nums text-violet-200">
                    {previewRoute.index} · {previewRoute.shortLabel}
                  </span>
                  <span style={{ color: previewPlanet.accent }}>{previewRoute.planetLabel}</span>
                </div>

                <div className="relative my-4 flex items-center justify-center py-2">
                  <div
                    className="pointer-events-none absolute h-40 w-40 rounded-full blur-3xl transition-colors duration-500"
                    style={{ background: `${previewPlanet.accent}22` }}
                    aria-hidden
                  />
                  {menuOpen && (
                    <PlanetSphere
                      key={previewRoute.planet}
                      planet={previewRoute.planet}
                      variant="compact"
                      quality="compact"
                      showMeta={false}
                      className="relative z-10 scale-90"
                    />
                  )}
                </div>

                <div className="border-t border-white/[0.08] pt-4">
                  <p className="font-display text-xl text-platinum">{previewRoute.label}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-platinum-muted">{previewRoute.summary}</p>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => handleNavigate(previewRoute.route)}
                      className="press inline-flex h-9 items-center gap-2 bg-platinum px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-white"
                    >
                      Open {previewRoute.shortLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    {previewRoute.desktopNote && (
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-platinum-dim">
                        {previewRoute.desktopNote}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Embedded Display Settings Section (replaces floating SettingsDock gear) */}
              <div className="border border-white/[0.09] bg-obsidian-2 p-5">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.24em] text-violet-200/90">
                  Settings
                </p>
                <SettingsControls />
              </div>
            </aside>
          </div>

          {/* Drawer Bottom Utility Rail */}
          <div className="mt-5 flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted">
              {person.availability} · {person.location}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openTerminal(true);
                }}
                className="press inline-flex min-h-[40px] items-center gap-2 border border-white/[0.14] bg-obsidian-2 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60"
              >
                <TerminalIcon className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                ~/{person.alias.toLowerCase()} terminal
              </button>
              {github && (
                <a
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-white/[0.1] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted transition-colors hover:border-white/25 hover:text-platinum"
                >
                  GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
