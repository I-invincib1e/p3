export type WebGPUDeviceLostReason = 'destroyed' | 'unknown' | string;

export type WebGPURecoveryDecision =
  | { action: 'ignore' }
  | { action: 'retry-webgpu'; delayMs: number; attempt: number }
  | { action: 'fallback-webgl' };

export type WebGLContextState = 'active' | 'lost' | 'failed';

export type RecoveryPolicyOptions = {
  maxWebGPURetries?: number;
  baseRetryDelayMs?: number;
};

export type RecoveryPolicy = {
  onWebGPUDeviceLost: (reason?: WebGPUDeviceLostReason) => WebGPURecoveryDecision;
  onWebGPUReady: () => void;
  onWebGLContextLost: () => void;
  onWebGLContextRestored: (restoredOk: boolean) => WebGLContextState;
  getState: () => {
    webgpuRetries: number;
    webgpuDisabled: boolean;
    webglState: WebGLContextState;
    webglLossCount: number;
  };
};

/**
 * Pure GPU recovery state machine for WebGPU device loss and WebGL context loss.
 * Distinguishes intentional teardown (`reason === 'destroyed'`) from unexpected GPU
 * driver resets, bounds WebGPU retry attempts, and transitions cleanly to WebGL fallback.
 */
export function createRecoveryPolicy(opts: RecoveryPolicyOptions = {}): RecoveryPolicy {
  const maxWebGPURetries = Math.max(0, opts.maxWebGPURetries ?? 1);
  const baseRetryDelayMs = Math.max(0, opts.baseRetryDelayMs ?? 150);

  let webgpuRetries = 0;
  let webgpuDisabled = false;
  let webglState: WebGLContextState = 'active';
  let webglLossCount = 0;

  return {
    onWebGPUDeviceLost(reason = 'unknown') {
      // Intentional device.destroy() on unmount/reconfigure should never trigger recovery
      if (reason === 'destroyed') {
        return { action: 'ignore' };
      }
      if (webgpuDisabled || webgpuRetries >= maxWebGPURetries) {
        webgpuDisabled = true;
        return { action: 'fallback-webgl' };
      }
      webgpuRetries += 1;
      return {
        action: 'retry-webgpu',
        delayMs: baseRetryDelayMs * webgpuRetries,
        attempt: webgpuRetries,
      };
    },

    onWebGPUReady() {
      webgpuDisabled = false;
    },

    onWebGLContextLost() {
      webglState = 'lost';
      webglLossCount += 1;
    },

    onWebGLContextRestored(restoredOk: boolean) {
      webglState = restoredOk ? 'active' : 'failed';
      return webglState;
    },

    getState() {
      return {
        webgpuRetries,
        webgpuDisabled,
        webglState,
        webglLossCount,
      };
    },
  };
}
