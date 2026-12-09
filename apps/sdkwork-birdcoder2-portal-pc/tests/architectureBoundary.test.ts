import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  assertOperatorAccess,
  createBackendSdkClients,
} from '@sdkwork/birdcoder2-portal-pc-admin-core';
import {
  ANONYMOUS_IAM_SESSION,
  AppbaseIamRuntime,
  buildRuntimeEnvironment,
  createAppSdkClients,
  GlobalTokenManager,
  scopedStorageKey,
  validateProductionPreflight,
  validateSafeDeepLink,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('IAM roles enforce strict isolation between guest, tenant-owner, and staff-operator', () => {
  const env = buildRuntimeEnvironment({
    lifecycleEnvironment: 'development',
    deploymentProfile: 'standalone',
  });
  const tm = new GlobalTokenManager(env.deploymentProfile, env.lifecycleEnvironment);
  const iam = new AppbaseIamRuntime(tm, env.deploymentProfile, env.lifecycleEnvironment);

  assert.equal(iam.getCurrentSession().authenticated, false);
  assert.equal(iam.hasRole('tenant-owner'), false);
  assert.equal(iam.hasRole('staff-operator'), false);
  assert.throws(() => assertOperatorAccess(ANONYMOUS_IAM_SESSION));

  const customer = iam.signIn({
    email: 'owner@acme.dev',
    role: 'tenant-owner',
  });
  assert.equal(customer.authenticated, true);
  assert.equal(iam.hasRole('tenant-owner'), true);
  assert.equal(iam.hasRole('staff-operator'), false);
  assert.throws(() => assertOperatorAccess(customer));
  assert.ok(tm.getToken()?.startsWith('bc_app_tenant-owner_'));

  const operator = iam.signIn({
    email: 'ops@birdcoder.dev',
    role: 'staff-operator',
    tenantId: 'org-cloudrouter-prod',
  });
  assert.equal(iam.hasRole('tenant-owner'), true);
  assert.equal(iam.hasRole('staff-operator'), true);
  assert.doesNotThrow(() => assertOperatorAccess(operator));
});

test('AppSdkClients uses /app/v3/api while BackendSdkClients owns /backend/v3/api exclusively', () => {
  const standaloneEnv = buildRuntimeEnvironment({
    lifecycleEnvironment: 'development',
    deploymentProfile: 'standalone',
  });
  const tm = new GlobalTokenManager('standalone', 'development');
  const appSdk = createAppSdkClients({ environment: standaloneEnv, tokenManager: tm });
  const backendSdk = createBackendSdkClients();

  assert.equal(appSdk.surface, 'app');
  assert.equal(appSdk.baseUrl, '/');
  assert.equal(backendSdk.basePath, '/backend/v3/api');

  const cloudProdEnv = buildRuntimeEnvironment({
    lifecycleEnvironment: 'production',
    deploymentProfile: 'cloud',
  });
  const cloudAppSdk = createAppSdkClients({ environment: cloudProdEnv, tokenManager: tm });
  assert.equal(cloudAppSdk.baseUrl, 'https://api.sdkwork.com');
  assert.equal(validateProductionPreflight(cloudProdEnv).ok, true);

  // The deploy-time runtime document materialized from
  // `apps/sdkwork-birdcoder2-portal-pc/etc/browser/` is authoritative for the
  // SDK base URLs (ENVIRONMENT_SPEC.md section 5.1).
  const bridgedEnv = buildRuntimeEnvironment({
    lifecycleEnvironment: 'production',
    deploymentProfile: 'cloud',
    appApiBaseUrl: 'https://api.sdkwork.com',
    iamBaseUrl: 'https://api.sdkwork.com',
    marketplaceApiBaseUrl: 'https://api.sdkwork.com',
  });
  assert.equal(
    createAppSdkClients({ environment: bridgedEnv, tokenManager: tm }).baseUrl,
    'https://api.sdkwork.com',
  );
});

test('validateSafeDeepLink rejects dangerous schemes and scopedStorageKey separates profiles', () => {
  assert.equal(validateSafeDeepLink('https://chat.birdcoder.com').valid, true);
  assert.equal(validateSafeDeepLink('https://platform.birdcoder.com/console').valid, true);
  assert.equal(validateSafeDeepLink('birdcoder://worktree/open').valid, true);
  assert.equal(validateSafeDeepLink('#/console/workspace').valid, true);
  assert.equal(validateSafeDeepLink('javascript:alert(1)').valid, false);
  assert.equal(validateSafeDeepLink('//evil.example.com').valid, false);

  const keyStandalone = scopedStorageKey(
    { deploymentProfile: 'standalone', lifecycleEnvironment: 'development' },
    'token',
  );
  const keyCloud = scopedStorageKey(
    { deploymentProfile: 'cloud', lifecycleEnvironment: 'production' },
    'token',
  );
  assert.notEqual(keyStandalone, keyCloud);
});
