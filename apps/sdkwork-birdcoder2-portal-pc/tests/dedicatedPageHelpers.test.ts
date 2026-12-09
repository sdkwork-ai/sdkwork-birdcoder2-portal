import assert from 'node:assert/strict';
import { test } from 'vitest';
import { createBackendSdkClients } from '@sdkwork/birdcoder2-portal-pc-admin-core';
import {
  API_MODEL_TIERS,
  buildRuntimeEnvironment,
  calculateApiEstimatedSpend,
  createAppSdkClients,
  GlobalTokenManager,
  loadQuickstartStepsFromStorage,
  saveQuickstartStepsToStorage,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('calculateApiEstimatedSpend differentiates model tiers, applies prompt cache discounts, and enforces lower bound', () => {
  assert.equal(API_MODEL_TIERS.length >= 4, true);

  const flashNoCache = calculateApiEstimatedSpend({
    monthlyTasks: 1000,
    cacheHitRate: 0,
    modelTierId: 'deepseek-v4-flash',
  });
  const sonnetNoCache = calculateApiEstimatedSpend({
    monthlyTasks: 1000,
    cacheHitRate: 0,
    modelTierId: 'claude-4-5-sonnet',
  });

  assert.equal(flashNoCache.uncachedUsd, 80);
  assert.equal(flashNoCache.cacheSavingsUsd, 0);
  assert.equal(flashNoCache.netMonthlyUsd, 80);
  assert.ok(sonnetNoCache.uncachedUsd > flashNoCache.uncachedUsd);
  assert.ok(sonnetNoCache.estimatedMonthlyTokensM > flashNoCache.estimatedMonthlyTokensM);

  const sonnetCached = calculateApiEstimatedSpend({
    monthlyTasks: 1000,
    cacheHitRate: 80,
    modelTierId: 'claude-4-5-sonnet',
  });
  assert.equal(sonnetCached.uncachedUsd, 160);
  assert.ok(sonnetCached.cacheSavingsUsd > 0);
  assert.equal(sonnetCached.uncachedUsd - sonnetCached.cacheSavingsUsd, sonnetCached.netMonthlyUsd);

  const floorEstimate = calculateApiEstimatedSpend({
    monthlyTasks: 1,
    cacheHitRate: 99,
    modelTierId: 'deepseek-v4-flash',
  });
  assert.equal(floorEstimate.netMonthlyUsd, 4);
});

test('quickstart checklist storage helpers safely fall back without window and round-trip when window.localStorage exists', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  try {
    delete (globalThis as { window?: unknown }).window;
    assert.deepEqual(loadQuickstartStepsFromStorage(), { install: true });
    saveQuickstartStepsToStorage({ install: true, auth: true });

    const store = new Map<string, string>();
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
    };

    saveQuickstartStepsToStorage({ install: true, auth: true, firstTask: false });
    assert.deepEqual(loadQuickstartStepsFromStorage(), {
      install: true,
      auth: true,
      firstTask: false,
    });
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  }
});

test('appSdkClients supports removeWorktree, one-time API key secret reveal, and enriched usage breakdowns', () => {
  const env = buildRuntimeEnvironment({
    lifecycleEnvironment: 'development',
    deploymentProfile: 'standalone',
  });
  const tm = new GlobalTokenManager(env.deploymentProfile, env.lifecycleEnvironment);
  const appSdk = createAppSdkClients({ environment: env, tokenManager: tm });

  const initialCount = appSdk.listWorktrees().length;
  const created = appSdk.createWorktree('acme/payments-service', 'claude-code');
  assert.equal(created.repo, 'acme/payments-service');
  assert.equal(appSdk.listWorktrees().length, initialCount + 1);

  const afterRemove = appSdk.removeWorktree(created.id);
  assert.equal(afterRemove.length, initialCount);
  assert.equal(afterRemove.some((w) => w.id === created.id), false);

  const generatedKey = appSdk.createApiKey('CI Smoke Runner', 'tasks:write');
  assert.ok(generatedKey.revealedSecret.startsWith('bc_live_'));
  assert.ok(!generatedKey.revealedSecret.includes('••••'));
  const storedRecord = appSdk.listApiKeys().find((k) => k.id === generatedKey.id);
  assert.ok(storedRecord);
  assert.ok(storedRecord.prefix.includes('••••'));

  const usage = appSdk.getUsageMetrics();
  assert.equal(usage.dailyRuns.length, 7);
  assert.equal(usage.runtimeBreakdown.length, 4);
  assert.ok(usage.monthlyRunsQuota > usage.monthlyRunsUsed);
});

test('backendSdkClients clamps tenant seat quotas, updates region clusters on probeHealth, and appends audit log entries', () => {
  const backendSdk = createBackendSdkClients();
  const healthBefore = backendSdk.getGatewayHealth();
  assert.equal(healthBefore.regionClusters.length >= 4, true);

  const probed = backendSdk.probeHealth();
  assert.equal(probed.regionClusters.length, healthBefore.regionClusters.length);

  const tenantsBefore = backendSdk.listManagedTenants();
  const acme = tenantsBefore.find((t) => t.id === 'tenant-acme');
  assert.ok(acme);

  const afterPlus = backendSdk.updateTenantSeats('tenant-acme', 10, 'ops@birdcoder.dev');
  assert.equal(afterPlus.find((t) => t.id === 'tenant-acme')?.seatsMax, acme.seatsMax + 10);

  const afterFloorClamp = backendSdk.updateTenantSeats('tenant-acme', -1000, 'ops@birdcoder.dev');
  assert.equal(afterFloorClamp.find((t) => t.id === 'tenant-acme')?.seatsMax, acme.seatsUsed);

  const afterCeilClamp = backendSdk.updateTenantSeats('tenant-acme', 5000, 'ops@birdcoder.dev');
  assert.equal(afterCeilClamp.find((t) => t.id === 'tenant-acme')?.seatsMax, 2000);

  const logs = backendSdk.listAuditLog();
  assert.ok(logs[0].action.startsWith('tenant.seats.adjusted'));
  assert.equal(logs[0].actor, 'ops@birdcoder.dev');
});
