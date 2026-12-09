import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  GitBranch,
  Layers,
  Play,
  Send,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import {
  advanceLaneStatus,
  AGENT_RUNTIME_SPECS,
  AgentLaneStatus,
  AgentRuntimeId,
  filterAgentLanes,
  getAgentRuntimeSpec,
  INITIAL_PARALLEL_LANES,
  launchParallelAgentTask,
  MULTI_AGENT_UI_COPY,
  ParallelAgentLane,
} from '../utils/agentRuntimes';

export function MultiAgentParitySection() {
  const { locale, formatBrandText, localizeBrandData } = usePreferences();
  const ui = localizeBrandData(MULTI_AGENT_UI_COPY[locale]);

  const [selectedRuntimes, setSelectedRuntimes] = useState<AgentRuntimeId[]>([
    'codex',
    'claude-code',
    'opencode',
  ]);
  const [promptInput, setPromptInput] = useState('');
  const [promptError, setPromptError] = useState<string | null>(null);
  const [lanes, setLanes] = useState<ParallelAgentLane[]>(INITIAL_PARALLEL_LANES);
  const [laneFilter, setLaneFilter] = useState<'all' | AgentLaneStatus>('all');
  const [activeLaneId, setActiveLaneId] = useState<string>(INITIAL_PARALLEL_LANES[0].id);
  const [inspectorTab, setInspectorTab] = useState<'trace' | 'diff'>('trace');

  const [activeParityRuntime, setActiveParityRuntime] = useState<AgentRuntimeId>('codex');
  const [copiedCli, setCopiedCli] = useState(false);

  const filteredLanes = filterAgentLanes(lanes, laneFilter);
  const activeLane =
    filteredLanes.find((l) => l.id === activeLaneId) ?? filteredLanes[0] ?? lanes[0];

  const paritySpec = getAgentRuntimeSpec(activeParityRuntime);
  const parityCopy = localizeBrandData(paritySpec.localized[locale]);
  const dropInCli = formatBrandText(paritySpec.cliCommand);

  const toggleRuntimeSelection = (runtimeId: AgentRuntimeId) => {
    setPromptError(null);
    setSelectedRuntimes((prev) =>
      prev.includes(runtimeId) ? prev.filter((id) => id !== runtimeId) : [...prev, runtimeId],
    );
  };

  const handleDispatchParallel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim() || selectedRuntimes.length === 0) {
      setPromptError(ui.dispatchError);
      return;
    }
    setPromptError(null);
    const updated = launchParallelAgentTask(lanes, promptInput, selectedRuntimes, undefined, locale);
    setLanes(updated);
    setLaneFilter('all');
    if (updated[0]) {
      setActiveLaneId(updated[0].id);
    }
    setPromptInput('');
  };

  const handleFilterChange = (nextFilter: 'all' | AgentLaneStatus) => {
    setLaneFilter(nextFilter);
    const nextList = filterAgentLanes(lanes, nextFilter);
    if (nextList.length > 0 && !nextList.some((l) => l.id === activeLaneId)) {
      setActiveLaneId(nextList[0].id);
    }
  };

  const handleAdvanceLane = (laneId: string) => {
    setLanes((prev) => advanceLaneStatus(prev, laneId));
  };

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(dropInCli);
    } catch {
      // Clipboard API fallback
    }
    setCopiedCli(true);
    window.setTimeout(() => setCopiedCli(false), 1600);
  };

  return (
    <section
      id="multi-agent"
      data-testid="multi-agent-parity-section"
      className="scroll-mt-16 py-16 sm:py-24 bg-white dark:bg-[#060D1A] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        {/* Section Heading */}
        <div className="max-w-3xl mb-12 sm:mb-14">
          <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
            {ui.kicker}
          </p>
          <h2
            className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            {ui.headline}
          </h2>
          <p className="text-base sm:text-[17px] leading-[1.6] text-[#4B6488] dark:text-[#93ACD3]">
            {ui.subhead}
          </p>
        </div>

        {/* Asymmetric 12-Col Bento: Left Parallel Swarm Console + Right Protocol Alignment Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel: Multi-Agent Parallel Execution Console */}
          <div className="lg:col-span-7 min-w-0 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Header */}
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>{ui.orchestratorTitle}</span>
                </div>
                <p className="text-sm text-[#4B6488] dark:text-[#93ACD3]">
                  {ui.orchestratorSubtitle}
                </p>
              </div>

              {/* Runtime Selector + Dispatch Form */}
              <form
                onSubmit={handleDispatchParallel}
                className="rounded-xl bg-white dark:bg-[#132445] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#0B1B36] dark:text-white">
                    {ui.selectRuntimesLabel}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ui.presets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPromptError(null);
                          setPromptInput(preset.prompt);
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F3F7FF] dark:bg-[#0D192E] text-[#2563EB] dark:text-[#7DD3FC] hover:bg-[#E4EEFE] dark:hover:bg-[#193059] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Multi-Select Runtime Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {AGENT_RUNTIME_SPECS.map((spec) => {
                    const active = selectedRuntimes.includes(spec.id);
                    const displayLabel = formatBrandText(spec.shortName);
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        data-testid={`multi-agent-select-${spec.id}`}
                        aria-pressed={active}
                        onClick={() => toggleRuntimeSelection(spec.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#F3F7FF] dark:bg-[#0D192E] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        <span>{displayLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Shared Task Input + Dispatch CTA */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="multi-agent-prompt-input" className="sr-only">
                    {ui.promptLabel}
                  </label>
                  <input
                    id="multi-agent-prompt-input"
                    data-testid="multi-agent-prompt-input"
                    type="text"
                    value={promptInput}
                    onChange={(e) => {
                      setPromptInput(e.target.value);
                      if (promptError) setPromptError(null);
                    }}
                    placeholder={ui.promptPlaceholder}
                    className="flex-1 rounded-xl bg-[#F3F7FF] dark:bg-[#0D192E] px-3.5 py-2.5 text-xs sm:text-[13px] text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                  />
                  <button
                    type="submit"
                    data-testid="multi-agent-dispatch-btn"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>{ui.dispatchBtn}</span>
                  </button>
                </div>

                {promptError && (
                  <p
                    role="alert"
                    data-testid="multi-agent-error"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {promptError}
                  </p>
                )}
              </form>

              {/* Lane Filter Bar + Lane List */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E4EEFE] dark:bg-[#122241] max-w-full">
                    {(
                      [
                        { id: 'all', label: ui.filterAll },
                        { id: 'running', label: ui.filterRunning },
                        { id: 'review_ready', label: ui.filterReview },
                        { id: 'merged', label: ui.filterMerged },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleFilterChange(tab.id)}
                        aria-pressed={laneFilter === tab.id}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          laneFilter === tab.id
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <span className="text-xs font-mono tabular-nums text-[#4B6488] dark:text-[#93ACD3]">
                    {filteredLanes.length} {ui.worktreesUnit}
                  </span>
                </div>

                {/* Worktree Lanes Grid */}
                <div className="space-y-2 max-h-[280px] lg:max-h-[330px] xl:max-h-[380px] 2xl:max-h-[420px] overflow-y-auto codex-scroll pr-1">
                  {filteredLanes.map((lane) => {
                    const spec = getAgentRuntimeSpec(lane.runtimeId);
                    const isSelected = activeLane?.id === lane.id;
                    return (
                      <button
                        key={lane.id}
                        type="button"
                        data-testid={`multi-agent-lane-${lane.runtimeId}`}
                        onClick={() => setActiveLaneId(lane.id)}
                        aria-pressed={isSelected}
                        className={`w-full text-left rounded-xl p-3.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white dark:bg-[#132445] hover:bg-[#E6EFFD] dark:hover:bg-[#193059]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2 text-xs min-w-0">
                            <span className="font-semibold">
                              {formatBrandText(spec.shortName)}
                            </span>
                            <span
                              aria-hidden="true"
                              className={isSelected ? 'text-white/60' : 'text-[#7A91B5]'}
                            >
                              ·
                            </span>
                            <span
                              className={`font-mono text-[11px] truncate ${
                                isSelected ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                              }`}
                            >
                              {lane.worktree} / {lane.configLoaded}
                            </span>
                          </div>
                          <span
                            className={`text-[11px] font-medium tabular-nums shrink-0 ${
                              isSelected
                                ? 'text-white'
                                : lane.status === 'merged'
                                ? 'text-[#0284C7] dark:text-[#38BDF8]'
                                : lane.status === 'review_ready'
                                ? 'text-[#2563EB] dark:text-[#60A5FA]'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {ui.statusLabels[lane.status]} ·{' '}
                            {lane.duration === 'Running' ? ui.runningLiveLabel : lane.duration}
                          </span>
                        </div>
                        <p
                          className={`text-xs sm:text-[13px] font-medium leading-snug line-clamp-1 ${
                            isSelected ? 'text-white' : 'text-[#0B1B36] dark:text-white'
                          }`}
                        >
                          {lane.outputSummary[locale]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Lane Trace / Diff Inspector */}
            {activeLane && (
              <div
                data-testid="multi-agent-inspector"
                className="min-w-0 rounded-xl bg-[#0B1220] text-[#E2ECFF] ring-1 ring-white/[0.08] shadow-[0_14px_34px_-16px_rgba(2,6,17,0.65)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 text-xs">
                    <GitBranch className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <span className="font-mono text-[#7DD3FC] truncate">{activeLane.branch}</span>
                    <span aria-hidden="true" className="text-[#5C7399]">
                      ·
                    </span>
                    <span className="font-mono text-[#93ACD3] tabular-nums shrink-0">
                      +{activeLane.additions} / -{activeLane.deletions}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 max-w-full">
                    <div className="inline-flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-[#16233B] max-w-full">
                      <button
                        type="button"
                        onClick={() => setInspectorTab('trace')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                          inspectorTab === 'trace'
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#93ACD3] hover:text-white'
                        }`}
                      >
                        {ui.inspectTraceHeading}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectorTab('diff')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                          inspectorTab === 'diff'
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#93ACD3] hover:text-white'
                        }`}
                      >
                        {ui.inspectDiffHeading}
                      </button>
                    </div>

                    {activeLane.status !== 'merged' ? (
                      <button
                        type="button"
                        data-testid="multi-agent-advance-btn"
                        onClick={() => handleAdvanceLane(activeLane.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap"
                      >
                        {activeLane.status === 'running' ? (
                          <>
                            <Play className="w-3 h-3 shrink-0" />
                            <span>{ui.actionAdvanceToReview}</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>{ui.actionApproveMerge}</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#38BDF8] whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{ui.actionMergedDone}</span>
                      </span>
                    )}
                  </div>
                </div>

                {inspectorTab === 'trace' ? (
                  <div className="space-y-1.5 font-mono text-[11px]">
                    {activeLane.traceSteps.map((step) => (
                      <div
                        key={step.phase}
                        className="rounded-lg bg-[#111C33] px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                      >
                        <span className="text-[#7DD3FC] shrink-0">
                          {step.localizedPhase?.[locale] ?? step.phase}
                        </span>
                        <span className="text-[#CBD5E1] truncate flex-1">{step.command}</span>
                        <span className="text-[#8FB0DF] text-[10.5px] shrink-0">
                          {step.localizedResult?.[locale] ?? step.result}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg bg-[#111C33] p-3 font-mono text-[11px] space-y-1 overflow-x-auto">
                    <div className="flex items-center gap-1.5 text-[#93ACD3] pb-1">
                      <FileCode2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                      <span>{activeLane.diffPreview.file}</span>
                    </div>
                    {activeLane.diffPreview.lines.map((line, i) => (
                      <div
                        key={i}
                        className={`px-2 py-0.5 rounded-sm whitespace-pre ${
                          line.type === 'add'
                            ? 'bg-[#0EA5E9]/15 text-[#BAE6FD]'
                            : line.type === 'remove'
                            ? 'bg-rose-500/15 text-rose-200'
                            : 'text-[#CBD5E1]'
                        }`}
                      >
                        {line.type === 'add' ? '+ ' : line.type === 'remove' ? '- ' : '  '}
                        {line.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Panel: Codex / Claude Code / OpenCode Protocol Parity Matrix */}
          <div className="lg:col-span-5 min-w-0 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{ui.parityTitle}</span>
                </div>
                <p className="text-sm text-[#4B6488] dark:text-[#93ACD3]">
                  {ui.paritySubtitle}
                </p>
              </div>

              {/* Runtime Parity Switcher Tabs */}
              <div
                role="tablist"
                aria-label={ui.parityTitle}
                className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E4EEFE] dark:bg-[#122241]"
              >
                {AGENT_RUNTIME_SPECS.map((spec) => {
                  const active = activeParityRuntime === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-testid={`parity-tab-${spec.id}`}
                      onClick={() => setActiveParityRuntime(spec.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                      }`}
                    >
                      {formatBrandText(spec.shortName)}
                    </button>
                  );
                })}
              </div>

              {/* Active Runtime Summary & Drop-in CLI */}
              <div className="rounded-xl bg-white dark:bg-[#132445] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1B36] dark:text-white">
                      {parityCopy.name}
                    </h3>
                    <p className="text-xs text-[#2563EB] dark:text-[#38BDF8] mt-0.5">
                      {parityCopy.tagline}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] whitespace-nowrap shrink-0">
                    {ui.parityBadgeLabel}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3]">
                  {parityCopy.description}
                </p>

                {/* Auto-discovered config files (unboxed clean metadata) */}
                <div className="text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                  <span className="font-medium text-[#0B1B36] dark:text-white">
                    {ui.configFilesLabel}:
                  </span>{' '}
                  <span className="font-mono text-[#1D4ED8] dark:text-[#7DD3FC]">
                    {paritySpec.configFiles.join(' · ')}
                  </span>
                </div>

                {/* Drop-in CLI block */}
                <div className="rounded-xl bg-[#0B1220] text-[#E2ECFF] px-3 py-2.5 flex items-center justify-between gap-2 font-mono text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <Terminal className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <span className="truncate">{dropInCli}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCli}
                    aria-label={ui.dropInCliLabel}
                    className="inline-flex items-center gap-1 text-[#93ACD3] hover:text-white cursor-pointer shrink-0"
                  >
                    {copiedCli ? (
                      <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* 6-Dimension Capability Alignment Matrix */}
              <dl className="space-y-2">
                {ui.alignmentAxes.map((axis) => (
                  <div
                    key={axis.key}
                    className="rounded-xl bg-white dark:bg-[#132445] ring-1 ring-[#0B1B36]/[0.05] dark:ring-white/[0.06] px-3.5 py-2.5 flex flex-col gap-0.5"
                  >
                    <dt className="text-[11px] font-medium text-[#2563EB] dark:text-[#38BDF8]">
                      {axis.label}
                    </dt>
                    <dd className="text-xs text-[#0B1B36] dark:text-[#E2ECFF] leading-snug">
                      {parityCopy.capabilities[axis.key]}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
