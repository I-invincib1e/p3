import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, RotateCcw, Sparkles } from 'lucide-react';
import { experiments } from '@/gfx/lab/experiments';
import { labLibrary } from '@/config/labLibrary';
import { defaultsOf, type LabPointer, type Params } from '@/gfx/lab/types';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { useInView } from '@/lib/useInView';
import { useQuality } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';

const liquid = experiments[0];
const LiquidComponent = liquid.Component;

const presets: { label: string; values: Params }[] = [
  { label: 'Obsidian Chrome', values: defaultsOf(liquid.params) },
  {
    label: 'Violet Plasma',
    values: { turbulence: 0.72, distortion: 1.35, speed: 1.15, iri: 0.92, hue: 0.76 },
  },
  {
    label: 'Solar Mercury',
    values: { turbulence: 0.45, distortion: 0.85, speed: 0.65, iri: 0.68, hue: 0.09 },
  },
];

export function LiquidGateway() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [failed, setFailed] = useState(false);
  const paramsRef = useRef<Params>(defaultsOf(liquid.params));
  const pointerRef = useRef<LabPointer>({ x: 0.5, y: 0.5, inside: false, down: false });
  const captureRef = useRef<(() => string | null) | null>(null);
  const [stageRef, inView] = useInView<HTMLDivElement>({ rootMargin: '180px' });
  const { caps } = useQuality();
  const reducedMotion = useReducedMotion();

  const canRun = caps.webgl && !reducedMotion && !failed;

  const applyPreset = (idx: number) => {
    setPresetIdx(idx);
    paramsRef.current = { ...presets[idx].values };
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
    <section
      id="laboratory"
      data-planet="saturn"
      data-tint="0.72"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="lab-gateway-title"
    >
      {/* Half-cropped ringed Saturn sweeping in gently from the right edge */}
      <HorizonPlanet planet="saturn" variant="edge-rings" edge="right" topClass="top-2 sm:top-4" opacityClass="opacity-35 sm:opacity-65 lg:opacity-90" parallax={20} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="max-w-3xl md:pr-44 lg:pr-[285px]">
          <SectionHeading
            eyebrowNode={<ChapterEyebrow route="/workflows" planetOverride="saturn" planetOnly suffix="Interactive Lab" />}
            title={
              <span id="lab-gateway-title">
                Liquid Matter <br className="hidden sm:block" />
                <em className="italic text-platinum-muted">&amp; component library</em>
              </span>
            }
          />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-platinum-muted" data-animate>
            One live GPU shader here. All {labLibrary.length} interactive components, full-bleed Hero backdrops, and Solar System worlds live in the desktop Lab workbench.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim" data-animate>
            <span className="tabular-nums text-platinum-muted">{labLibrary.length} Live Modules</span>
            <span className="tabular-nums text-platinum-muted">17 Celestial Modules</span>
            <span className="text-violet-200/85">9 categories · Desktop studio</span>
          </div>
        </div>

        <div className="mt-12 border border-white/[0.09] bg-obsidian-2/90 sm:mt-16 lg:mt-20" data-animate>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200">
                01 / {String(experiments.length).padStart(2, '0')} · {liquid.name}
              </span>
              {presets.map((p, idx) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(idx)}
                  aria-pressed={presetIdx === idx}
                  className={`press min-h-[40px] border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                    presetIdx === idx
                      ? 'border-violet-300/60 bg-white/[0.06] text-platinum'
                      : 'border-white/[0.1] text-platinum-muted hover:border-white/25 hover:text-platinum'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  applyPreset(0);
                  setResetSignal((k) => k + 1);
                }}
                className="press inline-flex min-h-[40px] items-center gap-1.5 border border-white/[0.1] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted transition-colors hover:border-white/25 hover:text-platinum"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                Reset
              </button>
              <Link
                to="/lab"
                className="press hidden min-h-[40px] items-center gap-1.5 bg-platinum px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-white lg:inline-flex"
              >
                Full /lab
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          <div
            ref={stageRef}
            onPointerMove={(e) => updatePointer(e)}
            onPointerDown={(e) => updatePointer(e, true)}
            onPointerUp={(e) => updatePointer(e, false)}
            onPointerLeave={() => {
              pointerRef.current.inside = false;
              pointerRef.current.down = false;
            }}
            className="relative aspect-[4/3] w-full overflow-hidden bg-obsidian sm:aspect-[16/9] sm:max-h-[540px]"
          >
            {canRun ? (
              <LiquidComponent
                params={paramsRef}
                pointer={pointerRef}
                running={inView}
                resetSignal={resetSignal}
                captureRef={captureRef}
                onStatus={(s) => setFailed(s === 'failed')}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 text-center" style={{ background: liquid.fallback }}>
                <p className="max-w-sm font-mono text-xs uppercase tracking-[0.2em] text-platinum-muted">
                  Interactive Liquid Matter preview paused for reduced motion or non-WebGL mode.
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 bg-gradient-to-t from-obsidian/90 via-obsidian/45 to-transparent p-5 sm:p-7">
              <div>
                {canRun && (
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200/90">{liquid.hint}</p>
                )}
                <p className="mt-1 font-display text-2xl italic text-platinum sm:text-3xl">{liquid.tagline}</p>
              </div>
              <p className="hidden max-w-xs text-right font-mono text-[10px] uppercase tracking-[0.16em] text-platinum-dim md:block">
                {liquid.honesty}
              </p>
            </div>
          </div>

          <div className="grid gap-6 border-t border-white/[0.08] p-5 sm:p-7 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <p className="eyebrow flex items-center gap-2 text-violet-200">
                <Layers className="h-3.5 w-3.5" aria-hidden />
                Full /lab workbench
              </p>
              <p className="mt-2 text-sm leading-relaxed text-platinum-muted sm:text-base">
                {labLibrary.length} components across 9 categories — Hero &amp; portfolio backdrops, abstract art shaders, observatory &amp; 3D planets, cards, buttons, and copyable single-file TSX.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 md:col-span-5 md:justify-end">
              <MagneticButton
                to="/lab"
                className="hidden min-h-[48px] justify-center bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian hover:bg-white lg:inline-flex"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4" aria-hidden />
                  Open Lab studio
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </MagneticButton>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim lg:hidden">
                Available on desktop landscape
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
