import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye } from 'lucide-react';
import type { Project } from '@/config/projects';
import { KindBadge } from '@/components/ui/KindBadge';
import { RollingText } from '@/components/ui/RollingText';
import { useBus } from '@/lib/bus';

type WorkSpecIndexProps = {
  projects: Project[];
  sectionTint: number;
  onOpen: (project: Project, origin: HTMLElement) => void;
};

export function WorkSpecIndex({ projects, sectionTint, onOpen }: WorkSpecIndexProps) {
  const bus = useBus();
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  if (projects.length === 0) {
    return (
      <div className="mt-12 border border-white/10 bg-obsidian-2/80 p-8 text-sm text-platinum-muted">
        No case studies match this filter.
      </div>
    );
  }

  return (
    <div className="mt-10 border-t border-white/[0.14] sm:mt-12" role="region" aria-label="Compact specification index">
      {/* Desktop Table Column Header */}
      <div className="hidden grid-cols-12 items-center gap-4 border-b border-white/[0.1] px-2 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim md:grid">
        <span className="col-span-1">No.</span>
        <span className="col-span-4">Study &amp; Synopsis</span>
        <span className="col-span-2">Classification</span>
        <span className="col-span-2">Stack</span>
        <span className="col-span-3 text-right">Actions</span>
      </div>

      <div className="divide-y divide-white/[0.08]">
        {projects.map((project, idx) => (
          <div
            key={project.slug}
            ref={(el) => {
              rowRefs.current[idx] = el;
            }}
            onPointerEnter={() => {
              bus.tint.target = 0.2 + project.mode * 0.27;
            }}
            onPointerLeave={() => {
              bus.tint.target = sectionTint;
            }}
            className="group grid grid-cols-1 gap-4 px-2 py-5 transition-colors duration-200 hover:bg-white/[0.025] md:grid-cols-12 md:items-center"
          >
            {/* Index + Period (mobile inline) */}
            <div className="flex items-center justify-between gap-3 md:col-span-1 md:block">
              <span className="font-mono text-xs tabular-nums tracking-[0.2em] text-violet-300/90">
                {project.index}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim md:hidden">
                {project.period}
              </span>
            </div>

            {/* Title & Concise Summary */}
            <div className="md:col-span-4">
              <h3 className="font-display text-2xl leading-tight text-platinum transition-colors group-hover:text-white sm:text-[1.7rem]">
                {project.name}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-platinum-muted">{project.summary}</p>
            </div>

            {/* Kind + Period */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-2 md:flex-col md:items-start">
              <KindBadge kind={project.kind} />
              <span className="hidden font-mono text-[10px] tabular-nums tracking-[0.14em] text-platinum-dim md:inline">
                {project.period}
              </span>
            </div>

            {/* Stack Summary (zero pills, pure hairline mono) */}
            <div className="font-mono text-[11px] leading-relaxed text-platinum-dim md:col-span-2">
              {project.stack.slice(0, 3).join(' · ')}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 md:col-span-3 md:justify-end">
              <button
                type="button"
                onClick={() => {
                  const origin = rowRefs.current[idx];
                  if (origin) onOpen(project, origin);
                }}
                aria-label={`Preview ${project.name}`}
                className="roll-trigger inline-flex min-h-[44px] items-center gap-1.5 border border-white/[0.12] bg-obsidian-2 px-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted transition-colors hover:border-white/30 hover:text-platinum"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden />
                <RollingText text="Preview" />
              </button>
              <Link
                to={`/projects/${project.slug}`}
                className="roll-trigger inline-flex min-h-[44px] items-center gap-1.5 border border-white/[0.15] bg-[#161420] px-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum transition-colors hover:border-violet-300/50 hover:text-white"
              >
                <RollingText text="Open" />
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
