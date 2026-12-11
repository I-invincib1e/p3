import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecoveryPolicy } from './contextRecovery';

test('ignores intentional WebGPU device destruction', () => {
  const policy = createRecoveryPolicy({ maxWebGPURetries: 1, baseRetryDelayMs: 150 });
  const decision = policy.onWebGPUDeviceLost('destroyed');
  assert.deepEqual(decision, { action: 'ignore' });
  assert.equal(policy.getState().webgpuRetries, 0);
  assert.equal(policy.getState().webgpuDisabled, false);
});

test('retries WebGPU once on unexpected loss then falls back permanently to WebGL', () => {
  const policy = createRecoveryPolicy({ maxWebGPURetries: 1, baseRetryDelayMs: 150 });

  const first = policy.onWebGPUDeviceLost('unknown');
  assert.deepEqual(first, { action: 'retry-webgpu', delayMs: 150, attempt: 1 });
  assert.equal(policy.getState().webgpuDisabled, false);

  const second = policy.onWebGPUDeviceLost('unknown');
  assert.deepEqual(second, { action: 'fallback-webgl' });
  assert.equal(policy.getState().webgpuDisabled, true);

  const third = policy.onWebGPUDeviceLost('unknown');
  assert.deepEqual(third, { action: 'fallback-webgl' });
});

test('tracks WebGL context loss and restoration state transitions', () => {
  const policy = createRecoveryPolicy();
  assert.equal(policy.getState().webglState, 'active');

  policy.onWebGLContextLost();
  assert.equal(policy.getState().webglState, 'lost');
  assert.equal(policy.getState().webglLossCount, 1);

  assert.equal(policy.onWebGLContextRestored(true), 'active');
  assert.equal(policy.getState().webglState, 'active');

  policy.onWebGLContextLost();
  assert.equal(policy.onWebGLContextRestored(false), 'failed');
  assert.equal(policy.getState().webglLossCount, 2);
});
