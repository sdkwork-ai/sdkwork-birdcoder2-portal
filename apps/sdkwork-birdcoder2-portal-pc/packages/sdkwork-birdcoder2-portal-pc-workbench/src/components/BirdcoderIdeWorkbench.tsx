import React, { useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  Circle,
  Clock,
  Copy,
  FileCode2,
  Folder,
  FolderOpen,
  Gift,
  GitBranch,
  Globe,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutGrid,
  Maximize2,
  MessageSquare,
  Mic,
  Minus,
  MoreHorizontal,
  PanelRight,
  Play,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  SquareTerminal,
  Trash2,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import { IDE_VISUAL_COPY } from '../data/idePreviewData';
import { AgentRuntimeId, MULTI_AGENT_UI_COPY } from '../utils/agentRuntimes';
import { BirdcoderIcon } from '@sdkwork/birdcoder2-portal-pc-commons';

interface BirdcoderIdeWorkbenchProps {
  variant?: 'hero' | 'surface';
  isDark?: boolean;
  showActivityRail?: boolean;
  activeModelLabel?: string;
  onSelectSurface?: (surface: 'app' | 'cli' | 'ide' | 'cloud' | 'mobile') => void;
  testId?: string;
}

export function BirdcoderIdeWorkbench({
  variant = 'surface',
  isDark = true,
  showActivityRail = true,
  activeModelLabel,
  onSelectSurface,
  testId = 'birdcoder-ide-workbench',
}: BirdcoderIdeWorkbenchProps) {
  const { locale, oemConfig, localizeBrandData } = usePreferences();
  const copy = localizeBrandData(IDE_VISUAL_COPY[locale]);
  const multiUi = localizeBrandData(MULTI_AGENT_UI_COPY[locale]);

  const a11y =
    locale === 'zh-CN'
      ? {
          railAria: 'IDE 功能导航栏',
          homeAria: '工作区主页',
          agentsAria: '对话与智能体',
          traceAria: '任务与执行轨迹',
          taskTreeAria: '展开时间线任务树',
          reportsAria: '查看定时检查报告',
          docsAria: '本地启动与开发指引',
          terminalAria: '终端 CLI 模式',
          newThreadAria: '重置当前会话',
          mobileAria: '移动端同步',
          filterWorkspacesAria: '筛选工作区',
          expandAllAria: '展开全部文件夹',
          filterThreadsPlaceholder: '筛选会话...',
          filterThreadsAria: '筛选会话',
          toggleTimelineAria: '切换右侧时间线面板',
          closeTimelineAria: '关闭时间线面板',
          copyPrefix: '复制',
          sendPromptAria: '发送 IDE 指令',
          stepPrefix: '步骤',
          showAllTasksLabel: '展开全部',
          collapseTasksLabel: '收起部分任务',
          tasksUnit: '项任务',
        }
      : locale === 'ja'
      ? {
          railAria: 'IDE アクティビティバー',
          homeAria: 'ワークスペースホーム',
          agentsAria: 'エージェント会話',
          traceAria: 'タスクとトレース',
          taskTreeAria: 'タスクツリーを表示',
          reportsAria: '定期レポートを表示',
          docsAria: '起動ガイドを表示',
          terminalAria: 'ターミナル CLI',
          newThreadAria: 'スレッドを切り替え',
          mobileAria: 'モバイル同期',
          filterWorkspacesAria: 'ワークスペースを絞り込む',
          expandAllAria: 'すべて展開',
          filterThreadsPlaceholder: 'スレッドを検索...',
          filterThreadsAria: 'スレッドを検索',
          toggleTimelineAria: 'タイムライン切替',
          closeTimelineAria: 'タイムラインを閉じる',
          copyPrefix: 'コピー',
          sendPromptAria: 'IDE プロンプトを送信',
          stepPrefix: 'ステップ',
          showAllTasksLabel: 'すべて表示',
          collapseTasksLabel: '折りたたむ',
          tasksUnit: '件',
        }
      : locale === 'es'
      ? {
          railAria: 'Barra de actividad del IDE',
          homeAria: 'Inicio del espacio de trabajo',
          agentsAria: 'Agentes y chat',
          traceAria: 'Tareas y traza',
          taskTreeAria: 'Ver árbol de tareas',
          reportsAria: 'Ver informes',
          docsAria: 'Guía de arranque',
          terminalAria: 'Terminal CLI',
          newThreadAria: 'Reiniciar hilo activo',
          mobileAria: 'Sincronización móvil',
          filterWorkspacesAria: 'Filtrar espacios',
          expandAllAria: 'Expandir todas las carpetas',
          filterThreadsPlaceholder: 'Filtrar hilos...',
          filterThreadsAria: 'Filtrar hilos',
          toggleTimelineAria: 'Alternar panel temporal',
          closeTimelineAria: 'Cerrar panel temporal',
          copyPrefix: 'Copiar',
          sendPromptAria: 'Enviar prompt del IDE',
          stepPrefix: 'PASO',
          showAllTasksLabel: 'Ver todas',
          collapseTasksLabel: 'Contraer',
          tasksUnit: 'tareas',
        }
      : {
          railAria: 'IDE Activity Rail',
          homeAria: 'Workspace Home',
          agentsAria: 'Agents',
          traceAria: 'Tasks & Trace',
          taskTreeAria: 'Timeline Task Tree',
          reportsAria: 'Timeline Reports',
          docsAria: 'Launch Guide',
          terminalAria: 'Terminal',
          newThreadAria: 'Focus Main Thread',
          mobileAria: 'Mobile Sync',
          filterWorkspacesAria: 'Filter workspaces',
          expandAllAria: 'Expand all folders',
          filterThreadsPlaceholder: 'Filter threads...',
          filterThreadsAria: 'Filter threads',
          toggleTimelineAria: 'Toggle timeline panel',
          closeTimelineAria: 'Close timeline panel',
          copyPrefix: 'Copy',
          sendPromptAria: 'Send IDE prompt',
          stepPrefix: 'STEP',
          showAllTasksLabel: 'Show all',
          collapseTasksLabel: 'Show fewer',
          tasksUnit: 'tasks',
        };

  const [activeModeTab, setActiveModeTab] = useState<'chat' | 'trace'>('chat');
  const [selectedIdeRuntime, setSelectedIdeRuntime] = useState<'multi' | AgentRuntimeId>('multi');
  const [timelineTab, setTimelineTab] = useState<'tree' | 'reports'>('tree');
  const [expandedFolderIds, setExpandedFolderIds] = useState<string[]>(['gateway', 'cloudrouter']);
  const [selectedThreadId, setSelectedThreadId] = useState<string>('t1');
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState<string>('');
  const [queuedCommands, setQueuedCommands] = useState<string[]>([]);
  const [bgCleared, setBgCleared] = useState<boolean>(false);
  const [bgExpanded, setBgExpanded] = useState<boolean>(false);
  const [envPanelExpanded, setEnvPanelExpanded] = useState<boolean>(false);
  const [showAllTasks, setShowAllTasks] = useState<boolean>(false);
  const [timelineCollapsed, setTimelineCollapsed] = useState<boolean>(false);
  const [workspaceSearchOpen, setWorkspaceSearchOpen] = useState<boolean>(false);
  const [workspaceFilter, setWorkspaceFilter] = useState<string>('');
  const [toggledTaskOverrides, setToggledTaskOverrides] = useState<Record<string, 'completed' | 'blocked'>>({});

  const runtimeOptions: { id: 'multi' | AgentRuntimeId; label: string; config: string }[] = [
    { id: 'multi', label: multiUi.ideMultiLabel, config: 'AGENTS.md · CLAUDE.md · opencode.json' },
    { id: 'codex', label: 'Codex', config: 'AGENTS.md' },
    { id: 'claude-code', label: 'Claude Code', config: 'CLAUDE.md · Hooks' },
    { id: 'opencode', label: 'OpenCode', config: 'opencode.json · LSP' },
  ];
  const currentIdeRuntime =
    runtimeOptions.find((opt) => opt.id === selectedIdeRuntime) ?? runtimeOptions[0];

  const toggleFolder = (folderId: string) => {
    setExpandedFolderIds((prev) =>
      prev.includes(folderId) ? prev.filter((id) => id !== folderId) : [...prev, folderId],
    );
  };

  const activeFolder =
    copy.folders.find((f) => f.threads.some((th) => th.id === selectedThreadId)) ??
    copy.folders[copy.folders.length - 1] ??
    copy.folders[0];
  const activeThreadObj =
    activeFolder.threads.find((th) => th.id === selectedThreadId) ?? activeFolder.threads[0];

  const handleCopyBlock = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API fallback
    }
    setCopiedBlockId(id);
    window.setTimeout(() => setCopiedBlockId((prev) => (prev === id ? null : prev)), 1500);
  };

  const handleSubmitPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composerText.trim();
    if (!trimmed) return;
    setQueuedCommands((prev) => [...prev, `[${currentIdeRuntime.label}] ${trimmed}`]);
    setComposerText('');
  };

  const handleToggleTaskStatus = (taskId: string, currentStatus: 'completed' | 'blocked') => {
    setToggledTaskOverrides((prev) => ({
      ...prev,
      [taskId]: currentStatus === 'completed' ? 'blocked' : 'completed',
    }));
  };

  const resolvedTasks = copy.timeline.tasks.map((task) => {
    const status = toggledTaskOverrides[task.id] ?? task.status;
    return {
      ...task,
      status,
      percent: status === 'completed' ? '100.00%' : '0.00%',
    };
  });
  const completedCount = resolvedTasks.filter((tk) => tk.status === 'completed').length;
  const totalCount = resolvedTasks.length;
  const progressValue = totalCount > 0 ? ((completedCount / totalCount) * 100).toFixed(2) : '0.00';
  const blockedCount = totalCount - completedCount;

  // Flat borderless Obsidian Dark / Crisp Light tokens synced with Figure 1 & CSS accent tokens
  const c = isDark
    ? {
        shellBg: 'bg-[#121316] text-[#E6E8EE] ring-1 ring-white/[0.08]',
        titleBarBg: 'bg-[#0F1013] border-b border-white/[0.06]',
        railBg: 'bg-[#0F1013] border-r border-white/[0.06]',
        railIdle: 'text-[#8C92A0] hover:text-white hover:bg-[#1D1F25]',
        sidebarBg: 'bg-[#141519] border-b lg:border-b-0 lg:border-r border-white/[0.06]',
        sidebarItemHover: 'hover:bg-[#1F2128]',
        sidebarItemActive: 'bg-[#23262E] text-white ring-1 ring-white/[0.08]',
        mainBg: 'bg-[#191A1E]',
        headerBg: 'bg-[#191A1E] border-b border-white/[0.06]',
        inspectorBg: 'bg-[#16171B] border-l border-white/[0.06]',
        timelineBg: 'bg-[#141519] border-l border-white/[0.06]',
        cardBg: 'bg-[#202228] ring-1 ring-white/[0.06]',
        codeCardBg: 'bg-[#131418] ring-1 ring-white/[0.07]',
        codeHeadBg: 'bg-[#191B20] border-b border-white/[0.06]',
        mutedText: 'text-[#8F96A4]',
        tableRowBg: 'bg-[#1D1F24] ring-1 ring-white/[0.05]',
        composerBg: 'bg-[#21232A] ring-1 ring-white/[0.08]',
      }
    : {
        shellBg: 'bg-[#F4F7FC] text-[#0B1B36] ring-1 ring-[#0B1B36]/[0.08]',
        titleBarBg: 'bg-[#E9EFF9] border-b border-[#0B1B36]/[0.07]',
        railBg: 'bg-[#E9EFF9] border-r border-[#0B1B36]/[0.07]',
        railIdle: 'text-[#4B6488] hover:text-[#0B1B36] hover:bg-white',
        sidebarBg: 'bg-[#EEF3FC] border-b lg:border-b-0 lg:border-r border-[#0B1B36]/[0.07]',
        sidebarItemHover: 'hover:bg-[#E2EAF8]',
        sidebarItemActive: 'bg-white text-[#0B1B36] ring-1 ring-[#0B1B36]/[0.07] shadow-xs',
        mainBg: 'bg-white',
        headerBg: 'bg-white border-b border-[#0B1B36]/[0.07]',
        inspectorBg: 'bg-[#F5F8FE] border-l border-[#0B1B36]/[0.07]',
        timelineBg: 'bg-[#EEF3FC] border-l border-[#0B1B36]/[0.07]',
        cardBg: 'bg-[#F2F6FD] ring-1 ring-[#0B1B36]/[0.06]',
        codeCardBg: 'bg-[#0F172A] text-[#E2E8F0] ring-1 ring-[#0B1B36]/15',
        codeHeadBg: 'bg-[#1E293B] text-[#CBD5E1] border-b border-white/[0.08]',
        mutedText: 'text-[#526785]',
        tableRowBg: 'bg-[#F6F9FF] ring-1 ring-[#0B1B36]/[0.06]',
        composerBg: 'bg-[#EFF4FD] ring-1 ring-[#0B1B36]/[0.08]',
      };

  const accentLinkStyle = { color: isDark ? 'var(--bc-dark-accent-soft)' : 'var(--bc-primary)' };

  return (
    <div
      data-testid={testId}
      className={`rounded-2xl overflow-hidden transition-colors duration-200 text-left ${c.shellBg} ${
        variant === 'surface'
          ? 'shadow-[0_24px_70px_-20px_rgba(4,11,24,0.22)] dark:shadow-[0_28px_80px_-20px_rgba(0,0,0,0.72)]'
          : ''
      }`}
    >
      {/* Desktop Top Application Window Chrome */}
      {variant === 'surface' && (
        <div className={`flex items-center justify-between px-4 py-2 text-[11px] ${c.titleBarBg}`}>
          <div className="flex items-center gap-3">
            <span style={{ color: 'var(--bc-primary)' }} className="inline-flex items-center">
              <BirdcoderIcon className="w-4 h-4 shrink-0" />
            </span>
            <span className={c.mutedText}>{copy.menuApp}</span>
            <span className={c.mutedText}>{copy.menuEdit}</span>
          </div>
          <div className={`flex items-center gap-3 ${c.mutedText}`} aria-hidden="true">
            <Minus className="w-3 h-3" />
            <Square className="w-2.5 h-2.5" />
            <X className="w-3 h-3" />
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row min-h-[480px] lg:min-h-[540px]">
        {/* 1. Far-Left Activity Icon Rail */}
        {showActivityRail && (
          <aside
            aria-label={a11y.railAria}
            className={`hidden md:flex flex-col items-center justify-between py-3 px-1.5 w-11 shrink-0 ${c.railBg}`}
          >
            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectSurface?.('app')}
                aria-label={a11y.homeAria}
                title={a11y.homeAria}
                style={{ backgroundColor: 'var(--bc-primary)' }}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveModeTab('chat')}
                aria-label={a11y.agentsAria}
                title={a11y.agentsAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <Bot className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveModeTab('trace')}
                aria-label={a11y.traceAria}
                title={a11y.traceAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <Play className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimelineCollapsed(false);
                  setTimelineTab('tree');
                }}
                aria-label={a11y.taskTreeAria}
                title={a11y.taskTreeAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimelineCollapsed(false);
                  setTimelineTab('reports');
                }}
                aria-label={a11y.reportsAria}
                title={a11y.reportsAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveModeTab('chat');
                  setSelectedThreadId('t1');
                }}
                aria-label={a11y.docsAria}
                title={a11y.docsAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectSurface?.('cli')}
                aria-label={a11y.terminalAria}
                title={a11y.terminalAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <SquareTerminal className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedThreadId('t1')}
                aria-label={a11y.newThreadAria}
                title={a11y.newThreadAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-1.5" aria-hidden="true">
              <span className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${c.railIdle}`}>
                <Gift className="w-4 h-4" />
              </span>
              <button
                type="button"
                onClick={() => onSelectSurface?.('mobile')}
                aria-label={a11y.mobileAria}
                title={a11y.mobileAria}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${c.railIdle}`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
              <span className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${c.railIdle}`}>
                <Inbox className="w-4 h-4" />
              </span>
              <span className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${c.railIdle}`}>
                <Settings className="w-4 h-4" />
              </span>
            </div>
          </aside>
        )}

        {/* 2. Left Workspace & Thread Sidebar */}
        <aside
          aria-label={copy.workspacesLabel}
          className={`w-full lg:w-[190px] xl:w-[206px] shrink-0 p-2.5 flex flex-col gap-2 ${c.sidebarBg}`}
        >
          {/* Brand Identity Card + Quick Actions */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-1.5 py-1">
              {oemConfig.logoVariant === 'bird' ? (
                <BirdcoderIcon className="w-6 h-6 shrink-0" />
              ) : (
                <div
                  style={{ backgroundColor: 'var(--bc-primary)' }}
                  className="w-6 h-6 rounded-lg text-white flex items-center justify-center shrink-0"
                >
                  <BirdcoderIcon className="w-3.5 h-3.5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold leading-tight truncate">{oemConfig.brandName}</p>
                <p className={`text-[9px] font-mono truncate ${c.mutedText}`}>{copy.versionTag}</p>
              </div>
            </div>

            <div className="space-y-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setQueuedCommands([]);
                  setActiveModeTab('chat');
                }}
                className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg transition-colors cursor-pointer ${c.sidebarItemHover}`}
              >
                <Plus className="w-3.5 h-3.5 shrink-0" style={accentLinkStyle} />
                <span className="truncate">{copy.quickActions.newChat}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimelineCollapsed(false);
                  setTimelineTab('reports');
                }}
                className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg transition-colors cursor-pointer ${c.mutedText} ${c.sidebarItemHover}`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{copy.quickActions.scheduled}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveModeTab('chat');
                  setSelectedIdeRuntime((prev) =>
                    prev === 'multi'
                      ? 'codex'
                      : prev === 'codex'
                      ? 'claude-code'
                      : prev === 'claude-code'
                      ? 'opencode'
                      : 'multi',
                  );
                }}
                className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg transition-colors cursor-pointer ${c.mutedText} ${c.sidebarItemHover}`}
              >
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{copy.quickActions.assistants}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveModeTab('trace');
                  setTimelineCollapsed(false);
                  setTimelineTab('tree');
                }}
                className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg transition-colors cursor-pointer ${c.mutedText} ${c.sidebarItemHover}`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{copy.quickActions.ecosystem}</span>
              </button>
            </div>
          </div>

          {/* Workspaces Header */}
          <div className="flex items-center justify-between px-1.5 pt-0.5">
            <span className={`text-[10.5px] font-medium ${c.mutedText}`}>{copy.workspacesLabel}</span>
            <div className={`flex items-center gap-1 ${c.mutedText}`}>
              <button
                type="button"
                aria-label={a11y.filterWorkspacesAria}
                aria-pressed={workspaceSearchOpen}
                onClick={() => {
                  setWorkspaceSearchOpen((prev) => !prev);
                  if (workspaceSearchOpen) setWorkspaceFilter('');
                }}
                className="p-0.5 rounded hover:text-white transition-colors cursor-pointer"
              >
                <Search className="w-3 h-3" />
              </button>
              <button
                type="button"
                aria-label={a11y.expandAllAria}
                onClick={() => setExpandedFolderIds(copy.folders.map((f) => f.id))}
                className="p-0.5 rounded hover:text-white transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3 h-3" />
              </button>
            </div>
          </div>

          {workspaceSearchOpen && (
            <input
              type="text"
              value={workspaceFilter}
              onChange={(e) => setWorkspaceFilter(e.target.value)}
              placeholder={a11y.filterThreadsPlaceholder}
              aria-label={a11y.filterThreadsAria}
              className={`w-full px-2 py-1 rounded-lg text-[10.5px] focus:outline-none ${c.composerBg}`}
            />
          )}

          {/* Folder Tree (No internal scrollbar) */}
          <div className="space-y-1">
            {copy.folders
              .filter((folder) => {
                const q = workspaceFilter.trim().toLowerCase();
                if (!q) return true;
                return (
                  folder.name.toLowerCase().includes(q) ||
                  folder.threads.some((th) => th.title.toLowerCase().includes(q))
                );
              })
              .map((folder) => {
              const isOpen = expandedFolderIds.includes(folder.id) || workspaceFilter.trim().length > 0;
              return (
                <div key={folder.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => toggleFolder(folder.id)}
                    className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${c.sidebarItemHover}`}
                  >
                    {isOpen ? (
                      <FolderOpen className="w-3.5 h-3.5 shrink-0" style={accentLinkStyle} />
                    ) : (
                      <Folder className={`w-3.5 h-3.5 shrink-0 ${c.mutedText}`} />
                    )}
                    <span className="truncate">{folder.name}</span>
                  </button>

                  {isOpen && (
                    <div className="pl-2.5 space-y-0.5">
                      {folder.threads.map((th) => {
                        const active = th.id === selectedThreadId;
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => setSelectedThreadId(th.id)}
                            className={`w-full flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg text-[10.5px] text-left transition-colors cursor-pointer ${
                              active ? c.sidebarItemActive : `${c.mutedText} ${c.sidebarItemHover}`
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              {th.unread && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: 'var(--bc-dark-accent)' }}
                                />
                              )}
                              <span className="truncate">{th.title}</span>
                            </span>
                            <span className="text-[9.5px] opacity-70 shrink-0 tabular-nums">{th.time}</span>
                          </button>
                        );
                      })}
                      {folder.moreCountLabel && (
                        <p className={`px-2 pt-0.5 text-[9.5px] ${c.mutedText}`}>{folder.moreCountLabel}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* 3. Center Main Stream: Launch Guide + Terminal Blocks + Comparison Table + Composer */}
        <div className={`flex-1 min-w-0 flex flex-col justify-between ${c.mainBg}`}>
          {/* Top Thread Toolbar */}
          <div className={`flex items-center justify-between gap-2 px-3.5 py-2 ${c.headerBg}`}>
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="text-[11.5px] font-semibold truncate">
                {selectedThreadId === 't1' ? copy.activeTitle : activeThreadObj.title}
              </span>
              {selectedThreadId !== 't1' && (
                <span className={`hidden sm:inline text-[10px] font-mono shrink-0 ${c.mutedText}`}>
                  ({activeFolder.name} · {activeThreadObj.time})
                </span>
              )}
              <span
                data-testid={`${testId}-runtime-label`}
                className={`hidden 2xl:inline text-[10.5px] shrink-0 whitespace-nowrap ${c.mutedText}`}
              >
                · {currentIdeRuntime.label} ({currentIdeRuntime.config})
              </span>
            </div>

            {/* Center Segmented Chat / Trace Switch */}
            <div className={`inline-flex items-center gap-1 p-0.5 rounded-lg shrink-0 ${c.cardBg}`}>
              <button
                type="button"
                data-testid={`${testId}-tab-chat`}
                onClick={() => setActiveModeTab('chat')}
                style={activeModeTab === 'chat' ? { backgroundColor: 'var(--bc-primary)' } : undefined}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeModeTab === 'chat' ? 'text-white' : `${c.mutedText} hover:text-white`
                }`}
              >
                <MessageSquare className="w-3 h-3" />
                <span>{copy.chatTab}</span>
              </button>
              <button
                type="button"
                data-testid={`${testId}-tab-trace`}
                onClick={() => setActiveModeTab('trace')}
                style={activeModeTab === 'trace' ? { backgroundColor: 'var(--bc-primary)' } : undefined}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeModeTab === 'trace' ? 'text-white' : `${c.mutedText} hover:text-white`
                }`}
              >
                <GitBranch className="w-3 h-3" />
                <span>{copy.traceTab}</span>
              </button>
            </div>

            <div className={`hidden sm:flex items-center gap-2 text-[10.5px] font-mono shrink-0 ${c.mutedText}`}>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <GitBranch className="w-3 h-3" style={accentLinkStyle} />
                {copy.branchName}
              </span>
              <button
                type="button"
                onClick={() => setTimelineCollapsed((prev) => !prev)}
                aria-label={a11y.toggleTimelineAria}
                aria-pressed={!timelineCollapsed}
                className="p-1 rounded hover:text-white transition-colors cursor-pointer"
              >
                <PanelRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Conversation Body (No vertical/horizontal scrollbars) */}
          <div className="px-3.5 xl:px-4 py-2 space-y-1.5 text-[11px] xl:text-[11.5px] leading-snug">
            {activeModeTab === 'chat' ? (
              <>
                <p className={`text-[10.5px] leading-snug ${c.mutedText}`}>{copy.gatewayHealthIntro}</p>

                <p className="text-[11.5px] font-semibold tracking-tight">{copy.launchSectionHeading}</p>

                {copy.terminalBlocks.map((block) => (
                  <div key={block.id} className="space-y-1">
                    <p className="text-[10.5px] font-medium">{block.title}</p>

                    <div className={`rounded-xl overflow-hidden font-mono text-[10px] ${c.codeCardBg}`}>
                      <div className={`flex items-center justify-between px-3 py-1 text-[9.5px] ${c.codeHeadBg}`}>
                        <span className={isDark ? 'text-[#8F96A4]' : 'text-[#94A3B8]'}>{block.shell}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyBlock(block.id, block.lines.join('\n'))}
                          aria-label={`${a11y.copyPrefix} ${block.shell}`}
                          className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-white cursor-pointer"
                        >
                          {copiedBlockId === block.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                      <div className="px-3 py-1.5 space-y-0.5 overflow-x-hidden">
                        {block.lines.map((line, i) => (
                          <div
                            key={i}
                            className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[#DCE3F0] leading-[1.42]"
                          >
                            {line}
                          </div>
                        ))}
                      </div>
                    </div>

                    {block.previewUrl ? (
                      <p className={`text-[10px] leading-snug ${c.mutedText}`}>
                        <span>{copy.openLabel} </span>
                        <span
                          className="inline-flex items-center gap-1 font-mono underline underline-offset-2"
                          style={accentLinkStyle}
                        >
                          <Globe className="w-3 h-3 inline shrink-0" />
                          {block.previewUrl}
                        </span>
                        <span> {block.note}</span>
                      </p>
                    ) : (
                      <p className={`text-[10px] leading-snug ${c.mutedText}`}>{block.note}</p>
                    )}
                  </div>
                ))}

                {/* Comparison Matrix */}
                <div className="space-y-1 pt-0.5">
                  <p className="text-[11.5px] font-semibold tracking-tight">{copy.comparisonHeading}</p>
                  <div className="space-y-1">
                    <div className={`grid grid-cols-12 gap-2 px-2.5 py-0.5 text-[10px] font-medium ${c.mutedText}`}>
                      <span className="col-span-4">{copy.colCombo}</span>
                      <span className="col-span-8">{copy.colResult}</span>
                    </div>
                    {copy.comparisonRows.map((row) => (
                      <div
                        key={row.combo}
                        className={`grid grid-cols-12 gap-2 px-2.5 py-1 rounded-lg text-[10px] leading-snug items-start ${c.tableRowBg}`}
                      >
                        <div className="col-span-4 font-mono text-[9.5px] break-words">
                          <span className="font-semibold">{row.combo}</span>
                          {row.comboNote && <span className={`block font-sans ${c.mutedText}`}>{row.comboNote}</span>}
                        </div>
                        <span className="col-span-8 break-words">{row.result}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </>
            ) : (
              <div className="space-y-2 py-1">
                {resolvedTasks.slice(0, 5).map((task, idx) => (
                  <div key={task.id} className={`rounded-xl p-2.5 space-y-1 ${c.cardBg}`}>
                    <div className="flex items-center justify-between text-[10.5px] font-mono">
                      <span style={accentLinkStyle}>{a11y.stepPrefix} 0{idx + 1}</span>
                      <span className={task.status === 'completed' ? 'text-emerald-400' : 'text-amber-400'}>
                        {task.status === 'completed'
                          ? copy.timeline.statusCompletedLabel
                          : copy.timeline.statusBlockedLabel}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium">{task.title}</p>
                    <p className={`text-[10px] ${c.mutedText}`}>{task.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Floating Goal Progress + Composer + Telemetry */}
          <div className="px-3.5 pb-2 pt-1 space-y-1">
            {queuedCommands.slice(-2).map((cmd, idx) => (
              <div
                key={`${cmd}-${idx}`}
                className={`rounded-xl px-3 py-1 text-[10.5px] flex items-center gap-2 ${c.cardBg}`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" style={accentLinkStyle} />
                <span className="font-medium shrink-0">{copy.replyQueuedPrefix}</span>
                <span className="truncate">{cmd}</span>
              </div>
            ))}
            {/* Compact Progress Strip matching Figure 1 */}
            <div className={`rounded-xl px-3 py-1 flex items-center gap-2.5 ${c.cardBg}`}>
              <span className="text-[10px] font-medium truncate shrink-0 max-w-[130px]">
                {copy.progressTitle}
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-[#2E313B]/60 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progressValue}%`,
                    background: 'linear-gradient(90deg, #22C55E 0%, var(--bc-primary) 100%)',
                  }}
                />
              </div>
              <span className="text-[10px] font-mono tabular-nums shrink-0" style={accentLinkStyle}>
                {progressValue}%
              </span>
            </div>

            {/* Prompt Input Box with Multi-Agent Runtime Switcher */}
            <form onSubmit={handleSubmitPrompt} className={`rounded-xl p-2 space-y-1.5 ${c.composerBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1">
                <div className="flex flex-wrap items-center gap-1">
                  <span className={`text-[9.5px] font-medium pr-1 ${c.mutedText}`}>
                    {multiUi.ideRuntimeLabel}:
                  </span>
                  {runtimeOptions.map((opt) => {
                    const active = selectedIdeRuntime === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`${testId}-runtime-${opt.id}`}
                        aria-pressed={active}
                        onClick={() => setSelectedIdeRuntime(opt.id)}
                        style={active ? { backgroundColor: 'var(--bc-primary)' } : undefined}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'text-white'
                            : `${c.mutedText} hover:text-white`
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <span className={`hidden sm:inline text-[9.5px] font-mono truncate ${c.mutedText}`}>
                  {currentIdeRuntime.config}
                </span>
              </div>
              <input
                type="text"
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                placeholder={copy.composerPlaceholder}
                aria-label={copy.composerPlaceholder}
                className="w-full bg-transparent text-[11px] focus:outline-none placeholder:text-[#787F8F]"
              />
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <div className={`flex items-center gap-2.5 ${c.mutedText}`}>
                  <Plus className="w-3.5 h-3.5" />
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <ShieldCheck className="w-3.5 h-3.5" style={accentLinkStyle} />
                    {copy.permissionLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`hidden sm:inline whitespace-nowrap ${c.mutedText}`}>
                    {activeModelLabel ?? copy.modelLabel} · {copy.tierLabel}
                  </span>
                  <Mic className={`w-3.5 h-3.5 ${c.mutedText}`} />
                  <button
                    type="submit"
                    aria-label={a11y.sendPromptAria}
                    style={{ backgroundColor: 'var(--bc-primary)' }}
                    className="w-6 h-6 rounded-full text-white inline-flex items-center justify-center transition-opacity hover:opacity-90 cursor-pointer shrink-0"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </form>

            {/* Bottom Telemetry Bar */}
            <p className={`text-center text-[9.5px] font-mono tabular-nums truncate ${c.mutedText}`}>
              {copy.statusTelemetry}
            </p>
          </div>
        </div>

        {/* 4. Unified Right Inspector: Environment + Background Tasks + Timeline */}
        {!timelineCollapsed && (
        <aside
          data-testid="ide-timeline-panel"
          aria-label={copy.timeline.heading}
          className={`hidden lg:flex flex-col lg:w-[244px] xl:w-[258px] shrink-0 ${c.timelineBg}`}
        >
          {/* Inspector Window Tab Strip */}
          <div className={`flex items-center justify-between px-3 py-2 text-[10.5px] ${c.titleBarBg}`}>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-medium ${c.cardBg}`}>
                <span>{copy.timeline.tabTitle}</span>
                <button
                  type="button"
                  onClick={() => setTimelineCollapsed(true)}
                  aria-label={a11y.closeTimelineAria}
                  className="inline-flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
              <Plus className={`w-3 h-3 ${c.mutedText}`} aria-hidden="true" />
            </div>
            <div className={`flex items-center gap-2 ${c.mutedText}`} aria-hidden="true">
              <Maximize2 className="w-3 h-3" />
              <PanelRight className="w-3 h-3" />
            </div>
          </div>

          <div className="p-2.5 flex-1 flex flex-col gap-2">
            {/* Compact Collapsible Environment & Background Tasks Summary */}
            <div
              aria-label={copy.envHeading}
              className={`rounded-xl px-2.5 py-2 space-y-1.5 ${c.cardBg}`}
            >
              <button
                type="button"
                onClick={() => setEnvPanelExpanded((prev) => !prev)}
                aria-expanded={envPanelExpanded}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 min-w-0 text-[10.5px]">
                  <FileCode2 className="w-3.5 h-3.5 shrink-0" style={accentLinkStyle} />
                  <span className="font-medium truncate">{activeFolder.name}</span>
                </span>
                <span className="inline-flex items-center gap-1 shrink-0 text-[9.5px] tabular-nums">
                  <span className={c.mutedText}>
                    {!bgCleared ? copy.bgFinishedLabel : copy.clearLabel}
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${c.mutedText} ${envPanelExpanded ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              {envPanelExpanded && (
                <div className="pt-1.5 border-t border-white/[0.06] space-y-1.5">
                  <p className={`text-[9.5px] font-mono truncate ${c.mutedText}`}>{activeFolder.path}</p>
                  {!bgCleared ? (
                    <>
                      <div className={`flex items-center justify-between text-[9.5px] ${c.mutedText}`}>
                        <span>{copy.bgTasksHeading}</span>
                        <button
                          type="button"
                          onClick={() => setBgCleared(true)}
                          className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                          <span>{copy.clearLabel}</span>
                        </button>
                      </div>
                      <div className="space-y-1">
                        {(bgExpanded ? copy.bgTasks : copy.bgTasks.slice(0, 3)).map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-1.5 text-[9.5px]">
                            <span className="inline-flex items-center gap-1 min-w-0">
                              <Check className="w-2.5 h-2.5 shrink-0" style={accentLinkStyle} />
                              <span className="font-mono truncate">{item.cmd}</span>
                            </span>
                            <span className={`shrink-0 tabular-nums ${c.mutedText}`}>{item.duration}</span>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setBgExpanded((prev) => !prev)}
                        className={`flex items-center gap-1 text-[9.5px] hover:text-white transition-colors cursor-pointer ${c.mutedText}`}
                      >
                        <ChevronDown className={`w-3 h-3 transition-transform ${bgExpanded ? 'rotate-180' : ''}`} />
                        <span className="truncate">{copy.bgMoreFinishedLabel}</span>
                      </button>
                    </>
                  ) : (
                    <p className={`text-[9.5px] ${c.mutedText}`}>{copy.bgEmptyLabel}</p>
                  )}
                </div>
              )}
            </div>

            {/* Heading + Subtitle */}
            <div className="px-0.5">
              <h4 className="text-xs font-semibold leading-tight">{copy.timeline.heading}</h4>
              <p className={`text-[10px] mt-0.5 ${c.mutedText}`}>{copy.timeline.subtitle}</p>
            </div>

            {/* Subtabs: Task Tree | Reports 2 */}
            <div className="flex items-center gap-4 px-0.5 text-[11px]">
              <button
                type="button"
                data-testid="ide-timeline-tab-tree"
                onClick={() => setTimelineTab('tree')}
                className={`relative pb-1 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  timelineTab === 'tree'
                    ? isDark
                      ? 'text-white font-semibold'
                      : 'text-[#0B1B36] font-semibold'
                    : c.mutedText
                }`}
              >
                {copy.timeline.taskTreeTab}
                {timelineTab === 'tree' && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--bc-primary)' }}
                  />
                )}
              </button>
              <button
                type="button"
                data-testid="ide-timeline-tab-reports"
                onClick={() => setTimelineTab('reports')}
                className={`relative inline-flex items-center gap-1 pb-1 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  timelineTab === 'reports'
                    ? isDark
                      ? 'text-white font-semibold'
                      : 'text-[#0B1B36] font-semibold'
                    : c.mutedText
                }`}
              >
                <span>{copy.timeline.reportsTab}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] tabular-nums ${c.cardBg}`}>
                  {copy.timeline.reports.length}
                </span>
                {timelineTab === 'reports' && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--bc-primary)' }}
                  />
                )}
              </button>
            </div>

            {timelineTab === 'tree' ? (
              <>
                {/* Goal Row */}
                <div className="flex items-center justify-between gap-2 px-0.5 text-[11px]">
                  <span className="font-medium truncate">{copy.timeline.goalTitle}</span>
                  <MoreHorizontal className={`w-3.5 h-3.5 shrink-0 ${c.mutedText}`} />
                </div>

                {/* Progress Card (77.78%, 7/9 tasks completed) */}
                <div className={`rounded-xl p-2 space-y-1.5 ${c.cardBg}`}>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className={c.mutedText}>{copy.timeline.progressLabel}</span>
                    {blockedCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-[9.5px] font-medium">
                        {copy.timeline.blockedBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 inline-flex items-center justify-center shrink-0">
                      <Play className="w-2.5 h-2.5" />
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-[#2E313B]/60 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${progressValue}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold tabular-nums shrink-0">{progressValue}%</span>
                  </div>
                  <div className={`flex items-center justify-between text-[9.5px] tabular-nums ${c.mutedText}`}>
                    <span>
                      {completedCount}/{totalCount}{' '}
                      {locale === 'zh-CN' ? '项任务已完成' : locale === 'ja' ? '件完了' : locale === 'es' ? 'completadas' : 'tasks done'}
                    </span>
                    <span>{copy.timeline.elapsedLabel}</span>
                  </div>
                </div>

                {/* Clickable Task Tree Checklist (No internal scrollbar) */}
                <div className="space-y-1">
                  {(showAllTasks ? resolvedTasks : resolvedTasks.slice(0, 6)).map((task) => {
                    const isDone = task.status === 'completed';
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => handleToggleTaskStatus(task.id, task.status)}
                        className={`w-full text-left rounded-lg px-2 py-1 transition-colors cursor-pointer ${c.sidebarItemHover}`}
                      >
                        <div className="flex items-start gap-2">
                          {isDone ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[10.5px] font-medium leading-snug truncate">{task.title}</p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <span
                                className={`px-1 py-0.5 rounded text-[9px] font-medium shrink-0 ${
                                  isDone
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-amber-500/15 text-amber-400'
                                }`}
                              >
                                {isDone
                                  ? copy.timeline.statusCompletedLabel
                                  : copy.timeline.statusBlockedLabel}
                              </span>
                              <span className={`text-[9.5px] truncate flex-1 ${c.mutedText}`}>
                                {task.detail}
                              </span>
                              <span className={`text-[9.5px] font-mono tabular-nums shrink-0 ${c.mutedText}`}>
                                {task.percent}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {resolvedTasks.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllTasks((prev) => !prev)}
                    className={`w-full flex items-center justify-center gap-1 py-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${c.mutedText} ${c.sidebarItemHover}`}
                  >
                    <ChevronDown className={`w-3 h-3 transition-transform ${showAllTasks ? 'rotate-180' : ''}`} />
                    <span>
                      {showAllTasks
                        ? a11y.collapseTasksLabel
                        : `${a11y.showAllTasksLabel} ${resolvedTasks.length} ${a11y.tasksUnit}`}
                    </span>
                  </button>
                )}
              </>
            ) : (
              <div className="space-y-2">
                {copy.timeline.reports.map((report) => (
                  <div key={report.id} className={`rounded-xl p-2.5 space-y-1 ${c.cardBg}`}>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className={c.mutedText}>{report.time}</span>
                      <span
                        className="px-1.5 py-0.5 rounded text-[9.5px] font-medium"
                        style={{
                          backgroundColor: isDark
                            ? 'color-mix(in srgb, var(--bc-primary) 22%, transparent)'
                            : 'var(--bc-tint-soft)',
                          color: isDark ? 'var(--bc-dark-accent)' : 'var(--bc-accent-text)',
                        }}
                      >
                        {report.badge}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold leading-snug">{report.title}</p>
                    <p className={`text-[10px] leading-relaxed ${c.mutedText}`}>{report.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
        )}
      </div>
    </div>
  );
}
