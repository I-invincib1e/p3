import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { arsenal, groupMeta, type ArsenalGroup } from '@/config/arsenal';
import { PLANETS } from '@/gfx/planets/planetMetadata';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PlanetSphere } from '@/gfx/planets/PlanetSphere';
import { useInView } from '@/lib/useInView';
import { useReducedMotion } from '@/lib/motion';
import { createLoop, resolvePriorityFpsCap } from '@/lib/loop';
import { damp, lambdaFromLerp60 } from '@/lib/damping';

const CONSTELLATION_LAMBDA = lambdaFromLerp60(0.08);
const nodes = arsenal.filter((n) => !n.placeholder);
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
const edges = nodes.flatMap((n) => n.links.filter((l) => byId[l]).map((l) => [n.id, l] as const));
const groups = (Object.keys(groupMeta) as ArsenalGroup[]).filter((g) => nodes.some((n) => n.group === g));

const backgroundStars = Array.from({ length: 46 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 1.4) * 24634.6345;
  const x = (s1 - Math.floor(s1)) * 100;
  const y = (s2 - Math.floor(s2)) * 100;
  const r = 0.22 + ((i * 17) % 10) * 0.035;
  const opacity = 0.14 + ((i * 13) % 7) * 0.05;
  return { x, y, r, opacity };
});

function neighbours(id: string) {
  const s = new Set<string>([id]);
  for (const [a, b] of edges) {
    if (a === id) s.add(b);
    if (b === id) s.add(a);
  }
  return s;
}

function ConstellationMap({
  active,
  pinned,
  filter,
  setHovered,
  togglePin,
  clearPin,
}: {
  active: string | null;
  pinned: string | null;
  filter: 'all' | ArsenalGroup;
  setHovered: (id: string | null) => void;
  togglePin: (id: string) => void;
  clearPin: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const [fieldRef, seen] = useInView<HTMLDivElement>({ threshold: 0.18, once: true });
  const [visRef, inView] = useInView<HTMLDivElement>({ rootMargin: '120px' });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean }>({ x: 50, y: 50, inside: false });
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const lit = useMemo(() => (active ? neighbours(active) : null), [active]);

  useEffect(() => {
    if (!inView || reducedMotion) return;
    const state = nodes.map((n, i) => ({
      id: n.id,
      x: n.x,
      y: n.y,
      bx: n.x,
      by: n.y,
      phase: i * 1.13,
      speed: 0.45 + (i % 4) * 0.14,
      amp: 0.75 + (i % 3) * 0.35,
    }));
    const mapById = Object.fromEntries(state.map((s) => [s.id, s]));

    const loop = createLoop(
      (t, dt) => {
        const ptr = pointerRef.current;

        for (let i = 0; i < state.length; i++) {
          const s = state[i];
          let tx = s.bx + Math.cos(t * s.speed + s.phase) * s.amp;
          let ty = s.by + Math.sin(t * s.speed * 0.85 + s.phase * 1.3) * s.amp;

          if (ptr.inside) {
            const dx = ptr.x - s.bx;
            const dy = ptr.y - s.by;
            const dist = Math.hypot(dx, dy);
            if (dist < 26 && dist > 0.1) {
              const pull = (1 - dist / 26) * 2.6;
              tx += (dx / dist) * pull;
              ty += (dy / dist) * pull;
            }
          }

          s.x = damp(s.x, tx, CONSTELLATION_LAMBDA, dt);
          s.y = damp(s.y, ty, CONSTELLATION_LAMBDA, dt);

          const btn = nodeRefs.current[s.id];
          if (btn) {
            btn.style.left = `${s.x.toFixed(2)}%`;
            btn.style.top = `${s.y.toFixed(2)}%`;
          }
        }

        for (let i = 0; i < edges.length; i++) {
          const line = lineRefs.current[i];
          if (!line) continue;
          const [a, b] = edges[i];
          const sa = mapById[a];
          const sb = mapById[b];
          if (!sa || !sb) continue;
          line.setAttribute('x1', sa.x.toFixed(2));
          line.setAttribute('y1', sa.y.toFixed(2));
          line.setAttribute('x2', sb.x.toFixed(2));
          line.setAttribute('y2', sb.y.toFixed(2));
        }
      },
      {
        id: 'arsenal-graph',
        kind: 'ui',
        priority: 'decorative',
        fpsCap: () => resolvePriorityFpsCap(60, 'decorative'),
      },
    );

    loop.start();
    return () => {
      loop.stop();
    };
  }, [inView, reducedMotion]);

  return (
    <div
      ref={(el) => {
        containerRef.current = el;
        (fieldRef as MutableRefObject<HTMLDivElement | null>).current = el;
        (visRef as MutableRefObject<HTMLDivElement | null>).current = el;
      }}
      className="relative aspect-[16/10] overflow-hidden bg-obsidian"
      onPointerMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
          inside: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.inside = false;
        setHovered(null);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) clearPin();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') clearPin();
      }}
    >
      {/* Jupiter sits literally at the gravitational core of the constellation, rotating slowly while holding domains in orbit */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-50" aria-hidden>
        <PlanetSphere planet="jupiter" variant="gravity-core" edge="center" parallax={10} />
      </div>

      {/* Subtle radial contrast veil so node labels always stay razor-legible over Jupiter */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(45% 45% at 50% 50%, rgba(6, 6, 9, 0.25) 0%, rgba(6, 6, 9, 0.55) 68%, rgba(6, 6, 9, 0.82) 100%)',
        }}
        aria-hidden
      />

      <div className="relative z-10 h-full w-full p-[5%]">
        <div className="relative h-full w-full">
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <ellipse cx="50" cy="50" rx="22" ry="26" stroke="rgb(240 236 230)" strokeOpacity="0.06" strokeWidth="0.45" vectorEffect="non-scaling-stroke" fill="none" />
            <ellipse cx="50" cy="50" rx="40" ry="44" stroke="rgb(214 182 146)" strokeOpacity="0.08" strokeWidth="0.5" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" fill="none" />

            {backgroundStars.map((st, idx) => (
              <circle key={idx} cx={st.x} cy={st.y} r={st.r} fill="rgb(240 236 230)" fillOpacity={st.opacity} />
            ))}

            {edges.map(([a, b], i) => {
              const matchFilter = filter === 'all' || byId[a].group === filter || byId[b].group === filter;
              const on = lit ? a === active || b === active : matchFilter;
              return (
                <line
                  key={i}
                  ref={(el) => {
                    lineRefs.current[i] = el;
                  }}
                  x1={byId[a].x}
                  y1={byId[a].y}
                  x2={byId[b].x}
                  y2={byId[b].y}
                  pathLength={1}
                  vectorEffect="non-scaling-stroke"
                  stroke={lit && on ? 'rgb(185 157 255)' : 'rgb(240 236 230)'}
                  strokeOpacity={lit ? (on ? 0.92 : 0.05) : on ? 0.24 : 0.04}
                  strokeWidth={lit && on ? 1.4 : 0.9}
                  strokeDasharray="1"
                  strokeDashoffset={seen ? 0 : 1}
                  style={{ transition: `stroke-dashoffset 1.6s cubic-bezier(0.16,1,0.3,1) ${i * 35}ms, stroke-opacity .4s, stroke .4s` }}
                />
              );
            })}
          </svg>

          {nodes.map((n) => {
            const matchFilter = filter === 'all' || n.group === filter;
            const on = lit ? lit.has(n.id) : matchFilter;
            const focus = active === n.id;
            const isPinned = pinned === n.id;
            const field = n.group === 'ai';
            return (
              <button
                key={n.id}
                ref={(el) => {
                  nodeRefs.current[n.id] = el;
                }}
                type="button"
                className="group absolute -translate-x-1/2 -translate-y-1/2 p-3"
                style={{
                  left: `${n.x}%`,
                  top: `${n.y}%`,
                  opacity: on ? 1 : 0.82,
                  transition: `opacity .4s cubic-bezier(0.16,1,0.3,1)`,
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
                <span className="relative flex flex-col items-center gap-2">
                  <span className="relative flex items-center justify-center">
                    {focus && (
                      <span
                        className="pointer-events-none absolute h-6 w-6 rounded-full border border-violet-300/55"
                        aria-hidden
                      />
                    )}
                    <span
                      className={`block rounded-full transition-[transform,background-color,box-shadow] duration-500 ease-spring ${
                        focus ? 'scale-150 bg-violet-300' : 'bg-platinum group-hover:scale-125'
                      }`}
                      style={{
                        width: field ? 8 : 5,
                        height: field ? 8 : 5,
                        boxShadow: focus ? '0 0 22px rgb(185 157 255 / 0.95)' : '0 0 8px rgb(240 236 230 / 0.45)',
                      }}
                    />
                  </span>
                  <span
                    className={`whitespace-nowrap px-2 py-0.5 transition-colors duration-300 ${
                      focus
                        ? 'bg-obsidian/95 text-platinum'
                        : on
                          ? 'bg-obsidian/85 text-platinum/95'
                          : 'bg-obsidian/90 text-[#cec8dc]'
                    } ${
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

      <p className="pointer-events-none absolute bottom-3.5 left-5 z-10 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
        Jupiter · 5.20 AU · Gravitational Core
      </p>
    </div>
  );
}

function GroupedList({ filter }: { filter: 'all' | ArsenalGroup }) {
  const [open, setOpen] = useState<string | null>(nodes[0]?.id ?? null);
  const visibleGroups = filter === 'all' ? groups : groups.filter((g) => g === filter);

  return (
    <div className="divide-y divide-white/[0.08]">
      {visibleGroups.map((g) => (
        <div key={g} className="p-5 sm:p-7">
          <p className="eyebrow mb-3 text-violet-200/85">{groupMeta[g].label}</p>
          <ul className="divide-y divide-white/[0.07]">
            {nodes
              .filter((n) => n.group === g)
              .map((n) => {
                const links = [...neighbours(n.id)].filter((id) => id !== n.id);
                const expanded = open === n.id;
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : n.id)}
                      className="flex min-h-[54px] w-full items-baseline justify-between gap-4 py-4 text-left"
                    >
                      <span className="font-display text-2xl leading-snug text-platinum">{n.label}</span>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">{expanded ? 'Close' : 'Open'}</span>
                    </button>
                    {expanded && (
                      <div className="boot-line pb-5">
                        <p className="text-sm leading-relaxed text-platinum-muted">{n.note}</p>
                        {links.length > 0 && (
                          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-violet-200">
                            Connects to {links.map((id) => byId[id].label).join(' · ')}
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
  const [pinned, setPinned] = useState<string | null>(nodes[0]?.id ?? null);
  const [filter, setFilter] = useState<'all' | ArsenalGroup>('all');
  const [view, setView] = useState<'map' | 'list'>('map');
  const active = hovered ?? pinned;
  const node = active ? byId[active] : null;
  const lit = active ? [...neighbours(active)].filter((id) => id !== active) : [];
  const jupiter = PLANETS.jupiter;

  const togglePin = (id: string) => setPinned((cur) => (cur === id ? null : id));

  return (
    <section id="arsenal" data-planet="jupiter" data-tint="0.5" className="section-pad relative overflow-x-clip" aria-labelledby="arsenal-title">
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="grid gap-6 sm:gap-8 md:grid-cols-12 md:items-end">
          <SectionHeading
            eyebrowNode={<ChapterEyebrow route="/work" planetOverride="jupiter" planetOnly suffix="Technical areas" />}
            className="md:col-span-7"
            title={
              <span id="arsenal-title">
                Areas of <em className="italic text-platinum-muted">exploration</em>
              </span>
            }
          />
          <p className="text-base leading-relaxed text-platinum-muted md:col-span-5" data-animate>
            Move across Jupiter&apos;s orbital field to pull stars, or click any domain to pin its connections.
          </p>
        </div>

        {/* Mobile centerpiece for Jupiter above the accordion list */}
        <div className="mt-8 flex flex-col items-center md:hidden" data-animate>
          <PlanetSphere planet="jupiter" variant="anchor" edge="center" parallax={10} />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
            <span style={{ color: jupiter.accent }}>{jupiter.name}</span> · {jupiter.au}
          </p>
        </div>

        <div className="mt-8 border border-white/[0.09] bg-obsidian-2/85 sm:mt-12" data-animate>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3 sm:px-6">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto" role="tablist" aria-label="Filter technical clusters">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`press min-h-[44px] shrink-0 border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  filter === 'all' ? 'border-violet-300/60 bg-white/[0.06] text-platinum' : 'border-white/[0.1] text-platinum-muted hover:text-platinum'
                }`}
              >
                All ({nodes.length})
              </button>
              {groups.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={filter === g}
                  onClick={() => setFilter(g)}
                  className={`press min-h-[44px] shrink-0 border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    filter === g ? 'border-violet-300/60 bg-white/[0.06] text-platinum' : 'border-white/[0.1] text-platinum-muted hover:text-platinum'
                  }`}
                >
                  {groupMeta[g].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setView(view === 'map' ? 'list' : 'map')}
              className="link-grow hidden min-h-[44px] items-center px-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted transition-colors hover:text-platinum md:inline-flex"
            >
              {view === 'map' ? 'Switch to list view' : 'Switch to constellation'}
            </button>
          </div>

          <div className="md:hidden">
            <GroupedList filter={filter} />
          </div>

          <div className="hidden md:block">
            {view === 'list' ? (
              <GroupedList filter={filter} />
            ) : (
              <div className="grid grid-cols-12">
                <div className="col-span-8 lg:col-span-9">
                  <ConstellationMap
                    active={active}
                    pinned={pinned}
                    filter={filter}
                    setHovered={setHovered}
                    togglePin={togglePin}
                    clearPin={() => setPinned(null)}
                  />
                </div>
                <aside className="col-span-4 flex flex-col justify-between border-l border-white/[0.08] bg-obsidian-2 p-6 lg:col-span-3 lg:p-8" aria-live="polite">
                  {node ? (
                    <div key={node.id} className="boot-line">
                      <div className="flex items-center justify-between gap-2">
                        <p className="eyebrow text-violet-200/85">{groupMeta[node.group].label}</p>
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
                      <h3 className="mt-4 font-display text-3xl leading-tight text-platinum">{node.label}</h3>
                      <p className="mt-4 text-sm leading-relaxed text-platinum-muted">{node.note}</p>
                      {lit.length > 0 && (
                        <div className="mt-6 border-t border-white/[0.08] pt-4">
                          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-platinum-dim">Connected domains</p>
                          <p className="mt-2 font-mono text-[10px] uppercase leading-loose tracking-[0.16em] text-violet-200">
                            {lit.map((id) => byId[id].label).join('  ·  ')}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="font-display text-xl italic leading-snug text-platinum-dim">
                      Larger stars mark AI and automation orbits. Smaller stars are the backend systems, storefronts, and fundamentals orbiting Jupiter.
                    </p>
                  )}

                  <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.2em] text-platinum-dim">
                    Hover to pull · Click to pin
                  </p>
                </aside>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
