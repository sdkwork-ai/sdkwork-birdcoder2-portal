import {
  AppStoreCategory,
  AppStoreItem,
  BENCHMARK_METRICS,
  BirdcoderThread,
  INSTALL_COMMANDS,
  InstallMethod,
  ReasoningEffort,
  SCAFFOLD_MODULES,
  ScaffoldModuleId,
  ScaffoldTemplateId,
  ThreadStatus,
} from '../data/codexData';
import type { SupportedLocale } from './preferences';

export type EnterpriseInquiryValidation = 'valid' | 'empty_email' | 'invalid_email';

export interface EnterpriseInquiryInput {
  email: string;
  teamSize: string;
  notes: string;
}

export function validateEnterpriseInquiry(
  input: EnterpriseInquiryInput
): EnterpriseInquiryValidation {
  const email = input.email.trim();
  if (!email) return 'empty_email';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'invalid_email';
  return 'valid';
}

export function createBirdcoderTask(
  existingThreads: BirdcoderThread[],
  promptText: string,
  repo = 'acme/web-platform',
  surface = 'Birdcoder App',
  locale: SupportedLocale = 'en'
): BirdcoderThread {
  const trimmed = promptText.trim();
  const slug =
    trimmed
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .split(/\s+/)
      .slice(0, 4)
      .join('-') || 'custom-task';

  const index = existingThreads.length + 1;
  const worktree = `worktree-${String(index).padStart(2, '0')}`;

  const copy =
    locale === 'zh-CN'
      ? {
          updatedAt: '刚刚',
          summary: `已创建隔离工作树 ${worktree}，完成代码库索引、补丁修改与本地测试验证。`,
          checksPassed: '12 / 12 项测试通过',
          step1Label: '索引仓库上下文并创建隔离工作树',
          step1Detail: `已在分支 birdcoder/${slug} 上检出隔离工作树 ${worktree}。`,
          step2Label: '应用跨文件精准代码变更',
          step2Detail: `已完成任务「${trimmed}」并通过严格 TypeScript 类型检查。`,
          step3Detail: '12 项全部通过 (12) · 未检测到 Lint 或类型回归。',
        }
      : locale === 'ja'
      ? {
          updatedAt: 'たった今',
          summary: `隔離ワークツリー ${worktree} を作成し、コードベース解析・パッチ適用・ローカルテストを完了しました。`,
          checksPassed: '12 / 12 テスト合格',
          step1Label: 'リポジトリ解析と Worktree 作成',
          step1Detail: `ブランチ birdcoder/${slug} で ${worktree} をチェックアウトしました。`,
          step2Label: '複数ファイルへの変更を適用',
          step2Detail: `指示「${trimmed}」を実装し、TypeScript 厳格チェックを通過しました。`,
          step3Detail: '12 件すべて合格 (12) · Lint・型回帰なし。',
        }
      : locale === 'es'
      ? {
          updatedAt: 'Ahora mismo',
          summary: `Worktree aislado ${worktree} creado, código indexado, parche aplicado y suite de pruebas verificada.`,
          checksPassed: '12 / 12 pruebas superadas',
          step1Label: 'Indexado el repositorio y creado el worktree',
          step1Detail: `Worktree aislado ${worktree} preparado en la rama birdcoder/${slug}.`,
          step2Label: 'Aplicados cambios multiarchivo dirigidos',
          step2Detail: `Implementada la solicitud "${trimmed}" con verificación estricta de TypeScript.`,
          step3Detail: '12 aprobadas (12) · Sin regresiones de lint ni tipos.',
        }
      : {
          updatedAt: 'Just now',
          summary: `Isolated ${worktree} created, codebase indexed, patch applied, and local test suite verified.`,
          checksPassed: '12 / 12 tests passing',
          step1Label: 'Indexed repository context & created worktree',
          step1Detail: `Checked out isolated ${worktree} on branch birdcoder/${slug}.`,
          step2Label: 'Applied targeted multi-file changes',
          step2Detail: `Implemented request: "${trimmed}" with strict TypeScript checks.`,
          step3Detail: '12 passed (12) · Zero lint or type regressions detected.',
        };

  return {
    id: `${slug}-${index}`,
    repo,
    branch: `birdcoder/${slug}`,
    worktree,
    title: trimmed.length > 64 ? `${trimmed.slice(0, 61)}...` : trimmed,
    surface,
    status: 'review_ready',
    updatedAt: copy.updatedAt,
    prompt: trimmed,
    summary: copy.summary,
    additions: 28,
    deletions: 6,
    checksPassed: copy.checksPassed,
    steps: [
      {
        id: `step-${index}-1`,
        kind: 'thought',
        label: copy.step1Label,
        detail: copy.step1Detail,
        duration: '0.8s',
      },
      {
        id: `step-${index}-2`,
        kind: 'edit',
        label: copy.step2Label,
        detail: copy.step2Detail,
        duration: '2.1s',
      },
      {
        id: `step-${index}-3`,
        kind: 'test',
        label: 'npm test -- --run',
        detail: copy.step3Detail,
        duration: '1.7s',
      },
    ],
    files: [
      {
        path: 'src/handlers/taskRunner.ts',
        additions: 28,
        deletions: 6,
        lines: [
          { type: 'context', lineOld: 14, lineNew: 14, content: 'export async function executeAgentTask(input: TaskInput) {' },
          { type: 'remove', lineOld: 15, content: '  return runLegacyPipeline(input);' },
          { type: 'add', lineNew: 15, content: '  const worktree = await sandbox.createWorktree(input.branch);' },
          { type: 'add', lineNew: 16, content: '  const result = await worktree.applyAndVerify(input.prompt);' },
          { type: 'add', lineNew: 17, content: '  return { status: "review_ready", diff: result.diff };' },
          { type: 'context', lineOld: 16, lineNew: 18, content: '}' },
        ],
      },
    ],
  };
}

export function updateThreadStatus(
  threads: BirdcoderThread[],
  threadId: string,
  nextStatus: ThreadStatus,
  locale: SupportedLocale = 'en'
): BirdcoderThread[] {
  const mergedLabel =
    locale === 'zh-CN'
      ? '刚刚已合并'
      : locale === 'ja'
      ? '今しがたマージ'
      : locale === 'es'
      ? 'Fusionado ahora'
      : 'Merged just now';
  const readyLabel =
    locale === 'zh-CN'
      ? '刚刚就绪'
      : locale === 'ja'
      ? '準備完了'
      : locale === 'es'
      ? 'Listo ahora'
      : 'Ready just now';
  const checks12Label =
    locale === 'zh-CN'
      ? '12 / 12 项检查通过'
      : locale === 'ja'
      ? '12 / 12 チェック合格'
      : locale === 'es'
      ? '12 / 12 verificaciones'
      : '12 / 12 checks passing';

  return threads.map((thread) =>
    thread.id === threadId
      ? {
          ...thread,
          status: nextStatus,
          checksPassed:
            nextStatus === 'review_ready' || nextStatus === 'merged'
              ? thread.checksPassed.includes('11 / 12')
                ? checks12Label
                : thread.checksPassed
              : thread.checksPassed,
          updatedAt:
            nextStatus === 'merged'
              ? mergedLabel
              : nextStatus === 'review_ready'
              ? readyLabel
              : thread.updatedAt,
        }
      : thread
  );
}

export function filterThreadsByStatus(
  threads: BirdcoderThread[],
  filter: 'all' | ThreadStatus
): BirdcoderThread[] {
  if (filter === 'all') return threads;
  return threads.filter((t) => t.status === filter);
}

export function getInstallSnippet(method: InstallMethod): string {
  return INSTALL_COMMANDS[method].command;
}

export function getBenchmarkScoresForEffort(effort: ReasoningEffort) {
  return BENCHMARK_METRICS.map((metric) => ({
    suite: metric.suite,
    description: metric.description,
    score: metric.scores[effort],
    baseline: metric.baseline,
    delta: Number((metric.scores[effort] - metric.baseline).toFixed(1)),
    unit: metric.unit,
  }));
}

export function advanceWorkflowStep(currentStep: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  return (currentStep + 1) % totalSteps;
}

export function filterAppStoreItems(
  items: AppStoreItem[],
  category: AppStoreCategory,
  query: string
): AppStoreItem[] {
  const normalized = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    return (
      item.name.toLowerCase().includes(normalized) ||
      item.slug.toLowerCase().includes(normalized) ||
      item.publisher.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized)
    );
  });
}

export function sanitizeProjectName(rawName: string): string {
  const cleaned = rawName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || 'birdcoder-app';
}

export function buildScaffoldCommand(
  templateId: ScaffoldTemplateId,
  projectName: string,
  selectedModules: ScaffoldModuleId[]
): string {
  const safeName = sanitizeProjectName(projectName);
  const flags = selectedModules
    .map((mod) => SCAFFOLD_MODULES.find((item) => item.id === mod)?.flag)
    .filter((f): f is string => Boolean(f));

  if (flags.length === 0) {
    return `npx create-birdcoder ${safeName} --template ${templateId}`;
  }
  return `npx create-birdcoder ${safeName} --template ${templateId} --modules ${flags.join(',')}`;
}

export interface ScaffoldFileNode {
  path: string;
  code: string;
}

export function getScaffoldFileTree(
  templateId: ScaffoldTemplateId,
  projectName: string,
  selectedModules: ScaffoldModuleId[]
): ScaffoldFileNode[] {
  const safeName = sanitizeProjectName(projectName);
  const hasAuth = selectedModules.includes('auth');
  const hasDb = selectedModules.includes('postgres');
  const hasI18n = selectedModules.includes('i18n');
  const hasCi = selectedModules.includes('ci');
  const hasE2e = selectedModules.includes('e2e');
  const hasMobileSync = selectedModules.includes('mobile-sync');

  const configNode: ScaffoldFileNode = {
    path: 'birdcoder.config.ts',
    code: [
      `import { defineBirdcoderConfig } from '@birdcoder/cli';`,
      ``,
      `export default defineBirdcoderConfig({`,
      `  project: '${safeName}',`,
      `  template: '${templateId}',`,
      `  sandbox: 'workspace-write',`,
      `  modules: [${selectedModules.map((m) => `'${m}'`).join(', ')}],`,
      `  mobileRelay: ${hasMobileSync},`,
      `  review: { autoAssign: '@birdcoder', strictTypes: true },`,
      `});`,
    ].join('\n'),
  };

  const entryNode: ScaffoldFileNode =
    templateId === 'mobile-native'
      ? {
          path: 'app/index.tsx',
          code: [
            `import {`,
            `  BirdcoderMobileProvider,`,
            `  AgentFeedScreen,`,
            `} from '@birdcoder/mobile-sdk';`,
            ``,
            `export default function HomeScreen() {`,
            `  return (`,
            `    <BirdcoderMobileProvider`,
            `      project="${safeName}"`,
            `      biometricAuth={${hasAuth}}`,
            `    >`,
            `      <AgentFeedScreen`,
            `        enablePushRelay={${hasMobileSync}}`,
            `        localeSupport={${hasI18n}}`,
            `      />`,
            `    </BirdcoderMobileProvider>`,
            `  );`,
            `}`,
          ].join('\n'),
        }
      : templateId === 'ai-service'
      ? {
          path: 'src/server.ts',
          code: [
            `import Fastify from 'fastify';`,
            `import { BirdcoderAgent } from '@birdcoder/sdk';`,
            ``,
            `const app = Fastify({ logger: true });`,
            `const agent = new BirdcoderAgent({`,
            `  project: '${safeName}',`,
            `  postgres: ${hasDb},`,
            `});`,
            ``,
            `app.post('/api/tasks', async (req) => {`,
            `  return agent.dispatchWorktree(req.body);`,
            `});`,
            `app.listen({ port: 3000, host: '0.0.0.0' });`,
          ].join('\n'),
        }
      : templateId === 'cross-platform'
      ? {
          path: 'src/pages/index/index.tsx',
          code: [
            `import { View, Text } from '@tarojs/components';`,
            `import { useBirdcoderClient } from '@birdcoder/cross-platform';`,
            ``,
            `export default function WorkspacePage() {`,
            `  const { activeRuns } = useBirdcoderClient('${safeName}');`,
            `  return (`,
            `    <View>`,
            `      <Text>{activeRuns.length} runs active</Text>`,
            `    </View>`,
            `  );`,
            `}`,
          ].join('\n'),
        }
      : {
          path: 'src/App.tsx',
          code: [
            `import {`,
            `  BirdcoderProvider,`,
            `  BirdcoderWorkspace,`,
            `} from '@birdcoder/react';`,
            ``,
            `export default function App() {`,
            `  return (`,
            `    <BirdcoderProvider`,
            `      project="${safeName}"`,
            `      auth={${hasAuth}}`,
            `      i18n={${hasI18n}}`,
            `    >`,
            `      <BirdcoderWorkspace`,
            `        mobileRelay={${hasMobileSync}}`,
            `      />`,
            `    </BirdcoderProvider>`,
            `  );`,
            `}`,
          ].join('\n'),
        };

  const pkgDeps: Record<string, string> = {
    '@birdcoder/cli': '^2.4.0',
    ...(templateId === 'mobile-native' ? { expo: '~53.0.0', 'react-native': '0.79.0' } : {}),
    ...(templateId === 'web-fullstack' ? { react: '^19.0.1', express: '^4.21.2' } : {}),
    ...(templateId === 'ai-service' ? { fastify: '^5.2.0' } : {}),
    ...(templateId === 'cross-platform' ? { '@tarojs/taro': '^4.0.9' } : {}),
    ...(hasDb ? { 'drizzle-orm': '^0.41.0' } : {}),
    ...(hasAuth ? { '@birdcoder/auth': '^1.6.0' } : {}),
  };

  const pkgNode: ScaffoldFileNode = {
    path: 'package.json',
    code: JSON.stringify(
      {
        name: safeName,
        version: '0.1.0',
        private: true,
        scripts: {
          dev: templateId === 'mobile-native' ? 'expo start' : 'vite --port 3000',
          ...(hasE2e ? { 'test:e2e': templateId === 'mobile-native' ? 'detox test' : 'playwright test' } : {}),
          'birdcoder:review': 'birdcoder exec --json "Review current branch"',
        },
        dependencies: pkgDeps,
      },
      null,
      2
    ),
  };

  const nodes: ScaffoldFileNode[] = [configNode, entryNode, pkgNode];

  if (hasDb) {
    nodes.push({
      path: 'src/db/schema.ts',
      code: [
        `import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';`,
        ``,
        `export const agentTasks = pgTable('agent_tasks', {`,
        `  id: serial('id').primaryKey(),`,
        `  branch: text('branch').notNull(),`,
        `  status: text('status').notNull().default('running'),`,
        `  createdAt: timestamp('created_at').defaultNow().notNull(),`,
        `});`,
      ].join('\n'),
    });
  }

  if (hasCi) {
    nodes.push({
      path: '.github/workflows/birdcoder-ci.yml',
      code: [
        `name: Birdcoder Automated Review`,
        `on: [pull_request]`,
        `jobs:`,
        `  verify:`,
        `    runs-on: ubuntu-latest`,
        `    steps:`,
        `      - uses: actions/checkout@v4`,
        `      - run: npx @birdcoder/cli exec --json "Verify PR & run tests"`,
      ].join('\n'),
    });
  }

  return nodes;
}

export function shouldShowBackToTop(
  heroBottomViewportPx: number | null,
  scrollY: number,
  headerOffsetPx = 80,
  fallbackThresholdPx = 560
): boolean {
  if (heroBottomViewportPx !== null && Number.isFinite(heroBottomViewportPx)) {
    return heroBottomViewportPx <= headerOffsetPx;
  }
  return scrollY >= fallbackThresholdPx;
}


