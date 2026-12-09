import React, { useMemo, useState } from 'react';
import {
  Archive,
  BarChart3,
  Check,
  Copy,
  FolderGit2,
  KeyRound,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
} from 'lucide-react';
import { usePreferences, useRuntime } from '@sdkwork/birdcoder2-portal-pc-commons';
import { CONSOLE_TRANSLATIONS, loadConsoleSnapshot } from '@sdkwork/birdcoder2-portal-pc-console-core';
import { ConsoleLayout } from '@sdkwork/birdcoder2-portal-pc-console-shell';
import type { ApiKeyTokenRecord, ConsoleSubPage } from '@sdkwork/birdcoder2-portal-pc-core';

interface ConsolePageProps {
  activeSubPage: ConsoleSubPage;
  onSelectSubPage: (subPage: ConsoleSubPage) => void;
  onBackToApp: () => void;
}

export function ConsolePage({
  activeSubPage,
  onSelectSubPage,
  onBackToApp,
}: ConsolePageProps) {
  const { locale } = usePreferences();
  const { appSdk, hostAdapter, enqueueBackgroundJob } = useRuntime();
  const copy = CONSOLE_TRANSLATIONS[locale];

  const [snapshot, setSnapshot] = useState(() => loadConsoleSnapshot(appSdk));
  const [repoInput, setRepoInput] = useState('');
  const [runtimeChoice, setRuntimeChoice] = useState<'birdcoder' | 'codex' | 'claude-code' | 'opencode'>('birdcoder');
  const [worktreeError, setWorktreeError] = useState<string | null>(null);
  const [worktreeFilter, setWorktreeFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [worktreeSearch, setWorktreeSearch] = useState('');
  const [copiedBranchId, setCopiedBranchId] = useState<string | null>(null);

  const [keyName, setKeyName] = useState('');
  const [keyScope, setKeyScope] = useState<ApiKeyTokenRecord['scope']>('tasks:write');
  const [keyError, setKeyError] = useState<string | null>(null);
  const [keyFilter, setKeyFilter] = useState<'all' | 'active' | 'revoked'>('all');
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [revealedSecret, setRevealedSecret] = useState<{ id: string; secret: string } | null>(null);

  const syncSnapshot = () => {
    setSnapshot(loadConsoleSnapshot(appSdk));
  };

  const handleCreateWorktree = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = repoInput.trim();
    if (!cleaned) {
      setWorktreeError(copy.worktrees.emptyError);
      return;
    }
    setWorktreeError(null);
    const created = appSdk.createWorktree(cleaned, runtimeChoice);
    enqueueBackgroundJob(`Worktree ${created.repo} (${created.runtime})`, 'worktree');
    setRepoInput('');
    syncSnapshot();
  };

  const handleToggleSandbox = (id: string) => {
    appSdk.toggleSandbox(id);
    syncSnapshot();
  };

  const handleRemoveWorktree = (id: string) => {
    appSdk.removeWorktree(id);
    syncSnapshot();
  };

  const handleCopyBranch = async (id: string, branch: string) => {
    await hostAdapter.copyToClipboard(branch);
    setCopiedBranchId(id);
    window.setTimeout(() => setCopiedBranchId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleCreateKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keyName.trim();
    if (!cleaned) {
      setKeyError(copy.keys.emptyError);
      return;
    }
    setKeyError(null);
    const created = appSdk.createApiKey(cleaned, keyScope);
    setRevealedSecret({ id: created.id, secret: created.revealedSecret });
    setKeyName('');
    syncSnapshot();
  };

  const handleCopyKeyPrefix = async (id: string, value: string) => {
    await hostAdapter.copyToClipboard(value);
    setCopiedKeyId(id);
    window.setTimeout(() => setCopiedKeyId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleRevokeKey = (id: string) => {
    appSdk.revokeApiKey(id);
    if (revealedSecret?.id === id) {
      setRevealedSecret(null);
    }
    syncSnapshot();
  };

  const filteredWorktrees = useMemo(() => {
    const q = worktreeSearch.trim().toLowerCase();
    return snapshot.worktrees.filter((wt) => {
      if (worktreeFilter !== 'all' && wt.sandboxStatus !== worktreeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        wt.repo.toLowerCase().includes(q) ||
        wt.branch.toLowerCase().includes(q) ||
        wt.runtime.toLowerCase().includes(q)
      );
    });
  }, [snapshot.worktrees, worktreeFilter, worktreeSearch]);

  const filteredKeys = useMemo(() => {
    return snapshot.apiKeys.filter((item) => {
      if (keyFilter === 'active') return item.active;
      if (keyFilter === 'revoked') return !item.active;
      return true;
    });
  }, [keyFilter, snapshot.apiKeys]);

  const normalizedSdkBase = `${appSdk.baseUrl.replace(/\/+$/, '')}/app/v3/api`;
  const authSnippet = `curl -sS ${normalizedSdkBase}/tasks \\\n  -H "Authorization: Bearer ${
    revealedSecret?.secret ?? snapshot.apiKeys[0]?.prefix ?? 'bc_live_...'
  }" \\\n  -H "Content-Type: application/json" \\\n  -d '{"repo":"sdkwork/api-gateway","prompt":"Run concurrency suite"}'`;

  const quotaPct =
    snapshot.usage.monthlyRunsQuota > 0
      ? Math.min(
          100,
          Math.round((snapshot.usage.monthlyRunsUsed / snapshot.usage.monthlyRunsQuota) * 100),
        )
      : 0;
  const maxDailyRuns = Math.max(
    1,
    ...snapshot.usage.dailyRuns.map((pt) => pt.runs),
  );

  return (
    <ConsoleLayout
      activeSubPage={activeSubPage}
      onSelectSubPage={onSelectSubPage}
      onBackToApp={onBackToApp}
    >
      {activeSubPage === 'console/workspace' && (
        <div data-testid="console-view-workspace" className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
            <h1 className="text-lg font-semibold flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{copy.worktrees.heading}</span>
            </h1>

            <form onSubmit={handleCreateWorktree} noValidate className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <label className="sm:col-span-6 space-y-1">
                <span className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.worktrees.repoLabel}
                </span>
                <input
                  type="text"
                  data-testid="console-worktree-repo-input"
                  value={repoInput}
                  onChange={(e) => {
                    setRepoInput(e.target.value);
                    if (worktreeError) setWorktreeError(null);
                  }}
                  placeholder={copy.worktrees.repoPlaceholder}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#F3F7FF] dark:bg-[#122241] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </label>

              <label className="sm:col-span-3 space-y-1">
                <span className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.worktrees.runtimeLabel}
                </span>
                <select
                  data-testid="console-worktree-runtime-select"
                  value={runtimeChoice}
                  onChange={(e) => setRuntimeChoice(e.target.value as typeof runtimeChoice)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F3F7FF] dark:bg-[#122241] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] text-xs font-medium text-[#0B1B36] dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="birdcoder">Birdcoder Core</option>
                  <option value="claude-code">Claude Code</option>
                  <option value="codex">Codex</option>
                  <option value="opencode">OpenCode</option>
                </select>
              </label>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  data-testid="console-create-worktree"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{copy.worktrees.createBtn}</span>
                </button>
              </div>
            </form>

            {worktreeError && (
              <p role="alert" className="text-xs font-medium text-rose-500">
                {worktreeError}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] self-start">
              {(
                [
                  { id: 'all', label: copy.worktrees.filterAll },
                  { id: 'active', label: copy.worktrees.filterActive },
                  { id: 'paused', label: copy.worktrees.filterPaused },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setWorktreeFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    worktreeFilter === tab.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={worktreeSearch}
                onChange={(e) => setWorktreeSearch(e.target.value)}
                placeholder={copy.worktrees.searchPlaceholder}
                aria-label={copy.worktrees.searchPlaceholder}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
            </div>
          </div>

          {filteredWorktrees.length === 0 ? (
            <div
              data-testid="console-worktree-list"
              className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-8 text-center text-xs text-[#4B6488] dark:text-[#93ACD3]"
            >
              {copy.worktrees.emptyFiltered}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="console-worktree-list">
              {filteredWorktrees.map((wt) => {
                const active = wt.sandboxStatus === 'active';
                return (
                  <div
                    key={wt.id}
                    data-testid={`console-worktree-item-${wt.id}`}
                    className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{wt.repo}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <p className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] truncate">
                            {copy.worktrees.branchLabel}: {wt.branch}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleCopyBranch(wt.id, wt.branch)}
                            aria-label={`${copy.worktrees.copyBranchAria} ${wt.branch}`}
                            className="inline-flex items-center gap-1 text-[11px] text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer shrink-0"
                          >
                            {copiedBranchId === wt.id ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>{copy.worktrees.copiedBranch}</span>
                              </>
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                          active
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{active ? copy.worktrees.statusActive : copy.worktrees.statusPaused}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.06]">
                      <span className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8]">
                        {wt.runtime}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid={`toggle-worktree-${wt.id}`}
                          onClick={() => handleToggleSandbox(wt.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#EFF5FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{active ? copy.worktrees.togglePause : copy.worktrees.toggleResume}</span>
                        </button>
                        <button
                          type="button"
                          data-testid={`archive-worktree-${wt.id}`}
                          onClick={() => handleRemoveWorktree(wt.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          <span>{copy.worktrees.archiveBtn}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeSubPage === 'console/keys' && (
        <div data-testid="console-view-keys" className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
            <h1 className="text-lg font-semibold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{copy.keys.heading}</span>
            </h1>

            <form onSubmit={handleCreateKey} noValidate className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <label className="sm:col-span-6 space-y-1">
                <span className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.keys.nameLabel}
                </span>
                <input
                  type="text"
                  data-testid="console-key-name-input"
                  value={keyName}
                  onChange={(e) => {
                    setKeyName(e.target.value);
                    if (keyError) setKeyError(null);
                  }}
                  placeholder={copy.keys.namePlaceholder}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#F3F7FF] dark:bg-[#122241] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                />
              </label>

              <label className="sm:col-span-3 space-y-1">
                <span className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
                  {copy.keys.scopeLabel}
                </span>
                <select
                  data-testid="console-key-scope-select"
                  value={keyScope}
                  onChange={(e) => setKeyScope(e.target.value as ApiKeyTokenRecord['scope'])}
                  className="w-full px-3 py-2 rounded-lg bg-[#F3F7FF] dark:bg-[#122241] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="tasks:write">tasks:write</option>
                  <option value="reviews:read">reviews:read</option>
                  <option value="models:route">models:route</option>
                </select>
              </label>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  data-testid="console-create-key"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{copy.keys.createBtn}</span>
                </button>
              </div>
            </form>

            {keyError && (
              <p role="alert" className="text-xs font-medium text-rose-500">
                {keyError}
              </p>
            )}
          </div>

          {revealedSecret && (
            <div
              data-testid="console-revealed-secret-banner"
              className="rounded-2xl bg-[#EEF4FF] dark:bg-[#13294F] border border-[#2563EB]/40 dark:border-[#38BDF8]/40 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1B36] dark:text-white">
                  <ShieldAlert className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{copy.keys.secretRevealTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealedSecret(null)}
                  className="text-xs font-medium text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                >
                  {copy.keys.dismissBtn}
                </button>
              </div>
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                {copy.keys.secretRevealHint}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#071226] text-xs font-mono text-[#7DD3FC]">
                <span className="break-all">{revealedSecret.secret}</span>
                <button
                  type="button"
                  onClick={() => handleCopyKeyPrefix('full-secret', revealedSecret.secret)}
                  className="inline-flex items-center gap-1 text-xs font-sans font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] px-3 py-1 rounded-lg cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {copiedKeyId === 'full-secret' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedKeyId === 'full-secret' ? copy.keys.copiedBtn : copy.keys.copyFullSecretBtn}
                  </span>
                </button>
              </div>
            </div>
          )}

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08]">
            {(
              [
                { id: 'all', label: copy.keys.filterAll },
                { id: 'active', label: copy.keys.filterActive },
                { id: 'revoked', label: copy.keys.filterRevoked },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKeyFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  keyFilter === tab.id
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] divide-y divide-[#0B1B36]/[0.07] dark:divide-white/[0.08]"
            data-testid="console-keys-list"
          >
            {filteredKeys.map((item) => (
              <div
                key={item.id}
                data-testid={`console-key-item-${item.id}`}
                className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">{item.name}</span>
                    <span className="text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8]">
                      · {item.scope}
                    </span>
                    {!item.active && (
                      <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        · {copy.keys.revokedLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums">
                    {item.prefix} · {copy.keys.createdPrefix}: {item.createdAt}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyKeyPrefix(item.id, item.prefix)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#EFF5FF] hover:bg-[#DCE8FE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedKeyId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKeyId === item.id ? copy.keys.copiedBtn : copy.keys.copyBtn}</span>
                  </button>

                  {item.active && (
                    <button
                      type="button"
                      data-testid={`revoke-key-${item.id}`}
                      onClick={() => handleRevokeKey(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/12 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{copy.keys.revokeBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1B36] dark:text-white">
                <Terminal className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                <span>{copy.keys.usageSnippetHeading}</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyKeyPrefix('key-snippet', authSnippet)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
              >
                {copiedKeyId === 'key-snippet' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKeyId === 'key-snippet' ? copy.keys.copiedBtn : copy.keys.copyBtn}</span>
              </button>
            </div>
            <pre className="p-3.5 rounded-xl bg-[#071226] text-xs font-mono text-[#E2ECFF] whitespace-pre-wrap break-all leading-relaxed">
              <code>{authSnippet}</code>
            </pre>
          </div>
        </div>
      )}

      {activeSubPage === 'console/usage' && (
        <div data-testid="console-view-usage" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-semibold">{copy.usage.heading}</h1>
            <button
              type="button"
              onClick={syncSnapshot}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#142647] border border-[#0B1B36]/[0.09] dark:border-white/[0.1] hover:border-[#2563EB]/40 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{copy.usage.refreshBtn}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1B36]/[0.07] dark:divide-white/[0.08] tabular-nums">
            <div className="p-5">
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{copy.usage.runsLabel}</p>
              <p className="text-2xl font-semibold mt-1">
                {snapshot.usage.monthlyRunsUsed} / {snapshot.usage.monthlyRunsQuota}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{copy.usage.cacheSavingsLabel}</p>
              <p className="text-2xl font-semibold mt-1 text-[#2563EB] dark:text-[#38BDF8]">
                {snapshot.usage.promptCacheHitPct}%
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{copy.usage.quotaRemainingLabel}</p>
              <p className="text-2xl font-semibold mt-1">${snapshot.usage.estimatedSavedUsd}</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{copy.usage.byokStatusLabel}</p>
              <p className="text-sm font-semibold mt-2 text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{copy.usage.byokHealthy}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 space-y-2.5 tabular-nums">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#0B1B36] dark:text-white">
                {copy.usage.quotaProgressLabel}
              </span>
              <span className="font-mono text-[#2563EB] dark:text-[#38BDF8]">
                {quotaPct}% ({snapshot.usage.monthlyRunsUsed} / {snapshot.usage.monthlyRunsQuota})
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#DCE8FE] dark:bg-[#13264B] overflow-hidden">
              <div
                className="h-full bg-[#2563EB] dark:bg-[#38BDF8]"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1B36] dark:text-white">
                <BarChart3 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                <span>{copy.usage.dailyChartHeading}</span>
              </div>
              <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
                {snapshot.usage.dailyRuns.map((pt) => {
                  const barHeight = Math.max(18, Math.round((pt.runs / maxDailyRuns) * 100));
                  return (
                    <div key={pt.day} className="flex flex-col items-center justify-end gap-1.5 h-full">
                      <span className="text-[10px] font-mono tabular-nums text-[#2563EB] dark:text-[#38BDF8]">
                        {pt.runs}
                      </span>
                      <div className="w-full max-w-[28px] rounded-t-md bg-[#E5EEFE] dark:bg-[#142647] flex items-end h-24 overflow-hidden">
                        <div
                          className="w-full bg-[#2563EB] dark:bg-[#38BDF8] rounded-t-md"
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3]">
                        {pt.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 space-y-4">
              <h2 className="text-sm font-semibold text-[#0B1B36] dark:text-white">
                {copy.usage.runtimeTableHeading}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="text-[#2563EB] dark:text-[#38BDF8] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                      <th className="py-2 pr-3">{copy.usage.runtimeCol}</th>
                      <th className="py-2 px-3 text-right">{copy.usage.runsCol}</th>
                      <th className="py-2 px-3 text-right">{copy.usage.latencyCol}</th>
                      <th className="py-2 pl-3 text-right">{copy.usage.cacheHitCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.06]">
                    {snapshot.usage.runtimeBreakdown.map((row) => (
                      <tr key={row.runtime}>
                        <td className="py-2.5 pr-3 font-mono font-medium text-[#0B1B36] dark:text-white">
                          {row.runtime}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">{row.runs}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-[#4B6488] dark:text-[#93ACD3]">
                          {row.avgLatencySec}s
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono text-[#2563EB] dark:text-[#38BDF8]">
                          {row.cacheHitPct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0D192E] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] p-5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#4B6488] dark:text-[#93ACD3]">{copy.usage.sdkBaseLabel}</span>
            <span className="font-mono font-semibold text-[#2563EB] dark:text-[#38BDF8]">
              {normalizedSdkBase}
            </span>
          </div>
        </div>
      )}
    </ConsoleLayout>
  );
}
