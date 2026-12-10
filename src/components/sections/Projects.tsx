import { useRef, useState } from 'react';
import { projects, type Project } from '@/config/projects';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { KindBadge } from '@/components/ui/KindBadge';
import { ProjectMotif } from '@/components/ui/ProjectMotif';
import { ProjectOverlay } from '@/components/ui/ProjectOverlay';
import { useBus } from '@/lib/bus';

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
        data-cursor="Open"
        aria-label={`Preview ${project.name}`}
      >
        <div ref={media} className={`relative overflow-hidden transition-opacity duration-300 ${hidden ? 'opacity-0' : ''}`}>
          <ShaderPreview
            mode={project.mode}
            image={project.image}
            alt={project.imageAlt}
            className={`${l.media} transition-transform duration-[1200ms] ease-expo group-hover:scale-[1.03] ${project.motif === 'ghost' ? 'ghost-media' : ''}`}
          />
          <ProjectMotif motif={project.motif} />
        </div>
        <div className="mt-6 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-4xl leading-none text-platinum md:text-5xl">{project.name}</h3>
          <KindBadge kind={project.kind} />
        </div>
        <p className="mt-3 max-w-md text-base leading-relaxed text-platinum-muted">{project.summary}</p>
        <p className="mt-3 font-display text-base italic text-platinum-dim transition-colors duration-500 group-hover:text-platinum-muted">{project.caption}</p>
      </button>
    </article>
  );
}

export function Projects() {
  const [active, setActive] = useState<{ project: Project; origin: HTMLElement } | null>(null);

  return (
    <section id="work" data-tint={SECTION_TINT} className="section-pad relative" aria-labelledby="work-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <SectionHeading
            eyebrow="Work"
            index="04"
            variant="grotesk"
            className="md:col-span-8"
            title={
              <span id="work-title">
                Selected <br />
                <span className="text-outline">builds</span>
              </span>
            }
          />
          <p className="text-base leading-relaxed text-platinum-muted md:col-span-4" data-animate>
            Startup work, independent automation builds, concepts in exploration, and live GPU experiments—each labelled plainly for what it is.
          </p>
        </div>

        <div className="mt-14 grid gap-16 md:mt-20 md:grid-cols-12 md:gap-x-8 md:gap-y-20">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} slot={i} hidden={active?.project.slug === p.slug} onOpen={(origin) => setActive({ project: p, origin })} />
          ))}
        </div>
      </div>
      {active && <ProjectOverlay project={active.project} origin={active.origin} onClose={() => setActive(null)} />}
    </section>
  );
}
