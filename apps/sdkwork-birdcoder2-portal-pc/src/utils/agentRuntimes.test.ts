import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceLaneStatus,
  AGENT_RUNTIME_SPECS,
  filterAgentLanes,
  getAgentRuntimeSpec,
  INITIAL_PARALLEL_LANES,
  launchParallelAgentTask,
  MULTI_AGENT_UI_COPY,
} from './agentRuntimes';

test('agent runtime specs cover Birdcoder, Codex, Claude Code, OpenCode, and A2A across all locales', () => {
  const expectedIds = ['birdcoder', 'codex', 'claude-code', 'opencode', 'custom-a2a'] as const;
  assert.deepEqual(
    AGENT_RUNTIME_SPECS.map((s) => s.id),
    expectedIds,
  );

  for (const spec of AGENT_RUNTIME_SPECS) {
    assert.ok(spec.configFiles.length > 0);
    assert.ok(spec.cliCommand.length > 0);
    for (const locale of ['zh-CN', 'en', 'ja', 'es'] as const) {
      const copy = spec.localized[locale];
      assert.ok(copy.name.length > 0);
      assert.ok(copy.tagline.length > 0);
      assert.equal(copy.alignmentHighlights.length, 3);
      assert.ok(copy.capabilities.contextMemory.length > 0);
      assert.ok(copy.capabilities.sandboxApproval.length > 0);
      assert.ok(copy.capabilities.mcpAndHooks.length > 0);
      assert.ok(copy.capabilities.headlessCi.length > 0);
      assert.ok(copy.capabilities.subagentSwarm.length > 0);
      assert.ok(copy.capabilities.modelRouting.length > 0);
    }
  }

  for (const locale of ['zh-CN', 'en', 'ja', 'es'] as const) {
    assert.equal(MULTI_AGENT_UI_COPY[locale].alignmentAxes.length, 6);
    assert.ok(MULTI_AGENT_UI_COPY[locale].presets.length >= 2);
  }
});

test('Codex, Claude Code, and OpenCode specs carry native memory files and drop-in flags', () => {
  const codex = getAgentRuntimeSpec('codex');
  assert.ok(codex.configFiles.includes('AGENTS.md'));
  assert.ok(codex.cliCommand.includes('--runtime codex'));

  const claude = getAgentRuntimeSpec('claude-code');
  assert.ok(claude.configFiles.includes('CLAUDE.md'));
  assert.ok(claude.cliCommand.includes('--runtime claude'));

  const opencode = getAgentRuntimeSpec('opencode');
  assert.ok(opencode.configFiles.includes('opencode.json'));
  assert.ok(opencode.cliCommand.includes('--runtime opencode'));
});

test('launchParallelAgentTask dispatches concurrent worktree lanes and rejects empty prompts', () => {
  const unchangedEmpty = launchParallelAgentTask(
    INITIAL_PARALLEL_LANES,
    '   ',
    ['codex', 'claude-code'],
  );
  assert.equal(unchangedEmpty.length, INITIAL_PARALLEL_LANES.length);

  const unchangedNoRuntime = launchParallelAgentTask(
    INITIAL_PARALLEL_LANES,
    'Audit auth tokens',
    [],
  );
  assert.equal(unchangedNoRuntime.length, INITIAL_PARALLEL_LANES.length);

  const launched = launchParallelAgentTask(
    INITIAL_PARALLEL_LANES,
    'Verify S256 PKCE flow and LSP schema',
    ['codex', 'claude-code', 'opencode', 'codex'],
  );

  // Deduplicates runtimeIds so 3 new lanes are prepended
  assert.equal(launched.length, INITIAL_PARALLEL_LANES.length + 3);
  assert.deepEqual(
    launched.slice(0, 3).map((lane) => lane.runtimeId),
    ['codex', 'claude-code', 'opencode'],
  );
  assert.ok(launched[0].worktree.startsWith('wt-codex-'));
  assert.ok(launched[1].worktree.startsWith('wt-claudecode-'));
  assert.ok(launched[2].worktree.startsWith('wt-opencode-'));
});

test('filterAgentLanes and advanceLaneStatus transition lane states cleanly', () => {
  const runningOnly = filterAgentLanes(INITIAL_PARALLEL_LANES, 'running');
  assert.ok(runningOnly.every((l) => l.status === 'running'));
  assert.ok(runningOnly.length >= 1);

  const targetId = runningOnly[0].id;
  const toReview = advanceLaneStatus(INITIAL_PARALLEL_LANES, targetId);
  const updatedReview = toReview.find((l) => l.id === targetId)!;
  assert.equal(updatedReview.status, 'review_ready');
  assert.notEqual(updatedReview.duration, 'Running');

  const toMerged = advanceLaneStatus(toReview, targetId);
  const updatedMerged = toMerged.find((l) => l.id === targetId)!;
  assert.equal(updatedMerged.status, 'merged');
});

test('MULTI_AGENT_UI_COPY and launchParallelAgentTask localize trace steps and counters across all 4 locales', () => {
  for (const locale of ['zh-CN', 'en', 'ja', 'es'] as const) {
    assert.equal(MULTI_AGENT_UI_COPY[locale].alignmentAxes.length, 6);
    assert.ok(MULTI_AGENT_UI_COPY[locale].presets.length >= 2);
    assert.ok(MULTI_AGENT_UI_COPY[locale].worktreesUnit.length > 0);
    assert.ok(MULTI_AGENT_UI_COPY[locale].runningLiveLabel.length > 0);

    const localizedLanes = launchParallelAgentTask(
      INITIAL_PARALLEL_LANES,
      'Verify multi-agent parity check',
      ['codex'],
      'birdcoder/cloud-platform',
      locale,
    );
    assert.ok(localizedLanes[0].traceSteps.length >= 2);
    assert.ok(localizedLanes[0].traceSteps.every((s) => !!s.localizedPhase?.[locale] && !!s.localizedResult?.[locale]));
    assert.equal(localizedLanes[0].traceSteps[0].phase, localizedLanes[0].traceSteps[0].localizedPhase?.[locale]);
  }
});

