import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { projects, type Project } from '@/config/projects';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { KindBadge } from '@/components/ui/KindBadge';
import { ProjectMotif } from '@/components/ui/ProjectMotif';
import { ProjectOverlay } from '@/components/ui/ProjectOverlay';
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
      className={index === 0 ? 'md:col-span-12' : index === 1 ? 'md:col-span-7' : 'md:col-span-5 md:mt-16'}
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
          <span className="pointer-events-none absolute bottom-4 left-4 bg-obsidian/85 px-3 py-2 font-mono text-[9px] uppercase tracking-widest text-platinum-muted">Generative visual study · Not a product screenshot</span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4 sm:mt-5">
          <h3 className="font-display text-[clamp(1.65rem,4vw,2.6rem)] leading-[1.04] text-platinum">
            {project.name}
          </h3>
          <KindBadge kind={project.kind} />
        </div>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-platinum-muted sm:text-base">{project.summary}</p>
        <div className="mt-5 grid gap-4 border-t border-white/15 pt-4 sm:grid-cols-[1fr_2fr]">
          <div><p className="font-mono text-[9px] uppercase tracking-widest text-platinum-dim">My contribution</p><p className="mt-2 text-xs leading-relaxed text-platinum">{project.role}</p></div>
          <div><p className="font-mono text-[9px] uppercase tracking-widest text-platinum-dim">The engineering focus</p><p className="mt-2 text-xs leading-relaxed text-platinum-muted">{project.overview[1]}</p></div>
        </div>
        <span className="mt-4 inline-flex items-center gap-2 text-xs text-platinum">Read the story <ArrowRight className="h-3.5 w-3.5" /></span>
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
          <div>
            <p className="eyebrow">
              03 / Ideas, made tangible
            </p>
            <h2
              id="featured-work-title"
              className="mt-3 font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] tracking-[-0.025em] text-platinum"
            >
              The thinking becomes<br /><em className="italic text-platinum-muted">something you can use.</em>
            </h2>
          </div>

          <Link
            to="/work"
            className="press inline-flex min-h-[44px] items-center gap-2 border border-white/[0.14] bg-obsidian-2/85 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60 hover:text-white"
          >
            Explore all my work
            <ArrowRight className="h-3.5 w-3.5 text-violet-300" aria-hidden />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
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
