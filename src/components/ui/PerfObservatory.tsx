import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Maximize2, Minimize2, Pause, Play, X } from 'lucide-react';
import { perfStore, type PerfSnapshot } from '@/lib/perf';
import {
  buildObservatoryViewModel,
  type MetricProvenance,
  type ObservatoryWorkloadRow,
} from '@/lib/perfObservatory';
import { copyText } from '@/lib/clipboard';

const SAMPLE_INTERVAL_MS = 350;

const provenanceMeta: Record<MetricProvenance, { label: string; className: string }> = {
  measured: {
    label: 'MEASURED',
    className: 'border-violet-300/35 text-violet-200',
  },
  derived: {
    label: 'DERIVED',
    className: 'border-iris-cyan/35 text-iris-cyan',
  },
  unavailable: {
    label: 'UNAVAILABLE',
    className: 'border-white/15 text-platinum-dim',
  },
};

function ProvenanceTag({ kind }: { kind: MetricProvenance }) {
  const meta = provenanceMeta[kind];
  return (
    <span
      className={`inline-block border px-1.5 py-[1px] font-mono text-[9px] uppercase tracking-[0.18em] ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

function pacingTone(status: ObservatoryWorkloadRow['pacingStatus']): string {
  switch (status) {
    case 'on-target':
      return 'text-success-300';
    case 'capped':
      return 'text-violet-200';
    case 'below-target':
      return 'text-warning-300';
    case 'suspended':
    default:
      return 'text-platinum-dim';
  }
}

function pacingLabel(row: ObservatoryWorkloadRow): string {
  if (!row.running) return row.state.toUpperCase();
  if (row.pacingStatus === 'capped') return 'CAPPED';
  if (row.pacingStatus === 'below-target') return 'SLOW';
  return 'LIVE';
}

export function PerfObservatory({ onClose }: { onClose: () => void }) {
  const [snapshot, setSnapshot] = useState<PerfSnapshot>(() => perfStore.getSnapshot());
  const [compact, setCompact] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [copied, setCopied] = useState(false);
  const lastVersionRef = useRef(perfStore.getVersion());
  const copyTimerRef = useRef(0);

  useEffect(() => {
    if (frozen) return;

    const refresh = () => {
      const nextVersion = perfStore.getVersion();
      if (nextVersion !== lastVersionRef.current) {
        lastVersionRef.current = nextVersion;
        setSnapshot(perfStore.getSnapshot());
      }
    };

    // Capture current state immediately upon mount/unfreeze, then poll gently at ~2.8 Hz
    lastVersionRef.current = perfStore.getVersion();
    setSnapshot(perfStore.getSnapshot());
    const timer = window.setInterval(refresh, SAMPLE_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [frozen]);

  useEffect(() => {
    return () => {
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const vm = useMemo(() => buildObservatoryViewModel(snapshot), [snapshot]);

  const handleCopyJson = () => {
    const payload = JSON.stringify(snapshot, null, 2);
    void copyText(payload).then((ok) => {
      if (!ok) return;
      setCopied(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <aside
      data-helios-observatory="open"
      aria-label="Helios Performance Observatory"
      className="fixed right-3 top-20 z-[85] w-[min(448px,calc(100vw-1.5rem))] border border-violet-400/35 bg-obsidian/[0.98] font-mono text-[11px] text-platinum shadow-2xl sm:right-4"
      style={{ boxShadow: '0 24px 48px rgb(0 0 0 / 0.65), 0 0 42px rgb(134 92 255 / 0.14)' }}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 border-b hairline px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-1.5 w-1.5 shrink-0 ${frozen ? 'bg-warning-300' : 'bg-violet-300'}`}
            aria-hidden
          />
          <p className="truncate text-[10px] uppercase tracking-[0.18em] text-platinum">
            Helios Observatory
          </p>
          <span className="shrink-0 text-[9px] uppercase tracking-[0.14em] text-platinum-dim">
            {frozen ? 'FROZEN' : '350ms'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFrozen((f) => !f)}
            className="inline-flex h-7 items-center gap-1 border border-white/10 px-2 text-[9px] uppercase tracking-[0.16em] text-platinum-muted transition-colors hover:border-violet-300/50 hover:text-platinum"
            aria-label={frozen ? 'Resume telemetry sampling' : 'Pause telemetry sampling'}
            title={frozen ? 'Resume sampling' : 'Freeze snapshot'}
          >
            {frozen ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span className="hidden sm:inline">{frozen ? 'Live' : 'Freeze'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex h-7 items-center gap-1 border border-white/10 px-2 text-[9px] uppercase tracking-[0.16em] text-platinum-muted transition-colors hover:border-violet-300/50 hover:text-platinum"
            aria-label="Copy telemetry JSON"
            title="Copy PerfSnapshot JSON"
          >
            {copied ? <Check className="h-3 w-3 text-success-300" /> : <Copy className="h-3 w-3" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'JSON'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCompact((c) => !c)}
            className="inline-flex h-7 w-7 items-center justify-center border border-white/10 text-platinum-muted transition-colors hover:border-violet-300/50 hover:text-platinum"
            aria-label={compact ? 'Expand Observatory details' : 'Collapse Observatory to summary'}
            title={compact ? 'Expand' : 'Compact'}
          >
            {compact ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-7 w-7 items-center justify-center border border-white/10 text-platinum-muted transition-colors hover:border-error-300/50 hover:text-platinum"
            aria-label="Close Helios Observatory"
            title="Close (debug perf off)"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable telemetry body */}
      <div className="max-h-[min(620px,calc(100vh-8.5rem))] space-y-2.5 overflow-y-auto px-3 py-2.5 tabular-nums">
        {/* Section 1: Runtime & Environment */}
        <section aria-label="Runtime environment">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">
              01 · Runtime &amp; Environment
            </span>
            <ProvenanceTag kind="measured" />
          </div>
          <div className="grid grid-cols-2 gap-px border hairline bg-white/[0.06]">
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-platinum-dim">Backend</p>
              <p className="mt-0.5 text-xs text-platinum">
                {vm.backendLabel}
                {vm.softwareGl && (
                  <span className="ml-1.5 text-[9px] text-warning-300">SW-GL</span>
                )}
              </p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-platinum-dim">Quality / Max</p>
              <p className="mt-0.5 text-xs text-platinum">
                {vm.qualityLabel}
                <span className="ml-1 text-[10px] text-platinum-dim">/ {vm.maxAutoLabel}</span>
              </p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-platinum-dim">Visibility / Motion</p>
              <p className="mt-0.5 text-[11px] text-platinum">
                {vm.visibility} · {vm.reducedMotion ? 'reduced' : 'full'}
              </p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.16em] text-platinum-dim">Contexts</p>
              <p className="mt-0.5 text-[11px] text-platinum">
                GL {vm.contexts.webgl} · GPU {vm.contexts.webgpu} · 2D {vm.contexts.canvas2d}
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Primary & Aggregate Pacing */}
        <section aria-label="Frame pacing and CPU submission">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">
              02 · Pacing ({vm.primary.id})
            </span>
            <ProvenanceTag kind="measured" />
          </div>
          <div className="grid grid-cols-3 gap-px border hairline bg-white/[0.06]">
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.14em] text-platinum-dim">Callback Hz</p>
              <p className="mt-0.5 text-xs text-platinum">{vm.primary.callbackHzLabel}</p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.14em] text-platinum-dim">Submitted FPS</p>
              <p className="mt-0.5 text-xs text-violet-200">{vm.primary.submittedFpsLabel}</p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.14em] text-platinum-dim">Target Cap</p>
              <p className="mt-0.5 text-xs text-platinum-muted">{vm.primary.targetFpsLabel}</p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.14em] text-platinum-dim">Interval Mean</p>
              <p className="mt-0.5 text-[11px] text-platinum">{vm.primary.intervalMeanLabel}</p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.14em] text-platinum-dim">Interval p95</p>
              <p className="mt-0.5 text-[11px] text-platinum">{vm.primary.intervalP95Label}</p>
            </div>
            <div className="bg-obsidian-2 px-2.5 py-1.5">
              <p className="text-[9px] uppercase tracking-[0.14em] text-platinum-dim">CPU Submit p95</p>
              <p className="mt-0.5 text-[11px] text-platinum">{vm.primary.cpuP95Label}</p>
            </div>
          </div>

          {/* Aggregate (Derived) & GPU Frame Time (Unavailable) */}
          <div className="mt-2 space-y-1.5 border hairline bg-obsidian-2/80 px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-platinum-muted">
                Aggregate: {vm.aggregate.activeCount} active / {vm.aggregate.suspendedCount} idle ·{' '}
                {vm.aggregate.totalCallbackHzLabel} → {vm.aggregate.totalSubmittedFpsLabel} · worst p95{' '}
                {vm.aggregate.worstP95Label}
              </span>
              <ProvenanceTag kind="derived" />
            </div>
            <div className="flex items-start justify-between gap-2 border-t hairline pt-1.5">
              <div className="min-w-0">
                <p className="text-[10px] text-platinum-muted">
                  GPU Frame Time: <span className="text-platinum">{vm.gpuFrameTime.valueLabel}</span>
                </p>
                <p className="mt-0.5 text-[9.5px] leading-snug text-platinum-dim">
                  {vm.gpuFrameTime.note}
                </p>
              </div>
              <ProvenanceTag kind="unavailable" />
            </div>
          </div>
        </section>

        {!compact && (
          <>
            {/* Section 3: Active & Suspended Workloads */}
            <section aria-label="Registered workloads">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">
                  03 · Workloads ({vm.aggregate.totalCount})
                </span>
                <ProvenanceTag kind="measured" />
              </div>
              <div className="border hairline bg-obsidian-2/70">
                {vm.workloads.length === 0 ? (
                  <p className="px-2.5 py-2 text-[10px] text-platinum-dim">No registered loops.</p>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {vm.workloads.map((w) => (
                      <div key={w.id} className="px-2.5 py-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span className="truncate text-[11px] text-platinum">{w.id}</span>
                            <span className="text-[9px] uppercase tracking-[0.14em] text-platinum-dim">
                              {w.priority}
                            </span>
                          </div>
                          <span className={`text-[9.5px] uppercase tracking-[0.16em] ${pacingTone(w.pacingStatus)}`}>
                            {pacingLabel(w)}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 text-[10px] text-platinum-muted">
                          <span>
                            cb {w.callbackHzLabel} → {w.submittedFpsLabel} ({w.targetFpsLabel})
                          </span>
                          <span>
                            int {w.intervalLabel} · cpu {w.cpuLabel}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Section 4: Quality Governor Transition Log */}
            <section aria-label="Quality governor transitions">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim">
                  04 · Governor Transitions ({vm.transitions.length})
                </span>
                <ProvenanceTag kind="measured" />
              </div>
              <div className="border hairline bg-obsidian-2/70">
                {vm.transitions.length === 0 ? (
                  <p className="px-2.5 py-2 text-[10px] text-platinum-dim">
                    No quality transitions recorded in this session.
                  </p>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {vm.transitions.slice(0, 6).map((t, i) => (
                      <div key={`${t.timeLabel}-${i}`} className="px-2.5 py-1.5">
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-violet-200">{t.transitionLabel}</span>
                          <span className="text-platinum-dim">
                            {t.mode} · {t.timeLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-platinum-muted">{t.reason}</p>
                        {t.metricsLabel && (
                          <p className="mt-0.5 text-[9.5px] text-platinum-dim">{t.metricsLabel}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
