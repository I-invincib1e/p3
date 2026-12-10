import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { projects, type Project } from '@/config/projects';
import { githubRepos } from '@/config/site';
import { PLANETS } from '@/gfx/planets/planetTextures';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { KindBadge } from '@/components/ui/KindBadge';
import { ProjectMotif } from '@/components/ui/ProjectMotif';
import { ProjectOverlay } from '@/components/ui/ProjectOverlay';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { useBus } from '@/lib/bus';

const FEATURED = projects.slice(0, 3);
const SECTION_TINT = 0.35;

function FeaturedCard({
  project,
  index,
  hidden,
  onOpen,
}: {
  project: Project;
  index: number;
  hidden: boolean;
  onOpen: (el: HTMLElement) => void;
}) {
  const bus = useBus();
  const mediaRef = useRef<HTMLDivElement>(null);

  return (
    <article
      className={index === 0 ? 'md:col-span-7' : index === 1 ? 'md:col-span-5 md:mt-14 lg:mt-20' : 'md:col-span-12'}
      data-animate
      style={{ ['--i' as string]: index }}
    >
      <button
        type="button"
        onClick={() => mediaRef.current && onOpen(mediaRef.current)}
        onPointerEnter={() => (bus.tint.target = 0.2 + project.mode * 0.27)}
        onPointerLeave={() => (bus.tint.target = SECTION_TINT)}
        className="group block w-full text-left"
        aria-label={`Preview ${project.name}`}
      >
        <div
          ref={mediaRef}
          className={`editorial-plate transition-opacity duration-300 ${hidden ? 'opacity-0' : ''}`}
        >
          <ShaderPreview
            mode={project.mode}
            image={project.image}
            alt={project.imageAlt}
            className={`${
              index === 0 ? 'aspect-[16/10]' : index === 1 ? 'aspect-[4/3]' : 'aspect-[16/9] md:aspect-[21/9]'
            } transition-transform duration-[1100ms] ease-expo group-hover:scale-[1.03] ${
              project.motif === 'ghost' ? 'ghost-media' : ''
            }`}
          />
          <ProjectMotif motif={project.motif} />
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4 sm:mt-5">
          <h3 className="font-display text-[clamp(1.65rem,4vw,2.6rem)] leading-[1.04] text-platinum">
            {project.name}
          </h3>
          <KindBadge kind={project.kind} />
        </div>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-platinum-muted sm:text-base">{project.summary}</p>
      </button>
    </article>
  );
}

export function HomeFeaturedProjects() {
  const [active, setActive] = useState<{ project: Project; origin: HTMLElement } | null>(null);
  const mars = PLANETS.mars;

  return (
    <section
      id="work"
      data-planet="mars"
      data-tint={SECTION_TINT}
      className="section-pad relative overflow-x-clip"
      aria-labelledby="featured-work-title"
    >
      <HorizonPlanet planet="mars" variant="edge-half" edge="right" topClass="top-4 sm:top-6" opacityClass="opacity-40 sm:opacity-65 lg:opacity-90" parallax={22} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6 md:pr-[140px] lg:pr-[205px]">
          <div>
            <p className="eyebrow flex items-center gap-2.5 text-platinum-muted">
              <span className="tabular-nums" style={{ color: mars.accent }}>
                03
              </span>
              <span>· {mars.name} · Selected Work</span>
            </p>
            <h2
              id="featured-work-title"
              className="mt-3 font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] tracking-[-0.025em] text-platinum"
            >
              Featured <em className="italic text-platinum-muted">builds</em>
            </h2>
          </div>

          <Link
            to="/work"
            className="press inline-flex min-h-[44px] items-center gap-2 border border-white/[0.14] bg-obsidian-2/85 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60 hover:text-white"
          >
            All {projects.length} builds, {githubRepos.length} repos &amp; stack
            <ArrowUpRight className="h-3.5 w-3.5 text-violet-300" aria-hidden />
          </Link>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-8">
          {FEATURED.map((project, idx) => (
            <FeaturedCard
              key={project.slug}
              project={project}
              index={idx}
              hidden={active?.project.slug === project.slug}
              onOpen={(origin) => setActive({ project, origin })}
            />
          ))}
        </div>
      </div>

      {active && <ProjectOverlay project={active.project} origin={active.origin} onClose={() => setActive(null)} />}
    </section>
  );
}
