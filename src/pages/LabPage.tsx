import { Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Code2,
  Copy,
  Eye,
  Grid3X3,
  Info,
  Monitor,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  LAB_CATEGORY_ORDER,
  labCategoryMeta,
  labLibrary,
  type LabBackdropId,
  type LabCategory,
} from '@/config/labLibrary';
import { experiments } from '@/gfx/lab/experiments';
import { defaultsOf, type LabPointer, type Params } from '@/gfx/lab/types';
import { ParamControls } from '@/components/sections/LabPanels';
import { LabComponentPreview } from '@/components/lab/LabComponentPreviews';
import { CodeBlock } from '@/components/lab/CodeBlock';
import {
  loadBackdrop,
  loadFavorites,
  loadPresets,
  saveBackdrop,
  saveFavorites,
  savePresets,
  type LabPreset,
} from '@/lib/labStorage';
import { useDocumentMeta } from '@/lib/meta';
import { useQuality } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';
import { copyText } from '@/lib/clipboard';
import { person } from '@/config/site';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { PlanetSphere } from '@/gfx/planets/PlanetSphere';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { SpaceGeometryPlate } from '@/components/ui/SpaceGeometryPlate';

type FilterMode = 'all' | 'favorites' | LabCategory;

const BACKDROPS: { id: LabBackdropId; label: string; Icon: typeof Square }[] = [
  { id: 'obsidian', label: 'Obsidian', Icon: Square },
  { id: 'blueprint', label: 'Grid', Icon: Grid3X3 },
  { id: 'starfield', label: 'Dots', Icon: Sparkles },
  { id: 'slate', label: 'Slate', Icon: Monitor },
];

function backdropStyle(backdrop: LabBackdropId): { className: string; style?: CSSProperties } {
  switch (backdrop) {
    case 'blueprint':
      return {
        className: 'bg-[#07070c]',
        style: {
          backgroundImage:
            'linear-gradient(rgba(185,157,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(185,157,255,0.08) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        },
      };
    case 'starfield':
      return {
        className: 'bg-[#060609]',
        style: {
          backgroundImage: 'radial-gradient(rgba(240,236,230,0.16) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        },
      };
    case 'slate':
      return {
        className: 'bg-[#151720]',
      };
    default:
      return {
        className: 'bg-obsidian',
        style: {
          backgroundImage: 'radial-gradient(65% 55% at 50% 48%, rgba(185,157,255,0.06), transparent 72%)',
        },
      };
  }
}

function useDesktopLandscape() {
  const check = () =>
    typeof window !== 'undefined' && window.innerWidth >= 1024 && window.innerWidth >= window.innerHeight;
  const [allowed, setAllowed] = useState(check);

  useEffect(() => {
    const onResize = () => setAllowed(check());
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return allowed;
}

export function LabPage() {
  const isDesktopLandscape = useDesktopLandscape();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get('item');

  const initialItem = useMemo(
    () => labLibrary.find((i) => i.id === requestedId) ?? labLibrary[0],
    [requestedId],
  );

  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(initialItem.id);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [backdrop, setBackdrop] = useState<LabBackdropId>(() => loadBackdrop());
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<'controls' | 'presets' | 'about'>('controls');
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [savedPresets, setSavedPresets] = useState<Record<string, LabPreset[]>>(() => loadPresets());
  const [presetDraft, setPresetDraft] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [shaderFailed, setShaderFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyTimer = useRef(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [paramState, setParamState] = useState<Record<string, Params>>(() =>
    Object.fromEntries(labLibrary.map((item) => [item.id, defaultsOf(item.params)])),
  );

  const shaderParamsRef = useRef<Params>(defaultsOf(initialItem.params));
  const pointerRef = useRef<LabPointer>({ x: 0.5, y: 0.5, inside: false, down: false });
  const captureRef = useRef<(() => string | null) | null>(null);

  const [shaderHeroOverlay, setShaderHeroOverlay] = useState(false);

  const { caps } = useQuality();
  const reducedMotion = useReducedMotion();

  useDocumentMeta(
    `Lab — ${labLibrary.length}-Component Studio · ${person.name}`,
    `Desktop landscape workbench featuring ${labLibrary.length} interactive React, Tailwind, WebGL, portfolio backdrop, and Solar System components with live controls and single-file TSX code.`,
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return () => window.clearTimeout(copyTimer.current);
  }, []);

  // Lock page body scroll on desktop landscape so ONLY the module list (and code viewer) scrolls
  useEffect(() => {
    if (!isDesktopLandscape) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isDesktopLandscape]);

  // '/' keyboard shortcut focuses module search
  useEffect(() => {
    if (!isDesktopLandscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDesktopLandscape]);

  useEffect(() => {
    if (requestedId && labLibrary.some((i) => i.id === requestedId)) {
      setSelectedId(requestedId);
    }
  }, [requestedId]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return labLibrary.filter((item) => {
      if (filterMode === 'favorites' && !favoriteSet.has(item.id)) return false;
      if (filterMode !== 'all' && filterMode !== 'favorites' && item.category !== filterMode) return false;
      if (!q) return true;
      const haystack = [
        item.name,
        item.tagline,
        labCategoryMeta[item.category].label,
        ...item.tech,
        ...(item.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [filterMode, searchQuery, favoriteSet]);

  const activeItem = useMemo(
    () => labLibrary.find((item) => item.id === selectedId) ?? labLibrary[0],
    [selectedId],
  );

  const activeIndex = useMemo(
    () => labLibrary.findIndex((i) => i.id === activeItem.id) + 1,
    [activeItem.id],
  );

  const currentParams = paramState[activeItem.id] ?? defaultsOf(activeItem.params);
  shaderParamsRef.current = currentParams;

  const codeString = useMemo(() => activeItem.code(currentParams), [activeItem, currentParams]);
  const shaderExp = activeItem.shaderId ? experiments.find((e) => e.id === activeItem.shaderId) : null;
  const ShaderComp = shaderExp?.Component ?? null;
  const activeItemPresets = savedPresets[activeItem.id] ?? [];
  const isActiveFav = favoriteSet.has(activeItem.id);

  const selectItem = (id: string) => {
    setSelectedId(id);
    setShaderFailed(false);
    setSearchParams({ item: id }, { replace: true });
  };

  // User direction: background previews show artwork only by default; a button reveals
  // the sample-text layout, and that choice must survive switching between modules.
  const showOverlayToggle = Boolean(shaderExp && activeItem.category === 'backgrounds');

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveFavorites(next);
      return next;
    });
  };

  const changeBackdrop = (next: LabBackdropId) => {
    setBackdrop(next);
    saveBackdrop(next);
  };

  const updateParam = (key: string, value: number) => {
    setParamState((prev) => {
      const next = { ...(prev[activeItem.id] ?? defaultsOf(activeItem.params)), [key]: value };
      shaderParamsRef.current = next;
      return { ...prev, [activeItem.id]: next };
    });
  };

  const applyParamSnapshot = (values: Params) => {
    const merged = { ...defaultsOf(activeItem.params), ...values };
    shaderParamsRef.current = merged;
    setParamState((prev) => ({ ...prev, [activeItem.id]: merged }));
  };

  const resetCurrent = () => {
    const fresh = defaultsOf(activeItem.params);
    shaderParamsRef.current = fresh;
    setParamState((prev) => ({ ...prev, [activeItem.id]: fresh }));
    setResetSignal((k) => k + 1);
  };

  const handleSavePreset = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = presetDraft.trim();
    if (!trimmed) return;
    const entry: LabPreset = {
      id: `${Date.now()}`,
      name: trimmed,
      values: { ...currentParams },
      createdAt: Date.now(),
    };
    setSavedPresets((prev) => {
      const next = { ...prev, [activeItem.id]: [entry, ...(prev[activeItem.id] ?? [])] };
      savePresets(next);
      return next;
    });
    setPresetDraft('');
  };

  const deletePreset = (presetId: string) => {
    setSavedPresets((prev) => {
      const next = {
        ...prev,
        [activeItem.id]: (prev[activeItem.id] ?? []).filter((p) => p.id !== presetId),
      };
      savePresets(next);
      return next;
    });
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

  const stageBg = backdropStyle(backdrop);

  // Mobile / narrow-screen showcase: helpful "Best on desktop" notice + curated previews instead of a hard gate
  if (!isDesktopLandscape) {
    return (
      <main
        id="main"
        className="page-enter relative z-10 min-h-[100svh] bg-obsidian px-5 pb-20 pt-20 sm:px-7"
      >
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3.5 font-mono text-[10px] uppercase tracking-[0.22em]">
            <Link
              to="/lab"
              className="inline-flex min-h-[36px] shrink-0 items-center gap-2 whitespace-nowrap text-platinum-muted transition-colors hover:text-platinum"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden />
              LAB overview
            </Link>
            <ChapterEyebrow route="/lab" variant="breadcrumb" />
          </div>

          <section className="border border-white/[0.1] bg-obsidian-2/90 p-6 sm:p-8" aria-labelledby="lab-mobile-title">
            <div className="flex items-center gap-3 text-violet-300">
              <Monitor className="h-4 w-4 shrink-0" aria-hidden />
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200/90">
                Best on desktop landscape
              </p>
            </div>
            <h1 id="lab-mobile-title" className="mt-3 font-display text-3xl leading-tight text-platinum sm:text-4xl">
              {labLibrary.length}-Component <em className="italic text-platinum-muted">Interactive Lab</em>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-platinum-muted">
              The full 3-pane workbench with live parameter sliders, presets, and single-file TSX export is designed for
              desktop landscape screens. Preview a curated sample of modules below.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-platinum-muted">
              {LAB_CATEGORY_ORDER.map((cat) => (
                <span key={cat} className="border border-white/[0.09] bg-obsidian/70 px-2.5 py-1">
                  {labCategoryMeta[cat].short} · {labLibrary.filter((i) => i.category === cat).length}
                </span>
              ))}
            </div>
          </section>

          <section aria-label="Curated Lab previews" className="grid gap-5 sm:grid-cols-2">
            <article className="border border-white/[0.09] bg-obsidian-2/85">
              <div className="flex h-48 items-center justify-center overflow-hidden bg-obsidian p-4">
                <PlanetSphere planet="saturn" variant="compact" showMeta={false} />
              </div>
              <div className="border-t border-white/[0.08] p-4">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-violet-200">Solar System · 17 Modules</p>
                <h2 className="mt-1 font-display text-xl text-platinum">Observatory Saturn</h2>
                <p className="mt-1 text-xs leading-relaxed text-platinum-muted">
                  Procedural ringed world shared across the portfolio horizon and Solar System lab.
                </p>
              </div>
            </article>

            <article className="border border-white/[0.09] bg-obsidian-2/85">
              <ShaderPreview mode={0} className="h-48 w-full" />
              <div className="border-t border-white/[0.08] p-4">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-violet-200">Backgrounds · 11 Modules</p>
                <h2 className="mt-1 font-display text-xl text-platinum">Acoustic Horizon Field</h2>
                <p className="mt-1 text-xs leading-relaxed text-platinum-muted">
                  Full-bleed WebGL abstract backdrop used on flagship project cards and Hero stages.
                </p>
              </div>
            </article>

            <article className="border border-white/[0.09] bg-obsidian-2/85">
              <SpaceGeometryPlate
                variant="astrolabe"
                label="Helios · Astrolabe"
                caption="Vector geometry"
                aspectClass="h-48 w-full"
              />
              <div className="border-t border-white/[0.08] p-4">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-violet-200">Data &amp; Plates</p>
                <h2 className="mt-1 font-display text-xl text-platinum">Space Geometry Plate</h2>
                <p className="mt-1 text-xs leading-relaxed text-platinum-muted">
                  Mathematical vector orbital dial for dark editorial frames.
                </p>
              </div>
            </article>

            <article className="border border-white/[0.09] bg-obsidian-2/85">
              <ShaderPreview mode={4} className="h-48 w-full" />
              <div className="border-t border-white/[0.08] p-4">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-violet-200">Shaders · GPU</p>
                <h2 className="mt-1 font-display text-xl text-platinum">Iridescent Wavefront</h2>
                <p className="mt-1 text-xs leading-relaxed text-platinum-muted">
                  Reactive WebGL2 prism study with live uniform sliders on desktop.
                </p>
              </div>
            </article>
          </section>

          <Link
            to="/lab"
            className="press inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-platinum px-5 py-3 text-sm font-semibold text-obsidian transition-colors hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to portfolio
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      id="main"
      className="fixed inset-x-0 bottom-0 top-16 z-20 flex flex-col overflow-hidden bg-obsidian/95 backdrop-blur-md"
      aria-label={`Interactive ${labLibrary.length}-Component Lab Studio`}
    >
      {/* Top Studio Bar */}
      <div className="flex h-[52px] shrink-0 items-center justify-between gap-4 border-y border-white/[0.09] bg-obsidian-2/90 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/lab"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-white/[0.1] px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted transition-colors hover:border-white/25 hover:text-platinum"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Portfolio
          </Link>

          <span className="h-4 w-px bg-white/[0.1]" aria-hidden />

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
            <span className="tabular-nums text-violet-200">{labLibrary.length} Modules</span>
            <span>·</span>
            <span className="hidden lg:inline">9 Categories</span>
          </div>

          <span className="h-4 w-px bg-white/[0.1]" aria-hidden />

          {/* Canvas Backdrop Switcher */}
          <div
            className="inline-flex items-center border border-white/[0.1] bg-obsidian/70"
            role="group"
            aria-label="Canvas backdrop"
          >
            {BACKDROPS.map(({ id, label, Icon }) => {
              const active = backdrop === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => changeBackdrop(id)}
                  aria-pressed={active}
                  title={`Stage backdrop: ${label}`}
                  className={`inline-flex h-8 items-center gap-1.5 border-r border-white/[0.08] px-2.5 font-mono text-[9.5px] uppercase tracking-[0.16em] transition-colors last:border-r-0 ${
                    active ? 'bg-white/[0.1] text-platinum' : 'text-platinum-dim hover:text-platinum-muted'
                  }`}
                >
                  <Icon className="h-3 w-3" aria-hidden />
                  <span className="hidden xl:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Preview / Code Switch */}
          <div className="inline-flex border border-white/[0.12] bg-obsidian/80" role="tablist" aria-label="Stage view">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'preview'}
              onClick={() => setViewMode('preview')}
              className={`inline-flex h-8 items-center gap-1.5 px-3 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                viewMode === 'preview' ? 'bg-white/[0.1] text-platinum' : 'text-platinum-muted hover:text-platinum'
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
              className={`inline-flex h-8 items-center gap-1.5 border-l border-white/[0.1] px-3 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                viewMode === 'code' ? 'bg-white/[0.1] text-platinum' : 'text-platinum-muted hover:text-platinum'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden />
              TSX Code
            </button>
          </div>

          <button
            type="button"
            onClick={resetCurrent}
            className="press inline-flex h-8 items-center gap-1.5 border border-white/[0.12] px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted transition-colors hover:border-white/30 hover:text-platinum"
            title="Reset parameters"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Reset
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="press inline-flex h-8 items-center gap-1.5 bg-platinum px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden />
                Copy TSX
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setInspectorOpen((o) => !o)}
            aria-expanded={inspectorOpen}
            aria-controls="lab-inspector"
            aria-label={inspectorOpen ? 'Hide inspector panel' : 'Show inspector panel'}
            className={`inline-flex h-8 items-center gap-1.5 border px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
              inspectorOpen
                ? 'border-violet-300/60 bg-violet-400/15 text-platinum'
                : 'border-white/[0.12] text-platinum-muted hover:border-white/30 hover:text-platinum'
            }`}
          >
            {inspectorOpen ? (
              <>
                <PanelRightClose className="h-3.5 w-3.5" aria-hidden />
                Hide
              </>
            ) : (
              <>
                <PanelRightOpen className="h-3.5 w-3.5" aria-hidden />
                Inspect
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 3-Pane Full-Height Landscape Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Pane 1: Independently Scrollable Module Catalog with Search + 9 Categories + Favorites */}
        <aside
          aria-label="Lab component catalog"
          className="flex w-[282px] shrink-0 flex-col border-r border-white/[0.08] bg-obsidian-2/50 xl:w-[306px]"
        >
          {/* Search Bar */}
          <div className="shrink-0 border-b border-white/[0.07] p-3">
            <div className="flex h-9 items-center gap-2 border border-white/[0.1] bg-obsidian/80 px-2.5 focus-within:border-violet-300/60">
              <Search className="h-3.5 w-3.5 shrink-0 text-platinum-dim" aria-hidden />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${labLibrary.length} modules...`}
                aria-label="Search Lab modules"
                className="w-full bg-transparent text-xs text-platinum outline-none placeholder:text-platinum-dim"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="text-platinum-dim hover:text-platinum"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              ) : (
                <kbd className="border border-white/[0.1] px-1 font-mono text-[9px] text-platinum-dim">/</kbd>
              )}
            </div>
          </div>

          {/* Compact Category Filter Matrix (All, Favorites, + 9 Categories — flex-wrap so no label truncates) */}
          <div className="shrink-0 border-b border-white/[0.07] bg-obsidian/35 p-2.5">
            <div className="flex flex-wrap gap-1" role="tablist" aria-label="Filter by category">
              <button
                type="button"
                role="tab"
                aria-selected={filterMode === 'all'}
                onClick={() => setFilterMode('all')}
                className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap border px-2 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                  filterMode === 'all'
                    ? 'border-violet-300/60 bg-violet-400/15 text-platinum'
                    : 'border-white/[0.07] text-platinum-muted hover:border-white/[0.16] hover:text-platinum'
                }`}
              >
                <span>All</span>
                <span className="tabular-nums opacity-65">{labLibrary.length}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={filterMode === 'favorites'}
                onClick={() => setFilterMode('favorites')}
                className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap border px-2 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                  filterMode === 'favorites'
                    ? 'border-amber-300/60 bg-amber-300/15 text-platinum'
                    : 'border-white/[0.07] text-platinum-muted hover:border-white/[0.16] hover:text-platinum'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <Star className="h-2.5 w-2.5 text-amber-300" aria-hidden />
                  Fav
                </span>
                <span className="tabular-nums opacity-65">{favorites.length}</span>
              </button>

              {LAB_CATEGORY_ORDER.map((cat) => {
                const count = labLibrary.filter((i) => i.category === cat).length;
                const active = filterMode === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilterMode(cat)}
                    className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap border px-2 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
                      active
                        ? 'border-violet-300/60 bg-violet-400/15 text-platinum'
                        : 'border-white/[0.07] text-platinum-muted hover:border-white/[0.16] hover:text-platinum'
                    }`}
                  >
                    <span>{labCategoryMeta[cat].short}</span>
                    <span className="tabular-nums opacity-65">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Count Sub-bar */}
          <div className="flex h-8 shrink-0 items-center justify-between border-b border-white/[0.06] px-3.5 font-mono text-[9px] uppercase tracking-[0.2em] text-platinum-dim">
            <span>
              {filterMode === 'all'
                ? 'All modules'
                : filterMode === 'favorites'
                  ? 'Starred favorites'
                  : labCategoryMeta[filterMode].label}
            </span>
            <span className="tabular-nums">{filtered.length} shown</span>
          </div>

          {/* ONLY Independently Scrollable List */}
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted">
                  No modules match
                </p>
                <p className="mt-2 text-xs leading-relaxed text-platinum-dim">
                  {filterMode === 'favorites'
                    ? 'Star any module to pin it to your Favorites collection.'
                    : 'Try another keyword or clear active category filters.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterMode('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 border border-white/[0.14] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-platinum hover:border-violet-300/60"
                >
                  Show all {labLibrary.length}
                </button>
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = item.id === activeItem.id;
                const isFav = favoriteSet.has(item.id);
                const globalNum = labLibrary.findIndex((x) => x.id === item.id) + 1;

                return (
                  <div
                    key={item.id}
                    className={`group relative flex items-start border-b border-white/[0.06] transition-colors ${
                      isSelected
                        ? 'bg-white/[0.065] text-platinum'
                        : 'text-platinum-muted hover:bg-white/[0.025] hover:text-platinum'
                    }`}
                  >
                    {isSelected && <span className="absolute inset-y-0 left-0 w-[2px] bg-violet-300" aria-hidden />}
                    <button
                      type="button"
                      onClick={() => selectItem(item.id)}
                      aria-current={isSelected ? 'true' : undefined}
                      className="flex min-w-0 flex-1 flex-col py-2.5 pl-3.5 pr-2 text-left"
                    >
                      <span className="font-mono text-[9px] tabular-nums uppercase tracking-[0.18em] text-platinum-dim">
                        {String(globalNum).padStart(2, '0')} · {labCategoryMeta[item.category].short}
                      </span>
                      <span className="mt-0.5 truncate font-display text-[1rem] leading-snug text-current">
                        {item.name}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      aria-label={isFav ? `Remove ${item.name} from favorites` : `Favorite ${item.name}`}
                      className={`mt-2.5 mr-2.5 flex h-7 w-7 shrink-0 items-center justify-center transition-colors ${
                        isFav ? 'text-amber-300' : 'text-platinum-dim opacity-0 hover:text-platinum group-hover:opacity-100'
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} aria-hidden />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Pane 2: Non-Scrolling Showcase Stage (Preview or Formatted Single-File TSX) */}
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-obsidian" aria-label="Component stage">
          {/* Compact Module Identity Bar */}
          <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] bg-obsidian-2/35 px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="font-mono text-[10px] tabular-nums uppercase tracking-[0.2em] text-violet-200">
                {String(activeIndex).padStart(2, '0')}
              </span>
              <h1 className="truncate font-display text-lg text-platinum">{activeItem.name}</h1>
              <button
                type="button"
                onClick={() => toggleFavorite(activeItem.id)}
                aria-label={isActiveFav ? 'Unstar component' : 'Star component'}
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center transition-colors ${
                  isActiveFav ? 'text-amber-300' : 'text-platinum-dim hover:text-platinum'
                }`}
              >
                <Star className="h-3.5 w-3.5" fill={isActiveFav ? 'currentColor' : 'none'} aria-hidden />
              </button>
              <span className="hidden truncate text-xs italic text-platinum-dim xl:inline">{activeItem.tagline}</span>
            </div>
            <p className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.2em] text-violet-200/80">
              {activeItem.tech.join(' · ')}
            </p>
          </div>

          {/* Full-Height Non-Scrolling Preview / Code Canvas */}
          <div className="relative min-h-0 flex-1 overflow-hidden">
            {viewMode === 'preview' ? (
              <div
                onPointerMove={(e) => updatePointer(e)}
                onPointerDown={(e) => updatePointer(e, true)}
                onPointerUp={(e) => updatePointer(e, false)}
                onPointerLeave={() => {
                  pointerRef.current.inside = false;
                  pointerRef.current.down = false;
                }}
                style={stageBg.style}
                className={`relative h-full w-full overflow-hidden transition-colors duration-300 ${stageBg.className}`}
              >
                {shaderExp && ShaderComp ? (
                  caps.webgl && !reducedMotion && !shaderFailed ? (
                    <Suspense
                      fallback={
                        <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-[0.22em] text-platinum-muted">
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
                        WebGL paused for reduced motion or fallback mode. Switch to TSX Code to copy.
                      </p>
                    </div>
                  )
                ) : (
                  <LabComponentPreview
                    id={activeItem.id}
                    params={currentParams}
                    solarBody={activeItem.solarBody}
                    portfolioPlanet={activeItem.portfolioPlanet}
                    abstractMode={activeItem.abstractMode}
                  />
                )}

                {showOverlayToggle && shaderHeroOverlay && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between bg-gradient-to-b from-obsidian/55 via-obsidian/20 to-obsidian/75 p-8 sm:p-10">
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
                      <span className="text-platinum">Invi · Helios</span>
                      <span>Full-Viewport GPU Backdrop</span>
                    </div>
                    <div className="my-auto max-w-lg">
                      <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-violet-200/90">
                        Hero / Site Canvas · {shaderExp!.name}
                      </p>
                      <h2 className="mt-3 font-display text-4xl leading-[0.98] text-platinum sm:text-5xl">
                        {shaderExp!.name} <em className="italic text-platinum-muted">Stage</em>
                      </h2>
                      <p className="mt-4 max-w-md text-xs leading-relaxed text-platinum-muted sm:text-sm">
                        {shaderExp!.tagline} Mount fixed behind a portfolio layout or Hero section with a calibrated obsidian scrim.
                      </p>
                    </div>
                    <div className="h-6" aria-hidden />
                  </div>
                )}

                {shaderExp && (
                  <div className="absolute bottom-3.5 left-5 right-5 z-20 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted/85">
                    <span className="pointer-events-none">{shaderExp.hint}</span>
                    <div className="flex items-center gap-3">
                      {showOverlayToggle && (
                        <button
                          type="button"
                          onClick={() => setShaderHeroOverlay((v) => !v)}
                          aria-pressed={shaderHeroOverlay}
                          className={`border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.18em] transition-colors ${
                            shaderHeroOverlay
                              ? 'border-violet-300/60 bg-obsidian/85 text-platinum'
                              : 'border-white/[0.14] bg-obsidian/70 text-platinum-muted hover:text-platinum'
                          }`}
                        >
                          {shaderHeroOverlay ? 'Hide text overlay' : 'Show text overlay'}
                        </button>
                      )}
                      <span className="pointer-events-none hidden text-platinum-dim xl:inline">{shaderExp.honesty}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <CodeBlock
                code={codeString}
                filename={`${activeItem.id}.tsx`}
                language={activeItem.tech.slice(0, 2).join(' · ')}
              />
            )}
          </div>
        </section>

        {/* Pane 3: Collapsible Right Vertical Inspector (Controls | Presets | Use cases) */}
        <aside
          id="lab-inspector"
          aria-label="Customization inspector"
          className={`shrink-0 overflow-hidden bg-obsidian-2/85 transition-[width,opacity] duration-300 ease-expo ${
            inspectorOpen ? 'w-[310px] border-l border-white/[0.08] opacity-100 xl:w-[336px]' : 'pointer-events-none w-0 border-l-0 opacity-0'
          }`}
        >
          <div className="flex h-full w-[310px] flex-col xl:w-[336px]">
            {/* Inspector Tabs */}
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/[0.07] px-2.5">
              <div className="flex items-center gap-0.5" role="tablist" aria-label="Inspector mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'controls'}
                  onClick={() => setInspectorTab('controls')}
                  className={`inline-flex h-8 items-center gap-1.5 px-2 font-mono text-[9.5px] uppercase tracking-[0.15em] transition-colors ${
                    inspectorTab === 'controls' ? 'bg-white/[0.09] text-platinum' : 'text-platinum-muted hover:text-platinum'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3 text-violet-300" aria-hidden />
                  Controls
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'presets'}
                  onClick={() => setInspectorTab('presets')}
                  className={`inline-flex h-8 items-center gap-1.5 px-2 font-mono text-[9.5px] uppercase tracking-[0.15em] transition-colors ${
                    inspectorTab === 'presets' ? 'bg-white/[0.09] text-platinum' : 'text-platinum-muted hover:text-platinum'
                  }`}
                >
                  <Bookmark className="h-3 w-3 text-violet-300" aria-hidden />
                  Presets
                  {activeItemPresets.length > 0 && (
                    <span className="tabular-nums text-violet-200">{activeItemPresets.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'about'}
                  onClick={() => setInspectorTab('about')}
                  className={`inline-flex h-8 items-center gap-1.5 px-2 font-mono text-[9.5px] uppercase tracking-[0.15em] transition-colors ${
                    inspectorTab === 'about' ? 'bg-white/[0.09] text-platinum' : 'text-platinum-muted hover:text-platinum'
                  }`}
                >
                  <Info className="h-3 w-3 text-violet-300" aria-hidden />
                  Info
                </button>
              </div>

              <button
                type="button"
                onClick={() => setInspectorOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center text-platinum-dim transition-colors hover:text-platinum"
                aria-label="Collapse inspector"
              >
                <PanelRightClose className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>

            {/* Vertical Column Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {inspectorTab === 'controls' && (
                <>
                  <ParamControls
                    defs={activeItem.params}
                    values={currentParams}
                    onChange={updateParam}
                    layout="column"
                  />
                  <p className="mt-5 border-t border-white/[0.07] pt-3 font-mono text-[9.5px] uppercase tracking-[0.18em] text-platinum-dim">
                    Live values sync into TSX Code
                  </p>
                </>
              )}

              {inspectorTab === 'presets' && (
                <div className="space-y-5">
                  <form onSubmit={handleSavePreset} className="space-y-2.5">
                    <label
                      htmlFor="lab-preset-name"
                      className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-violet-200/90"
                    >
                      Save current settings
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id="lab-preset-name"
                        type="text"
                        value={presetDraft}
                        onChange={(e) => setPresetDraft(e.target.value)}
                        placeholder="e.g. Slow Corona Glow"
                        className="h-9 min-w-0 flex-1 border border-white/[0.12] bg-obsidian/80 px-2.5 text-xs text-platinum outline-none focus:border-violet-300/60 placeholder:text-platinum-dim"
                      />
                      <button
                        type="submit"
                        disabled={!presetDraft.trim()}
                        className="inline-flex h-9 shrink-0 items-center gap-1 bg-platinum px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian transition-colors hover:bg-white disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden />
                        Save
                      </button>
                    </div>
                  </form>

                  <div className="border-t border-white/[0.08] pt-4">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">
                      Saved for {activeItem.name}
                    </p>

                    <div className="mt-3 space-y-2">
                      <button
                        type="button"
                        onClick={resetCurrent}
                        className="flex w-full items-center justify-between border border-white/[0.09] bg-obsidian/60 px-3 py-2.5 text-left transition-colors hover:border-violet-300/50"
                      >
                        <div>
                          <p className="text-xs font-medium text-platinum">Studio Default</p>
                          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-platinum-dim">
                            Factory calibration
                          </p>
                        </div>
                        <RotateCcw className="h-3.5 w-3.5 text-platinum-dim" aria-hidden />
                      </button>

                      {activeItemPresets.length === 0 ? (
                        <p className="pt-2 text-xs leading-relaxed text-platinum-dim">
                          Tune sliders in Controls, then save named presets here for instant switching.
                        </p>
                      ) : (
                        activeItemPresets.map((preset) => (
                          <div
                            key={preset.id}
                            className="flex items-center justify-between border border-white/[0.09] bg-obsidian/70 transition-colors hover:border-violet-300/50"
                          >
                            <button
                              type="button"
                              onClick={() => applyParamSnapshot(preset.values)}
                              className="min-w-0 flex-1 px-3 py-2.5 text-left"
                            >
                              <p className="truncate text-xs font-medium text-platinum">{preset.name}</p>
                              <p className="font-mono text-[9px] tabular-nums uppercase tracking-[0.14em] text-platinum-dim">
                                {Object.keys(preset.values).length} params saved
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => deletePreset(preset.id)}
                              aria-label={`Delete preset ${preset.name}`}
                              className="mr-2 flex h-7 w-7 items-center justify-center text-platinum-dim transition-colors hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {inspectorTab === 'about' && (
                <div className="space-y-5">
                  <div className="border-b border-white/10 pb-4 text-xs leading-relaxed text-platinum-muted">
                    <p className="text-platinum">Reuse: {codeString.includes("@/") ? 'Requires portfolio helpers' : 'Requires standalone setup and verification'}</p>
                    <p className="mt-2">{activeItem.shaderId || activeItem.solarBody || activeItem.abstractMode !== undefined ? 'Graphics workload: device-dependent. Test resolution and animation cost on your target devices.' : 'No performance benchmark yet. CSS, canvas, and interaction costs depend on usage.'}</p>
                    <p className="mt-2">Check imports, styles, fonts, and motion preferences before reuse. Copied examples have not been verified as independent applications.</p>
                    <a href="/lab-license.txt" className="inline-flex min-h-[44px] items-center text-platinum underline">MIT licence · personal and commercial use</a>
                  </div>
                  <div>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-violet-200/90">How it works</p>
                    <p className="mt-2 text-sm leading-relaxed text-platinum-muted">{activeItem.description}</p>
                  </div>
                  <div className="border-t border-white/[0.08] pt-4">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-violet-200/90">Use cases</p>
                    <ul className="mt-3 space-y-2.5">
                      {activeItem.useCases.map((uc) => (
                        <li key={uc} className="flex gap-2.5 text-xs leading-relaxed text-platinum-muted">
                          <span className="mt-2 h-px w-3 shrink-0 bg-violet-300/60" aria-hidden />
                          <span>{uc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
