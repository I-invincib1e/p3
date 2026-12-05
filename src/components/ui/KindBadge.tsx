import { kindLabels, type ProjectKind } from '@/config/projects';

const marks: Record<ProjectKind, string> = {
  previous: 'bg-platinum-muted',
  experimental: 'bg-violet-400',
  concept: 'border border-iris-rose/70 bg-transparent',
  live: 'bg-iris-cyan',
};

export function KindBadge({ kind }: { kind: ProjectKind }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted" title={kindLabels[kind].hint}>
      <span className={`h-1.5 w-1.5 rounded-full ${marks[kind]}`} aria-hidden />
      {kindLabels[kind].label}
    </span>
  );
}
