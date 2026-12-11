import { useEffect, useRef } from 'react';
import { createLoop, resolvePriorityFpsCap } from '@/lib/loop';
import { decaySnap, lambdaFromDecay60 } from '@/lib/damping';
import { observeResize } from '@/lib/safeResizeObserver';
import { useReducedMotion } from '@/lib/motion';
import { ArrowUpRight } from 'lucide-react';
import { createWebGLBackground, BG_FLOATS } from '@/gfx/backgroundRenderers';
import { packBackgroundUniforms, type BackgroundUniformInput } from '@/gfx/backgroundUniforms';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { HorizonPlanet, PlanetSphere } from '@/gfx/planets/PlanetSphere';
import { PLANET_ORDER, PLANETS, type PlanetEdge, type PlanetId } from '@/gfx/planets/planetMetadata';
import { MagneticButton } from '@/components/ui/MagneticButton';
import type { Params } from '@/gfx/lab/types';

const PREVIEW_SPEED_DECAY = lambdaFromDecay60(0.92);
const PREVIEW_TRAIL_DECAY = lambdaFromDecay60(0.88);

function HeroCompositionOverlay({
  eyebrow,
  titleLead,
  titleItalic,
  subtitle,
  align = 'left',
}: {
  eyebrow: string;
  titleLead: string;
  titleItalic: string;
  subtitle: string;
  align?: 'left' | 'right';
}) {
  const isRight = align === 'right';
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 sm:p-10">
      {/* Simulated minimal portfolio header bar */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
        <span className="text-platinum">Invi · Helios</span>
        <div className="hidden items-center gap-6 sm:flex">
          <span>Work</span>
          <span>About</span>
          <span>Lab</span>
          <span className="text-violet-200">Menu</span>
        </div>
      </div>

      {/* Editorial Hero block positioned to respect backdrop & horizon clearance */}
      <div className={`my-auto flex w-full ${isRight ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-lg ${isRight ? 'text-right' : 'text-left'}`}>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-violet-200/90">{eyebrow}</p>
          <h2 className="mt-3 font-display text-3xl leading-[0.98] tracking-[-0.025em] text-platinum sm:text-5xl">
            {titleLead} <em className="italic text-platinum-muted">{titleItalic}</em>
          </h2>
          <p className={`mt-4 max-w-md text-xs leading-relaxed text-platinum-muted sm:text-sm ${isRight ? 'ml-auto' : ''}`}>
            {subtitle}
          </p>
          <div className={`pointer-events-auto mt-6 flex items-center gap-4 ${isRight ? 'justify-end' : 'justify-start'}`}>
            <MagneticButton className="min-h-[42px] bg-platinum px-5 py-2.5 text-xs font-semibold text-obsidian hover:bg-white">
              Selected work
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </MagneticButton>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
              Full-viewport backdrop
            </span>
          </div>
        </div>
      </div>

      {/* Bottom coordinate rail */}
      <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">
        <span>01 / Full-Site Canvas</span>
        <span>Drop behind &lt;main&gt; or Hero</span>
      </div>
    </div>
  );
}

/**
 * Runs the portfolio's exact full-site WebGL `backgroundFrag` fluid obsidian nebula shader
 * inside the Lab stage, complete with pointer wake trails and optional Hero composition overlay.
 */
export function ObsidianNebulaHeroPreview({ params }: { params: Params }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 block h-full w-full cursor-crosshair';
    host.appendChild(canvas);

    let loop: ReturnType<typeof createLoop> | null = null;
    let resizeFn: (() => void) | null = null;
    let isVisible = true;

    const renderer = createWebGLBackground(canvas, {
      onContextLost: () => {
        loop?.pause();
      },
      onContextRestored: () => {
        resizeFn?.();
        if (isVisible && !reduced) loop?.resume();
        else loop?.stepOnce();
      },
    });
    if (!renderer) {
      canvas.remove();
      return;
    }

    const data = new Float32Array(BG_FLOATS);
    const trail = new Float32Array(32);
    const pointer = { nx: 0.5, ny: 0.5, lastX: 0.5, lastY: 0.5, speed: 0 };
    const uniformInput: BackgroundUniformInput = {
      width: Math.max(1, host.clientWidth),
      height: Math.max(1, host.clientHeight),
      time: 12,
      octaves: 5,
      pointerNx: 0.5,
      pointerNy: 0.5,
      pointerSpeedNorm: 0,
      lensX: 0,
      lensY: 0,
      lensRadius: 0,
      lensStrength: 0,
      tint: 0,
      energy: 0,
      scrollNorm: 0.25,
      distortion: 1,
      hue: 0,
      trail,
      calm: 0,
      reducedMotion: reduced,
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(2, Math.floor(host.clientWidth * dpr));
      const h = Math.max(2, Math.floor(host.clientHeight * dpr));
      renderer.resize(w, h);
    };
    resizeFn = resize;
    resize();
    const unobserve = observeResize(host, resize);

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
      pointer.speed = Math.min(1, Math.hypot(nx - pointer.lastX, ny - pointer.lastY) * 18);
      pointer.lastX = nx;
      pointer.lastY = ny;
      pointer.nx = nx;
      pointer.ny = ny;
    };
    host.addEventListener('pointermove', onMove);

    const tick = (_now: number, dt: number) => {
      const p = paramsRef.current;
      const W = Math.max(1, host.clientWidth);
      const H = Math.max(1, host.clientHeight);

      uniformInput.time += dt * p.speed;
      pointer.speed = decaySnap(pointer.speed, PREVIEW_SPEED_DECAY, dt, 1e-4);

      // Shift 8-point pointer trail
      for (let i = 7; i > 0; i--) {
        trail[i * 4] = trail[(i - 1) * 4];
        trail[i * 4 + 1] = trail[(i - 1) * 4 + 1];
        trail[i * 4 + 2] = decaySnap(trail[(i - 1) * 4 + 2], PREVIEW_TRAIL_DECAY, dt, 1e-4);
      }
      trail[0] = pointer.nx;
      trail[1] = pointer.ny;
      trail[2] = Math.min(1, pointer.speed + 0.15);

      uniformInput.width = W;
      uniformInput.height = H;
      uniformInput.pointerNx = pointer.nx;
      uniformInput.pointerNy = pointer.ny;
      uniformInput.pointerSpeedNorm = pointer.speed;
      uniformInput.lensX = pointer.nx * W;
      uniformInput.lensY = (1 - pointer.ny) * H;
      uniformInput.lensRadius = 0.22 * H;
      uniformInput.lensStrength = pointer.speed * 0.6;
      uniformInput.tint = p.tint;
      uniformInput.energy = p.glow;
      uniformInput.distortion = p.distortion;
      uniformInput.hue = p.hue;
      uniformInput.reducedMotion = reduced;

      packBackgroundUniforms(data, uniformInput);
      renderer.render(data);
    };

    loop = createLoop(tick, {
      id: 'lab-backdrop-preview',
      kind: 'preview',
      priority: 'preview',
      fpsCap: () => resolvePriorityFpsCap(30, 'preview'),
    });
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !reduced) {
        if (loop?.getState() === 'paused') loop.resume();
        else loop?.start();
      } else if (loop?.getState() === 'running') {
        loop.pause();
      }
    });
    visibility.observe(host);
    loop.stepOnce();

    return () => {
      loop?.stop();
      visibility.disconnect();
      unobserve();
      host.removeEventListener('pointermove', onMove);
      renderer.dispose();
      canvas.remove();
    };
  }, [reduced]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      <div ref={hostRef} className="absolute inset-0 h-full w-full" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, transparent 32%, rgba(6, 6, 9, ${(params.vignette ?? 0.45).toFixed(2)}) 100%)`,
        }}
      />
      {params.heroOverlay > 0.5 && (
        <HeroCompositionOverlay
          eyebrow="Portfolio Root Backdrop · WebGL"
          titleLead="Obsidian"
          titleItalic="Nebula Field"
          subtitle="The exact fixed fluid shader running beneath this entire portfolio—engineered for ultra-low luminance contrast behind editorial typography."
          align="left"
        />
      )}
    </div>
  );
}

const ABSTRACT_META: Record<number, { eyebrow: string; lead: string; italic: string; desc: string }> = {
  0: {
    eyebrow: 'Project Art · Vent Voice AI',
    lead: 'Acoustic',
    italic: 'Ribbons',
    desc: 'Warm solar-amber and violet-silver harmonic ribbons reacting smoothly to pointer drift—calibrated as a full-bleed Hero or section backdrop.',
  },
  1: {
    eyebrow: 'Project Art · Nox Relay',
    lead: 'Signal',
    italic: 'Interference',
    desc: 'Standing-wave concentric interference contours in glacial cyan and deep slate—designed for infrastructure, API, or automation hero stages.',
  },
  2: {
    eyebrow: 'Project Art · CodeSaathi',
    lead: 'Monolith',
    italic: 'Strata',
    desc: 'Architectural geological fold lines with diagonal platinum-violet light seams that give technical editorial pages tactile obsidian depth.',
  },
  3: {
    eyebrow: 'Project Art · CORTANA',
    lead: 'Orbital Prism',
    italic: 'Caustics',
    desc: 'Refractive orbital lensing arcs and rose-violet specular caustics built for AI product launches and full-bleed dark portfolio canvases.',
  },
  4: {
    eyebrow: 'Project Art · Shader Lab',
    lead: 'Liquid Chrome',
    italic: 'Silk',
    desc: 'Folded domain-warped iridescent silk chrome responding to pointer tilt—dramatic enough for a hero, calm enough under a dark scrim.',
  },
};

/**
 * Mounts the portfolio's exact `ShaderPreview` procedural WebGL abstract art (modes 0..4)
 * full-bleed for Hero and whole-portfolio backdrop usage, with scrim, grain, and Hero overlay preview.
 */
export function ProjectAbstractBgPreview({ mode, params }: { mode: number; params: Params }) {
  const copy = ABSTRACT_META[mode] ?? ABSTRACT_META[0];
  const scrim = params.scrim ?? 0.42;

  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      <ShaderPreview key={mode} mode={mode} intensity={params.speed ?? 1} className="h-full w-full" />

      {/* Calibrated dark reading scrim so Hero/Portfolio typography clears AA contrast */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `linear-gradient(180deg, rgba(6,6,9,${(scrim * 0.85).toFixed(2)}) 0%, rgba(6,6,9,${(scrim * 0.55).toFixed(2)}) 45%, rgba(6,6,9,${Math.min(0.92, scrim * 1.15).toFixed(2)}) 100%)`,
        }}
      />

      {params.grain > 0.5 && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 0.5px, transparent 0.5px)',
            backgroundSize: '4px 4px',
          }}
        />
      )}

      {params.heroOverlay > 0.5 && (
        <HeroCompositionOverlay
          eyebrow={copy.eyebrow}
          titleLead={copy.lead}
          titleItalic={copy.italic}
          subtitle={copy.desc}
          align="left"
        />
      )}
    </div>
  );
}

/**
 * Full-bleed Hero / Section Backdrop pairing deep obsidian space with the portfolio's exact
 * `HorizonPlanet` component, configurable planet, edge, opacity, and opposite-side Hero layout.
 */
export function HorizonBackdropPreview({ params }: { params: Params }) {
  const planetIdx = Math.max(0, Math.min(PLANET_ORDER.length - 1, Math.round(params.planet ?? 0)));
  const planetId = PLANET_ORDER[planetIdx];
  const spec = PLANETS[planetId];
  const edge: PlanetEdge = Math.round(params.edge ?? 0) === 1 ? 'right' : 'left';
  const opacity = params.opacity ?? 0.9;
  const variant = spec.wide ? 'edge-rings' : 'hero-half';

  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      {/* Subtle deep-space atmospheric radial matched to active planet accent */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(58% 68% at ${edge === 'left' ? '12%' : '88%'} 50%, ${spec.accent}24, transparent 70%), radial-gradient(70% 70% at 50% 100%, rgba(185, 157, 255, 0.08), transparent 65%)`,
        }}
      />

      {/* Exact portfolio HorizonPlanet cropped cleanly at the selected viewport edge */}
      <div style={{ opacity }} className="pointer-events-none absolute inset-0">
        <HorizonPlanet
          key={`${planetId}-${edge}`}
          planet={planetId}
          variant={variant}
          edge={edge}
          topClass="top-1/2 -translate-y-1/2"
          opacityClass="opacity-100"
          parallax={0}
          quality="full"
        />
      </div>

      {params.heroOverlay > 0.5 && (
        <HeroCompositionOverlay
          eyebrow={`${spec.index} · ${spec.name} · ${spec.au}`}
          titleLead={spec.name}
          titleItalic="Horizon Stage"
          subtitle="Edge-cropped observatory planet paired with opposite-side editorial alignment so headlines never collide with the planetary limb."
          align={edge === 'left' ? 'right' : 'left'}
        />
      )}
    </div>
  );
}

/**
 * Showcases an individual portfolio observatory planet using the exact `PlanetSphere` & `HorizonPlanet`
 * components used across this portfolio's chapters (Sun, Mercury, Earth, Mars, Jupiter, Saturn, Uranus, Neptune).
 */
export function PortfolioPlanetPreview({ planet, params }: { planet: PlanetId; params: Params }) {
  const spec = PLANETS[planet];
  const isHorizon = Math.round(params.framing ?? 0) === 0;
  const edge: PlanetEdge = Math.round(params.edge ?? (spec.edge === 'right' ? 1 : 0)) === 1 ? 'right' : 'left';
  const opacity = params.opacity ?? 0.95;
  const showMeta = (params.showMeta ?? 1) > 0.5;
  const sectionOverlay = (params.sectionOverlay ?? 0) > 0.5;

  if (isHorizon) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-obsidian">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(56% 64% at ${edge === 'left' ? '14%' : '86%'} 50%, ${spec.accent}22, transparent 70%)`,
          }}
        />
        <div style={{ opacity }} className="pointer-events-none absolute inset-0">
          <HorizonPlanet
            key={`${planet}-${edge}`}
            planet={planet}
            variant={spec.wide ? 'edge-rings' : 'hero-half'}
            edge={edge}
            topClass="top-1/2 -translate-y-1/2"
            opacityClass="opacity-100"
            parallax={0}
            quality="full"
          />
        </div>

        {sectionOverlay ? (
          <HeroCompositionOverlay
            eyebrow={`${spec.index} · ${spec.name} · ${spec.au} · ${spec.chapter}`}
            titleLead={spec.name}
            titleItalic="Chapter Horizon"
            subtitle={spec.purpose}
            align={edge === 'left' ? 'right' : 'left'}
          />
        ) : (
          showMeta && (
            <div
              className={`pointer-events-none absolute top-1/2 z-10 max-w-sm -translate-y-1/2 px-8 ${
                edge === 'left' ? 'right-6 text-right' : 'left-6 text-left'
              }`}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.24em]" style={{ color: spec.accent }}>
                {spec.index} · {spec.au} · {spec.chapter}
              </p>
              <h3 className="mt-2 font-display text-4xl text-platinum">{spec.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-platinum-muted">{spec.purpose}</p>
            </div>
          )
        )}
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-obsidian p-6">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(50% 50% at 50% 50%, ${spec.accent}1f, transparent 68%)`,
        }}
      />
      <div style={{ opacity }} className="relative z-10">
        <PlanetSphere
          key={`${planet}-sphere`}
          planet={planet}
          variant={spec.wide ? 'wide' : 'gravity-core'}
          edge="center"
          showMeta={showMeta}
          anchor={false}
          parallax={0}
          quality="full"
        />
      </div>
    </div>
  );
}
