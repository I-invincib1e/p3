import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { projects, type Project } from '@/config/projects';
import { getHomeFeaturedProjects } from '@/config/home';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { KindBadge } from '@/components/ui/KindBadge';
import { ProjectMotif } from '@/components/ui/ProjectMotif';
import { ProjectOverlay } from '@/components/ui/ProjectOverlay';
import { RollingText } from '@/components/ui/RollingText';
import { useBus } from '@/lib/bus';

const FEATURED = getHomeFeaturedProjects(projects);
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
      className={index === 0 ? 'md:col-span-12' : index === 1 ? 'md:col-span-7' : 'md:col-span-5 md:mt-14'}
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
          className={`editorial-plate relative transition-opacity duration-300 ${hidden ? 'opacity-0' : ''}`}
        >
          <div data-work-image>
            <ShaderPreview
              mode={project.mode}
              image={project.image}
              alt={project.imageAlt}
              className={`${
                index === 0 ? 'aspect-[16/10] md:aspect-[21/9]' : 'aspect-[4/3]'
              } transition-transform duration-[1100ms] ease-expo group-hover:scale-[1.03] ${
                project.motif === 'ghost' ? 'ghost-media' : ''
              }`}
            />
          </div>
          <ProjectMotif motif={project.motif} />
        </div>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 sm:mt-5">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[11px] tracking-[0.2em] tabular-nums text-platinum-dim">
              0{index + 1}
            </span>
            <h3 className="font-display text-[clamp(1.65rem,3.6vw,2.5rem)] leading-[1.04] text-platinum transition-colors group-hover:text-white">
              {project.name}
            </h3>
          </div>
          <KindBadge kind={project.kind} />
        </div>

        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-platinum-muted sm:text-base">
          {project.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/[0.1] pt-3.5 text-xs">
          <p className="font-mono text-[10.5px] tracking-[0.12em] text-platinum-dim">
            <span className="text-platinum-muted">{project.role}</span>
            <span className="mx-2 text-white/25" aria-hidden>
              ·
            </span>
            <span className="tabular-nums">{project.period}</span>
          </p>
          <span className="inline-flex items-center gap-2 text-xs text-platinum transition-colors group-hover:text-white">
            Open dossier
            <ArrowRight
              className="h-3.5 w-3.5 text-violet-300 transition-transform duration-200 ease-expo group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </button>
    </article>
  );
}

export function HomeFeaturedProjects() {
  const [active, setActive] = useState<{ project: Project; origin: HTMLElement } | null>(null);

  return (
    <section
      id="work"
      data-tint={SECTION_TINT}
      className="section-pad relative overflow-x-clip"
      aria-labelledby="featured-work-title"
    >
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
          <div className="max-w-2xl">
            <p className="eyebrow">02 / Selected work</p>
            <h2
              id="featured-work-title"
              className="mt-3 text-balance font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] tracking-[-0.025em] text-platinum"
            >
              Systems shipped,{' '}
              <br />
              <em className="italic text-platinum-muted">not just sketched.</em>
            </h2>
            <p className="mt-3 max-w-xl text-xs leading-relaxed text-platinum-dim sm:text-sm">
              Procedural shader plates represent private or backend-heavy systems; Shader Laboratory runs live in this
              browser.
            </p>
          </div>

          <Link
            to="/work"
            className="roll-trigger press inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border border-white/[0.14] bg-obsidian-2/85 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60 hover:text-white"
          >
            <RollingText text="All work & index" />
            <ArrowRight className="h-3.5 w-3.5 text-violet-300" aria-hidden />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-x-8 md:gap-y-12">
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
