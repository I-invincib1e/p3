import type { ReactNode } from 'react';

type Variant = 'serif' | 'grotesk' | 'mono';

type Props = {
  eyebrow?: string;
  eyebrowNode?: ReactNode;
  index?: string;
  title: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
  variant?: Variant;
};

const titleStyles: Record<Variant, string> = {
  serif: 'font-display text-[clamp(2.25rem,7.8vw,4.65rem)] leading-[1.03] tracking-[-0.025em]',
  grotesk: 'font-sans text-[clamp(2.25rem,8.6vw,5.25rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em]',
  mono: 'font-display text-[clamp(2.25rem,7.8vw,4.65rem)] leading-[1.03] tracking-[-0.025em]',
};

export function SectionHeading({
  eyebrow,
  eyebrowNode,
  index,
  title,
  as = 'h2',
  className = '',
  variant = 'serif',
}: Props) {
  const HeadingTag = as;
  return (
    <div className={className}>
      <p className="eyebrow mb-3 flex items-center gap-3 sm:mb-5" data-animate>
        {eyebrowNode ?? (
          <>
            {index && (
              <>
                <span className="text-violet-300 tabular-nums">{index}</span>
                <span className="h-px w-8 bg-white/20" aria-hidden />
              </>
            )}
            {eyebrow}
          </>
        )}
      </p>
      <HeadingTag className={`reveal-mask max-w-4xl text-platinum ${titleStyles[variant]}`} data-animate>
        <span>{title}</span>
      </HeadingTag>
    </div>
  );
}
