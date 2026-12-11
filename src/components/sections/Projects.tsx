import { useRef, useState, Fragment } from 'react';
import { ArrowUpRight, GitBranch } from 'lucide-react';
import { projects, type Project } from '@/config/projects';
import { contact, githubRepos } from '@/config/site';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { KindBadge } from '@/components/ui/KindBadge';
import { ProjectMotif } from '@/components/ui/ProjectMotif';
import { ProjectOverlay } from '@/components/ui/ProjectOverlay';
import { WorkFilmstrip } from '@/components/sections/WorkFilmstrip';
import { WorkSpecIndex } from '@/components/sections/WorkSpecIndex';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { useBus } from '@/lib/bus';
import { WORK_VIEW_MODES, type WorkViewMode } from '@/lib/workGallery';

const SECTION_TINT = 0.35;

const layout = [
  { card: 'md:col-span-7', media: 'aspect-[4/3]' },
  { card: 'md:col-span-4 md:col-start-9 md:mt-36', media: 'aspect-[3/4]' },
  { card: 'md:col-span-5 md:col-start-2', media: 'aspect-[3/4]' },
  { card: 'md:col-span-5 md:col-start-8 md:mt-24', media: 'aspect-[4/3]' },
  { card: 'md:col-span-10 md:col-start-2 md:mt-8', media: 'aspect-[16/9]' },
];

function ProjectCard({ project, slot, hidden, onOpen }: { project: Project; slot: number; hidden: boolean; onOpen: (el: HTMLElement) => void }) {
  const bus = useBus();
  const media = useRef<HTMLDivElement>(null);
  const l = layout[slot % layout.length];
  return (
    <article className={l.card} data-animate style={{ ['--i' as string]: slot % 2 }}>
      <button
        type="button"
        onClick={() => media.current && onOpen(media.current)}
        onPointerEnter={() => (bus.tint.target = 0.2 + project.mode * 0.27)}
        onPointerLeave={() => (bus.tint.target = SECTION_TINT)}
        className="group block w-full text-left"
        aria-label={`Preview ${project.name}`}
      >
        <div ref={media} className={`editorial-plate transition-opacity duration-300 ${hidden ? 'opacity-0' : ''}`}>
          <ShaderPreview
            mode={project.mode}
            image={project.image}
            alt={project.imageAlt}
            className={`${l.media} transition-transform duration-[1200ms] ease-expo group-hover:scale-[1.03] ${project.motif === 'ghost' ? 'ghost-media' : ''}`}
          />
          <ProjectMotif motif={project.motif} />
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4 sm:mt-6">
          <h3 className="font-display text-[clamp(1.85rem,6.8vw,3.1rem)] leading-[1.02] text-platinum">{project.name}</h3>
          <KindBadge kind={project.kind} />
        </div>
        <p className="mt-3 max-w-md text-base leading-relaxed text-platinum-muted">{project.summary}</p>
        <p className="mt-2.5 font-display text-base italic text-platinum-dim transition-colors duration-500 group-hover:text-platinum-muted">{project.caption}</p>
      </button>
    </article>
  );
}

export function Projects() {
  const [active, setActive] = useState<{ project: Project; origin: HTMLElement } | null>(null);
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState<WorkViewMode>('grid');
  const visibleProjects = projects.filter((project) => filter === 'all' || project.kind === filter);
  const activeModeDef = WORK_VIEW_MODES.find((m) => m.id === viewMode) ?? WORK_VIEW_MODES[0];
  const githubProfile = contact.socials.find((s) => s.id === 'github');

  return (
    <section
      id="work"
      data-planet="mars"
      data-tint={SECTION_TINT}
      className="section-pad relative overflow-x-clip"
      aria-labelledby="work-title"
    >
      {/* Half-hemisphere rotating Mars emerging from the right frontier */}
      <HorizonPlanet planet="mars" variant="edge-half" edge="right" topClass="top-4 sm:top-6" opacityClass="opacity-35 sm:opacity-65 lg:opacity-90" parallax={22} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="max-w-3xl md:pr-32 lg:pr-48">
          <SectionHeading
            as="h1"
            eyebrowNode={<ChapterEyebrow route="/work" suffix="Work" />}
            variant="grotesk"
            title={
              <span id="work-title">
                Selected <br />
                <span className="text-outline">builds</span>
              </span>
            }
          />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-platinum-muted" data-animate>
            Startup products, automation builds, and interactive GPU studies.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim" data-animate>
            <span className="tabular-nums text-platinum-muted">{projects.length} Studies</span>
            <span className="tabular-nums text-platinum-muted">{githubRepos.length} GitHub Repos</span>
          </div>
        </div>

        {/* Control Rail: 01 || 02 || 03 View Switcher + Category Filter */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-white/[0.09] py-3.5">
          <div role="group" aria-label="Case study view mode" className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {WORK_VIEW_MODES.map((mode, idx) => {
              const isSelected = viewMode === mode.id;
              return (
                <Fragment key={mode.id}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="select-none px-1 font-mono text-[11px] text-white/20">
                      ||
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setViewMode(mode.id)}
                    aria-pressed={isSelected}
                    title={mode.description}
                    className={`relative inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap px-2.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-violet-300 ${
                      isSelected
                        ? 'text-platinum'
                        : 'text-platinum-dim hover:text-platinum-muted'
                    }`}
                  >
                    <span className={`tabular-nums ${isSelected ? 'text-violet-300' : 'text-inherit'}`}>
                      {mode.code}
                    </span>
                    <span>{mode.shortLabel}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2.5 bottom-1.5 h-[1.5px] origin-left bg-violet-300 transition-transform duration-200 ${
                        isSelected ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                </Fragment>
              );
            })}
          </div>

          <label className="inline-flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-platinum-muted">
            <span>Filter</span>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="min-h-[44px] border border-white/20 bg-obsidian-2 px-3.5 font-sans text-sm normal-case tracking-normal text-platinum"
            >
              <option value="all">All projects</option>
              <option value="previous">Previous work</option>
              <option value="experimental">Experiments</option>
              <option value="concept">Concepts</option>
              <option value="live">Live studies</option>
            </select>
          </label>
        </div>

        <p role="status" className="mt-3 font-mono text-[11px] tracking-[0.06em] text-platinum-muted">
          {visibleProjects.length} {visibleProjects.length === 1 ? 'study' : 'studies'} · View {activeModeDef.code} ({activeModeDef.label})
        </p>

        {viewMode === 'grid' && (
          <div className="mt-12 grid gap-12 sm:mt-16 sm:gap-16 md:mt-20 md:grid-cols-12 md:gap-x-8 md:gap-y-20">
            {visibleProjects.map((p, i) => (
              <ProjectCard
                key={p.slug}
                project={p}
                slot={i}
                hidden={active?.project.slug === p.slug}
                onOpen={(origin) => setActive({ project: p, origin })}
              />
            ))}
          </div>
        )}

        {viewMode === 'filmstrip' && (
          <WorkFilmstrip
            projects={visibleProjects}
            hiddenSlug={active?.project.slug}
            sectionTint={SECTION_TINT}
            onOpen={(project, origin) => setActive({ project, origin })}
          />
        )}

        {viewMode === 'index' && (
          <WorkSpecIndex
            projects={visibleProjects}
            sectionTint={SECTION_TINT}
            onOpen={(project, origin) => setActive({ project, origin })}
          />
        )}

        {/* Verified GitHub Open Source Rail */}
        <div className="mt-20 border-t border-white/[0.09] pt-12 sm:mt-24 sm:pt-14" data-animate>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-2.5 text-violet-200/90">
                <GitBranch className="h-3.5 w-3.5" aria-hidden />
                Open source on GitHub
              </p>
              <h3 className="mt-3 font-display text-[clamp(1.75rem,5.5vw,2.6rem)] leading-tight text-platinum">
                Public repositories <em className="italic text-platinum-muted">&amp; code</em>
              </h3>
            </div>
            {githubProfile && (
              <a
                href={githubProfile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-grow inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum hover:text-white"
              >
                View all on GitHub ({githubProfile.handle})
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {githubRepos.map((repo, idx) => (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between border border-white/[0.09] bg-obsidian-2/85 p-6 transition-colors duration-300 hover:border-violet-300/50 hover:bg-obsidian-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
                    <span className="tabular-nums text-platinum-dim">0{idx + 1} · {repo.language}</span>
                    <ArrowUpRight className="h-4 w-4 text-platinum-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300" aria-hidden />
                  </div>
                  <h4 className="mt-4 font-display text-2xl leading-snug text-platinum transition-colors group-hover:text-white">
                    {repo.name}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-platinum-muted">{repo.summary}</p>
                </div>

                <p className="mt-6 border-t border-white/[0.07] pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim">
                  {repo.tags.join('  ·  ')}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
      {active && <ProjectOverlay project={active.project} origin={active.origin} onClose={() => setActive(null)} />}
    </section>
  );
}
