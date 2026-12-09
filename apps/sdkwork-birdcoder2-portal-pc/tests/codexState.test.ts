import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  advanceWorkflowStep,
  APP_STORE_ITEMS,
  buildScaffoldCommand,
  createBirdcoderTask,
  filterAppStoreItems,
  filterThreadsByStatus,
  getBenchmarkScoresForEffort,
  getInstallSnippet,
  getScaffoldFileTree,
  INITIAL_THREADS,
  sanitizeProjectName,
  shouldShowBackToTop,
  updateThreadStatus,
  validateEnterpriseInquiry,
} from '@sdkwork/birdcoder2-portal-pc-core';
import { IDE_VISUAL_COPY } from '@sdkwork/birdcoder2-portal-pc-workbench';

test('createBirdcoderTask generates a valid isolated worktree task', () => {
  const created = createBirdcoderTask(
    INITIAL_THREADS,
    'Add rate limiting to public search endpoint'
  );
  assert.equal(created.worktree, 'worktree-05');
  assert.equal(created.status, 'review_ready');
  assert.ok(created.branch.startsWith('birdcoder/add-rate-limiting'));
  assert.equal(created.files.length, 1);
});

test('updateThreadStatus marks target thread as merged without mutating others', () => {
  const updated = updateThreadStatus(INITIAL_THREADS, 'stripe-webhook-retry', 'merged');
  const target = updated.find((t) => t.id === 'stripe-webhook-retry');
  const other = updated.find((t) => t.id === 'auth-session-migration');
  assert.equal(target?.status, 'merged');
  assert.equal(other?.status, 'running');
});

test('filterThreadsByStatus filters accurately', () => {
  const reviewReady = filterThreadsByStatus(INITIAL_THREADS, 'review_ready');
  assert.equal(reviewReady.length, 2);
  assert.equal(filterThreadsByStatus(INITIAL_THREADS, 'all').length, INITIAL_THREADS.length);
});

test('getInstallSnippet returns expected Birdcoder CLI command per method', () => {
  assert.equal(getInstallSnippet('npm'), 'npm i -g @birdcoder/cli');
  assert.equal(getInstallSnippet('brew'), 'brew install --cask birdcoder');
});

test('getBenchmarkScoresForEffort computes positive delta over baseline', () => {
  const high = getBenchmarkScoresForEffort('high');
  assert.equal(high.length, 3);
  assert.equal(high[0].score, 77.2);
  assert.equal(high[0].delta, 23.2);
});

test('advanceWorkflowStep wraps smoothly around total steps', () => {
  assert.equal(advanceWorkflowStep(0, 3), 1);
  assert.equal(advanceWorkflowStep(2, 3), 0);
});

test('filterAppStoreItems filters by category and search query cleanly', () => {
  const mobileApps = filterAppStoreItems(APP_STORE_ITEMS, 'mobile', '');
  assert.equal(mobileApps.length, 2);
  const searched = filterAppStoreItems(APP_STORE_ITEMS, 'all', 'postgres');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'postgres-mcp');
});

test('buildScaffoldCommand and getScaffoldFileTree respond to template and modules', () => {
  assert.equal(sanitizeProjectName('My Mobile App!'), 'my-mobile-app');
  const cmd = buildScaffoldCommand('mobile-native', 'Shop Pocket', ['auth', 'mobile-sync']);
  assert.equal(
    cmd,
    'npx create-birdcoder shop-pocket --template mobile-native --modules auth,mobile-sync'
  );
  const files = getScaffoldFileTree('mobile-native', 'Shop Pocket', ['auth', 'postgres', 'ci']);
  assert.ok(files.some((f) => f.path === 'app/index.tsx'));
  assert.ok(files.some((f) => f.path === 'src/db/schema.ts'));
  assert.ok(files.some((f) => f.path === '.github/workflows/birdcoder-ci.yml'));
});

test('createBirdcoderTask records target surface and validateEnterpriseInquiry checks email', () => {
  const mobileTask = createBirdcoderTask(
    INITIAL_THREADS,
    'Add offline diff cache',
    'acme/mobile-ios',
    'Birdcoder Mobile'
  );
  assert.equal(mobileTask.surface, 'Birdcoder Mobile');
  assert.equal(mobileTask.repo, 'acme/mobile-ios');
  assert.equal(
    validateEnterpriseInquiry({ email: '', teamSize: '25-100', notes: '' }),
    'empty_email'
  );
  assert.equal(
    validateEnterpriseInquiry({ email: 'not-an-email', teamSize: '25-100', notes: '' }),
    'invalid_email'
  );
  assert.equal(
    validateEnterpriseInquiry({ email: 'eng@acme.com', teamSize: '100+', notes: 'SSO' }),
    'valid'
  );
});

test('shouldShowBackToTop shows only after Hero bottom passes header offset', () => {
  assert.equal(shouldShowBackToTop(820, 0), false);
  assert.equal(shouldShowBackToTop(120, 680), false);
  assert.equal(shouldShowBackToTop(80, 720), true);
  assert.equal(shouldShowBackToTop(-240, 1040), true);
  assert.equal(shouldShowBackToTop(null, 300), false);
  assert.equal(shouldShowBackToTop(null, 600), true);
});

test('createBirdcoderTask and updateThreadStatus localize timestamps, checks, and steps across all 4 locales', () => {
  for (const locale of ['en', 'zh-CN', 'ja', 'es'] as const) {
    const task = createBirdcoderTask(
      INITIAL_THREADS,
      'Audit tenant isolation guard',
      'acme/gateway',
      'Birdcoder CLI',
      locale,
    );
    assert.equal(task.steps.length, 3);
    assert.ok(task.updatedAt.length > 0);
    assert.ok(task.checksPassed.includes('/'));

    const updated = updateThreadStatus(INITIAL_THREADS, 'auth-session-migration', 'review_ready', locale);
    const transitioned = updated.find((t) => t.id === 'auth-session-migration');
    assert.equal(transitioned?.status, 'review_ready');
    assert.ok(transitioned?.checksPassed.includes('12 / 12'));
  }
});

test('IDE_VISUAL_COPY maintains identical 5-folder structure across all 4 locales', () => {
  const locales = ['en', 'zh-CN', 'ja', 'es'] as const;
  for (const locale of locales) {
    assert.equal(IDE_VISUAL_COPY[locale].folders.length, 5);
    assert.equal(IDE_VISUAL_COPY[locale].timeline.tasks.length, IDE_VISUAL_COPY.en.timeline.tasks.length);
  }
});
