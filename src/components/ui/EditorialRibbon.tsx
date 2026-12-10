import { useReducedMotion } from '@/lib/motion';

const items = [
  { label: 'Software Developer', accent: false },
  { label: 'AI Agents', accent: true },
  { label: 'Voice AI Systems', accent: false },
  { label: 'SaaS Architecture', accent: true },
  { label: 'Workflow Automation', accent: false },
  { label: 'Shopify Storefronts', accent: true },
  { label: 'Python & Backend', accent: false },
  { label: 'MCA · BAMU', accent: true },
];

function RibbonRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-6 pr-6 sm:gap-9 sm:pr-9" aria-hidden={hidden}>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-6 whitespace-nowrap sm:gap-9">
          <span
            className={
              item.accent
                ? 'font-display text-sm italic tracking-[0.01em] text-platinum/90 sm:text-base'
                : 'font-mono text-[10px] uppercase tracking-[0.26em] text-platinum-muted sm:text-[11px]'
            }
          >
            {item.label}
          </span>
          <span className="h-1 w-1 rounded-full bg-violet-300/45" aria-hidden />
        </span>
      ))}
    </div>
  );
}

export function EditorialRibbon() {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="editorial-ribbon relative z-10 overflow-hidden border-y border-white/[0.08] bg-obsidian-2/60 py-3.5 sm:py-4"
      aria-label="Core areas of focus"
    >
      {reducedMotion ? (
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 md:px-10">
          {items.map((item) => (
            <span
              key={item.label}
              className={
                item.accent
                  ? 'font-display text-sm italic text-platinum/90'
                  : 'font-mono text-[10px] uppercase tracking-[0.24em] text-platinum-muted'
              }
            >
              {item.label}
            </span>
          ))}
        </div>
      ) : (
        <div className="editorial-ribbon-track">
          <RibbonRow />
          <RibbonRow hidden />
        </div>
      )}
    </div>
  );
}
