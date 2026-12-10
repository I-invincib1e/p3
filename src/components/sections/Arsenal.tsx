import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { arsenal, groupMeta, type ArsenalGroup } from '@/config/arsenal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useBus } from '@/lib/bus';
import { useInView } from '@/lib/useInView';
import { useReducedMotion } from '@/lib/motion';

const nodes = arsenal.filter((n) => !n.placeholder);
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
const edges = nodes.flatMap((n) => n.links.filter((l) => byId[l]).map((l) => [n.id, l] as const));
const groups = (Object.keys(groupMeta) as ArsenalGroup[]).filter((g) => nodes.some((n) => n.group === g));

function neighbours(id: string) {
  const s = new Set<string>([id]);
  for (const [a, b] of edges) {
    if (a === id) s.add(b);
    if (b === id) s.add(a);
  }
  return s;
}

function NeuralMap({
  active,
  pinned,
  setHovered,
  togglePin,
  clearPin,
}: {
  active: string | null;
  pinned: string | null;
  setHovered: (id: string | null) => void;
  togglePin: (id: string) => void;
  clearPin: () => void;
}) {
  const bus = useBus();
  const reducedMotion = useReducedMotion();
  const [fieldRef, seen] = useInView<HTMLDivElement>({ threshold: 0.2, once: true });
  const [visRef, inView] = useInView<HTMLDivElement>({ rootMargin: '100px' });
  const layers = useRef<HTMLDivElement>(null);
  const lit = useMemo(() => (active ? neighbours(active) : null), [active]);

  useEffect(() => {
    if (!inView || reducedMotion) {
      if (layers.current) layers.current.style.transform = '';
      return;
    }
    let raf = 0;
    let x = 0;
    let y = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const tx = (bus.pointer.nx - 0.5) * -8;
      const ty = (bus.pointer.ny - 0.5) * 8;
      x += (tx - x) * 0.05;
      y += (ty - y) * 0.05;
      if (layers.current) layers.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bus, inView, reducedMotion]);

  return (
    <div
      ref={(el) => {
        (fieldRef as MutableRefObject<HTMLDivElement | null>).current = el;
        (visRef as MutableRefObject<HTMLDivElement | null>).current = el;
      }}
      className="relative aspect-[16/10]"
      onPointerLeave={() => setHovered(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) clearPin();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') clearPin();
      }}
    >
      <div ref={layers} className="absolute inset-[4%]">
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {edges.map(([a, b], i) => {
            const on = lit ? a === active || b === active : true;
            return (
              <line
                key={i}
                x1={byId[a].x}
                y1={byId[a].y}
                x2={byId[b].x}
                y2={byId[b].y}
                pathLength={1}
                vectorEffect="non-scaling-stroke"
                stroke={lit && on ? 'rgb(176 150 255)' : 'rgb(233 231 240)'}
                strokeOpacity={lit ? (on ? 0.85 : 0.04) : 0.11}
                strokeWidth={1}
                strokeDasharray="1"
                strokeDashoffset={seen ? 0 : 1}
                style={{ transition: `stroke-dashoffset 1.6s cubic-bezier(0.16,1,0.3,1) ${i * 40}ms, stroke-opacity .45s, stroke .45s` }}
              />
            );
          })}
        </svg>
        {nodes.map((n, i) => {
          const on = !lit || lit.has(n.id);
          const focus = active === n.id;
          const isPinned = pinned === n.id;
          const field = n.group === 'ai';
          return (
            <button
              key={n.id}
              type="button"
              className="group absolute -translate-x-1/2 -translate-y-1/2 p-3"
              style={{
                left: `${n.x}%`,
                top: `${n.y}%`,
                opacity: seen ? (on ? 1 : 0.18) : 0,
                transition: `opacity .5s cubic-bezier(0.16,1,0.3,1) ${seen && !lit ? i * 45 : 0}ms`,
              }}
              onPointerEnter={() => setHovered(n.id)}
              onFocus={() => setHovered(n.id)}
              onBlur={() => setHovered(null)}
              onClick={(e) => {
                e.stopPropagation();
                togglePin(n.id);
              }}
              aria-pressed={isPinned}
              aria-label={`${n.label}. ${n.note}`}
            >
              <span className="flex flex-col items-center gap-2">
                <span
                  className={`block rounded-full transition-[transform,background-color,box-shadow] duration-500 ease-spring ${
                    focus ? 'scale-150 bg-violet-300' : 'bg-platinum group-hover:scale-125'
                  }`}
                  style={{
                    width: field ? 7 : 5,
                    height: field ? 7 : 5,
                    boxShadow: focus ? '0 0 24px rgb(176 150 255 / 0.9)' : 'none',
                  }}
                />
                <span
                  className={`whitespace-nowrap transition-colors duration-300 ${focus ? 'text-platinum' : 'text-platinum-muted'} ${
                    field ? 'font-display text-lg italic' : 'font-mono text-[10px] uppercase tracking-[0.16em]'
                  }`}
                >
                  {n.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GroupedList() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-12">
      {groups.map((g) => (
        <div key={g}>
          <p className="eyebrow mb-4">{groupMeta[g].label}</p>
          <ul>
            {nodes
              .filter((n) => n.group === g)
              .map((n) => {
                const links = [...neighbours(n.id)].filter((id) => id !== n.id);
                const expanded = open === n.id;
                return (
                  <li key={n.id} className="border-b border-white/[0.06]">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : n.id)}
                      className="flex w-full items-baseline justify-between gap-4 py-4 text-left"
                    >
                      <span className="font-display text-2xl text-platinum">{n.label}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">{expanded ? 'Close' : 'Open'}</span>
                    </button>
                    {expanded && (
                      <div className="boot-line pb-5">
                        <p className="text-sm leading-relaxed text-platinum-muted">{n.note}</p>
                        {links.length > 0 && (
                          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-violet-200">
                            Connects to {links.map((id) => byId[id].label).join(', ')}
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function Arsenal() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [view, setView] = useState<'map' | 'list'>('map');
  const active = hovered ?? pinned;
  const node = active ? byId[active] : null;
  const lit = active ? [...neighbours(active)].filter((id) => id !== active) : [];

  const togglePin = (id: string) => setPinned((cur) => (cur === id ? null : id));

  return (
    <section id="arsenal" data-tint="0.5" className="section-pad relative" aria-labelledby="arsenal-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <SectionHeading
            eyebrow="Technical areas"
            index="05"
            variant="grotesk"
            className="md:col-span-8"
            title={
              <span id="arsenal-title">
                Areas of <span className="text-outline">exploration</span>
              </span>
            }
          />
          <div className="md:col-span-4" data-animate>
            <p className="text-base leading-relaxed text-platinum-muted">
              Areas of hands-on experience and ongoing curiosity—not claims of mastery. Point or click any node to trace how they connect.
            </p>
            <button
              type="button"
              onClick={() => setView(view === 'map' ? 'list' : 'map')}
              className="link-grow mt-4 hidden font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim transition-colors hover:text-platinum md:inline-block"
            >
              {view === 'map' ? 'Show as a list' : 'Show as a map'}
            </button>
          </div>
        </div>

        <div className="mt-16 md:hidden">
          <GroupedList />
        </div>

        <div className="mt-20 hidden md:block">
          {view === 'list' ? (
            <div className="max-w-3xl">
              <GroupedList />
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-9">
                <NeuralMap
                  active={active}
                  pinned={pinned}
                  setHovered={setHovered}
                  togglePin={togglePin}
                  clearPin={() => setPinned(null)}
                />
              </div>
              <aside className="col-span-3 self-center" aria-live="polite">
                {node ? (
                  <div key={node.id} className="boot-line">
                    <div className="flex items-center justify-between gap-2">
                      <p className="eyebrow">{groupMeta[node.group].label}</p>
                      {pinned === node.id && (
                        <button
                          type="button"
                          onClick={() => setPinned(null)}
                          className="font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim transition-colors hover:text-platinum"
                        >
                          Unpin
                        </button>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-3xl leading-tight text-platinum">{node.label}</h3>
                    <p className="mt-4 text-sm leading-relaxed text-platinum-muted">{node.note}</p>
                    {lit.length > 0 && (
                      <p className="mt-6 font-mono text-[10px] uppercase leading-loose tracking-[0.18em] text-violet-200">
                        {lit.map((id) => byId[id].label).join('  /  ')}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-display text-xl italic leading-snug text-platinum-dim">
                    Larger points mark AI and automation interests. Smaller ones are the backend systems, platforms, and habits built around them.
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
