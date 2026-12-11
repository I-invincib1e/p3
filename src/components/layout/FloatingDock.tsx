import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUp, ChevronUp, Terminal as TerminalIcon } from 'lucide-react';
import { mainRoutes, person, siteRoutes, type SiteRouteItem } from '@/config/site';
import { designTokens } from '@/design-system/tokens';
import { useTerminal } from '@/components/ui/Terminal';
import { RollingText } from '@/components/ui/RollingText';
import { StudioClock } from '@/components/ui/StudioClock';
import {
  computeScrollProgress,
  resolveActiveDockRoute,
  resolveDockAction,
  resolveDockVisibility,
} from '@/lib/floatingDock';

const MENU_EVENT = 'helios:menu-toggle';

function getPlanetAccent(planet: SiteRouteItem['planet']): string {
  return planet === 'sun'
    ? designTokens.planetaryAccents.sol
    : designTokens.planetaryAccents[planet];
}

export function FloatingDock() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { open: terminalOpen, setOpen: setTerminalOpen } = useTerminal();

  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );
  const [progress, setProgress] = useState(0);
  const dockRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const activeRoute = useMemo(() => resolveActiveDockRoute(pathname), [pathname]);
  const activeChapter = useMemo(
    () => siteRoutes.find((r) => r.route === activeRoute) ?? siteRoutes[0],
    [activeRoute],
  );
  const action = useMemo(() => resolveDockAction(pathname), [pathname]);

  // Close quick-index tray whenever route changes
  useEffect(() => {
    setExpanded(false);
  }, [pathname]);

  // Sync with Navbar full-screen menu drawer state so the dock never overlaps it
  useEffect(() => {
    const readMenu = () => setMenuOpen(document.documentElement.dataset.menuOpen === 'true');
    readMenu();
    window.addEventListener(MENU_EVENT, readMenu);
    return () => window.removeEventListener(MENU_EVENT, readMenu);
  }, []);

  // Passive scroll + resize tracking (zero rAF loop)
  useEffect(() => {
    const sync = () => {
      const y = window.scrollY;
      setScrollY(y);
      setViewportWidth(window.innerWidth);
      setProgress(
        computeScrollProgress(y, document.documentElement.scrollHeight, window.innerHeight),
      );
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [pathname]);

  // Observe <footer> so the floating dock cleanly tucks away before touching footer actions
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) {
      setFooterVisible(false);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setFooterVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.05 },
    );
    io.observe(footer);
    return () => io.disconnect();
  }, [pathname]);

  const visible = resolveDockVisibility({
    pathname,
    scrollY,
    viewportWidth,
    footerVisible,
    menuOpen,
    terminalOpen,
  });

  // Collapse tray if dock hides and keep inert attribute synced for keyboard accessibility
  useEffect(() => {
    if (!visible && expanded) setExpanded(false);
  }, [visible, expanded]);

  useEffect(() => {
    panelRef.current?.toggleAttribute('inert', !expanded);
  }, [expanded]);

  // Global Alt+K toggle, Escape close, and outside-click dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expanded) {
        e.preventDefault();
        setExpanded(false);
      } else if (e.altKey && e.key.toLowerCase() === 'k' && visible) {
        e.preventDefault();
        setExpanded((v) => !v);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!expanded) return;
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [expanded, visible]);

  const handleRouteClick = (to: string) => {
    setExpanded(false);
    if (pathname === to) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate(to);
  };

  if (pathname === '/lab/interfaces') return null;

  return (
    <div
      ref={dockRef}
      aria-label="Quick navigation dock"
      className={`fixed bottom-3 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-[660px] -translate-x-1/2 transition-[transform,opacity] duration-200 ease-expo md:bottom-5 md:w-auto ${
        visible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-16 opacity-0'
      }`}
    >
      {/* Upward-Expanding Architectural Chapter Index Panel (Awwwards-style dock drawer) */}
      <div
        ref={panelRef}
        id="floating-dock-index"
        role="region"
        aria-label="All portfolio chapters"
        aria-hidden={!expanded}
        className={`absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-[10px] border border-white/[0.12] bg-[#0d0c13]/95 shadow-[0_24px_64px_rgba(0,0,0,0.78)] transition-[transform,opacity,visibility] duration-200 ease-expo origin-bottom ${
          expanded
            ? 'visible pointer-events-auto translate-y-0 scale-100 opacity-100 backdrop-blur-xl'
            : 'invisible pointer-events-none translate-y-2 scale-[0.98] opacity-0'
        }`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-4 py-2.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
            Chapters · {String(siteRoutes.length).padStart(2, '0')} Routes
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                setTerminalOpen(true);
              }}
              className="inline-flex h-7 items-center gap-1.5 rounded-[5px] border border-white/[0.1] bg-[#161420] px-2.5 font-mono text-[10px] text-platinum-muted transition-colors hover:border-violet-300/50 hover:text-platinum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              <TerminalIcon className="h-3 w-3 text-violet-300" aria-hidden />
              ~/{person.alias.toLowerCase()}
            </button>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex h-7 items-center gap-1 rounded-[5px] border border-white/[0.1] bg-[#161420] px-2.5 font-mono text-[10px] text-platinum-muted transition-colors hover:border-white/25 hover:text-platinum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              Top <ArrowUp className="h-3 w-3" aria-hidden />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-1 p-2 sm:grid-cols-2">
          {siteRoutes.map((item) => {
            const isCurrent = pathname === item.route || (item.route !== '/' && activeRoute === item.route && item.id === activeChapter.id);
            const accent = getPlanetAccent(item.planet);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleRouteClick(item.route)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`group flex min-h-[44px] items-center justify-between gap-3 rounded-[6px] border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 ${
                  isCurrent
                    ? 'border-white/[0.16] bg-[#161420] text-platinum'
                    : 'border-transparent bg-transparent text-platinum-muted hover:border-white/[0.08] hover:bg-white/[0.03] hover:text-platinum'
                }`}
              >
                <span className="flex min-w-0 items-baseline gap-2.5">
                  <span className="font-mono text-[10px] tabular-nums tracking-[0.18em] text-platinum-dim">
                    {item.index}
                  </span>
                  <span className="truncate text-[13px] font-medium text-inherit">
                    {item.label}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-platinum-dim">
                  <span style={{ color: isCurrent ? accent : undefined }}>{item.planetName}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/[0.07] px-4 py-2 font-mono text-[10px] text-platinum-dim">
          <span className="truncate">{person.availability}</span>
          <div className="flex shrink-0 items-center gap-3">
            <StudioClock className="text-[10px]" />
            <span className="hidden text-white/20 sm:inline">·</span>
            <span className="hidden sm:inline">Alt+K · Esc</span>
          </div>
        </div>
      </div>

      {/* Primary Floating Dock Chassis (Awwwards signature 3-part bar in Helios Obsidian/Platinum) */}
      <div className="relative overflow-hidden rounded-[10px] border border-white/[0.13] bg-[#0d0c13]/95 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.68)] backdrop-blur-xl">
        {/* Reading-progress hairline along top edge */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left bg-violet-300/70 transition-transform duration-100"
          style={{ transform: `scaleX(${progress})` }}
        />

        <div className="flex items-center justify-between gap-1.5">
          {/* Zone 1: Brand Monogram & Expandable Chapter Index Toggle (Awwwards 'w.' tile) */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls="floating-dock-index"
            aria-label={expanded ? 'Close chapter index' : 'Open chapter index'}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] border px-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 ${
              expanded
                ? 'border-violet-300/50 bg-[#1c182a] text-white'
                : 'border-white/[0.08] bg-[#161420] text-platinum hover:border-white/[0.18] hover:text-white'
            }`}
          >
            <span className="font-display text-[17px] italic leading-none tracking-[-0.02em]">
              {person.alias.toLowerCase()}.
            </span>
            <ChevronUp
              className={`h-3.5 w-3.5 text-platinum-muted transition-transform duration-200 ease-expo ${
                expanded ? 'rotate-180 text-violet-300' : ''
              }`}
              aria-hidden
            />
          </button>

          {/* Mobile Center Readout: Current Chapter (keeps mobile bar clean & single-line) */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#08070d]/90 px-3 font-mono text-[11px] text-platinum-muted md:hidden"
          >
            <span className="tabular-nums text-violet-300">{activeChapter.index}</span>
            <span className="text-white/25">/</span>
            <span className="truncate text-platinum">{activeChapter.shortLabel}</span>
          </button>

          {/* Zone 2 (Desktop): Recessed Segmented Navigation Tray */}
          <nav
            aria-label="Floating chapter links"
            className="hidden items-center gap-1 rounded-[6px] border border-white/[0.06] bg-[#08070d]/90 p-1 md:flex"
          >
            {mainRoutes.map((item) => {
              const isCurrent = activeRoute === item.route;
              const accent = getPlanetAccent(item.planet);
              return (
                <Link
                  key={item.id}
                  to={item.route}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`roll-trigger relative inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-[4px] border px-3 text-[12px] font-medium tracking-[0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 ${
                    isCurrent
                      ? 'border-white/[0.12] bg-[#171522] text-platinum'
                      : 'border-transparent text-platinum-muted hover:bg-white/[0.04] hover:text-platinum'
                  }`}
                >
                  <RollingText text={item.shortLabel} />
                  {isCurrent && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-2.5 bottom-0 h-[1.5px]"
                      style={{ backgroundColor: accent }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: High-Contrast Primary Action Block (Awwwards 'Visit Sotd.' counterpart) */}
          <Link
            to={action.to}
            onClick={() => setExpanded(false)}
            className="roll-trigger inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-platinum px-3.5 text-[12px] font-semibold tracking-[0.01em] text-obsidian transition-colors duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 md:px-4"
          >
            <RollingText text={action.label} />
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
}
