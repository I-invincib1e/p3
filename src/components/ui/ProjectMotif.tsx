import type { ProjectMotif as Motif } from '@/config/projects';

export function ProjectMotif({ motif }: { motif: Motif }) {
  if (motif === 'wave') {
    return (
      <span className="motif-wave pointer-events-none absolute inset-x-6 bottom-6 flex h-10 items-end gap-[3px] md:inset-x-8 md:bottom-8" aria-hidden>
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} className="w-px flex-1 bg-platinum/60" style={{ ['--i' as string]: i, height: `${20 + Math.abs(Math.sin(i * 0.7)) * 80}%` }} />
        ))}
      </span>
    );
  }
  if (motif === 'relay') {
    return (
      <span className="motif-scan pointer-events-none absolute inset-0" aria-hidden>
        <span className="absolute inset-x-6 top-6 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-platinum/55 md:inset-x-8 md:top-8">
          <span>nox.relay</span>
          <span>async</span>
        </span>
        <span className="absolute bottom-6 left-6 right-6 h-px bg-gradient-to-r from-violet-300/60 via-platinum/25 to-transparent md:bottom-8 md:left-8 md:right-8" />
      </span>
    );
  }
  if (motif === 'scan') {
    return (
      <span className="motif-scan pointer-events-none absolute inset-0" aria-hidden>
        <span className="absolute inset-x-0 top-0 h-px bg-iris-cyan/60" />
        <span className="absolute bottom-6 left-6 font-mono text-[10px] text-platinum/60 md:bottom-8 md:left-8">{'git commit -m "shipped something useful"'}</span>
      </span>
    );
  }
  if (motif === 'ghost') {
    return (
      <span className="motif-ghost pointer-events-none absolute inset-6 border border-dashed border-platinum/25 md:inset-8" aria-hidden>
        <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-platinum/70" />
        <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-platinum/70" />
      </span>
    );
  }
  return (
    <span className="motif-ripple pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="absolute h-24 w-24 rounded-full border border-platinum/30" style={{ ['--i' as string]: i }} />
      ))}
    </span>
  );
}
