import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, Play, Sparkles } from 'lucide-react';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import {
  Eyebrow,
  MetricLedger,
  SpaceGeometryPlate,
  SurfaceFrame,
  designSystemMeta,
  designTokens,
  heliosPrinciples,
  heliosSwatches,
  heliosTypeScale,
  type SpaceGeometryVariant,
  type SwatchSpec,
} from '@/design-system';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { copyText } from '@/lib/clipboard';
import { person } from '@/config/site';
import { labLibrary } from '@/config/labLibrary';

type SwatchFilter = 'all' | SwatchSpec['group'];
type SpecimenMode = 'editorial' | 'systems' | 'numeric';
type ExportFormat = 'css' | 'ts';

const specimenCopy: Record<
  SpecimenMode,
  {
    display: string;
    italic: string;
    sans: string;
    mono: string;
  }
> = {
  editorial: {
    display: 'Quiet precision over',
    italic: 'deep obsidian space.',
    sans: 'Helios balances expressive Fraunces optical display curves with crisp Plus Jakarta Sans prose so complex software reads like a curated monograph.',
    mono: '05 · HELIOS SYSTEM · OBSIDIAN #060609 · WARM PLATINUM #F0ECE6',
  },
  systems: {
    display: 'One portable token core',
    italic: 'for every interface.',
    sans: `Every surface elevation, 9% hairline divider, and 44px touch target shares a single source of truth across pages, workflows, and the ${labLibrary.length}-component lab.`,
    mono: 'MAX-WIDTH 1440PX · TOUCH >= 44PX · EASE-EXPO 0.16, 1, 0.3, 1',
  },
  numeric: {
    display: 'Tabular alignment at',
    italic: '16.9:1 peak contrast.',
    sans: 'Monospace figures enforce strict vertical tabular alignment for latency telemetry, orbital distances, and benchmark readouts.',
    mono: '0.00 AU · 1.52 AU · 5.20 AU · 9.58 AU · 19.2 AU · 30.1 AU',
  },
};

const cssTokenSnippet = `:root {
  /* Helios — Surfaces & Canvas */
  --helios-canvas: ${designTokens.colors.canvas};
  --helios-surface: ${designTokens.colors.surface};
  --helios-surface-elevated: ${designTokens.colors.surfaceElevated};
  --helios-hairline: ${designTokens.colors.hairline};

  /* Helios — Ink & Hierarchy */
  --helios-fg: ${designTokens.colors.foreground};
  --helios-fg-muted: ${designTokens.colors.foregroundMuted};
  --helios-fg-dim: ${designTokens.colors.foregroundDim};

  /* Helios — Interactive Accent */
  --helios-accent: ${designTokens.colors.accent};
  --helios-accent-strong: ${designTokens.colors.accentStrong};
  --helios-sol: ${designTokens.planetaryAccents.sol};

  /* Helios — Typography & Motion */
  --font-display: ${designTokens.typography.display};
  --font-sans: ${designTokens.typography.sans};
  --font-mono: ${designTokens.typography.mono};
  --ease-expo: ${designTokens.motion.easeExpo};
  --ease-spring: ${designTokens.motion.easeSpring};
}`;

const tsTokenSnippet = `export const helios = {
  colors: {
    canvas: '${designTokens.colors.canvas}',
    surface: '${designTokens.colors.surface}',
    surfaceElevated: '${designTokens.colors.surfaceElevated}',
    foreground: '${designTokens.colors.foreground}',
    foregroundMuted: '${designTokens.colors.foregroundMuted}',
    foregroundDim: '${designTokens.colors.foregroundDim}',
    accent: '${designTokens.colors.accent}',
    accentStrong: '${designTokens.colors.accentStrong}',
    hairline: '${designTokens.colors.hairline}',
  },
  typography: {
    display: '${designTokens.typography.display}',
    sans: '${designTokens.typography.sans}',
    mono: '${designTokens.typography.mono}',
  },
  motion: {
    easeExpo: '${designTokens.motion.easeExpo}',
    easeSpring: '${designTokens.motion.easeSpring}',
  },
} as const;`;

const systemMetrics = [
  { label: 'Color Budget', value: '60 / 30 / 10', note: 'Obsidian · Surfaces · Violet' },
  { label: 'Typography', value: '2 + 1 Faces', note: 'Fraunces · Jakarta · Mono' },
  { label: 'Component Library', value: `${labLibrary.length} Modules`, note: 'Live & editable in /lab' },
  { label: 'Accessibility', value: '16.9:1 / 44px', note: 'WCAG AA contrast & targets' },
];

export function DesignSystemPage() {
  const [swatchFilter, setSwatchFilter] = useState<SwatchFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [specimen, setSpecimen] = useState<SpecimenMode>('editorial');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('css');
  const [motionActive, setMotionActive] = useState(false);
  const [demoClicks, setDemoClicks] = useState(0);
  const [geometryVariant, setGeometryVariant] = useState<SpaceGeometryVariant>('astrolabe');
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const visibleSwatches =
    swatchFilter === 'all' ? heliosSwatches : heliosSwatches.filter((s) => s.group === swatchFilter);

  const handleCopy = (id: string, value: string) => {
    void copyText(value);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const replayMotion = () => {
    setMotionActive(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setMotionActive(true));
    });
  };

  const currentSpecimen = specimenCopy[specimen];
  const activeExportCode = exportFormat === 'css' ? cssTokenSnippet : tsTokenSnippet;

  return (
    <SubpageShell
      route="/lab/design-system"
      title={`${designSystemMeta.fullName} — ${person.name}`}
      description={designSystemMeta.tagline}
      desktopBreadcrumbLabel={`${designSystemMeta.fullName} · Jupiter`}
      defaultTint={0.56}
      nextRoute={{
        to: '/lab',
        label: `${labLibrary.length}-Component Interactive Lab`,
      }}
    >
      {/* Hero Introduction anchored by Jupiter on the right horizon */}
      <section
        id="helios-overview"
        data-planet="jupiter"
        data-tint="0.56"
        className="relative overflow-x-clip px-5 pb-16 pt-12 sm:px-7 md:px-10 md:pb-24 md:pt-16"
        aria-labelledby="helios-title"
      >
        <HorizonPlanet
          planet="jupiter"
          variant="edge-half"
          edge="right"
          topClass="top-4 sm:top-6"
          opacityClass="opacity-35 sm:opacity-65 lg:opacity-90"
          parallax={20}
        />

        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="max-w-3xl md:pr-32 lg:pr-48">
            <p className="eyebrow">
              <ChapterEyebrow route="/lab/design-system" suffix={designSystemMeta.fullName} />
            </p>

            <h1
              id="helios-title"
              className="mt-5 font-display text-[clamp(2.5rem,6.5vw,5rem)] leading-[1.01] tracking-[-0.03em] text-platinum [text-wrap:balance]"
            >
              Meet <em className="italic text-platinum-muted">{designSystemMeta.name}</em> — our obsidian design language.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-platinum-muted sm:text-lg">
              {designSystemMeta.tagline} Named after the Sun at the center of this portfolio&apos;s orbital architecture,
              Helios keeps every surface calm, legible, and free of visual clutter.
            </p>

            <div className="mt-6 max-w-2xl border-l border-white/20 pl-4 text-sm leading-relaxed text-platinum-muted">
              <p>Helios is this portfolio’s brand, not a drop-in theme. Reuse its original foundations freely: adapt the colours and typography, include the required styles, and check contrast in your own layout. Its components currently depend on this site’s custom styling.</p>
              <a href="/lab-license.txt" className="inline-flex min-h-[44px] items-center text-platinum underline underline-offset-4">MIT reuse licence</a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticButton
                to="/lab/interfaces"
                className="min-h-[48px] bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian transition-colors duration-300 hover:bg-white"
              >
                <Sparkles className="h-4 w-4" aria-hidden />
                Explore {labLibrary.length} components in /lab
                <ArrowRight className="h-4 w-4" aria-hidden />
              </MagneticButton>
              <button
                type="button"
                onClick={() => handleCopy('hero-css', cssTokenSnippet)}
                className="press inline-flex min-h-[48px] items-center gap-2 border border-white/15 bg-obsidian-2/85 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60 hover:text-white"
              >
                {copiedId === 'hero-css' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                    CSS Tokens Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-platinum-muted" aria-hidden />
                    Copy CSS Tokens
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-12 md:mt-16">
            <MetricLedger items={systemMetrics} columns={4} />
          </div>
        </div>
      </section>

      {/* Four Architectural Principles */}
      <section
        id="helios-principles"
        data-tint="0.52"
        className="section-pad border-t border-white/[0.08]"
        aria-labelledby="principles-heading"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
            <div>
              <Eyebrow index="01" meta="Foundations">
                Governing Principles
              </Eyebrow>
              <h2
                id="principles-heading"
                className="mt-3 font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.05] tracking-[-0.02em] text-platinum"
              >
                Rules that keep the <em className="italic text-platinum-muted">interface quiet</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-platinum-muted">
              Every token and layout decision resolves in strict order: function, WCAG AA legibility, spatial math, and
              aesthetic restraint.
            </p>
          </div>

          <div className="grid gap-px border border-white/[0.09] bg-white/[0.09] md:grid-cols-2 lg:grid-cols-4">
            {heliosPrinciples.map((p) => (
              <article key={p.index} className="bg-obsidian-2/85 p-6 sm:p-7" data-animate>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200/85 tabular-nums">
                  Principle {p.index}
                </p>
                <h3 className="mt-4 font-display text-2xl text-platinum">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-platinum-muted">{p.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Color & Surface Token Swatches */}
      <section
        id="helios-palette"
        data-tint="0.62"
        className="section-pad border-t border-white/[0.08]"
        aria-labelledby="palette-heading"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
            <div>
              <Eyebrow index="02" meta="60 / 30 / 10 Discipline">
                Color &amp; Surface Tokens
              </Eyebrow>
              <h2
                id="palette-heading"
                className="mt-3 font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.05] tracking-[-0.02em] text-platinum"
              >
                Obsidian, Warm Platinum &amp; <em className="italic text-platinum-muted">Violet-Silver</em>
              </h2>
            </div>

            <div className="flex items-center gap-1 border border-white/[0.1] bg-obsidian-2/80 p-1" role="tablist" aria-label="Filter color tokens">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'surfaces', label: 'Surfaces' },
                  { id: 'ink', label: 'Ink' },
                  { id: 'accent', label: 'Accents' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={swatchFilter === tab.id}
                  onClick={() => setSwatchFilter(tab.id)}
                  className={`min-h-[36px] whitespace-nowrap px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    swatchFilter === tab.id
                      ? 'bg-platinum font-semibold text-obsidian'
                      : 'text-platinum-muted hover:text-platinum'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleSwatches.map((swatch) => {
              const isCopied = copiedId === swatch.cssVar;
              return (
                <button
                  key={swatch.cssVar}
                  type="button"
                  onClick={() => handleCopy(swatch.cssVar, swatch.value)}
                  className="group flex flex-col border border-white/[0.09] bg-obsidian-2/75 text-left transition-colors duration-300 hover:border-violet-300/50"
                >
                  <div
                    className="h-24 w-full border-b border-white/[0.08]"
                    style={{ backgroundColor: swatch.value }}
                    aria-hidden
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-xl text-platinum">{swatch.name}</h3>
                        <span className="font-mono text-[11px] uppercase tabular-nums text-violet-200/90">
                          {isCopied ? 'Copied' : swatch.value}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-platinum-muted">{swatch.role}</p>
                    </div>
                    <p className="mt-4 border-t border-white/[0.07] pt-3 font-mono text-[10px] tracking-[0.12em] text-platinum-dim">
                      {swatch.cssVar} · {swatch.token}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Planetary Accent Spectrum */}
          <div className="mt-10 border border-white/[0.09] bg-obsidian-2/55 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
                Planetary Chapter Accents · Ambient Horizon Spectrum
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
                Click any orbital swatch to copy hex
              </p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {Object.entries(designTokens.planetaryAccents).map(([name, hex]) => {
                const key = `planet-${name}`;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handleCopy(key, hex)}
                    className="flex flex-col border border-white/[0.08] bg-obsidian/70 p-3 text-left transition-colors hover:border-white/25"
                  >
                    <span className="h-8 w-full" style={{ backgroundColor: hex }} aria-hidden />
                    <span className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum">
                      {name}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] tabular-nums text-platinum-dim">
                      {copiedId === key ? 'Copied' : hex}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Live Typography Specimen & Scale */}
      <section
        id="helios-typography"
        data-tint="0.48"
        className="section-pad border-t border-white/[0.08]"
        aria-labelledby="typography-heading"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
            <div>
              <Eyebrow index="03" meta="2 + 1 Font Rule">
                Typography System
              </Eyebrow>
              <h2
                id="typography-heading"
                className="mt-3 font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.05] tracking-[-0.02em] text-platinum"
              >
                Fraunces, Plus Jakarta Sans &amp; <em className="italic text-platinum-muted">JetBrains Mono</em>
              </h2>
            </div>

            <div className="flex items-center gap-1 border border-white/[0.1] bg-obsidian-2/80 p-1" role="tablist" aria-label="Typography specimen mode">
              {(
                [
                  { id: 'editorial', label: 'Editorial' },
                  { id: 'systems', label: 'Systems' },
                  { id: 'numeric', label: 'Numeric' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={specimen === tab.id}
                  onClick={() => setSpecimen(tab.id)}
                  className={`min-h-[36px] whitespace-nowrap px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    specimen === tab.id
                      ? 'bg-platinum font-semibold text-obsidian'
                      : 'text-platinum-muted hover:text-platinum'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <SurfaceFrame className="mt-8 p-6 sm:p-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-200/85 tabular-nums">
              {currentSpecimen.mono}
            </p>
            <p className="mt-5 font-display text-[clamp(2rem,5vw,4.25rem)] leading-[1.03] tracking-[-0.03em] text-platinum">
              {currentSpecimen.display} <em className="italic text-platinum-muted">{currentSpecimen.italic}</em>
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-platinum-muted sm:text-lg">
              {currentSpecimen.sans}
            </p>
          </SurfaceFrame>

          <div className="mt-8 overflow-x-auto border border-white/[0.09] bg-obsidian-2/55">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.09] font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
                  <th className="px-5 py-3.5 font-normal">Role</th>
                  <th className="px-5 py-3.5 font-normal">Typeface</th>
                  <th className="px-5 py-3.5 font-normal">Size</th>
                  <th className="px-5 py-3.5 font-normal">Leading</th>
                  <th className="px-5 py-3.5 font-normal">Tracking</th>
                  <th className="px-5 py-3.5 font-normal">Usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.07] text-sm">
                {heliosTypeScale.map((row) => (
                  <tr key={row.role} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-medium text-platinum">{row.role}</td>
                    <td className="px-5 py-4 text-platinum-muted">{row.family}</td>
                    <td className="px-5 py-4 font-mono text-xs tabular-nums text-violet-200/90">{row.size}</td>
                    <td className="px-5 py-4 font-mono text-xs tabular-nums text-platinum-muted">{row.leading}</td>
                    <td className="px-5 py-4 font-mono text-xs tabular-nums text-platinum-muted">{row.tracking}</td>
                    <td className="px-5 py-4 text-xs text-platinum-dim">{row.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Core Primitives & Motion Showcase */}
      <section
        id="helios-primitives"
        data-tint="0.68"
        className="section-pad border-t border-white/[0.08]"
        aria-labelledby="primitives-heading"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
            <div>
              <Eyebrow index="04" meta="Components & Motion">
                Live Primitives &amp; Easing
              </Eyebrow>
              <h2
                id="primitives-heading"
                className="mt-3 font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.05] tracking-[-0.02em] text-platinum"
              >
                Built to move cleanly, <em className="italic text-platinum-muted">never loudly</em>
              </h2>
            </div>
            <Link
              to="/lab/interfaces"
              className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-violet-200 transition-colors hover:text-white"
            >
              Open full {labLibrary.length}-component Lab
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Button Hierarchy & Metadata Discipline */}
            <SurfaceFrame className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4 font-mono text-[10px] uppercase tracking-[0.22em]">
                  <span className="text-platinum-muted">Action Hierarchy &amp; Unboxed Metadata</span>
                  <span className="tabular-nums text-violet-200/85">Interactions · {demoClicks}</span>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setDemoClicks((c) => c + 1)}
                    className="press min-h-[44px] bg-platinum px-5 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-white"
                  >
                    Primary Platinum
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoClicks((c) => c + 1)}
                    className="press min-h-[44px] border border-white/15 bg-obsidian-2 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60 hover:text-white"
                  >
                    Hairline Secondary
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoClicks((c) => c + 1)}
                    className="link-grow inline-flex min-h-[44px] items-center gap-1.5 px-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted hover:text-platinum"
                  >
                    Editorial Text Link
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>

                <div className="mt-8 border-t border-white/[0.08] pt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
                    Zero-Pill Metadata Pattern
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-platinum-muted">
                    <span className="text-platinum">Helios Core</span>
                    <span aria-hidden>·</span>
                    <span>React 18</span>
                    <span aria-hidden>·</span>
                    <span>Tailwind CSS</span>
                    <span aria-hidden>·</span>
                    <span className="text-violet-200/90">WCAG AA</span>
                  </div>
                </div>
              </div>

              {/* Interactive Motion Easing Comparator */}
              <div className="mt-8 border-t border-white/[0.08] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
                    Compositor Easing Curves
                  </p>
                  <button
                    type="button"
                    onClick={replayMotion}
                    className="press inline-flex min-h-[36px] items-center gap-2 border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60"
                  >
                    <Play className="h-3 w-3 text-violet-300" aria-hidden />
                    Replay curves
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {[
                    {
                      label: 'ease-expo',
                      curve: designTokens.motion.easeExpo,
                      accent: designTokens.colors.accent,
                    },
                    {
                      label: 'ease-spring',
                      curve: designTokens.motion.easeSpring,
                      accent: designTokens.planetaryAccents.sol,
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-platinum-dim">
                        <span className="uppercase text-platinum-muted">{item.label}</span>
                        <span className="tabular-nums">{item.curve}</span>
                      </div>
                      <div className="relative mt-2 h-2 w-full bg-white/[0.06]">
                        <div
                          className="h-full w-16"
                          style={{
                            backgroundColor: item.accent,
                            transform: motionActive ? 'translateX(calc(100% * 3.4))' : 'translateX(0%)',
                            transition: motionActive ? `transform 850ms ${item.curve}` : 'none',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SurfaceFrame>

            {/* Sacred Space Geometry Specimen */}
            <div className="flex flex-col justify-between border border-white/[0.09] bg-obsidian-2/55 p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
                    SpaceGeometryPlate
                  </p>
                  <div className="flex items-center gap-1 border border-white/[0.1] bg-obsidian/70 p-0.5" role="tablist" aria-label="Geometry plate variant">
                    {(['astrolabe', 'harmonics', 'pulsar'] as const).map((variant) => (
                      <button
                        key={variant}
                        type="button"
                        role="tab"
                        aria-selected={geometryVariant === variant}
                        onClick={() => setGeometryVariant(variant)}
                        className={`min-h-[30px] whitespace-nowrap px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.18em] transition-colors ${
                          geometryVariant === variant
                            ? 'bg-platinum font-semibold text-obsidian'
                            : 'text-platinum-muted hover:text-platinum'
                        }`}
                      >
                        {variant}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-platinum-muted">
                  Vector astronomical overlays give editorial blocks quiet technical structure without heavy card
                  chrome.
                </p>
              </div>
              <div className="mt-6">
                <SpaceGeometryPlate
                  variant={geometryVariant}
                  label={`Helios · ${geometryVariant}`}
                  caption={`Hairline 9% · ${viewportWidth}px`}
                  aspectClass="aspect-[4/3]"
                  className="border border-white/[0.08]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portable Token Export */}
      <section
        id="helios-tokens"
        data-tint="0.62"
        className="section-pad border-t border-white/[0.08]"
        aria-labelledby="tokens-heading"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-6">
            <div>
              <Eyebrow index="05" meta="Portable Module">
                Token Export
              </Eyebrow>
              <h2
                id="tokens-heading"
                className="mt-3 font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.05] tracking-[-0.02em] text-platinum"
              >
                Lift Helios into <em className="italic text-platinum-muted">any project</em>
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 border border-white/[0.1] bg-obsidian-2/80 p-1" role="tablist" aria-label="Token export format">
                {(
                  [
                    { id: 'css', label: 'CSS Variables' },
                    { id: 'ts', label: 'TypeScript' },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    role="tab"
                    aria-selected={exportFormat === fmt.id}
                    onClick={() => setExportFormat(fmt.id)}
                    className={`min-h-[36px] whitespace-nowrap px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                      exportFormat === fmt.id
                        ? 'bg-platinum font-semibold text-obsidian'
                        : 'text-platinum-muted hover:text-platinum'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleCopy('token-export', activeExportCode)}
                className="press inline-flex min-h-[44px] items-center gap-2 border border-white/15 bg-obsidian-2 px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60"
              >
                {copiedId === 'token-export' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-platinum-muted" aria-hidden />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto border border-white/[0.09] bg-obsidian-2/85 p-6 font-mono text-xs leading-relaxed text-platinum-muted sm:text-[13px]">
            <code>{activeExportCode}</code>
          </pre>
        </div>
      </section>
    </SubpageShell>
  );
}
