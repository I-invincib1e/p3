import type { ReactNode } from 'react';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] ${className}`}>{children}</div>;
}

export function Eyebrow({
  children,
  index,
  meta,
  className = '',
}: {
  children: ReactNode;
  index?: string;
  meta?: string;
  className?: string;
}) {
  return (
    <p className={`eyebrow flex flex-wrap items-center gap-3 ${className}`}>
      {index && (
        <>
          <span className="text-violet-300 tabular-nums">{index}</span>
          <span className="h-px w-7 bg-white/20" aria-hidden />
        </>
      )}
      <span>{children}</span>
      {meta && (
        <>
          <span className="text-platinum-dim" aria-hidden>
            ·
          </span>
          <span className="text-platinum-dim">{meta}</span>
        </>
      )}
    </p>
  );
}

export function SurfaceFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`border border-white/[0.09] bg-obsidian-2/45 ${className}`}>{children}</div>;
}

export function EditorialPlate({
  children,
  captionLeft,
  captionRight,
  className = '',
}: {
  children: ReactNode;
  captionLeft?: string;
  captionRight?: string;
  className?: string;
}) {
  return (
    <figure className={`editorial-plate ${className}`}>
      {children}
      {(captionLeft || captionRight) && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/15 to-transparent" aria-hidden />
          <figcaption className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted sm:bottom-4 sm:left-5 sm:right-5">
            <span>{captionLeft}</span>
            <span className="text-platinum/85">{captionRight}</span>
          </figcaption>
        </>
      )}
    </figure>
  );
}

export function MetricLedger({
  items,
  columns = 3,
  className = '',
}: {
  items: { label: string; value: string; note?: string }[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const colClass =
    columns === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3';
  return (
    <dl className={`grid grid-cols-1 gap-px border border-white/[0.09] bg-white/[0.09] ${colClass} ${className}`}>
      {items.map((item) => (
        <div key={item.label} className="bg-obsidian-2/85 p-4 sm:p-5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">{item.label}</dt>
          <dd className="mt-1.5 font-display text-xl leading-snug text-platinum tabular-nums sm:text-2xl">{item.value}</dd>
          {item.note && <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-platinum-muted">{item.note}</p>}
        </div>
      ))}
    </dl>
  );
}
