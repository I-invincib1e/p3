import type { ReactNode } from 'react';

type Variant = 'serif' | 'grotesk' | 'mono';

type Props = { eyebrow: string; index?: string; title: ReactNode; className?: string; variant?: Variant };

const titleStyles: Record<Variant, string> = {
  serif: 'font-display text-5xl leading-[1.04] tracking-tight md:text-7xl',
  grotesk: 'font-sans text-[13vw] font-bold uppercase leading-[0.9] tracking-[-0.045em] sm:text-6xl md:text-[5.5rem] lg:text-[6.5rem]',
  mono: 'font-mono text-3xl font-medium leading-[1.15] tracking-[-0.02em] md:text-5xl',
};

export function SectionHeading({ eyebrow, index, title, className = '', variant = 'serif' }: Props) {
  return (
    <div className={className}>
      <p className="eyebrow mb-5 flex items-center gap-3" data-animate>
        {index && (
          <>
            <span className="text-platinum">{index}</span>
            <span className="h-px w-8 bg-white/20" aria-hidden />
          </>
        )}
        {eyebrow}
      </p>
      <h2 className={`reveal-mask max-w-4xl text-platinum ${titleStyles[variant]}`} data-animate>
        <span>{title}</span>
      </h2>
    </div>
  );
}
