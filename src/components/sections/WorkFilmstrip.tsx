import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import type { Project } from '@/config/projects';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { ProjectMotif } from '@/components/ui/ProjectMotif';
import { KindBadge } from '@/components/ui/KindBadge';
import { RollingText } from '@/components/ui/RollingText';
import { useBus } from '@/lib/bus';
import {
  buildVernierTicks,
  clampSlideIndex,
  computeVernierProgress,
  stepSlideIndex,
} from '@/lib/workGallery';

type WorkFilmstripProps = {
  projects: Project[];
  hiddenSlug?: string;
  sectionTint: number;
  onOpen: (project: Project, origin: HTMLElement) => void;
};

export function WorkFilmstrip({ projects, hiddenSlug, sectionTint, onOpen }: WorkFilmstripProps) {
  const bus = useBus();
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const programmaticScrollRef = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);

  const safeIndex = clampSlideIndex(activeIndex, projects.length);
  const activeProject = projects[safeIndex] ?? projects[0];

  const ticks = useMemo(() => buildVernierTicks(projects.length, 8), [projects.length]);
  const vernierProgress = useMemo(
    () => computeVernierProgress(safeIndex, projects.length),
    [safeIndex, projects.length],
  );

  // Clamp index cleanly if category filter shrinks the list
  useEffect(() => {
    setActiveIndex((prev) => clampSlideIndex(prev, projects.length));
  }, [projects.length]);

  // Sync ambient shader tint to active centered plate
  useEffect(() => {
    if (!activeProject) return;
    bus.tint.target = 0.2 + activeProject.mode * 0.27;
    return () => {
      bus.tint.target = sectionTint;
    };
  }, [activeProject, bus, sectionTint]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const scrollToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = clampSlideIndex(nextIndex, projects.length);
      setActiveIndex(clamped);
      const track = trackRef.current;
      const slide = slideRefs.current[clamped];
      if (!track || !slide) return;

      const targetLeft = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
      programmaticScrollRef.current = true;
      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: bus.reducedMotion ? 'auto' : 'smooth',
      });
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 420);
    },
    [projects.length, bus.reducedMotion],
  );

  // Passive scroll sync: find the slide closest to the filmstrip optical center
  const handleTrackScroll = useCallback(() => {
    if (programmaticScrollRef.current) return;
    const track = trackRef.current;
    if (!track || projects.length <= 1) return;

    const viewportCenter = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let minDist = Number.POSITIVE_INFINITY;

    for (let i = 0; i < projects.length; i += 1) {
      const slide = slideRefs.current[i];
      if (!slide) continue;
      const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
      const dist = Math.abs(slideCenter - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    setActiveIndex(closest);
  }, [projects.length]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToIndex(stepSlideIndex(safeIndex, 1, projects.length, true));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToIndex(stepSlideIndex(safeIndex, -1, projects.length, true));
    } else if (e.key === 'Home') {
      e.preventDefault();
      scrollToIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      scrollToIndex(projects.length - 1);
    }
  };

  if (!activeProject) {
    return (
      <div className="mt-12 border border-white/10 bg-obsidian-2/80 p-8 text-sm text-platinum-muted">
        No case studies match this filter.
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Horology filmstrip case study showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="mt-10 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-violet-300 sm:mt-12"
    >
      {/* Filmstrip Viewport with Center Crosshair Alignment */}
      <div className="relative overflow-hidden border border-white/[0.1] bg-[#09080f]/80 py-8 sm:py-10">
        {/* Precision Optical Center Crosshair Hairline & Registration Notches */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-20 -translate-x-1/2">
          <div className="mx-auto h-3 w-px bg-violet-300/80" />
          <div className="mx-auto h-[calc(100%-24px)] w-px bg-white/[0.06]" />
          <div className="mx-auto h-3 w-px bg-violet-300/80" />
        </div>

        {/* Top Instrument Telemetry Strip */}
        <div className="relative z-10 flex items-center justify-between gap-4 px-5 pb-5 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim sm:px-8">
          <span className="tabular-nums text-platinum-muted">
            CALIBRE {String(safeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
          <span className="hidden text-platinum-dim sm:inline">CENTER CROSSHAIR · SNAP TRACK</span>
          <span className="tabular-nums text-violet-300/90">{activeProject.index} · {activeProject.period}</span>
        </div>

        {/* Horizontal Snap-Scroll Track */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="no-scrollbar flex snap-x snap-mandatory items-center gap-6 overflow-x-auto px-[7%] sm:gap-8 sm:px-[16%] lg:px-[24%]"
        >
          {projects.map((project, idx) => {
            const isCenter = idx === safeIndex;
            const isHidden = hiddenSlug === project.slug;
            return (
              <div
                key={project.slug}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                className="w-[86vw] max-w-[740px] shrink-0 snap-center sm:w-[68vw] lg:w-[52vw]"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!isCenter) {
                      scrollToIndex(idx);
                      return;
                    }
                    const origin = mediaRefs.current[idx];
                    if (origin) onOpen(project, origin);
                  }}
                  aria-label={
                    isCenter
                      ? `Preview ${project.name}`
                      : `Focus ${project.name} in filmstrip center`
                  }
                  aria-current={isCenter ? 'true' : undefined}
                  className={`group block w-full text-left transition-[transform,opacity] duration-500 ease-expo ${
                    isCenter
                      ? 'scale-100 opacity-100'
                      : 'scale-[0.93] opacity-45 hover:opacity-75'
                  }`}
                >
                  <div
                    ref={(el) => {
                      mediaRefs.current[idx] = el;
                    }}
                    className={`editorial-plate transition-all duration-300 ${
                      isCenter ? 'border-white/[0.22]' : 'border-white/[0.08]'
                    } ${isHidden ? 'opacity-0' : ''}`}
                  >
                    <ShaderPreview
                      mode={project.mode}
                      image={project.image}
                      alt={project.imageAlt}
                      className={`aspect-[16/10] transition-transform duration-[900ms] ease-expo group-hover:scale-[1.025] ${
                        project.motif === 'ghost' ? 'ghost-media' : ''
                      }`}
                    />
                    <ProjectMotif motif={project.motif} />
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Plate Editorial Readout & Prev/Next Controls */}
      <div className="mt-6 grid gap-6 border-b border-white/[0.09] pb-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-mono text-xs tabular-nums tracking-[0.2em] text-violet-300">
              {activeProject.index}
            </span>
            <h3 className="font-display text-[clamp(1.85rem,4.5vw,2.9rem)] leading-[1.04] text-platinum">
              {activeProject.name}
            </h3>
            <KindBadge kind={activeProject.kind} />
          </div>
          <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-platinum-muted">
            {activeProject.summary}
          </p>
          <p className="mt-1.5 font-display text-base italic text-platinum-dim">
            {activeProject.caption}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-5 md:justify-end">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToIndex(stepSlideIndex(safeIndex, -1, projects.length, true))}
              aria-label="Previous case study"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/[0.14] bg-obsidian-2 text-platinum transition-colors hover:border-violet-300/60 hover:text-white focus-visible:outline-1 focus-visible:outline-violet-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(stepSlideIndex(safeIndex, 1, projects.length, true))}
              aria-label="Next case study"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/[0.14] bg-obsidian-2 text-platinum transition-colors hover:border-violet-300/60 hover:text-white focus-visible:outline-1 focus-visible:outline-violet-300"
            >
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const origin = mediaRefs.current[safeIndex];
                if (origin) onOpen(activeProject, origin);
              }}
              className="roll-trigger inline-flex min-h-[44px] items-center gap-2 border border-white/[0.15] bg-obsidian-2 px-4 font-mono text-[11px] uppercase tracking-[0.18em] text-platinum transition-colors hover:border-white/35 hover:text-white"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden />
              <RollingText text="Preview" />
            </button>
            <Link
              to={`/projects/${activeProject.slug}`}
              className="roll-trigger inline-flex min-h-[44px] items-center gap-2 bg-platinum px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-white"
            >
              <RollingText text="Case study" />
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      {/* Horology Vernier Dial */}
      <div
        aria-label="Horology vernier slide dial"
        className="mt-5 border border-white/[0.1] bg-[#0d0c13]/90 px-4 py-4 sm:px-6"
      >
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
          <span>Horology Vernier Dial</span>
          <span className="tabular-nums text-platinum-muted">
            INDEX {String(safeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            <span className="hidden text-platinum-dim sm:inline"> · USE ← / → KEYS</span>
          </span>
        </div>

        {/* Calibrated Tick Track + Vernier Needle (aligned pixel-exact to column centers) */}
        <div className="mt-4">
          <div
            className="relative pt-3"
            style={
              projects.length > 1
                ? { marginInline: `${50 / projects.length}%` }
                : undefined
            }
          >
            {/* Active Center Vernier Pointer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 transition-[left] duration-300 ease-expo"
              style={{ left: `${vernierProgress * 100}%` }}
            >
              <div className="mx-auto h-0 w-0 border-x-[4px] border-t-[5px] border-x-transparent border-t-violet-300" />
              <div className="mx-auto h-7 w-px bg-violet-300/90" />
            </div>

            {/* Horizontal Hairline Rail */}
            <div className="relative flex h-7 items-end justify-between border-b border-white/[0.14]">
              {ticks.map((tick) => {
                const isMajorActive = tick.kind === 'major' && tick.itemIndex === safeIndex;
                const heightClass =
                  tick.kind === 'major'
                    ? 'h-5'
                    : tick.kind === 'mid'
                      ? 'h-3'
                      : 'h-1.5';
                const toneClass = isMajorActive
                  ? 'bg-violet-300'
                  : tick.kind === 'major'
                    ? 'bg-platinum/70'
                    : tick.kind === 'mid'
                      ? 'bg-white/30'
                      : 'bg-white/15';
                return (
                  <span
                    key={tick.id}
                    aria-hidden="true"
                    className={`w-px shrink-0 transition-colors duration-200 ${heightClass} ${toneClass}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Clickable Major Index Stops */}
          <div
            className="mt-2 grid gap-1"
            style={{ gridTemplateColumns: `repeat(${projects.length}, minmax(0, 1fr))` }}
          >
            {projects.map((project, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-pressed={isCurrent}
                  aria-label={`Jump to ${project.index} ${project.name}`}
                  className={`flex min-h-[44px] flex-col items-center justify-center border px-1.5 py-1.5 text-center transition-colors duration-150 ${
                    isCurrent
                      ? 'border-violet-300/45 bg-[#161420] text-platinum'
                      : 'border-transparent text-platinum-dim hover:border-white/[0.08] hover:text-platinum-muted'
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] tabular-nums tracking-[0.18em] ${
                      isCurrent ? 'text-violet-300' : 'text-inherit'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="mt-0.5 hidden max-w-full truncate text-[11px] font-medium sm:block">
                    {project.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
