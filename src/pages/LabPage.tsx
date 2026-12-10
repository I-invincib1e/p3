import { Suspense, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Code2, Copy, Eye, Layers, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { labCategoryMeta, labLibrary, type LabCategory } from '@/config/labLibrary';
import { experiments } from '@/gfx/lab/experiments';
import { defaultsOf, type LabPointer, type Params } from '@/gfx/lab/types';
import { ParamControls } from '@/components/sections/LabPanels';
import { LabComponentPreview } from '@/components/lab/LabComponentPreviews';
import { PlanetSphere } from '@/gfx/planets/PlanetSphere';
import { useDocumentMeta } from '@/lib/meta';
import { useQuality } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';
import { copyText } from '@/lib/clipboard';
import { person } from '@/config/site';

const categories: ('all' | LabCategory)[] = ['all', 'shaders', 'interactive', 'motion', 'static'];

export function LabPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get('item');

  const initialItem = useMemo(
    () => labLibrary.find((i) => i.id === requestedId) ?? labLibrary[0],
    [requestedId],
  );

  const [category, setCategory] = useState<'all' | LabCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(initialItem.id);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [resetSignal, setResetSignal] = useState(0);
  const [shaderFailed, setShaderFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);

  const [paramState, setParamState] = useState<Record<string, Params>>(() =>
    Object.fromEntries(labLibrary.map((item) => [item.id, defaultsOf(item.params)])),
  );

  const shaderParamsRef = useRef<Params>(defaultsOf(initialItem.params));
  const pointerRef = useRef<LabPointer>({ x: 0.5, y: 0.5, inside: false, down: false });
  const captureRef = useRef<(() => string | null) | null>(null);

  const { caps } = useQuality();
  const reducedMotion = useReducedMotion();

  useDocumentMeta(
    `Lab — Component & Shader Library · ${person.name}`,
    'Interactive GPU shaders, motion choreography, and reusable React + Tailwind primitives with live customization and copyable code.',
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return () => window.clearTimeout(copyTimer.current);
  }, []);

  useEffect(() => {
    if (requestedId && labLibrary.some((i) => i.id === requestedId)) {
      setSelectedId(requestedId);
      setCategory('all');
    }
  }, [requestedId]);

  const filtered = useMemo(
    () => (category === 'all' ? labLibrary : labLibrary.filter((item) => item.category === category)),
    [category],
  );

  const activeItem = useMemo(
    () => filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? labLibrary[0],
    [filtered, selectedId],
  );

  const currentParams = paramState[activeItem.id] ?? defaultsOf(activeItem.params);
  // Keep mutable shader ref synchronized for real-time WebGL uniform reads
  shaderParamsRef.current = currentParams;

  const codeString = useMemo(() => activeItem.code(currentParams), [activeItem, currentParams]);
  const shaderExp = activeItem.shaderId ? experiments.find((e) => e.id === activeItem.shaderId) : null;
  const ShaderComp = shaderExp?.Component ?? null;

  const selectItem = (id: string) => {
    setSelectedId(id);
    setShaderFailed(false);
    setViewMode('preview');
    setSearchParams({ item: id }, { replace: true });
  };

  const updateParam = (key: string, value: number) => {
    setParamState((prev) => {
      const next = { ...(prev[activeItem.id] ?? defaultsOf(activeItem.params)), [key]: value };
      shaderParamsRef.current = next;
      return { ...prev, [activeItem.id]: next };
    });
  };

  const resetCurrent = () => {
    const fresh = defaultsOf(activeItem.params);
    shaderParamsRef.current = fresh;
    setParamState((prev) => ({
      ...prev,
      [activeItem.id]: fresh,
    }));
    setResetSignal((k) => k + 1);
  };

  const handleCopy = async () => {
    const ok = await copyText(codeString);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const updatePointer = (e: PointerEvent<HTMLDivElement>, down?: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    pointerRef.current.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    pointerRef.current.y = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
    pointerRef.current.inside = true;
    if (typeof down === 'boolean') pointerRef.current.down = down;
  };

  return (
    <main id="main" className="page-enter relative z-10 min-h-[100svh] px-5 pb-24 pt-24 sm:px-7 md:px-10 md:pt-28">
      <div className="mx-auto max-w-[1440px]">
        {/* Top editorial header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.09] pb-6">
          <Link
            to="/"
            className="link-grow inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted hover:text-platinum"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to portfolio
          </Link>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] tabular-nums text-violet-200">
            {labLibrary.length} live modules · 4 categories · Copy-ready React
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="eyebrow flex items-center gap-3 text-violet-200/90">
              <span>Saturn · Lab Library</span>
              <span className="h-px w-6 bg-white/15" aria-hidden />
              <span className="text-platinum-dim">Reusable UI &amp; GPU Craft</span>
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,8vw,4.5rem)] leading-[0.98] tracking-[-0.03em] text-platinum">
              The Interactive <em className="italic text-platinum-muted">Lab</em>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-platinum-muted sm:text-lg">
              Every GPU shader, motion hook, and architectural surface from this design system—presented with real-world use cases, live parameter sliders, and one-click React + Tailwind code copy.
            </p>
          </div>
          <div className="flex items-end justify-end md:col-span-4">
            <PlanetSphere planet="saturn" variant="compact" anchor={false} showMeta />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="no-scrollbar mt-10 flex items-center gap-2 overflow-x-auto border-y border-white/[0.09] py-4"
          role="tablist"
          aria-label="Filter Lab categories"
        >
          {categories.map((cat) => {
            const count = cat === 'all' ? labLibrary.length : labLibrary.filter((i) => i.category === cat).length;
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat);
                  const nextList = cat === 'all' ? labLibrary : labLibrary.filter((i) => i.category === cat);
                  if (!nextList.some((i) => i.id === selectedId) && nextList[0]) {
                    selectItem(nextList[0].id);
                  }
                }}
                className={`press min-h-[44px] shrink-0 border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? 'border-violet-300/60 bg-white/[0.07] text-platinum'
                    : 'border-white/[0.1] text-platinum-muted hover:border-white/25 hover:text-platinum'
                }`}
              >
                {cat === 'all' ? 'All' : labCategoryMeta[cat].label}{' '}
                <span className="ml-1 tabular-nums text-platinum-dim">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Main Workbench: Selector Rail + Interactive Stage */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Component Rail */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:border lg:border-white/[0.09] lg:bg-obsidian-2/40 lg:pb-0">
              {filtered.map((item, idx) => {
                const isSelected = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectItem(item.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`group flex min-h-[56px] shrink-0 flex-col justify-center border px-4 py-3 text-left transition-colors lg:w-full lg:border-x-0 lg:border-t-0 lg:border-b lg:border-white/[0.07] lg:last:border-b-0 ${
                      isSelected
                        ? 'border-violet-300/60 bg-white/[0.06] text-platinum lg:border-b-white/[0.07] lg:bg-white/[0.06]'
                        : 'border-white/[0.1] bg-obsidian-2/30 text-platinum-muted hover:bg-white/[0.03] hover:text-platinum lg:bg-transparent'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] tabular-nums text-platinum-dim">
                        {String(idx + 1).padStart(2, '0')} · {labCategoryMeta[item.category].short}
                      </span>
                      {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-violet-300" aria-hidden />}
                    </div>
                    <span className="mt-1 font-display text-lg leading-snug text-current sm:text-xl">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Interactive Preview / Code Stage & Customizer */}
          <div className="space-y-6 lg:col-span-8 xl:col-span-9">
            <div className="border border-white/[0.09] bg-obsidian-2/45">
              {/* Stage Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-6">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">
                    {labCategoryMeta[activeItem.category].label} · {activeItem.tech.join(' / ')}
                  </p>
                  <h2 className="mt-1 font-display text-2xl text-platinum sm:text-3xl">{activeItem.name}</h2>
                  <p className="mt-1 text-sm italic text-platinum-muted">{activeItem.tagline}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex border border-white/[0.12] bg-obsidian/70" role="tablist" aria-label="View mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'preview'}
                      onClick={() => setViewMode('preview')}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 px-3.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                        viewMode === 'preview' ? 'bg-white/[0.09] text-platinum' : 'text-platinum-muted hover:text-platinum'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden />
                      Preview
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'code'}
                      onClick={() => setViewMode('code')}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 border-l border-white/[0.1] px-3.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                        viewMode === 'code' ? 'bg-white/[0.09] text-platinum' : 'text-platinum-muted hover:text-platinum'
                      }`}
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden />
                      Code
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={resetCurrent}
                    className="press inline-flex min-h-[42px] items-center gap-1.5 border border-white/[0.12] px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted hover:border-white/30 hover:text-platinum"
                    aria-label="Reset component controls"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Reset
                  </button>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="press inline-flex min-h-[42px] items-center gap-2 bg-platinum px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        Copied code
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden />
                        Copy code
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Stage Canvas / Code Surface */}
              {viewMode === 'preview' ? (
                <div
                  onPointerMove={(e) => updatePointer(e)}
                  onPointerDown={(e) => updatePointer(e, true)}
                  onPointerUp={(e) => updatePointer(e, false)}
                  onPointerLeave={() => {
                    pointerRef.current.inside = false;
                    pointerRef.current.down = false;
                  }}
                  className="relative h-[360px] w-full overflow-hidden bg-obsidian sm:h-[460px]"
                >
                  {shaderExp && ShaderComp ? (
                    caps.webgl && !reducedMotion && !shaderFailed ? (
                      <Suspense
                        fallback={
                          <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-platinum-muted">
                            Loading WebGL module…
                          </div>
                        }
                      >
                        <ShaderComp
                          key={activeItem.id}
                          params={shaderParamsRef}
                          pointer={pointerRef}
                          running
                          resetSignal={resetSignal}
                          captureRef={captureRef}
                          onStatus={(s) => setShaderFailed(s === 'failed')}
                        />
                      </Suspense>
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center p-6 text-center"
                        style={{ background: shaderExp.fallback }}
                      >
                        <p className="max-w-sm font-mono text-xs uppercase tracking-[0.2em] text-platinum-muted">
                          Interactive WebGL shader paused for reduced motion or non-WebGL mode. Switch to Code view to inspect and copy.
                        </p>
                      </div>
                    )
                  ) : (
                    <LabComponentPreview id={activeItem.id} params={currentParams} />
                  )}

                  {shaderExp && (
                    <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted">
                      <span>{shaderExp.hint}</span>
                      <span className="hidden text-platinum-dim sm:inline">{shaderExp.honesty}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="max-h-[460px] overflow-auto bg-[#07070c] p-5 sm:p-6">
                  <div className="mb-3 flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
                    <span>{activeItem.id}.tsx — Reflects your live customization below</span>
                    <span>React · TypeScript · Tailwind</span>
                  </div>
                  <pre className="font-mono text-xs leading-relaxed text-platinum/90 sm:text-[13px]">
                    <code>{codeString}</code>
                  </pre>
                </div>
              )}

              {/* Live Parameter Customizer */}
              <div className="border-t border-white/[0.08] bg-obsidian-2/60 px-5 py-5 sm:px-6 sm:py-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="eyebrow flex items-center gap-2 text-violet-200">
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
                    Live customization
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim">
                    Updates preview &amp; copied code live
                  </span>
                </div>
                <ParamControls defs={activeItem.params} values={currentParams} onChange={updateParam} />
              </div>
            </div>

            {/* Architecture Notes + Real-World Use Cases */}
            <div className="grid gap-6 md:grid-cols-12">
              <div className="border border-white/[0.09] bg-obsidian-2/35 p-6 md:col-span-6">
                <p className="eyebrow flex items-center gap-2 text-violet-200/90">
                  <Layers className="h-3.5 w-3.5" aria-hidden />
                  How it works
                </p>
                <p className="mt-3 text-sm leading-relaxed text-platinum-muted sm:text-base">{activeItem.description}</p>
              </div>

              <div className="border border-white/[0.09] bg-obsidian-2/35 p-6 md:col-span-6">
                <p className="eyebrow text-violet-200/90">Production use cases</p>
                <ul className="mt-3 space-y-3">
                  {activeItem.useCases.map((uc) => (
                    <li key={uc} className="flex gap-3 text-sm leading-relaxed text-platinum-muted">
                      <span className="mt-2 h-px w-4 shrink-0 bg-violet-300/60" aria-hidden />
                      <span>{uc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
