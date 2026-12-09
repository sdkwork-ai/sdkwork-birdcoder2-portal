export type ThreadStatus = 'running' | 'review_ready' | 'merged';
export type SurfaceId = 'app' | 'cli' | 'ide' | 'cloud' | 'mobile';
export type InstallMethod = 'npm' | 'brew' | 'curl' | 'powershell';
export type ReasoningEffort = 'low' | 'medium' | 'high' | 'xhigh';
export type SandboxProfile = 'read_only' | 'workspace_write' | 'cloud_isolated';
export type AppStoreCategory = 'all' | 'agents' | 'connectors' | 'mobile' | 'security';
export type ScaffoldTemplateId = 'web-fullstack' | 'mobile-native' | 'ai-service' | 'cross-platform';
export type ScaffoldModuleId = 'auth' | 'postgres' | 'i18n' | 'ci' | 'e2e' | 'mobile-sync';

export interface DiffLine {
  type: 'context' | 'add' | 'remove';
  lineOld?: number;
  lineNew?: number;
  content: string;
}

export interface ChangedFile {
  path: string;
  additions: number;
  deletions: number;
  lines: DiffLine[];
}

export interface AgentStep {
  id: string;
  kind: 'thought' | 'command' | 'edit' | 'test';
  label: string;
  detail: string;
  duration: string;
}

export interface BirdcoderThread {
  id: string;
  repo: string;
  branch: string;
  worktree: string;
  title: string;
  surface: string;
  status: ThreadStatus;
  updatedAt: string;
  prompt: string;
  summary: string;
  additions: number;
  deletions: number;
  checksPassed: string;
  steps: AgentStep[];
  files: ChangedFile[];
}

export const INITIAL_THREADS: BirdcoderThread[] = [
  {
    id: 'stripe-webhook-retry',
    repo: 'acme/billing-service',
    branch: 'birdcoder/idempotent-webhooks',
    worktree: 'worktree-01',
    title: 'Add idempotent retry queue for Stripe webhooks',
    surface: 'Birdcoder App',
    status: 'review_ready',
    updatedAt: '2m ago',
    prompt:
      'Ensure Stripe invoice.paid webhooks are idempotent under concurrent retries and add Vitest coverage for duplicate delivery.',
    summary:
      'Added atomic Redis idempotency lock with 24h TTL, dead-letter fallback, and 4 concurrency regression tests.',
    additions: 68,
    deletions: 14,
    checksPassed: '18 / 18 tests passing',
    steps: [
      {
        id: 's1',
        kind: 'thought',
        label: 'Inspected webhook handler & Redis store',
        detail: 'Located race window between signature verification and ledger insert in src/webhooks/stripe.ts.',
        duration: '1.2s',
      },
      {
        id: 's2',
        kind: 'edit',
        label: 'Updated src/webhooks/stripe.ts',
        detail: 'Wrapped invoice settlement in acquireIdempotencyKey() with NX + PX lock semantics.',
        duration: '2.8s',
      },
      {
        id: 's3',
        kind: 'command',
        label: 'npx vitest run tests/webhooks/stripe.test.ts',
        detail: '18 passed (18) · concurrency burst test verified 0 duplicate charges.',
        duration: '3.4s',
      },
    ],
    files: [
      {
        path: 'src/webhooks/stripe.ts',
        additions: 34,
        deletions: 14,
        lines: [
          { type: 'context', lineOld: 41, lineNew: 41, content: 'export async function handleInvoicePaid(event: Stripe.Event) {' },
          { type: 'context', lineOld: 42, lineNew: 42, content: '  const invoice = event.data.object as Stripe.Invoice;' },
          { type: 'remove', lineOld: 43, content: '  const existing = await db.ledger.findUnique({ where: { eventId: event.id } });' },
          { type: 'remove', lineOld: 44, content: '  if (existing) return { status: "skipped" };' },
          { type: 'add', lineNew: 43, content: '  const lock = await idempotency.acquire(`stripe:${event.id}`, { ttlMs: 86_400_000 });' },
          { type: 'add', lineNew: 44, content: '  if (!lock.acquired) {' },
          { type: 'add', lineNew: 45, content: '    return { status: "deduplicated", eventId: event.id };' },
          { type: 'add', lineNew: 46, content: '  }' },
          { type: 'context', lineOld: 45, lineNew: 47, content: '  try {' },
          { type: 'context', lineOld: 46, lineNew: 48, content: '    return await settleInvoiceLedger(invoice, event.id);' },
          { type: 'add', lineNew: 49, content: '  } catch (err) {' },
          { type: 'add', lineNew: 50, content: '    await lock.release();' },
          { type: 'add', lineNew: 51, content: '    throw err;' },
          { type: 'add', lineNew: 52, content: '  }' },
          { type: 'context', lineOld: 47, lineNew: 53, content: '}' },
        ],
      },
      {
        path: 'tests/webhooks/stripe.test.ts',
        additions: 34,
        deletions: 0,
        lines: [
          { type: 'add', lineNew: 1, content: 'it("deduplicates concurrent invoice.paid deliveries", async () => {' },
          { type: 'add', lineNew: 2, content: '  const results = await Promise.all([' },
          { type: 'add', lineNew: 3, content: '    handleInvoicePaid(mockEvent),' },
          { type: 'add', lineNew: 4, content: '    handleInvoicePaid(mockEvent),' },
          { type: 'add', lineNew: 5, content: '  ]);' },
          { type: 'add', lineNew: 6, content: '  expect(results.filter((r) => r.status === "deduplicated")).toHaveLength(1);' },
          { type: 'add', lineNew: 7, content: '});' },
        ],
      },
    ],
  },
  {
    id: 'auth-session-migration',
    repo: 'acme/web-platform',
    branch: 'birdcoder/pkce-session-rotation',
    worktree: 'worktree-02',
    title: 'Migrate OAuth callback to PKCE + rotating refresh tokens',
    surface: 'Birdcoder Cloud',
    status: 'running',
    updatedAt: 'Running',
    prompt:
      'Upgrade our OAuth 2.0 callback handler to enforce S256 PKCE verification and single-use refresh token rotation.',
    summary:
      'Implemented S256 code_challenge verification and family revocation on token reuse; running integration suite.',
    additions: 94,
    deletions: 31,
    checksPassed: '11 / 12 checks passing',
    steps: [
      {
        id: 'a1',
        kind: 'thought',
        label: 'Audited session store & token issuance',
        detail: 'Mapped all token refresh endpoints across packages/auth/src/oauth.ts.',
        duration: '1.9s',
      },
      {
        id: 'a2',
        kind: 'edit',
        label: 'Updated packages/auth/src/pkce.ts',
        detail: 'Added constant-time SHA-256 verifier check and reuse-detection family invalidation.',
        duration: '3.1s',
      },
      {
        id: 'a3',
        kind: 'test',
        label: 'pnpm --filter auth test --run',
        detail: 'Running end-to-end replay attack simulation in isolated Linux sandbox...',
        duration: 'Running',
      },
    ],
    files: [
      {
        path: 'packages/auth/src/pkce.ts',
        additions: 52,
        deletions: 18,
        lines: [
          { type: 'context', lineOld: 12, lineNew: 12, content: 'export function verifyCodeChallenge(verifier: string, expected: string): boolean {' },
          { type: 'remove', lineOld: 13, content: '  return base64Url(sha256(verifier)) === expected;' },
          { type: 'add', lineNew: 13, content: '  const computed = base64UrlEncode(createHash("sha256").update(verifier).digest());' },
          { type: 'add', lineNew: 14, content: '  const a = Buffer.from(computed);' },
          { type: 'add', lineNew: 15, content: '  const b = Buffer.from(expected);' },
          { type: 'add', lineNew: 16, content: '  return a.length === b.length && timingSafeEqual(a, b);' },
          { type: 'context', lineOld: 14, lineNew: 17, content: '}' },
        ],
      },
    ],
  },
  {
    id: 'perf-query-batching',
    repo: 'acme/analytics-api',
    branch: 'birdcoder/dataloader-batching',
    worktree: 'worktree-03',
    title: 'Eliminate N+1 Postgres queries in workspace dashboard',
    surface: 'Birdcoder CLI',
    status: 'merged',
    updatedAt: '18m ago',
    prompt:
      'Profile /api/workspaces/summary latency and batch per-project member counts into a single grouped query.',
    summary:
      'Replaced 42 sequential COUNT queries with a single CTE aggregation; p95 latency dropped from 380ms to 29ms.',
    additions: 41,
    deletions: 56,
    checksPassed: '24 / 24 tests passing',
    steps: [
      {
        id: 'p1',
        kind: 'command',
        label: 'EXPLAIN ANALYZE workspace_summary.sql',
        detail: 'Identified 42 sequential index scans inside mapProjectStats().',
        duration: '0.9s',
      },
      {
        id: 'p2',
        kind: 'edit',
        label: 'Refactored src/queries/workspaceSummary.ts',
        detail: 'Consolidated member and deployment counts into one parameterized WHERE workspace_id = ANY($1) query.',
        duration: '2.2s',
      },
      {
        id: 'p3',
        kind: 'test',
        label: 'cargo test --workspace && npm test',
        detail: 'All 24 unit and integration assertions passed; PR #842 merged.',
        duration: '4.1s',
      },
    ],
    files: [
      {
        path: 'src/queries/workspaceSummary.ts',
        additions: 41,
        deletions: 56,
        lines: [
          { type: 'remove', lineOld: 28, content: 'const counts = await Promise.all(projects.map((p) => countMembers(p.id)));' },
          { type: 'add', lineNew: 28, content: 'const countsByProject = await db.query<ProjectMetricRow>(' },
          { type: 'add', lineNew: 29, content: '  `SELECT project_id, COUNT(*)::int AS members FROM memberships WHERE project_id = ANY($1) GROUP BY 1`,' },
          { type: 'add', lineNew: 30, content: '  [projects.map((p) => p.id)]' },
          { type: 'add', lineNew: 31, content: ');' },
        ],
      },
    ],
  },
  {
    id: 'ui-accessibility-audit',
    repo: 'acme/design-system',
    branch: 'birdcoder/dialog-focus-trap',
    worktree: 'worktree-04',
    title: 'Fix keyboard focus restoration in CommandPalette dialog',
    surface: 'IDE Extension',
    status: 'review_ready',
    updatedAt: '41m ago',
    prompt:
      'Verify CommandPalette traps focus on Tab, closes on Escape, and restores focus to the trigger button.',
    summary:
      'Added return-focus ref tracking and verified focus loop in Playwright headless Chromium.',
    additions: 29,
    deletions: 8,
    checksPassed: '14 / 14 a11y checks passing',
    steps: [
      {
        id: 'u1',
        kind: 'edit',
        label: 'Updated src/components/CommandPalette.tsx',
        detail: 'Stored document.activeElement before opening and restored focus inside cleanup.',
        duration: '1.6s',
      },
      {
        id: 'u2',
        kind: 'command',
        label: 'npx playwright test tests/a11y/palette.spec.ts',
        detail: 'Verified Tab wrap, Shift+Tab wrap, and Escape restoration.',
        duration: '2.9s',
      },
    ],
    files: [
      {
        path: 'src/components/CommandPalette.tsx',
        additions: 29,
        deletions: 8,
        lines: [
          { type: 'add', lineNew: 19, content: 'const openerRef = useRef<HTMLElement | null>(null);' },
          { type: 'add', lineNew: 20, content: 'useEffect(() => {' },
          { type: 'add', lineNew: 21, content: '  if (open) openerRef.current = document.activeElement as HTMLElement | null;' },
          { type: 'add', lineNew: 22, content: '  return () => { if (open) openerRef.current?.focus(); };' },
          { type: 'add', lineNew: 23, content: '}, [open]);' },
        ],
      },
    ],
  },
];

export interface SurfaceDefinition {
  id: SurfaceId;
  label: string;
  eyebrow: string;
  headline: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
}

export const SURFACES: SurfaceDefinition[] = [
  {
    id: 'app',
    label: 'Birdcoder App',
    eyebrow: 'Desktop Command Center',
    headline: 'Supervise parallel agents without branch chaos.',
    description:
      'Built for macOS and Windows, the Birdcoder app gives you one calm workspace to kick off multi-file tasks in isolated Git worktrees, inspect clean diffs, and approve changes as they finish.',
    highlights: [
      'Isolated Git worktree per agent thread',
      'Built-in diff review, test runner, and terminal',
      'Seamless handoff to and from Birdcoder Cloud',
    ],
    ctaLabel: 'Download for macOS',
  },
  {
    id: 'cli',
    label: 'Birdcoder CLI',
    eyebrow: 'Open-Source Terminal Agent',
    headline: 'Fast, local agentic loops right inside your shell.',
    description:
      'An open-source terminal agent written in Rust that reads your repo, edits files, runs local tests, connects to MCP servers, and scripts into CI with headless birdcoder exec runs.',
    highlights: [
      'Zero-latency local repository execution',
      'Configurable sandbox & approval policies',
      'Headless automation via birdcoder exec in CI/CD',
    ],
    ctaLabel: 'Copy install command',
  },
  {
    id: 'ide',
    label: 'IDE Extension',
    eyebrow: 'VS Code · Cursor · JetBrains',
    headline: 'Keep Birdcoder right beside your active editor.',
    description:
      'Bring open files, symbol selections, and diagnostics straight into a prompt. Review inline edits file by file, or escalate heavier refactors to the cloud without losing context.',
    highlights: [
      'Automatic context from active tabs & selections',
      'Inline hunk-by-hunk accept or revert controls',
      'Unified Birdcoder sign-in across every machine',
    ],
    ctaLabel: 'Install IDE extension',
  },
  {
    id: 'cloud',
    label: 'Birdcoder Cloud',
    eyebrow: 'Remote Sandboxed Environments',
    headline: 'Delegate tasks that keep running after you close your laptop.',
    description:
      'Each cloud task boots an isolated Linux container preloaded with your repository and setup script. Run ten experiments in parallel, check test logs, and open pull requests in one click.',
    highlights: [
      'Reproducible Linux sandboxes per repository',
      'Parallel background execution & GitHub PR sync',
      'Accessible from web, desktop app, and mobile',
    ],
    ctaLabel: 'Launch Birdcoder Cloud',
  },
  {
    id: 'mobile',
    label: 'Birdcoder Mobile',
    eyebrow: 'iOS 17+ · Android 14+',
    headline: 'Review diffs and steer agents from your pocket.',
    description:
      'Receive push alerts when cloud sandboxes finish, inspect file diffs hunk by hunk, dictate follow-up prompts by voice, and approve pull requests straight from iPhone or Android.',
    highlights: [
      'Live push notifications when sandbox tests pass',
      'Touch-friendly hunk diff review & 1-tap PR approval',
      'Biometric Birdcoder sign-in with full desktop & cloud sync',
    ],
    ctaLabel: 'Get Birdcoder Mobile',
  },
];

export const INSTALL_COMMANDS: Record<InstallMethod, { label: string; command: string; note: string }> = {
  npm: {
    label: 'npm',
    command: 'npm i -g @birdcoder/cli',
    note: 'Works on macOS, Linux, and Windows (Node.js 22+)',
  },
  brew: {
    label: 'Homebrew',
    command: 'brew install --cask birdcoder',
    note: 'Installs the Birdcoder CLI & desktop helper on macOS',
  },
  curl: {
    label: 'macOS / Linux',
    command: 'curl -fsSL https://birdcoder.dev/install.sh | sh',
    note: 'Prebuilt binary installer with zero runtime dependencies',
  },
  powershell: {
    label: 'Windows',
    command: 'powershell -ExecutionPolicy ByPass -c "irm https://birdcoder.dev/install.ps1 | iex"',
    note: 'Native Windows x64 / ARM64 binary installer',
  },
};

export interface BenchmarkMetric {
  suite: string;
  description: string;
  scores: Record<ReasoningEffort, number>;
  baseline: number;
  unit: string;
}

export const BENCHMARK_METRICS: BenchmarkMetric[] = [
  {
    suite: 'SWE-bench Verified',
    description: 'End-to-end resolution of real open-source GitHub issues across 500 tasks',
    scores: { low: 63.4, medium: 71.8, high: 77.2, xhigh: 81.4 },
    baseline: 54.0,
    unit: '%',
  },
  {
    suite: 'Terminal-Bench',
    description: 'Multi-step shell debugging, build fixes, and environment configuration',
    scores: { low: 52.0, medium: 61.5, high: 68.9, xhigh: 74.1 },
    baseline: 43.2,
    unit: '%',
  },
  {
    suite: 'Code Review Precision',
    description: 'Catching backward-compatibility bugs and concurrency hazards on production PRs',
    scores: { low: 74.5, medium: 83.2, high: 89.6, xhigh: 92.8 },
    baseline: 61.0,
    unit: '%',
  },
];

export const EFFORT_METADATA: Record<ReasoningEffort, { label: string; avgTime: string; summary: string }> = {
  low: {
    label: 'Low',
    avgTime: '18s avg',
    summary: 'Snappy responses for quick edits, helper functions, and unit test scaffolding.',
  },
  medium: {
    label: 'Medium',
    avgTime: '45s avg',
    summary: 'Balanced speed and multi-file reasoning for everyday feature implementation.',
  },
  high: {
    label: 'High',
    avgTime: '2.1m avg',
    summary: 'Deep cross-repository tracing, migration planning, and thorough PR audits.',
  },
  xhigh: {
    label: 'Extra High',
    avgTime: '5.4m avg',
    summary: 'Maximum reasoning budget for tricky architectural refactors and race conditions.',
  },
};

export interface CustomerQuote {
  id: string;
  company: string;
  author: string;
  role: string;
  metric: string;
  quote: string;
}

export const CUSTOMER_QUOTES: CustomerQuote[] = [
  {
    id: 'alibaba-cloud',
    company: 'Alibaba Cloud',
    author: 'Zhiyuan Chen',
    role: 'Chief Architect',
    metric: 'Primary architecture harness',
    quote:
      'At Alibaba Cloud, Birdcoder CLI has completely replaced every other agentic harness for our core cloud-native architecture and deep reasoning workflows.',
  },
  {
    id: 'tencent-cloud',
    company: 'Tencent Cloud',
    author: 'Mingzhe Zhou',
    role: 'Mobile & Mini-Program Lead',
    metric: '30–50% faster iteration',
    quote:
      'At Tencent Cloud, Birdcoder transformed how we build by cutting early iteration time by 30–50%, freeing engineers to focus on distributed system design and reliability.',
  },
  {
    id: 'bytedance',
    company: 'ByteDance',
    author: 'Xiaowen Lin',
    role: 'Staff Software Engineer',
    metric: 'Weekend vs. quarter',
    quote:
      'With Birdcoder, we ship in a weekend what previously took a quarter. It’s become our go-to engineering harness for high-concurrency platform initiatives.',
  },
  {
    id: 'huawei',
    company: 'Huawei',
    author: 'Yuhang Zhang',
    role: 'AI DevX Team Lead',
    metric: 'Higher-confidence PRs',
    quote:
      'The recent Birdcoder releases have been a step change. Birdcoder PR reviews catch subtle memory and concurrency bugs early, and we are rolling out the CLI and desktop app across more teams.',
  },
  {
    id: 'xiaomi',
    company: 'Xiaomi',
    author: 'Zihan Wang',
    role: 'Senior Software Engineer',
    metric: '#1 Python & IoT review benchmark',
    quote:
      'Birdcoder performed best in our backend Python and embedded gateway code-review benchmark. It caught tricky backward-compatibility issues that every other automated reviewer missed.',
  },
];

export interface WorkflowScenario {
  id: string;
  title: string;
  repo: string;
  steps: {
    stage: string;
    surface: string;
    command: string;
    output: string;
    statusLabel: string;
  }[];
}

export const WORKFLOW_SCENARIOS: WorkflowScenario[] = [
  {
    id: 'nplus1',
    title: 'Trace and fix N+1 checkout query',
    repo: 'shop/checkout-core',
    steps: [
      {
        stage: '1. Start locally in CLI',
        surface: 'Birdcoder CLI',
        command: '$ birdcoder "Profile /v2/checkout latency and eliminate N+1 queries"',
        output: 'Indexed 148 files · Located sequential SKU lookups in CheckoutService.loadCartItems() · Prepared batch loader patch.',
        statusLabel: 'Local context captured',
      },
      {
        stage: '2. Hand off to Birdcoder Cloud',
        surface: 'Birdcoder Cloud',
        command: '$ birdcoder cloud push --run-suite full',
        output: 'Provisioned Ubuntu 24.04 sandbox · Seeded Postgres fixture (100k rows) · Executed load test: p95 improved 412ms -> 34ms.',
        statusLabel: 'Cloud verification passed',
      },
      {
        stage: '3. Automated PR & Review',
        surface: 'GitHub + Birdcoder App',
        command: 'PR #1204 opened · @birdcoder review completed',
        output: 'All 64 integration tests green · Zero schema breaking changes detected · Ready to merge.',
        statusLabel: 'Ready to merge',
      },
    ],
  },
  {
    id: 'security',
    title: 'Patch JWT audience validation & add tests',
    repo: 'core/identity-gateway',
    steps: [
      {
        stage: '1. Open in IDE Extension',
        surface: 'VS Code Extension',
        command: '@src/jwt/verify.ts Enforce strict aud claim check for multi-tenant tokens',
        output: 'Identified fallback branch allowing empty aud when issuer matches staging · Drafted strict allowlist check.',
        statusLabel: 'Inline patch drafted',
      },
      {
        stage: '2. Escalate to Birdcoder Cloud',
        surface: 'Birdcoder Cloud',
        command: 'Handed off to cloud worktree · Running 14 service test suites',
        output: 'Verified backward compatibility across 14 downstream microservices · Generated 6 negative security test cases.',
        statusLabel: 'Cross-repo suite green',
      },
      {
        stage: '3. Approve in Birdcoder App',
        surface: 'Birdcoder App',
        command: 'Diff approved · 2 files changed (+48 / -9)',
        output: 'Signed commit pushed to birdcoder/strict-jwt-aud · Automated security review cleared.',
        statusLabel: 'Approved & shipped',
      },
    ],
  },
  {
    id: 'slack-triage',
    title: 'Kick off from @birdcoder in Slack',
    repo: 'ops/webhooks-worker',
    steps: [
      {
        stage: '1. Mention @birdcoder in Slack',
        surface: 'Slack + Cloud',
        command: '@birdcoder Investigate 502 spikes on /hooks/inbound since 04:10 UTC',
        output: 'Parsed Sentry stack trace from thread · Reproduced connection pool exhaustion in staging replay.',
        statusLabel: 'Thread context synced',
      },
      {
        stage: '2. Run isolated cloud fix',
        surface: 'Birdcoder Cloud',
        command: '$ birdcoder cloud run --env webhooks-worker --verify',
        output: 'Bounded keep-alive socket pool & added exponential retry jitter · 38 / 38 resilience tests passed.',
        statusLabel: 'Sandbox verified',
      },
      {
        stage: '3. Post PR link back to thread',
        surface: 'GitHub + Slack',
        command: 'PR #612 opened & posted summary to #inc-409-webhooks',
        output: 'On-call engineer reviewed inline diff in Birdcoder App and merged in 90 seconds.',
        statusLabel: 'Merged to main',
      },
    ],
  },
];

export const SANDBOX_PROFILES: Record<
  SandboxProfile,
  { label: string; fsAccess: string; network: string; approval: string; description: string }
> = {
  read_only: {
    label: 'Read-only Explorer',
    fsAccess: 'Workspace read only',
    network: 'Disabled',
    approval: 'Prompt before any edit or command',
    description: 'Safe for onboarding to an unfamiliar codebase, auditing architecture, or tracing production incidents without side effects.',
  },
  workspace_write: {
    label: 'Auto-edit Sandbox',
    fsAccess: 'Scoped to Git worktree',
    network: 'Blocked by OS seatbelts',
    approval: 'Auto-runs workspace tests; asks before network/push',
    description: 'Default local mode for Birdcoder CLI and App. OS-level sandboxing restricts writes strictly to the active repository directory.',
  },
  cloud_isolated: {
    label: 'Cloud Isolated VM',
    fsAccess: 'Ephemeral Linux container',
    network: 'Disabled during agent execution',
    approval: 'Setup script runs first, then zero-network execution',
    description: 'Every Birdcoder Cloud task executes inside a dedicated container with internet disabled after dependency installation.',
  },
};

export interface PlanTier {
  name: string;
  price: string;
  cadence: string;
  badge?: string;
  summary: string;
  includes: string[];
  cta: string;
}

export const WORKSPACE_PLANS: PlanTier[] = [
  {
    name: 'Free & Go',
    price: '$0 – $8',
    cadence: 'per month',
    summary: 'Explore Birdcoder on lightweight local edits and quick coding questions.',
    includes: [
      'Try Birdcoder inside Workspace & CLI',
      'Local repository inspection',
      'Starter task allowance',
    ],
    cta: 'Try for free',
  },
  {
    name: 'Plus',
    price: '$20',
    cadence: 'per month',
    badge: 'Most popular',
    summary: 'Full multi-surface Birdcoder access for daily individual software engineering.',
    includes: [
      'Birdcoder App, CLI, IDE Extension & Cloud',
      'Parallel Git worktrees & diff review',
      'Automated GitHub PR code reviews',
    ],
    cta: 'Get Plus',
  },
  {
    name: 'Pro',
    price: '$200',
    cadence: 'per month',
    summary: 'High-volume reasoning limits and priority cloud sandboxes for power builders.',
    includes: [
      'Expanded parallel cloud containers',
      'Extra High reasoning effort unlocked',
      'Priority fast-mode task throughput',
    ],
    cta: 'Get Pro',
  },
  {
    name: 'Business & Enterprise',
    price: 'Custom',
    cadence: 'per seat',
    summary: 'Team governance, SAML SSO, zero data retention, and shared org usage pools.',
    includes: [
      'Never trains on your code or repositories',
      'Organization-wide PR review & skills policies',
      'SOC 2 Type II, audit logs & RBAC controls',
    ],
    cta: 'Contact sales',
  },
];

export const API_PLANS: PlanTier[] = [
  {
    name: 'Birdcoder CLI (API Key)',
    price: 'Pay-as-you-go',
    cadence: 'per 1M tokens',
    summary: 'Authenticate the open-source CLI directly with a Birdcoder Platform API key.',
    includes: [
      'Direct Birdcoder model token billing',
      'Prompt caching discounts up to 90%',
      'Zero seat minimums',
    ],
    cta: 'View API pricing',
  },
  {
    name: 'Headless CI',
    price: 'Pay-as-you-go',
    cadence: 'per workflow run',
    badge: 'CI / CD ready',
    summary: 'Run automated PR reviews, test generation, and birdcoder exec triage in GitHub Actions.',
    includes: [
      'Deterministic JSON output mode',
      'Structured exit codes & artifact logs',
      'Custom MCP server tool hooks',
    ],
    cta: 'Read CI docs',
  },
  {
    name: 'Enterprise Dedicated',
    price: 'Custom',
    cadence: 'committed throughput',
    summary: 'Provisioned throughput, private link networking, and custom compliance guarantees.',
    includes: [
      'Zero data retention by default',
      'Dedicated rate limits for org-wide CI',
      'Solutions engineering onboarding',
    ],
    cta: 'Talk to Birdcoder',
  },
];

export interface AppStoreItem {
  id: string;
  slug: string;
  name: string;
  category: Exclude<AppStoreCategory, 'all'>;
  publisher: string;
  installs: string;
  version: string;
  installCmd: string;
  permissions: string;
  description: string;
}

export const APP_STORE_ITEMS: AppStoreItem[] = [
  {
    id: 'pr-guardian',
    slug: '@birdcoder/pr-guardian',
    name: 'PR Guardian',
    category: 'agents',
    publisher: 'Birdcoder Official',
    installs: '42.8k installs',
    version: 'v2.4.0',
    installCmd: 'birdcoder app install @birdcoder/pr-guardian',
    permissions: 'GitHub PR diff · Read-only checks',
    description:
      'Automated multi-file regression reviewer that catches migration drift, lockfile conflicts, and concurrency hazards before merge.',
  },
  {
    id: 'mobile-review-kit',
    slug: '@birdcoder/mobile-review',
    name: 'Mobile Push & Voice Review',
    category: 'mobile',
    publisher: 'Birdcoder Mobile',
    installs: '31.4k installs',
    version: 'v1.8.2',
    installCmd: 'birdcoder app install @birdcoder/mobile-review',
    permissions: 'Push Relay · Biometric Approval',
    description:
      'Streams sandbox test status, concise diff summaries, and one-tap merge approvals directly to Birdcoder iOS and Android.',
  },
  {
    id: 'postgres-mcp',
    slug: '@birdcoder/postgres-mcp',
    name: 'Postgres Explain MCP',
    category: 'connectors',
    publisher: 'Birdcoder Data',
    installs: '28.9k installs',
    version: 'v1.5.1',
    installCmd: 'birdcoder mcp add postgres --read-only',
    permissions: 'EXPLAIN ANALYZE · Schema metadata only',
    description:
      'Inspects table indexes, detects N+1 query plans, and validates Drizzle or Prisma migrations against ephemeral branches.',
  },
  {
    id: 'figma-tokens-sync',
    slug: '@birdcoder/figma-bridge',
    name: 'Figma Design-to-Code Bridge',
    category: 'connectors',
    publisher: 'Design Systems',
    installs: '24.1k installs',
    version: 'v2.1.0',
    installCmd: 'birdcoder app install @birdcoder/figma-bridge',
    permissions: 'Figma Variables · Tailwind v4 tokens',
    description:
      'Translates Figma frames, color tokens, and spacing scales into accessible React and React Native components.',
  },
  {
    id: 'sec-audit-pack',
    slug: '@birdcoder/security-guard',
    name: 'OWASP & Dependency Guard',
    category: 'security',
    publisher: 'Birdcoder Security',
    installs: '19.6k installs',
    version: 'v3.0.4',
    installCmd: 'birdcoder app install @birdcoder/security-guard',
    permissions: 'Static AST scan · Zero outbound network',
    description:
      'Audits SSRF, SQL injection, leaked secrets, and vulnerable transitive dependencies inside every agent worktree.',
  },
  {
    id: 'expo-mobile-runner',
    slug: '@birdcoder/expo-sim',
    name: 'iOS & Android Simulator Runner',
    category: 'mobile',
    publisher: 'Mobile Guild',
    installs: '16.2k installs',
    version: 'v1.4.0',
    installCmd: 'birdcoder app install @birdcoder/expo-sim',
    permissions: 'Simulator CLI · Screenshot diffing',
    description:
      'Boots headless iOS Simulator and Android Emulator builds after mobile code edits and captures UI verification frames.',
  },
];

export interface ScaffoldTemplate {
  id: ScaffoldTemplateId;
  name: string;
  stack: string;
  runtime: string;
  defaultModules: ScaffoldModuleId[];
}

export const SCAFFOLD_TEMPLATES: ScaffoldTemplate[] = [
  {
    id: 'web-fullstack',
    name: 'Full-Stack Web App',
    stack: 'React 19 · Vite · Express · TypeScript',
    runtime: 'Node.js 22+',
    defaultModules: ['auth', 'postgres', 'i18n', 'ci'],
  },
  {
    id: 'mobile-native',
    name: 'Native Mobile App',
    stack: 'Expo SDK 53 · React Native · iOS & Android',
    runtime: 'iOS 17+ / Android 14+',
    defaultModules: ['auth', 'i18n', 'mobile-sync', 'e2e'],
  },
  {
    id: 'ai-service',
    name: 'Agent Microservice',
    stack: 'Fastify · @birdcoder/sdk · Docker',
    runtime: 'Linux / Cloud VM',
    defaultModules: ['auth', 'postgres', 'ci', 'e2e'],
  },
  {
    id: 'cross-platform',
    name: 'Cross-Platform App',
    stack: 'UniApp / Taro · Mini-Program & H5 + App',
    runtime: 'iOS · Android · Web',
    defaultModules: ['auth', 'i18n', 'mobile-sync'],
  },
];

export const SCAFFOLD_MODULES: { id: ScaffoldModuleId; label: string; flag: string }[] = [
  { id: 'auth', label: 'Birdcoder Auth & RBAC', flag: 'auth' },
  { id: 'postgres', label: 'Postgres + Drizzle', flag: 'db' },
  { id: 'i18n', label: 'i18n & Dark Mode', flag: 'i18n' },
  { id: 'ci', label: 'GitHub Actions CI', flag: 'ci' },
  { id: 'e2e', label: 'Playwright / Detox E2E', flag: 'e2e' },
  { id: 'mobile-sync', label: 'Birdcoder Mobile Relay', flag: 'mobile-sync' },
];

