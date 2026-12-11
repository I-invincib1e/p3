import { Suspense } from 'react';
import { lazyDefault } from '@/lib/lazy';
import type { Params } from '@/gfx/lab/types';
import type { SolarBodyId } from '@/config/lab/types';
import type { PlanetId } from '@/gfx/planets/planetMetadata';
const HorizonBackdropPreview = lazyDefault(async () => ({ default: (await import('@/components/lab/previews/PortfolioBackdropsPreviews')).HorizonBackdropPreview }));
const ObsidianNebulaHeroPreview = lazyDefault(async () => ({ default: (await import('@/components/lab/previews/PortfolioBackdropsPreviews')).ObsidianNebulaHeroPreview }));
const PortfolioPlanetPreview = lazyDefault(async () => ({ default: (await import('@/components/lab/previews/PortfolioBackdropsPreviews')).PortfolioPlanetPreview }));
const ProjectAbstractBgPreview = lazyDefault(async () => ({ default: (await import('@/components/lab/previews/PortfolioBackdropsPreviews')).ProjectAbstractBgPreview }));
import {
  BentoDossierPreview,
  BorderBeamCardPreview,
  DepthStackCardPreview,
  KineticSplitCardPreview,
  SpotlightCardPreview,
  TiltHoloCardPreview,
} from '@/components/lab/previews/CardsPreviews';
import {
  BorderTraceButtonPreview,
  CopyMorphButtonPreview,
  LiquidFillButtonPreview,
  MagneticButtonPreview,
  ShimmerCtaPreview,
  SplitActionButtonPreview,
} from '@/components/lab/previews/ButtonsPreviews';
import {
  AuroraMeshPreview,
  ConstellationPreview,
  HarmonicBlobPreview,
  MarqueePreview,
  OrbitalScrubberPreview,
  RepulsorGridPreview,
} from '@/components/lab/previews/MotionPreviews';
import {
  BreadcrumbRailPreview,
  CommandPalettePreview,
  DockMagnifierPreview,
  IridescentDisplayPreview,
  MaskedLineRisePreview,
  ReadingLinePreview,
  ScrambleRevealPreview,
  SlidingTabsPreview,
  VariableWeightWavePreview,
} from '@/components/lab/previews/TypographyNavPreviews';
import {
  EphemerisOrreryPreview,
  HarmonicWaveguidePreview,
  MetricLedgerPreview,
  PipelineStageBarPreview,
  PulsarLatticePreview,
  SiderealAstrolabePreview,
  SparklineTelemetryPreview,
} from '@/components/lab/previews/DataGeometryPreviews';
import {
  CelestialTelemetryHudPreview,
  FresnelAtmosphereOrbPreview,
  LogarithmicScaleScrubberPreview,
  VariableFontPlaygroundPreview,
} from '@/components/lab/previews/SpaceCraftPreviews';

const SolarPlanet3D = lazyDefault(() => import('@/components/lab/SolarPlanet3D'));

export function LabComponentPreview({
  id,
  params,
  solarBody,
  portfolioPlanet,
  abstractMode,
}: {
  id: string;
  params: Params;
  solarBody?: SolarBodyId;
  portfolioPlanet?: PlanetId;
  abstractMode?: number;
}) {
  if (portfolioPlanet) {
    return <PortfolioPlanetPreview key={portfolioPlanet} planet={portfolioPlanet} params={params} />;
  }

  if (typeof abstractMode === 'number') {
    return <ProjectAbstractBgPreview key={id} mode={abstractMode} params={params} />;
  }

  if (solarBody) {
    return (
      <Suspense
        fallback={
          <div className="flex h-full w-full flex-col items-center justify-center gap-3">
            <div className="h-28 w-28 animate-pulse rounded-full border border-white/[0.1] bg-white/[0.03]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
              Synthesizing 3D planetary surface…
            </p>
          </div>
        }
      >
        <SolarPlanet3D key={solarBody} body={solarBody} params={params} />
      </Suspense>
    );
  }

  switch (id) {
    // Backgrounds (full-viewport Hero & portfolio backdrops)
    case 'obsidian-nebula-hero':
      return <ObsidianNebulaHeroPreview params={params} />;
    case 'solar-horizon-backdrop':
      return <HorizonBackdropPreview params={params} />;
    case 'aurora-mesh':
      return <AuroraMeshPreview params={params} />;

    // Cards (6)
    case 'spotlight-card':
      return <SpotlightCardPreview params={params} />;
    case 'tilt-holo-card':
      return <TiltHoloCardPreview params={params} />;
    case 'border-beam-card':
      return <BorderBeamCardPreview params={params} />;
    case 'bento-dossier':
      return <BentoDossierPreview params={params} />;
    case 'kinetic-split-card':
      return <KineticSplitCardPreview params={params} />;
    case 'depth-stack-card':
      return <DepthStackCardPreview params={params} />;

    // Buttons (6)
    case 'magnetic-button':
      return <MagneticButtonPreview params={params} />;
    case 'shimmer-cta':
      return <ShimmerCtaPreview params={params} />;
    case 'liquid-fill-button':
      return <LiquidFillButtonPreview params={params} />;
    case 'border-trace-button':
      return <BorderTraceButtonPreview params={params} />;
    case 'split-action-button':
      return <SplitActionButtonPreview params={params} />;
    case 'copy-morph-button':
      return <CopyMorphButtonPreview params={params} />;

    // Motion Objects (5 non-Three.js + geometry handled via shaderId)
    case 'orbital-scrubber':
      return <OrbitalScrubberPreview params={params} />;
    case 'repulsor-grid':
      return <RepulsorGridPreview params={params} />;
    case 'constellation-linker':
      return <ConstellationPreview params={params} />;
    case 'kinetic-marquee':
      return <MarqueePreview params={params} />;
    case 'harmonic-blob':
      return <HarmonicBlobPreview params={params} />;

    // Typography (5)
    case 'reading-line':
      return <ReadingLinePreview params={params} />;
    case 'scramble-reveal':
      return <ScrambleRevealPreview params={params} />;
    case 'masked-line-rise':
      return <MaskedLineRisePreview params={params} />;
    case 'variable-weight-wave':
      return <VariableWeightWavePreview params={params} />;
    case 'iridescent-display':
      return <IridescentDisplayPreview params={params} />;
    case 'variable-font-playground':
      return <VariableFontPlaygroundPreview params={params} />;

    // Navigation (5)
    case 'sliding-tabs':
      return <SlidingTabsPreview params={params} />;
    case 'command-palette':
      return <CommandPalettePreview params={params} />;
    case 'breadcrumb-rail':
      return <BreadcrumbRailPreview params={params} />;
    case 'dock-magnifier':
      return <DockMagnifierPreview params={params} />;
    case 'logarithmic-scale-scrubber':
      return <LogarithmicScaleScrubberPreview params={params} />;

    // Data Display (4)
    case 'metric-ledger':
      return <MetricLedgerPreview params={params} />;
    case 'pipeline-stage-bar':
      return <PipelineStageBarPreview params={params} />;
    case 'sparkline-telemetry':
      return <SparklineTelemetryPreview params={params} />;
    case 'celestial-telemetry-hud':
      return <CelestialTelemetryHudPreview params={params} />;

    // Space Geometry (5)
    case 'sidereal-astrolabe':
      return <SiderealAstrolabePreview params={params} />;
    case 'harmonic-waveguide':
      return <HarmonicWaveguidePreview params={params} />;
    case 'pulsar-lattice':
      return <PulsarLatticePreview params={params} />;
    case 'ephemeris-orrery':
      return <EphemerisOrreryPreview params={params} />;
    case 'fresnel-atmosphere-orb':
      return <FresnelAtmosphereOrbPreview params={params} />;

    default:
      return null;
  }
}
