import type { PerfQualityMode, PerfQualityTransition, PerfTier } from './perf';

export const TIER_ORDER: readonly PerfTier[] = ['low', 'medium', 'high'] as const;

export type QualitySample = {
  submittedFps: number;
  callbackHz?: number;
  targetFps: number;
  frameIntervalMeanMs?: number;
  frameIntervalP95Ms?: number;
  cpuSubmitMeanMs?: number;
  cpuSubmitP95Ms?: number;
  reducedMotion?: boolean;
  hidden?: boolean;
  paused?: boolean;
  now?: number;
};

export type QualityGovernorConfig = {
  maxAuto: PerfTier;
  downgradeRatio?: number;
  upgradeRatio?: number;
  cpuPressureRatio?: number;
  cpuHeadroomRatio?: number;
  slowWindowsRequired?: number;
  fastWindowsRequired?: number;
  cooldownWindows?: number;
};

export type QualityGovernorState = {
  mode: PerfQualityMode;
  tier: PerfTier;
  slow: number;
  fast: number;
  cooldown: number;
};

export type QualityDecision = {
  state: QualityGovernorState;
  changed: boolean;
  transition: PerfQualityTransition | null;
  ignoredReason: string | null;
};

const DEFAULTS = {
  downgradeRatio: 0.78,
  upgradeRatio: 0.94,
  cpuPressureRatio: 0.75,
  cpuHeadroomRatio: 0.45,
  slowWindowsRequired: 2,
  fastWindowsRequired: 6,
  cooldownWindows: 3,
};

export function createGovernorState(mode: PerfQualityMode, tier: PerfTier): QualityGovernorState {
  return { mode, tier, slow: 0, fast: 0, cooldown: 0 };
}

export function resetGovernorCounters(state: QualityGovernorState): QualityGovernorState {
  return { ...state, slow: 0, fast: 0 };
}

/**
 * Pure cap-aware quality governor evaluator.
 * Evaluates submitted FPS and CPU submission pressure relative to the active
 * fpsCap so intentional caps (30 FPS low/softwareGl, 12 FPS reducedMotion)
 * never trigger misleading quality downgrades.
 */
export function evaluateQualitySample(
  prev: QualityGovernorState,
  sample: QualitySample,
  config: QualityGovernorConfig,
): QualityDecision {
  if (prev.mode !== 'auto') {
    return { state: prev, changed: false, transition: null, ignoredReason: 'manual-mode' };
  }

  if (sample.hidden) {
    return {
      state: resetGovernorCounters(prev),
      changed: false,
      transition: null,
      ignoredReason: 'document-hidden',
    };
  }

  if (sample.paused) {
    return {
      state: resetGovernorCounters(prev),
      changed: false,
      transition: null,
      ignoredReason: 'workload-paused',
    };
  }

  if (sample.reducedMotion) {
    return {
      state: resetGovernorCounters(prev),
      changed: false,
      transition: null,
      ignoredReason: 'reduced-motion',
    };
  }

  const target = Math.max(0, sample.targetFps);
  if (target <= 0 || !Number.isFinite(sample.submittedFps)) {
    return {
      state: resetGovernorCounters(prev),
      changed: false,
      transition: null,
      ignoredReason: 'invalid-target-or-sample',
    };
  }

  if (prev.cooldown > 0) {
    return {
      state: { ...prev, cooldown: prev.cooldown - 1, slow: 0, fast: 0 },
      changed: false,
      transition: null,
      ignoredReason: 'cooldown',
    };
  }

  const downgradeRatio = config.downgradeRatio ?? DEFAULTS.downgradeRatio;
  const upgradeRatio = config.upgradeRatio ?? DEFAULTS.upgradeRatio;
  const cpuPressureRatio = config.cpuPressureRatio ?? DEFAULTS.cpuPressureRatio;
  const cpuHeadroomRatio = config.cpuHeadroomRatio ?? DEFAULTS.cpuHeadroomRatio;
  const slowRequired = config.slowWindowsRequired ?? DEFAULTS.slowWindowsRequired;
  const fastRequired = config.fastWindowsRequired ?? DEFAULTS.fastWindowsRequired;
  const cooldownWindows = config.cooldownWindows ?? DEFAULTS.cooldownWindows;

  const budgetMs = 1000 / target;
  const lowFpsThreshold = target * downgradeRatio;
  const highFpsThreshold = target * upgradeRatio;
  const cpuHighThreshold = budgetMs * cpuPressureRatio;
  const cpuLowThreshold = budgetMs * cpuHeadroomRatio;

  const fpsUnderperforming = sample.submittedFps < lowFpsThreshold;
  const cpuUnderperforming =
    sample.cpuSubmitP95Ms !== undefined && sample.cpuSubmitP95Ms > cpuHighThreshold;

  const tierIdx = TIER_ORDER.indexOf(prev.tier);
  const maxAutoIdx = TIER_ORDER.indexOf(config.maxAuto);
  const at = sample.now ?? Date.now();

  if (fpsUnderperforming || cpuUnderperforming) {
    const nextSlow = prev.slow + 1;
    if (nextSlow >= slowRequired && tierIdx > 0) {
      const nextTier = TIER_ORDER[tierIdx - 1];
      const reason = fpsUnderperforming
        ? `Submitted ${sample.submittedFps.toFixed(1)} FPS fell below ${lowFpsThreshold.toFixed(1)} FPS (${target} FPS cap) for ${slowRequired} windows`
        : `CPU submit p95 ${(sample.cpuSubmitP95Ms ?? 0).toFixed(1)}ms exceeded ${cpuHighThreshold.toFixed(1)}ms budget (${target} FPS cap) for ${slowRequired} windows`;
      return {
        state: { ...prev, tier: nextTier, slow: 0, fast: 0, cooldown: cooldownWindows },
        changed: true,
        transition: {
          at,
          from: prev.tier,
          to: nextTier,
          mode: prev.mode,
          reason,
          metrics: {
            submittedFps: Number(sample.submittedFps.toFixed(1)),
            targetFps: target,
            cpuSubmitP95Ms:
              sample.cpuSubmitP95Ms !== undefined
                ? Number(sample.cpuSubmitP95Ms.toFixed(2))
                : undefined,
          },
        },
        ignoredReason: null,
      };
    }
    return {
      state: { ...prev, slow: nextSlow, fast: 0 },
      changed: false,
      transition: null,
      ignoredReason: null,
    };
  }

  const cpuHasHeadroom =
    sample.cpuSubmitP95Ms === undefined || sample.cpuSubmitP95Ms <= cpuLowThreshold;

  if (sample.submittedFps >= highFpsThreshold && cpuHasHeadroom) {
    const nextFast = prev.fast + 1;
    if (nextFast >= fastRequired && tierIdx < maxAutoIdx) {
      const nextTier = TIER_ORDER[tierIdx + 1];
      const reason = `Sustained ${sample.submittedFps.toFixed(1)} FPS (≥${highFpsThreshold.toFixed(1)} FPS at ${target} FPS cap) with low CPU submit time for ${fastRequired} windows`;
      return {
        state: { ...prev, tier: nextTier, slow: 0, fast: 0, cooldown: cooldownWindows },
        changed: true,
        transition: {
          at,
          from: prev.tier,
          to: nextTier,
          mode: prev.mode,
          reason,
          metrics: {
            submittedFps: Number(sample.submittedFps.toFixed(1)),
            targetFps: target,
            cpuSubmitP95Ms:
              sample.cpuSubmitP95Ms !== undefined
                ? Number(sample.cpuSubmitP95Ms.toFixed(2))
                : undefined,
          },
        },
        ignoredReason: null,
      };
    }
    return {
      state: { ...prev, slow: 0, fast: nextFast },
      changed: false,
      transition: null,
      ignoredReason: null,
    };
  }

  return {
    state: { ...prev, slow: 0, fast: 0 },
    changed: false,
    transition: null,
    ignoredReason: null,
  };
}
