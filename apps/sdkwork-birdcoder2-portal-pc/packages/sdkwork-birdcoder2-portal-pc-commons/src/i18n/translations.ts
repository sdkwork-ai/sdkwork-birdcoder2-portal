import type {
  InstallMethod,
  PlanTier,
  ReasoningEffort,
  SandboxProfile,
  SurfaceId,
  ThreadStatus,
} from '@sdkwork/birdcoder2-portal-pc-core';
import type { SupportedLocale, ThemePreference } from '@sdkwork/birdcoder2-portal-pc-core';

export interface TranslationSchema {
  meta: {
    title: string;
    description: string;
  };
  common: {
    copy: string;
    copied: string;
    close: string;
    light: string;
    dark: string;
    system: string;
  };
  preferences: {
    languageLabel: string;
    selectLanguageAria: string;
    themeLabel: string;
    themeAria: string;
    themeNames: Record<ThemePreference, string>;
  };
  header: {
    homeLabel: string;
    openPlatformCta: string;
    tryCta: string;
    openMenuAria: string;
    closeMenuAria: string;
    referenceLinks: {
      id: 'api-reference' | 'sdk-reference';
      label: string;
      href: string;
    }[];
    navGroups: {
      id: string;
      label: string;
      href: string;
      featuredTitle: string;
      featuredCopy: string;
      items: {
        label: string;
        description: string;
        href: string;
        action?: 'download';
        surface?: SurfaceId;
      }[];
    }[];
  };
  hero: {
    kicker: string;
    positioningEyebrow: string;
    headline: string;
    subhead: string;
    capabilityPillars: string[];
    primaryCta: string;
    secondaryCta: string;
    trustedBy: string;
    copyCliAria: string;
    switchThemeToLight: string;
    switchThemeToDark: string;
    worktreesTitle: string;
    filterAll: string;
    filterReview: string;
    filterRunning: string;
    statusLabels: Record<ThreadStatus, string>;
    composerLabel: string;
    composerPlaceholder: string;
    composerSubmitAria: string;
    completeChecks: string;
    approveMerge: string;
    mergedToMain: string;
    changedFiles: string;
    agentTrace: string;
    linesUnit: string;
    promptLabel: string;
    threadOverrides: Record<
      string,
      {
        title: string;
        summary: string;
        checksPassed: string;
        checksDone?: string;
        updatedAt: string;
        readyUpdatedAt?: string;
        mergedUpdatedAt?: string;
        prompt?: string;
        steps?: { label: string; detail: string; duration?: string }[];
      }
    >;
  };
  surfaces: {
    kicker: string;
    headline: string;
    tablistAria: string;
    copiedCta: string;
    items: Record<
      SurfaceId,
      {
        label: string;
        eyebrow: string;
        headline: string;
        description: string;
        highlights: string[];
        ctaLabel: string;
      }
    >;
    appMockup: {
      title: string;
      platforms: string;
      footerLeft: string;
      footerRight: string;
      cards: { wt: string; task: string; state: string; diff: string }[];
    };
    cliMockup: {
      noteOverrides: Record<InstallMethod, string>;
      promptLine: string;
      step1: string;
      step2: string;
      step3: string;
    };
    ideMockup: {
      status: string;
      chatTitle: string;
      userMsg: string;
      agentMsgPrefix: string;
      agentMsgMiddle: string;
      agentMsgSuffix: string;
      footerLeft: string;
      footerRight: string;
    };
    cloudMockup: {
      title: string;
      activeContainers: string;
      footer: string;
      vms: { env: string; repo: string; status: string; time: string }[];
    };
  };
  capabilities: {
    kicker: string;
    headline: string;
    review: {
      eyebrow: string;
      headline: string;
      bodyBefore: string;
      bodyAfter: string;
      prLine: string;
      commentPrefix: string;
      comment1: string;
      comment2: string;
      comment3: string;
      comment4: string;
      resolvedLine: string;
      statusResolved: string;
      statusPending: string;
      resetBtn: string;
      applyBtn: string;
    };
    multiAgent: {
      eyebrow: string;
      headline: string;
      body: string;
      agents: { label: string; detail: string; state: string }[];
    };
    skills: {
      eyebrow: string;
      headline: string;
      bodyBefore: string;
      bodyAfter: string;
      items: { name: string; desc: string }[];
    };
    automation: {
      eyebrow: string;
      headline: string;
      bodyBefore: string;
      bodyAfter: string;
      cmdLine2: string;
    };
    sandbox: {
      eyebrow: string;
      headline: string;
      tabs: Record<SandboxProfile, string>;
      fsLabel: string;
      netLabel: string;
      profiles: Record<
        SandboxProfile,
        {
          fsAccess: string;
          network: string;
          description: string;
        }
      >;
    };
  };
  continuity: {
    kicker: string;
    headline: string;
    stepOf: string;
    replay: string;
    nextStep: string;
    scenarios: {
      id: string;
      title: string;
      repo: string;
      steps: {
        stage: string;
        surface: string;
        statusLabel: string;
        output: string;
      }[];
    }[];
  };
  benchmarks: {
    kicker: string;
    headline: string;
    description: string;
    effortLabel: string;
    tablistAria: string;
    profileSuffix: string;
    vsBaseline: string;
    priorBaseline: string;
    efforts: Record<
      ReasoningEffort,
      {
        label: string;
        avgTime: string;
        summary: string;
      }
    >;
    suites: Record<
      string,
      {
        suite: string;
        description: string;
      }
    >;
  };
  testimonials: {
    kicker: string;
    headline: string;
    allTeams: string;
    quotes: Record<
      string,
      {
        company?: string;
        author?: string;
        metric: string;
        quote: string;
        role: string;
      }
    >;
  };
  pricing: {
    kicker: string;
    headline: string;
    tablistAria: string;
    workspaceTab: string;
    apiTab: string;
    workspacePlans: PlanTier[];
    apiPlans: PlanTier[];
  };
  faq: {
    kicker: string;
    headline: string;
    items: {
      id: string;
      question: string;
      answer: string;
    }[];
  };
  footer: {
    ctaHeadline: string;
    ctaSubhead: string;
    primaryCta: string;
    secondaryCta: string;
    tagline: string;
    columns: {
      heading: string;
      links: { label: string; href: string; surface?: SurfaceId }[];
    }[];
    copyright: string;
    terms: string;
    privacy: string;
    security: string;
    icpText: string;
    policeText: string;
  };
  modal: {
    title: string;
    subtitle: string;
    closeAria: string;
    tabs: { id: 'macos' | 'windows' | 'cli' | 'ide'; label: string }[];
    macos: {
      title: string;
      desc: string;
      downloadBtn: string;
      prepared: string;
    };
    windows: {
      title: string;
      desc: string;
      downloadBtn: string;
      copyBtn: string;
      prepared: string;
    };
    cli: {
      copyAria: string;
    };
    ide: {
      jetbrainsName: string;
      jetbrainsCmd: string;
      copiedToast: string;
    };
  };
}

export const TRANSLATIONS: Record<SupportedLocale, TranslationSchema> = {
  en: {
    meta: {
      title: 'Birdcoder — Multi-Agent Software Engineering Platform',
      description:
        'Orchestrate Codex, Claude Code, and OpenCode in parallel Git worktrees and cloud sandboxes. One engineering agent across Desktop, CLI, IDE, Cloud, and Mobile with 60+ foundation models.',
    },
    common: {
      copy: 'Copy',
      copied: 'Copied',
      close: 'Close',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
    },
    preferences: {
      languageLabel: 'Language',
      selectLanguageAria: 'Select interface language',
      themeLabel: 'Appearance',
      themeAria: 'Choose color theme',
      themeNames: {
        light: 'Light',
        dark: 'Dark',
        system: 'System',
      },
    },
    header: {
      homeLabel: 'Home',
      openPlatformCta: 'Open Platform',
      tryCta: 'Try Birdcoder',
      openMenuAria: 'Open navigation menu',
      closeMenuAria: 'Close navigation menu',
      referenceLinks: [
        { id: 'api-reference', label: 'API Market', href: '#/developers/api-reference' },
        { id: 'sdk-reference', label: 'SDK Market', href: '#/developers/sdk-reference' },
      ],
      navGroups: [
        {
          id: 'research',
          label: 'Research',
          href: '#/research/overview',
          featuredTitle: 'Frontier coding intelligence',
          featuredCopy:
            'Explore how Birdcoder scales test-time reasoning across repositories, shells, and pull requests.',
          items: [
            { label: 'Birdcoder Overview', description: 'The same agent everywhere you code', href: '#/research/overview' },
            { label: 'Coding Benchmarks', description: 'SWE-bench Verified & Terminal-Bench', href: '#/research/benchmarks' },
            { label: 'Local & Cloud Continuity', description: 'Seamless context handoffs across surfaces', href: '#/research/continuity' },
          ],
        },
        {
          id: 'products',
          label: 'Products',
          href: '#/products/app',
          featuredTitle: 'Birdcoder Platform',
          featuredCopy:
            'One subscription across the Birdcoder desktop app, mobile app, CLI, IDE extensions, Marketplace, and Cloud.',
          items: [
            { label: 'Birdcoder App', description: 'macOS & Windows command center for parallel worktrees', href: '#/products/app', surface: 'app' },
            { label: 'Birdcoder CLI & IDE', description: 'Terminal agent plus VS Code, Cursor & JetBrains', href: '#/products/cli-ide', surface: 'cli' },
            { label: 'Birdcoder Cloud', description: 'Async Linux containers at birdcoder.dev', href: '#/products/cloud', surface: 'cloud' },
            { label: 'Birdcoder Mobile', description: 'iOS & Android companion for diffs & approvals', href: '#/products/mobile', surface: 'mobile' },
            { label: 'Marketplace Hub', description: 'API, SDK, MCP, Plugins, Agent & Skills ecosystem', href: '#/products/appstore' },
            { label: 'App Scaffolding', description: 'Generate web, mobile & agent repositories', href: '#/products/scaffolding' },
            { label: 'Multi-Agent & Parity', description: 'Parallel Codex, Claude Code & OpenCode runtimes', href: '#/products/multi-agent' },
          ],
        },
        {
          id: 'marketplace',
          label: 'Marketplace',
          href: '#/products/appstore',
          featuredTitle: 'Complete Developer Market Ecosystem',
          featuredCopy:
            'Browse API, SDK, MCP, Plugins, Agent, and Skills catalogs—select any capability, customize parameters, and test live calls.',
          items: [
            { label: 'API Market', description: 'Invoke REST endpoints for tasks, diff review & sandboxes', href: '#/marketplace/api' },
            { label: 'SDK Market', description: 'TypeScript, Python & Go SDK clients with live test console', href: '#/marketplace/sdk' },
            { label: 'MCP Market', description: 'Postgres Explain, Figma Tokens & Playwright MCP servers', href: '#/marketplace/mcp' },
            { label: 'Plugins Market', description: 'VS Code, JetBrains, GitHub Actions & Mobile relay plugins', href: '#/marketplace/plugins' },
            { label: 'Agent Market', description: 'PR Guardian, Query Profiler & Mobile QA autonomous agents', href: '#/marketplace/agent' },
            { label: 'Skills Market', description: 'Composable SKILL.md playbooks for OWASP, DDL & WCAG AA', href: '#/marketplace/skills' },
          ],
        },
        {
          id: 'safety',
          label: 'Safety',
          href: '#/safety/sandbox',
          featuredTitle: 'Sandboxed by design',
          featuredCopy:
            'Every Birdcoder task runs with explicit filesystem boundaries, OS seatbelts, and isolated cloud VMs.',
          items: [
            { label: 'Sandboxed Security', description: 'Read-only, worktree, and cloud VM profiles', href: '#/safety/sandbox' },
            { label: 'Automated Code Reviews', description: 'Catch regressions before merge', href: '#/safety/reviews' },
            { label: 'Enterprise Privacy', description: 'Zero data retention & SOC 2 Type II', href: '#/safety/privacy' },
          ],
        },
        {
          id: 'business',
          label: 'Business',
          href: '#/business/stories',
          featuredTitle: 'Trusted by engineering teams',
          featuredCopy:
            'See how teams at Alibaba Cloud, Tencent Cloud, ByteDance, Huawei, and Xiaomi ship faster with Birdcoder.',
          items: [
            { label: 'Customer Stories', description: 'What builders are saying', href: '#/business/stories' },
            { label: 'Business & Enterprise', description: 'Shared usage pools & SAML SSO', href: '#/business/enterprise' },
            { label: 'Birdcoder API', description: 'Pay-as-you-go CLI & CI automation', href: '#/business/api' },
          ],
        },
        {
          id: 'developers',
          label: 'Developers',
          href: '#/developers/api-reference',
          featuredTitle: 'API Market, SDK Market & Surfaces',
          featuredCopy:
            'Explore Postman-compatible API collections, typed SDK marketplace clients, open-source CLI, IDE extensions, and project scaffolds.',
          items: [
            { label: 'API Market', description: 'Categorized API collections, environments, assertions & live runner', href: '#/developers/api-reference' },
            { label: 'SDK Market', description: 'Verified TypeScript, Python, Go, Rust & CLI SDK packages', href: '#/developers/sdk-reference' },
            { label: 'Birdcoder Desktop & Mobile', description: 'macOS, Windows, iOS 17+ & Android 14+', href: '#/developers/desktop-mobile', surface: 'mobile' },
            { label: 'Birdcoder CLI', description: 'Open-source terminal agent via npm or brew', href: '#/developers/cli', surface: 'cli' },
            { label: 'App Development Scaffolding', description: 'Full-stack web, mobile & service templates', href: '#/developers/scaffolding' },
            { label: 'Download & Quickstart', description: 'Install Birdcoder across devices', href: '#/developers/quickstart' },
          ],
        },
        {
          id: 'company',
          label: 'Company',
          href: '#/company/about',
          featuredTitle: 'Birdcoder Engineering',
          featuredCopy:
            'Our mission is to empower every developer and engineering organization with reliable, sandboxed software agents.',
          items: [
            { label: 'About Birdcoder', description: 'Research, engineering, and product mission', href: '#/company/about' },
            { label: 'Frequently Asked Questions', description: 'Plans, security, privacy & OS support', href: '#/company/faq' },
            { label: 'Customer Stories', description: 'How engineering teams ship with Birdcoder', href: '#/company/customers' },
            { label: 'Security & Compliance', description: 'SOC 2 Type II, SAML SSO & zero retention', href: '#/company/compliance' },
          ],
        },
      ],
    },
    hero: {
      kicker: 'Birdcoder',
      positioningEyebrow: 'Multi-Agent Engineering Harness · Unified 5-Surface Delivery',
      headline: 'Parallel AI agents built for real-world codebases',
      subhead:
        'Orchestrate Codex, Claude Code, and OpenCode in isolated Git worktrees with 60+ global foundation models—spanning Desktop, CLI, IDE, Cloud sandboxes, and Mobile from architecture to verified PR merge.',
      capabilityPillars: [
        'Codex · Claude Code · OpenCode',
        '60+ Foundation Model Routing',
        'Isolated Worktrees & Cloud Sandboxes',
        'Verified Trace, Diff & PR Merge',
      ],
      primaryCta: 'Download for macOS',
      secondaryCta: 'Try on web',
      trustedBy: 'Unified routing across 60+ global & domestic foundation models and cloud providers',
      copyCliAria: 'Copy npm install command',
      switchThemeToLight: 'Switch app preview to light theme',
      switchThemeToDark: 'Switch app preview to dark theme',
      worktreesTitle: 'Active worktrees',
      filterAll: 'All',
      filterReview: 'Review',
      filterRunning: 'Running',
      statusLabels: {
        running: 'Running',
        review_ready: 'Review ready',
        merged: 'Merged',
      },
      composerLabel: 'Delegate a new coding task to Birdcoder',
      composerPlaceholder: 'Assign a new task to Birdcoder...',
      composerSubmitAria: 'Run Birdcoder task',
      completeChecks: 'Complete checks',
      approveMerge: 'Approve & merge',
      mergedToMain: 'Merged to main',
      changedFiles: 'Changed files',
      agentTrace: 'Agent trace',
      linesUnit: 'lines',
      promptLabel: 'Prompt',
      threadOverrides: {},
    },
    surfaces: {
      kicker: 'One agent, five surfaces',
      headline: 'Built to meet you in your editor, terminal, phone, or browser.',
      tablistAria: 'Birdcoder surfaces',
      copiedCta: 'Copied install command',
      items: {
        app: {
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
        cli: {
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
        ide: {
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
        cloud: {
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
        mobile: {
          label: 'Birdcoder Mobile',
          eyebrow: 'iOS 17+ · Android 14+',
          headline: 'Review diffs and steer agents from your pocket.',
          description:
            'Receive instant push alerts when cloud sandboxes finish, inspect file diffs hunk by hunk, dictate follow-up prompts by voice, and approve pull requests straight from iPhone or Android.',
          highlights: [
            'Live push notifications when sandbox tests pass',
            'Touch-friendly hunk diff review & 1-tap PR approval',
            'Biometric Birdcoder sign-in with full desktop & cloud sync',
          ],
          ctaLabel: 'Get Birdcoder Mobile',
        },
      },
      appMockup: {
        title: 'Parallel Worktree Queue',
        platforms: 'macOS · Windows',
        footerLeft: 'Zero branch switching conflicts',
        footerRight: 'Syncs with Birdcoder Plus & Pro',
        cards: [
          { wt: 'worktree-01', task: 'Refactor GraphQL resolver batching', state: 'Ready for review', diff: '+84 -29' },
          { wt: 'worktree-02', task: 'Add Playwright checkout smoke tests', state: 'Running 4 / 6 specs', diff: '+112 -0' },
          { wt: 'worktree-03', task: 'Upgrade Stripe SDK v17 webhooks', state: 'Passed 22 checks', diff: '+47 -31' },
          { wt: 'worktree-04', task: 'Fix dark contrast on BillingSettings', state: 'Merged to main', diff: '+19 -14' },
        ],
      },
      cliMockup: {
        noteOverrides: {
          npm: 'Node.js 22+ · Sign in with Birdcoder or API key',
          brew: 'macOS & Linux native binary via Homebrew',
          curl: 'Installs Rust binary directly to ~/.local/bin',
          powershell: 'Native Windows x64 & ARM64 binary',
        },
        promptLine: '"Trace flaky timeout in settlement.spec.ts and fix"',
        step1: '• Read src/jobs/settlement.ts (142 lines)',
        step2: '• Replaced non-deterministic Date.now() mock with fake timers',
        step3: '✓ Ran vitest --repeat 20 tests/settlement.spec.ts (20/20 passed)',
      },
      ideMockup: {
        status: 'Birdcoder Extension active',
        chatTitle: 'Birdcoder Inline Chat',
        userMsg: '@rateLimiter.ts Prevent orphan keys if process crashes between incr and expire.',
        agentMsgPrefix: 'Switched to atomic',
        agentMsgMiddle: 'pipeline and added',
        agentMsgSuffix: 'recovery guard.',
        footerLeft: 'Works in Cursor & JetBrains',
        footerRight: 'Hunk applied',
      },
      cloudMockup: {
        title: 'Cloud Sandbox Fleet',
        activeContainers: '3 containers active',
        footer: 'Tasks keep executing in isolated containers even after you close your laptop.',
        vms: [
          { env: 'ubuntu-24.04 · node-22', repo: 'acme/storefront', status: 'PR #491 ready · 42/42 tests passed', time: 'Finished in 3m 12s' },
          { env: 'ubuntu-24.04 · python-3.12', repo: 'acme/ml-inference', status: 'Benchmarking batch size 64...', time: 'Running · 1m 48s' },
          { env: 'ubuntu-24.04 · rust-1.84', repo: 'acme/edge-router', status: 'PR #118 ready · Zero clippy warnings', time: 'Finished in 4m 05s' },
        ],
      },
    },
    capabilities: {
      kicker: 'Capabilities',
      headline: 'Built for real engineering workflows, from first draft to production review.',
      review: {
        eyebrow: 'Automated Code Reviews',
        headline: 'Catch subtle regressions before humans ever open the diff.',
        bodyBefore: 'Tag',
        bodyAfter:
          'on any pull request or enable automatic repo reviews to flag race conditions, missing migrations, and backward-compatibility breaks.',
        prLine: 'Line 74',
        commentPrefix: 'Birdcoder Review:',
        comment1: 'Calling',
        comment2: 'introduces binary floating-point drift on JPY/EUR rounding when',
        comment3: 'is',
        comment4: '. Convert from cents integer before scaling.',
        resolvedLine: 'Committed suggestion to PR #918 · pytest billing/ passed (34/34)',
        statusResolved: 'Resolved by Birdcoder',
        statusPending: 'High-confidence bug · 1-click patch',
        resetBtn: 'Reset preview',
        applyBtn: 'Apply suggested fix',
      },
      multiAgent: {
        eyebrow: 'Multi-Agent Workspaces',
        headline: 'Orchestrate Codex, Claude Code & OpenCode in parallel.',
        body: 'Run heterogeneous agent kernels concurrently—a backend refactor in Codex, a UI migration in Claude Code, and an LSP schema sync in OpenCode inside isolated Git worktrees.',
        agents: [
          { label: 'Claude Code · CLAUDE.md', detail: 'Migrated checkout form & PostToolUse hooks', state: 'Done' },
          { label: 'Codex · AGENTS.md', detail: 'Added idempotency middleware & auth tests', state: 'Testing' },
          { label: 'OpenCode · opencode.json', detail: 'Synced OpenAPI 3.1 schema via LSP', state: 'Done' },
        ],
      },
      skills: {
        eyebrow: 'Skills & MCP',
        headline: 'Connect the tools your team already ships with.',
        bodyBefore: 'Package team conventions into reusable',
        bodyAfter: 'playbooks and connect Model Context Protocol servers for Figma, Linear, Postgres, and Playwright.',
        items: [
          { name: 'figma-mcp', desc: 'Inspect design tokens' },
          { name: 'playwright-cli', desc: 'Verify rendered DOM' },
          { name: 'linear-mcp', desc: 'Link PR to issue ENG-412' },
        ],
      },
      automation: {
        eyebrow: 'Automations & CI',
        headline: 'Put recurring maintenance on autopilot.',
        bodyBefore: 'Schedule background sweeps for flaky test triage, dependency bumps, and release notes—or invoke',
        bodyAfter: 'headless inside GitHub Actions.',
        cmdLine2: '"Triage new CI failures on main"',
      },
      sandbox: {
        eyebrow: 'Sandboxed Security',
        headline: 'Explicit permission boundaries.',
        tabs: {
          read_only: 'Read-only',
          workspace_write: 'Sandbox',
          cloud_isolated: 'Cloud VM',
        },
        fsLabel: 'Filesystem',
        netLabel: 'Network',
        profiles: {
          read_only: {
            fsAccess: 'Read-only workspace mount',
            network: 'Blocked',
            description: 'Safely inspect architecture, trace call graphs, and answer codebase questions without touching files.',
          },
          workspace_write: {
            fsAccess: 'Scoped to Git worktree',
            network: 'Blocked by OS seatbelts',
            description:
              'Default local mode for Birdcoder CLI and App. OS-level sandboxing restricts writes strictly to the active repository directory.',
          },
          cloud_isolated: {
            fsAccess: 'Ephemeral Linux container',
            network: 'Disabled during agent execution',
            description:
              'Every Birdcoder Cloud task executes inside a dedicated container with internet disabled after dependency installation.',
          },
        },
      },
    },
    continuity: {
      kicker: 'Local & cloud continuity',
      headline: 'Start locally. Hand off to the cloud without losing context.',
      stepOf: 'Step {current} of {total}',
      replay: 'Replay workflow',
      nextStep: 'Next handoff step',
      scenarios: [
        {
          id: 'checkout-latency',
          title: 'Trace and fix N+1 checkout query',
          repo: 'shop/checkout-core',
          steps: [
            {
              stage: '1. Start locally in CLI',
              surface: 'Birdcoder CLI',
              statusLabel: 'Local context captured',
              output: 'Indexed 148 files · Located sequential SKU lookups in CheckoutService.loadCartItems() · Prepared batch loader patch.',
            },
            {
              stage: '2. Hand off to Birdcoder Cloud',
              surface: 'Birdcoder Cloud',
              statusLabel: 'Cloud container synced',
              output: 'Spun up isolated Postgres + Redis seed container · Ran 64 integration specs and k6 500-RPS load verification.',
            },
            {
              stage: '3. Automated PR & Review',
              surface: 'GitHub + Birdcoder App',
              statusLabel: 'Ready to merge',
              output: 'PR #1204 opened · Birdcoder Review verified zero schema lock regressions · p95 latency improved 410ms -> 38ms.',
            },
          ],
        },
        {
          id: 'security-patch',
          title: 'Patch JWT audience validation & add tests',
          repo: 'core/identity-gateway',
          steps: [
            {
              stage: '1. Flagged in IDE Extension',
              surface: 'VS Code · Birdcoder',
              statusLabel: 'Inline audit',
              output: 'Detected missing aud claim verification in verifyServiceToken() · Highlighted 3 affected microservices.',
            },
            {
              stage: '2. Delegate matrix test run',
              surface: 'Birdcoder Cloud',
              statusLabel: 'Parallel suite',
              output: 'Executed cross-service test matrix across auth-proxy, billing-api, and webhooks-worker simultaneously.',
            },
            {
              stage: '3. Approve diff in Desktop App',
              surface: 'Birdcoder App',
              statusLabel: 'Approved & merged',
              output: 'Reviewed unified diff across 4 files in worktree-07 · Merged with signed commit.',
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
              statusLabel: 'Thread context synced',
              output: 'Parsed Sentry stack trace from thread · Reproduced connection pool exhaustion in staging replay.',
            },
            {
              stage: '2. Run isolated cloud fix',
              surface: 'Birdcoder Cloud',
              statusLabel: 'Sandbox verified',
              output: 'Bounded keep-alive socket pool & added exponential retry jitter · 38 / 38 resilience tests passed.',
            },
            {
              stage: '3. Post PR link back to thread',
              surface: 'GitHub + Slack',
              statusLabel: 'Merged to main',
              output: 'On-call engineer reviewed inline diff in Birdcoder App and merged in 90 seconds.',
            },
          ],
        },
      ],
    },
    benchmarks: {
      kicker: 'Frontier coding performance',
      headline: 'Dial reasoning effort to match the task.',
      description:
        'From quick inline fixes to multi-service architectural migrations, Birdcoder scales test-time compute seamlessly so you never trade reliability for latency.',
      effortLabel: 'Reasoning effort',
      tablistAria: 'Reasoning effort level',
      profileSuffix: 'reasoning profile',
      vsBaseline: 'vs baseline',
      priorBaseline: 'Prior generation baseline',
      efforts: {
        low: {
          label: 'Low',
          avgTime: '18s avg',
          summary: 'Fast inline completions, syntax refactors, and single-file edits.',
        },
        medium: {
          label: 'Medium',
          avgTime: '52s avg',
          summary: 'Balanced speed and multi-file test verification for daily tickets.',
        },
        high: {
          label: 'High',
          avgTime: '2.1m avg',
          summary: 'Deep cross-repository tracing, migration planning, and thorough PR audits.',
        },
        xhigh: {
          label: 'Extra High',
          avgTime: '4.6m avg',
          summary: 'Maximum test-time compute for complex concurrency bugs and large refactors.',
        },
      },
      suites: {
        'SWE-bench Verified': {
          suite: 'SWE-bench Verified',
          description: 'End-to-end resolution of real open-source GitHub issues across 500 tasks',
        },
        'Terminal-Bench': {
          suite: 'Terminal-Bench',
          description: 'Multi-step shell debugging, build fixes, and environment configuration',
        },
        'Code Review Precision': {
          suite: 'Code Review Precision',
          description: 'Catching backward-compatibility bugs and concurrency hazards on production PRs',
        },
      },
    },
    testimonials: {
      kicker: 'Engineering teams',
      headline: 'What builders are saying',
      allTeams: 'All teams',
      quotes: {
        'alibaba-cloud': {
          company: 'Alibaba Cloud',
          author: 'Zhiyuan Chen',
          metric: 'Primary architecture harness',
          quote:
            'At Alibaba Cloud, Birdcoder CLI has completely replaced every other agentic harness for our core cloud-native architecture and deep reasoning workflows.',
          role: 'Chief Architect',
        },
        'tencent-cloud': {
          company: 'Tencent Cloud',
          author: 'Mingzhe Zhou',
          metric: '30–50% faster iteration',
          quote:
            'At Tencent Cloud, Birdcoder transformed how we build by cutting early iteration time by 30–50%, freeing engineers to focus on distributed system design and reliability.',
          role: 'Mobile & Mini-Program Lead',
        },
        bytedance: {
          company: 'ByteDance',
          author: 'Xiaowen Lin',
          metric: 'Weekend vs. quarter',
          quote:
            'With Birdcoder, we ship in a weekend what previously took a quarter. It’s become our go-to engineering harness for high-concurrency platform initiatives.',
          role: 'Staff Software Engineer',
        },
        huawei: {
          company: 'Huawei',
          author: 'Yuhang Zhang',
          metric: 'Higher-confidence PRs',
          quote:
            'The recent Birdcoder releases have been a step change. Birdcoder PR reviews catch subtle memory and concurrency bugs early, and we are rolling out the CLI and desktop app across more teams.',
          role: 'AI DevX Team Lead',
        },
        xiaomi: {
          company: 'Xiaomi',
          author: 'Zihan Wang',
          metric: '#1 Python & IoT review benchmark',
          quote:
            'Birdcoder performed best in our backend Python and embedded gateway code-review benchmark. It caught tricky backward-compatibility issues that every other automated reviewer missed.',
          role: 'Senior Software Engineer',
        },
      },
    },
    pricing: {
      kicker: 'Included with Birdcoder',
      headline: 'One subscription across desktop, mobile, CLI, IDE, and cloud.',
      tablistAria: 'Birdcoder billing options',
      workspaceTab: 'Birdcoder Plans',
      apiTab: 'Birdcoder API',
      workspacePlans: [
        {
          name: 'Free & Go',
          price: '$0 – $8',
          cadence: 'per month',
          summary: 'Explore Birdcoder on lightweight local edits and quick coding questions.',
          includes: [
            'Try Birdcoder in Web & CLI',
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
            'Desktop App, Mobile, CLI, IDE & Cloud',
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
      ],
      apiPlans: [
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
      ],
    },
    faq: {
      kicker: 'Questions & answers',
      headline: 'Frequently asked questions',
      items: [
        {
          id: 'included-plans',
          question: 'Which Birdcoder plans include Birdcoder?',
          answer:
            'Birdcoder is included across Birdcoder Free, Go, Plus, Pro, Business, and Enterprise workspaces. You sign in with your Birdcoder account across the desktop app, CLI, IDE extension, and Birdcoder Cloud, or authenticate the CLI via a Birdcoder API key for pay-as-you-go billing.',
        },
        {
          id: 'local-vs-cloud',
          question: 'How does Birdcoder keep local repositories and cloud sandboxes isolated?',
          answer:
            'Locally, every parallel task in the desktop app runs in its own Git worktree with OS-level filesystem and network sandboxing enabled by default. In Birdcoder Cloud, tasks execute inside ephemeral Linux containers where outbound internet access is disabled once dependencies finish installing.',
        },
        {
          id: 'code-privacy',
          question: 'Does Birdcoder train on my private repositories or code diffs?',
          answer:
            'Never for Birdcoder Business, Enterprise, or Birdcoder API usage—zero data retention and zero training on your repositories are enforced by default, backed by SOC 2 Type II controls and SAML SSO. Individual workspace users can also disable training in privacy settings at any time.',
        },
        {
          id: 'ides-and-os',
          question: 'Which operating systems, editors, and team integrations are supported?',
          answer:
            'The Birdcoder desktop app is available for macOS (Apple Silicon) and Windows 11. The open-source Birdcoder CLI runs on macOS, Linux, and Windows, IDE extensions support VS Code, Cursor, Windsurf, and JetBrains IDEs, and team integrations connect directly with GitHub, Slack, Linear, and MCP servers.',
        },
        {
          id: 'handoff-continuity',
          question: 'Can I start a task locally and move it to Birdcoder Cloud or Slack?',
          answer:
            'Yes. Any thread started in the Birdcoder CLI, IDE extension, or desktop app can be pushed to Birdcoder Cloud with full repository context, or triggered directly from a Slack @birdcoder mention and later reviewed inside the desktop app or a GitHub pull request.',
        },
        {
          id: 'multi-agent-parity',
          question: 'How does Birdcoder align with Codex, Claude Code, and OpenCode?',
          answer:
            'Birdcoder natively discovers AGENTS.md, ~/.codex/config.toml, CLAUDE.md, PreToolUse/PostToolUse hooks, opencode.json, .mcp.json, and SKILL.md files—allowing you to run Codex, Claude Code, and OpenCode concurrently in isolated Git worktrees with unified diff review.',
        },
      ],
    },
    footer: {
      ctaHeadline: 'Start coding with Birdcoder',
      ctaSubhead:
        'Included with Birdcoder Plus, Pro, Business, and Enterprise—or get started locally with the open-source CLI.',
      primaryCta: 'Download Birdcoder App',
      secondaryCta: 'Explore CLI & Cloud',
      tagline:
        'Birdcoder is a unified software engineering agent spanning desktop, terminal, IDE, and isolated cloud environments.',
      columns: [
        {
          heading: 'Our Research',
          links: [
            { label: 'Research Index', href: '#/research/overview' },
            { label: 'Local & Cloud Continuity', href: '#/research/continuity' },
            { label: 'Safety & Alignment', href: '#/safety/sandbox' },
            { label: 'Birdcoder Benchmarks', href: '#/research/benchmarks' },
          ],
        },
        {
          heading: 'Markets & Developers',
          links: [
            { label: 'API Market', href: '#/developers/api-reference' },
            { label: 'SDK Market', href: '#/developers/sdk-reference' },
            { label: 'Full Capability Catalog', href: '#/marketplace/api' },
            { label: 'MCP · Plugins · Agent · Skills', href: '#/products/appstore' },
          ],
        },
        {
          heading: 'For Business',
          links: [
            { label: 'Business & Enterprise', href: '#/business/enterprise' },
            { label: 'Birdcoder API', href: '#/business/api' },
            { label: 'Customer Stories', href: '#/business/stories' },
            { label: 'Security & Privacy', href: '#/safety/privacy' },
          ],
        },
        {
          heading: 'Company',
          links: [
            { label: 'About Birdcoder', href: '#/company/about' },
            { label: 'News', href: '#/company/news' },
            { label: 'Terms & Policies', href: '#/legal/terms' },
            { label: 'Privacy Policy', href: '#/legal/privacy' },
          ],
        },
      ],
      copyright: 'Birdcoder © 2015–2026',
      terms: 'Terms & policies',
      privacy: 'Privacy policy',
      security: 'Security',
      icpText: 'ICP Filing: 京ICP备2025018924号-1',
      policeText: '京公网安备 11010802045128号',
    },
    modal: {
      title: 'Start coding with Birdcoder',
      subtitle: 'Sign in with your Birdcoder account or Birdcoder API key',
      closeAria: 'Close download modal',
      tabs: [
        { id: 'macos', label: 'macOS' },
        { id: 'windows', label: 'Windows' },
        { id: 'cli', label: 'CLI' },
        { id: 'ide', label: 'IDE' },
      ],
      macos: {
        title: 'Birdcoder Desktop App for macOS',
        desc: 'Requires macOS 14.0+ (Apple Silicon M1 or newer). Includes integrated Git worktrees, diff review, and Birdcoder desktop sync.',
        downloadBtn: 'Download .dmg (Apple Silicon)',
        prepared: 'Prepared installer package: {pkg} (Sign in with Birdcoder after dragging to Applications).',
      },
      windows: {
        title: 'Birdcoder Desktop & CLI for Windows',
        desc: 'Native Windows 11 x64 and ARM64 support with WSL2 sandbox integration and PowerShell quickstart.',
        downloadBtn: 'Download Windows Installer',
        copyBtn: 'Copy PowerShell command',
        prepared: 'Prepared installer package: {pkg}.',
      },
      cli: {
        copyAria: 'Copy CLI install command',
      },
      ide: {
        jetbrainsName: 'JetBrains IDEs',
        jetbrainsCmd: 'Install "Birdcoder" from JetBrains Marketplace',
        copiedToast: 'Copied extension command to clipboard.',
      },
    },
  },

  'zh-CN': {
    meta: {
      title: 'Birdcoder — 多智能体并行驱动的 AI 软件工程平台',
      description:
        '在隔离的 Git Worktree 与云端沙箱中并行调度 Codex、Claude Code 与 OpenCode，协同 60+ 国内外大模型与桌面、CLI、IDE、云端、移动端全场景，自动化完成架构设计、编码、测试与 PR 交付。',
    },
    common: {
      copy: '复制',
      copied: '已复制',
      close: '关闭',
      light: '浅色',
      dark: '深色',
      system: '跟随系统',
    },
    preferences: {
      languageLabel: '语言',
      selectLanguageAria: '选择界面语言',
      themeLabel: '外观主题',
      themeAria: '选择显示模式',
      themeNames: {
        light: '浅色',
        dark: '深色',
        system: '系统',
      },
    },
    header: {
      homeLabel: '首页',
      openPlatformCta: '开放平台',
      tryCta: '试用 Birdcoder',
      openMenuAria: '打开导航菜单',
      closeMenuAria: '关闭导航菜单',
      referenceLinks: [
        { id: 'api-reference', label: 'API 市场', href: '#/developers/api-reference' },
        { id: 'sdk-reference', label: 'SDK 市场', href: '#/developers/sdk-reference' },
      ],
      navGroups: [
        {
          id: 'research',
          label: '研究',
          href: '#/research/overview',
          featuredTitle: '前沿编程智能',
          featuredCopy: '了解 Birdcoder 如何在代码库、命令行与 Pull Request 中动态扩展测试时推理算力。',
          items: [
            { label: 'Birdcoder 概览', description: '全终端统一的软件工程智能体', href: '#/research/overview' },
            { label: '基准评测表现', description: 'SWE-bench Verified 与 Terminal-Bench', href: '#/research/benchmarks' },
            { label: '本地与云端无缝衔接', description: '跨终端保持完整工程上下文', href: '#/research/continuity' },
          ],
        },
        {
          id: 'products',
          label: '产品',
          href: '#/products/app',
          featuredTitle: 'Birdcoder 全端平台',
          featuredCopy: '一个 Birdcoder 订阅即可畅享桌面端、移动客户端、CLI、IDE 插件、全域市场与应用脚手架。',
          items: [
            { label: 'Birdcoder 桌面端', description: 'macOS 与 Windows 并行 Worktree 指挥中心', href: '#/products/app', surface: 'app' },
            { label: 'Birdcoder CLI 与 IDE', description: '终端智能体及 VS Code、Cursor、JetBrains 插件', href: '#/products/cli-ide', surface: 'cli' },
            { label: 'Birdcoder Cloud', description: '基于 birdcoder.dev 的异步 Linux 容器', href: '#/products/cloud', surface: 'cloud' },
            { label: 'Birdcoder 移动端', description: 'iOS 与 Android 客户端，随时审阅 Diff 与批准合并', href: '#/products/mobile', surface: 'mobile' },
            { label: '开发者市场总览', description: 'API、SDK、MCP、Plugins、Agent 与 Skills 完整市场', href: '#/products/appstore' },
            { label: '应用开发脚手架', description: '一键生成 Web、移动 App 与智能体微服务工程', href: '#/products/scaffolding' },
            { label: '多 Agent 与协议对齐', description: '并行驾驭 Codex、Claude Code 与 OpenCode 内核', href: '#/products/multi-agent' },
          ],
        },
        {
          id: 'marketplace',
          label: '市场生态',
          href: '#/products/appstore',
          featuredTitle: '完整的 Birdcoder 市场体系',
          featuredCopy: '覆盖 API、SDK、MCP、Plugins、Agent 与 Skills 六大专业市场，支持开发者在线选择调用与工作区接入。',
          items: [
            { label: 'API 市场', description: '任务派发、Diff 审查与沙箱执行 REST 接口在线调用', href: '#/marketplace/api' },
            { label: 'SDK 市场', description: 'TypeScript、Python 与 Go 官方强类型客户端调用台', href: '#/marketplace/sdk' },
            { label: 'MCP 市场', description: 'Postgres 调优、Figma 令牌与 Playwright 巡检协议', href: '#/marketplace/mcp' },
            { label: 'Plugins 插件市场', description: 'VS Code / JetBrains / GitHub Actions / 移动中继插件', href: '#/marketplace/plugins' },
            { label: 'Agent 智能体市场', description: 'PR Guardian 审查、性能调优与模拟器 QA 智能体', href: '#/marketplace/agent' },
            { label: 'Skills 技能市场', description: 'OWASP 安全加固、零停机迁移与 WCAG 无障碍技能包', href: '#/marketplace/skills' },
          ],
        },
        {
          id: 'safety',
          label: '安全',
          href: '#/safety/sandbox',
          featuredTitle: '原生沙箱安全架构',
          featuredCopy: '每个 Birdcoder 任务均在清晰的文件系统权限边界、操作系统隔离与云端虚拟机中运行。',
          items: [
            { label: '沙箱权限隔离', description: '只读、Git Worktree 与云端 VM 三级策略', href: '#/safety/sandbox' },
            { label: '自动化代码审查', description: '合并前自动拦截回归与并发隐患', href: '#/safety/reviews' },
            { label: '企业级隐私保护', description: '默认零数据留存与 SOC 2 Type II 合规', href: '#/safety/privacy' },
          ],
        },
        {
          id: 'business',
          label: '企业',
          href: '#/business/stories',
          featuredTitle: '深受工程团队信赖',
          featuredCopy: '了解阿里云、腾讯云、字节跳动、华为与小米研发团队如何借助 Birdcoder 加速工程交付。',
          items: [
            { label: '客户实践案例', description: '一线工程团队的真实反馈', href: '#/business/stories' },
            { label: '商业版与企业版', description: '团队共享配额与 SAML SSO 单点登录', href: '#/business/enterprise' },
            { label: 'Birdcoder API', description: '按量计费的 CLI 与 CI 自动化集成', href: '#/business/api' },
          ],
        },
        {
          id: 'developers',
          label: '开发者',
          href: '#/developers/api-reference',
          featuredTitle: 'API 市场、SDK 市场与全端工具链',
          featuredCopy: '一站浏览分类化的 Postman 风格 API 集合、多语言 SDK 市场客户端、开源 CLI、IDE 扩展与工程脚手架。',
          items: [
            { label: 'API 市场', description: 'Postman 级接口分类、环境变量、断言测试与集合导出', href: '#/developers/api-reference' },
            { label: 'SDK 市场', description: 'TypeScript、Python、Go、Rust 与 CLI 官方包市场', href: '#/developers/sdk-reference' },
            { label: '桌面应用与移动端', description: 'macOS、Windows、iOS 17+ 与 Android 14+', href: '#/developers/desktop-mobile', surface: 'mobile' },
            { label: 'Birdcoder CLI', description: '通过 npm 或 Homebrew 安装的开源终端智能体', href: '#/developers/cli', surface: 'cli' },
            { label: '应用开发脚手架', description: '全栈 Web、原生移动 App 与多端项目模板', href: '#/developers/scaffolding' },
            { label: '下载与快速开始', description: '一分钟内完成全端安装与配对', href: '#/developers/quickstart' },
          ],
        },
        {
          id: 'company',
          label: '公司',
          href: '#/company/about',
          featuredTitle: '由 Birdcoder 打造',
          featuredCopy: '致力于为每一位开发者与研发团队提供安全可控、可靠交付的软件工程智能体。',
          items: [
            { label: '关于 Birdcoder', description: '研究愿景、工程实践与产品使命', href: '#/company/about' },
            { label: '常见问题 FAQ', description: '订阅权益、沙箱隔离、隐私合规与支持范围', href: '#/company/faq' },
            { label: '客户实践案例', description: '了解一线工程团队如何使用 Birdcoder', href: '#/company/customers' },
            { label: '安全与合规', description: 'SOC 2 Type II、SAML SSO 与零数据留存', href: '#/company/compliance' },
          ],
        },
      ],
    },
    hero: {
      kicker: 'Birdcoder',
      positioningEyebrow: '多智能体并行工程引擎 · 全端一致的研发交付工作台',
      headline: '多智能体并行协同，重塑软件工程交付',
      subhead:
        '在同一底座中并行调度 Codex、Claude Code 与 OpenCode，动态路由 60+ 国内外大模型；无缝贯穿桌面端、CLI、IDE、云端沙箱与移动端，自动完成架构、编码、Diff 审查与 PR 交付。',
      capabilityPillars: [
        'Codex · Claude Code · OpenCode',
        '60+ 国内外大模型路由',
        'Worktree 与云端沙箱隔离',
        'Trace 审计与 PR 自动合入',
      ],
      primaryCta: '下载 macOS 版',
      secondaryCta: '在线体验',
      trustedBy: '全面兼容 60+ 全球前沿大模型、中国主流大模型与云厂商，按任务自由调度',
      copyCliAria: '复制 npm 安装命令',
      switchThemeToLight: '将应用预览切换为浅色模式',
      switchThemeToDark: '将应用预览切换为深色模式',
      worktreesTitle: '活跃工作树',
      filterAll: '全部',
      filterReview: '待审阅',
      filterRunning: '运行中',
      statusLabels: {
        running: '运行中',
        review_ready: '待审阅',
        merged: '已合并',
      },
      composerLabel: '向 Birdcoder 委派新的开发任务',
      composerPlaceholder: '输入要委派给 Birdcoder 的工程任务...',
      composerSubmitAria: '运行 Birdcoder 任务',
      completeChecks: '完成检查',
      approveMerge: '批准并合并',
      mergedToMain: '已合并至 main',
      changedFiles: '变更文件',
      agentTrace: '执行轨迹',
      linesUnit: '行',
      promptLabel: '任务指令',
      threadOverrides: {
        'stripe-webhook-retry': {
          title: '为 Stripe Webhook 添加幂等重试队列',
          summary: '新增带 24 小时 TTL 的 Redis 原子幂等锁、死信队列兜底及 4 项并发回归测试。',
          checksPassed: '18 / 18 项测试通过',
          updatedAt: '2 分钟前',
          mergedUpdatedAt: '刚刚已合并',
          prompt: '确保 Stripe invoice.paid Webhook 在并发重试下保持幂等，并补充重复投递 Vitest 单测覆盖。',
          steps: [
            { label: '检查 Webhook 处理函数与 Redis 存储', detail: '定位 src/webhooks/stripe.ts 中签名校验与账本写入之间的竞态窗口。' },
            { label: '更新 src/webhooks/stripe.ts', detail: '使用 NX + PX 锁语义的 acquireIdempotencyKey() 封装发票入账逻辑。' },
            { label: 'npx vitest run tests/webhooks/stripe.test.ts', detail: '18 项全部通过 · 并发突发测试验证 0 重复扣款。' },
          ],
        },
        'auth-session-migration': {
          title: '将 OAuth 回调迁移至 PKCE 与轮换刷新令牌',
          summary: '已实现 S256 code_challenge 校验与令牌复用家族吊销机制，正在运行集成测试。',
          checksPassed: '11 / 12 项检查通过',
          checksDone: '12 / 12 项检查通过',
          updatedAt: '运行中',
          readyUpdatedAt: '刚刚就绪',
          mergedUpdatedAt: '刚刚已合并',
          prompt: '将 OAuth 2.0 回调处理器升级为强制执行 S256 PKCE 校验及单次有效刷新令牌轮换。',
          steps: [
            { label: '审计会话存储与令牌签发逻辑', detail: '梳理 packages/auth/src/oauth.ts 中的所有令牌刷新端点。' },
            { label: '更新 packages/auth/src/pkce.ts', detail: '新增恒定时间 SHA-256 校验与复用检测家族吊销逻辑。' },
            { label: 'pnpm --filter auth test --run', detail: '正在隔离的 Linux 沙箱中运行端到端重放攻击模拟测试...', duration: '运行中' },
          ],
        },
        'perf-query-batching': {
          title: '消除工作区仪表盘中的 N+1 Postgres 查询',
          summary: '用单次 CTE 聚合查询替代 42 次串行 COUNT 查询，p95 延迟从 380ms 降至 29ms。',
          checksPassed: '24 / 24 项测试通过',
          updatedAt: '18 分钟前',
          mergedUpdatedAt: '刚刚已合并',
          prompt: '分析 /api/workspaces/summary 延迟，将按项目统计成员数的请求合并为单条分组查询。',
          steps: [
            { label: 'EXPLAIN ANALYZE workspace_summary.sql', detail: '在 mapProjectStats() 中识别出 42 次串行索引扫描。' },
            { label: '重构 src/queries/workspaceSummary.ts', detail: '将成员与部署计数合并为单一参数化 WHERE workspace_id = ANY($1) 查询。' },
            { label: 'cargo test --workspace && npm test', detail: '全部 24 项单元与集成断言通过；PR #842 已合并。' },
          ],
        },
        'ui-accessibility-audit': {
          title: '修复 CommandPalette 弹窗关闭后的键盘焦点恢复',
          summary: '增加了触发元素焦点引用追踪，并通过 Playwright 无头 Chromium 焦点环路校验。',
          checksPassed: '14 / 14 项无障碍检查通过',
          updatedAt: '41 分钟前',
          mergedUpdatedAt: '刚刚已合并',
          prompt: '验证 CommandPalette 在按 Tab 时保持焦点环路、按 Escape 关闭并自动恢复至触发按钮焦点。',
          steps: [
            { label: '更新 src/components/CommandPalette.tsx', detail: '打开前记录 document.activeElement，并在清理阶段恢复焦点。' },
            { label: 'npx playwright test tests/a11y/palette.spec.ts', detail: '已验证 Tab 循环、Shift+Tab 反向循环及 Escape 焦点恢复。' },
          ],
        },
      },
    },
    surfaces: {
      kicker: '同一智能体，五大终端形态',
      headline: '无缝融入您的编辑器、终端、手机或浏览器工作流。',
      tablistAria: 'Birdcoder 终端形态',
      copiedCta: '已复制安装命令',
      items: {
        app: {
          label: 'Birdcoder App',
          eyebrow: '桌面指挥中心',
          headline: '井然有序地调度多智能体，告别分支切换混乱。',
          description:
            '专为 macOS 与 Windows 打造，Birdcoder 桌面端为您提供安静高效的工作区：在彼此隔离的 Git Worktree 中并行启动多文件任务，随时审查清晰 Diff 并一键合并。',
          highlights: [
            '每个智能体线程独占隔离的 Git Worktree',
            '内置 Diff 审阅、测试运行器与终端视图',
            '与 Birdcoder Cloud 实现无感任务交接',
          ],
          ctaLabel: '下载 macOS 版',
        },
        cli: {
          label: 'Birdcoder CLI',
          eyebrow: '开源终端智能体',
          headline: '在您的 Shell 中直接运行极速本地工程闭环。',
          description:
            '基于 Rust 编写的开源终端智能体，可直接读取仓库、修改文件、执行本地测试、接入 MCP 服务，并通过无头 birdcoder exec 无缝集成到 CI 流水线。',
          highlights: [
            '零延迟的本地代码库分析与修改执行',
            '灵活可配的沙箱与操作审批策略',
            '通过 birdcoder exec 在 CI/CD 中无头自动运行',
          ],
          ctaLabel: '复制安装命令',
        },
        ide: {
          label: 'IDE 扩展',
          eyebrow: 'VS Code · Cursor · JetBrains',
          headline: '让 Birdcoder 常驻在您当前的编辑器身旁。',
          description:
            '自动感知当前打开的文件、符号选区与诊断报错。逐文件、逐代码块审查行内修改，或在不丢失上下文的情况下将大型重构交接至云端执行。',
          highlights: [
            '自动提取当前标签页与代码选区上下文',
            '支持逐代码块（Hunk）行内接受或回退',
            '跨设备统一使用 Birdcoder 账号登录同步',
          ],
          ctaLabel: '安装 IDE 扩展',
        },
        cloud: {
          label: 'Birdcoder Cloud',
          eyebrow: '云端隔离沙箱环境',
          headline: '合上笔记本电脑后，任务依然在云端持续推进。',
          description:
            '每个云端任务都会启动预加载仓库和初始化脚本的独立 Linux 容器。可同时运行十项实验、查看实时测试日志，并一键提交 Pull Request。',
          highlights: [
            '按仓库环境精确复现的 Linux 沙箱容器',
            '支持多任务后台并行执行与 GitHub PR 同步',
            '可通过网页端、桌面应用及移动端随时查看',
          ],
          ctaLabel: '启动 Birdcoder Cloud',
        },
        mobile: {
          label: 'Birdcoder 移动端',
          eyebrow: 'iOS 17+ · Android 14+',
          headline: '在口袋里随时审阅 Diff 并调度智能体。',
          description:
            '云端沙箱测试通过后即时推送提醒，直接在 iPhone 或 Android 手机上逐块查看 Diff、语音下达补充指令并一键批准合并 Pull Request。',
          highlights: [
            '云端测试完成与故障告警实时消息推送',
            '专为触控优化的 Diff 审阅与一键合并审批',
            '支持生物识别登录，与桌面端和云端实时同步',
          ],
          ctaLabel: '获取 Birdcoder 移动端',
        },
      },
      appMockup: {
        title: '并行 Worktree 任务队列',
        platforms: 'macOS · Windows',
        footerLeft: '彻底告别分支频繁切换冲突',
        footerRight: '支持 Birdcoder Plus 与 Pro 同步',
        cards: [
          { wt: 'worktree-01', task: '重构 GraphQL 解析器批量加载', state: '待审阅', diff: '+84 -29' },
          { wt: 'worktree-02', task: '补充 Playwright 结账冒烟测试', state: '正在运行 4 / 6 用例', diff: '+112 -0' },
          { wt: 'worktree-03', task: '升级 Stripe SDK v17 Webhook 处理', state: '22 项检查全部通过', diff: '+47 -31' },
          { wt: 'worktree-04', task: '修复 BillingSettings 深色对比度', state: '已合并至 main', diff: '+19 -14' },
        ],
      },
      cliMockup: {
        noteOverrides: {
          npm: '需要 Node.js 22+ · 支持 Birdcoder 账号或 API Key 登录',
          brew: '通过 Homebrew 安装 macOS 与 Linux 原生二进制',
          curl: '直接将 Rust 原生二进制安装至 ~/.local/bin',
          powershell: '支持 Windows x64 与 ARM64 原生安装',
        },
        promptLine: '"定位并修复 settlement.spec.ts 中的间歇性超时问题"',
        step1: '• 已读取 src/jobs/settlement.ts（142 行）',
        step2: '• 使用可控假定时器替换非确定性 Date.now() 模拟逻辑',
        step3: '✓ 已重复执行 vitest --repeat 20 tests/settlement.spec.ts（20/20 通过）',
      },
      ideMockup: {
        status: 'Birdcoder 扩展已激活',
        chatTitle: 'Birdcoder 行内对话',
        userMsg: '@rateLimiter.ts 防止进程在 incr 和 expire 之间崩溃导致产生孤儿键。',
        agentMsgPrefix: '已切换为原子化',
        agentMsgMiddle: '流水线，并补充了',
        agentMsgSuffix: '异常恢复保护。',
        footerLeft: '兼容 Cursor 与 JetBrains',
        footerRight: '代码块已应用',
      },
      cloudMockup: {
        title: '云端沙箱集群',
        activeContainers: '3 个容器运行中',
        footer: '即使合上电脑，任务仍会在隔离的云端容器中持续运行。',
        vms: [
          { env: 'ubuntu-24.04 · node-22', repo: 'acme/storefront', status: 'PR #491 已就绪 · 42/42 测试通过', time: '耗时 3m 12s' },
          { env: 'ubuntu-24.04 · python-3.12', repo: 'acme/ml-inference', status: '正在基准测试 batch size 64...', time: '运行中 · 1m 48s' },
          { env: 'ubuntu-24.04 · rust-1.84', repo: 'acme/edge-router', status: 'PR #118 已就绪 · 零 Clippy 告警', time: '耗时 4m 05s' },
        ],
      },
    },
    capabilities: {
      kicker: '核心能力',
      headline: '覆盖从初稿实现到生产级审阅的完整工程流。',
      review: {
        eyebrow: '自动化代码审查',
        headline: '在人类打开 Diff 之前，先行拦截隐蔽回归缺陷。',
        bodyBefore: '在任意 Pull Request 中提及',
        bodyAfter: '或开启仓库自动审查，即可自动识别竞态条件、遗漏的数据库迁移与向后兼容风险。',
        prLine: '第 74 行',
        commentPrefix: 'Birdcoder 审查建议：',
        comment1: '调用',
        comment2: '会在日元/欧元舍入计算中引入二进制浮点误差（当',
        comment3: '为',
        comment4: '时）。建议先基于整数分进行换算再缩放。',
        resolvedLine: '已向 PR #918 提交修复建议 · pytest billing/ 全部通过 (34/34)',
        statusResolved: '已由 Birdcoder 解决',
        statusPending: '高置信度缺陷 · 一键应用补丁',
        resetBtn: '重置预览',
        applyBtn: '应用建议修复',
      },
      multiAgent: {
        eyebrow: '多智能体工作区',
        headline: '同时编排 Codex、Claude Code 与 OpenCode 并行交付。',
        body: '在一个工作台并发运行多个异构 Agent 内核——例如 Codex 负责后端鉴权改造、Claude Code 负责前端重构、OpenCode 通过 LSP 校验接口契约，各任务独享隔离 Git Worktree。',
        agents: [
          { label: 'Claude Code · CLAUDE.md', detail: '已迁移结账表单并执行 PostToolUse 校验', state: '已完成' },
          { label: 'Codex · AGENTS.md', detail: '已添加幂等中间件与并发单测', state: '测试中' },
          { label: 'OpenCode · opencode.json', detail: '已基于 LSP 同步 OpenAPI 3.1 规范', state: '已完成' },
        ],
      },
      skills: {
        eyebrow: 'Skills 与 MCP',
        headline: '连接团队日常交付所使用的工具链。',
        bodyBefore: '将团队工程规范封装为可复用的',
        bodyAfter: '手册，并连接 Figma、Linear、Postgres 与 Playwright 等 MCP 服务。',
        items: [
          { name: 'figma-mcp', desc: '读取设计规范变量' },
          { name: 'playwright-cli', desc: '校验真实 DOM 渲染' },
          { name: 'linear-mcp', desc: '关联 PR 至任务 ENG-412' },
        ],
      },
      automation: {
        eyebrow: '自动化与 CI',
        headline: '让周期性工程维护进入自动驾驶模式。',
        bodyBefore: '定时执行脆弱测试排查、依赖升级与发布说明整理，或在 GitHub Actions 中无头调用',
        bodyAfter: '。',
        cmdLine2: '"分类排查 main 分支最新 CI 失败用例"',
      },
      sandbox: {
        eyebrow: '沙箱级安全',
        headline: '清晰明确的权限边界控制。',
        tabs: {
          read_only: '只读模式',
          workspace_write: '沙箱模式',
          cloud_isolated: '云端 VM',
        },
        fsLabel: '文件系统',
        netLabel: '网络权限',
        profiles: {
          read_only: {
            fsAccess: '工作区只读挂载',
            network: '已禁止',
            description: '安全检查代码架构、追踪调用链路与解答仓库问题，绝不改动任何文件。',
          },
          workspace_write: {
            fsAccess: '限定于当前 Git Worktree',
            network: '由操作系统沙箱策略拦截',
            description: 'Birdcoder CLI 与桌面应用的默认本地模式，系统级沙箱将写入严格限制在当前仓库目录内。',
          },
          cloud_isolated: {
            fsAccess: '一次性独立 Linux 容器',
            network: '智能体执行阶段断开外网',
            description: '每项 Birdcoder Cloud 任务均在独立容器中运行，安装依赖后自动断开网络以确保代码安全。',
          },
        },
      },
    },
    continuity: {
      kicker: '本地与云端连续性',
      headline: '从本地起步，无损交接至云端继续执行。',
      stepOf: '第 {current} 步，共 {total} 步',
      replay: '重播流程',
      nextStep: '下一步交接',
      scenarios: [
        {
          id: 'checkout-latency',
          title: '定位并修复结账 N+1 查询瓶颈',
          repo: 'shop/checkout-core',
          steps: [
            {
              stage: '1. 在本地 CLI 启动分析',
              surface: 'Birdcoder CLI',
              statusLabel: '本地上下文已捕获',
              output: '已索引 148 个文件 · 定位 CheckoutService.loadCartItems() 中的串行 SKU 查询 · 已生成批量加载补丁。',
            },
            {
              stage: '2. 交接至 Birdcoder Cloud',
              surface: 'Birdcoder Cloud',
              statusLabel: '云端容器已同步',
              output: '已拉起隔离 Postgres + Redis 容器环境 · 完成 64 项集成测试及 500-RPS 压测验证。',
            },
            {
              stage: '3. 自动创建 PR 并完成审查',
              surface: 'GitHub + Birdcoder App',
              statusLabel: '准备就绪可合并',
              output: '已创建 PR #1204 · Birdcoder 审查确认无锁竞争回归 · p95 延迟从 410ms 降至 38ms。',
            },
          ],
        },
        {
          id: 'security-patch',
          title: '修补 JWT 受众校验漏洞并补齐测试',
          repo: 'core/identity-gateway',
          steps: [
            {
              stage: '1. 在 IDE 扩展中标记问题',
              surface: 'VS Code · Birdcoder',
              statusLabel: '行内安全审计',
              output: '检测到 verifyServiceToken() 缺少 aud 声明校验 · 已标出受影响的 3 个微服务。',
            },
            {
              stage: '2. 委派云端矩阵测试',
              surface: 'Birdcoder Cloud',
              statusLabel: '并行矩阵执行',
              output: '同时针对 auth-proxy、billing-api 与 webhooks-worker 执行跨服务测试矩阵。',
            },
            {
              stage: '3. 在桌面端完成 Diff 批准',
              surface: 'Birdcoder App',
              statusLabel: '已批准并合并',
              output: '已在 worktree-07 完成 4 个文件的统一 Diff 审阅并签署合并提交。',
            },
          ],
        },
        {
          id: 'slack-triage',
          title: '在 Slack 中 @birdcoder 直接触发修复',
          repo: 'ops/webhooks-worker',
          steps: [
            {
              stage: '1. 在 Slack 讨论串中 @birdcoder',
              surface: 'Slack + Cloud',
              statusLabel: '讨论上下文已同步',
              output: '已解析线程中的 Sentry 堆栈日志，并在预发回放中复现连接池耗尽问题。',
            },
            {
              stage: '2. 在云端沙箱完成隔离修复',
              surface: 'Birdcoder Cloud',
              statusLabel: '沙箱验证通过',
              output: '已限制 Keep-Alive Socket 连接池上限并加入指数退避抖动 · 38 项韧性测试全部通过。',
            },
            {
              stage: '3. 将 PR 链接回传至团队频道',
              surface: 'GitHub + Slack',
              statusLabel: '已合并至 main',
              output: '值班工程师在 Birdcoder 桌面端完成 Diff 审阅并在 90 秒内合并上线。',
            },
          ],
        },
      ],
    },
    benchmarks: {
      kicker: '前沿编程基准表现',
      headline: '按任务复杂度动态调节推理深度。',
      description:
        '从秒级行内微调到跨服务架构迁移，Birdcoder 平滑伸缩测试时推理算力，让可靠性与响应速度不再二选一。',
      effortLabel: '推理强度档位',
      tablistAria: '推理强度等级',
      profileSuffix: '推理配置',
      vsBaseline: '较基线提升',
      priorBaseline: '上代模型基线',
      efforts: {
        low: {
          label: '低',
          avgTime: '平均 18s',
          summary: '适用于快速行内补全、语法整理与单文件轻量编辑。',
        },
        medium: {
          label: '中',
          avgTime: '平均 52s',
          summary: '兼顾响应速度与多文件测试验证，满足日常研发需求。',
        },
        high: {
          label: '高',
          avgTime: '平均 2.1m',
          summary: '适用于跨仓库深度追踪、迁移方案规划与全面 PR 审计。',
        },
        xhigh: {
          label: '极高',
          avgTime: '平均 4.6m',
          summary: '释放最大推理算力，攻克复杂并发缺陷与大型架构重构。',
        },
      },
      suites: {
        'SWE-bench Verified': {
          suite: 'SWE-bench Verified',
          description: '在 500 项真实开源 GitHub Issue 上完成端到端修复与验证',
        },
        'Terminal-Bench': {
          suite: 'Terminal-Bench',
          description: '多步骤 Shell 调试、构建错误修复与运行环境配置任务',
        },
        'Code Review Precision': {
          suite: 'Code Review Precision',
          description: '在生产级 Pull Request 中精准捕获向后兼容与并发安全缺陷',
        },
      },
    },
    testimonials: {
      kicker: '工程团队实践',
      headline: '听听一线构建者的评价',
      allTeams: '全部团队',
      quotes: {
        'alibaba-cloud': {
          company: '阿里云',
          author: '陈志远',
          metric: '主力架构工程工具',
          quote:
            '在阿里云，针对需要深度推理与系统理解的核心云原生技术和架构重构工作，Birdcoder CLI 已经完全取代了其他所有智能体工具链。',
          role: '首席架构师',
        },
        'tencent-cloud': {
          company: '腾讯云',
          author: '周明哲',
          metric: '迭代提速 30–50%',
          quote:
            '在腾讯云，Birdcoder 将跨端应用与小程序项目的早期迭代耗时缩短了 30% 到 50%，让工程师能够把精力集中在高可用分布式设计与体验打磨上。',
          role: '移动端与小程序负责人',
        },
        bytedance: {
          company: '字节跳动',
          author: '林晓雯',
          metric: '一个周末完成一季度任务',
          quote:
            '借助 Birdcoder，我们一个周末就能上线过去需要一季度才能完成的高并发平台专项，它已经成为团队攻克高难度项目的首选引擎。',
          role: '资深研发工程师',
        },
        huawei: {
          company: '华为',
          author: '张宇航',
          metric: 'PR 合并更有把握',
          quote:
            'Birdcoder 近期的版本带来了质的飞跃。自动代码审查帮团队提前发现了本可能漏掉的并发与内存安全隐患，现在我们正将 CLI 与桌面应用全面融入日常研发流。',
          role: 'AI 研发效能团队负责人',
        },
        xiaomi: {
          company: '小米',
          author: '王梓涵',
          metric: 'Python 与端云审查评测第一',
          quote:
            'Birdcoder 在我们的后端 Python 与智能设备网关代码审查基准测试中表现最佳，能够稳定揪出其他工具遗漏的向后兼容性深层缺陷。',
          role: '高级软件工程师',
        },
      },
    },
    pricing: {
      kicker: 'Birdcoder 订阅内含',
      headline: '一份订阅，打通桌面端、移动端、CLI、IDE 与云端。',
      tablistAria: 'Birdcoder 计费方式',
      workspaceTab: 'Birdcoder 订阅方案',
      apiTab: 'Birdcoder API',
      workspacePlans: [
        {
          name: 'Free & Go',
          price: '$0 – $8',
          cadence: '每月',
          summary: '体验 Birdcoder 的轻量级本地编辑与日常编程问答。',
          includes: [
            '在桌面端与 CLI 中试用 Birdcoder',
            '本地代码仓库上下文检索',
            '基础入门任务额度',
          ],
          cta: '免费试用',
        },
        {
          name: 'Plus',
          price: '$20',
          cadence: '每月',
          badge: '最受欢迎',
          summary: '面向个人开发者日常软件工程的全终端 Birdcoder 使用权限。',
          includes: [
            '涵盖桌面 App、移动端、CLI、IDE 与 Cloud',
            '并行 Git Worktree 与 Diff 审阅',
            'GitHub PR 自动化代码审查',
          ],
          cta: '开通 Plus',
        },
        {
          name: 'Pro',
          price: '$200',
          cadence: '每月',
          summary: '为重度构建者提供超大推理配额与高优先级云端沙箱资源。',
          includes: [
            '扩展的多容器云端并行执行能力',
            '解锁「极高」深度推理算力档位',
            '极速优先通道吞吐保障',
          ],
          cta: '开通 Pro',
        },
        {
          name: '商业版与企业版',
          price: '定制',
          cadence: '按席位',
          summary: '提供团队治理、SAML SSO、零数据留存及组织级共享用量池。',
          includes: [
            '承诺绝不使用您的代码训练模型',
            '组织级 PR 审查规范与 Skills 策略',
            'SOC 2 Type II 认证、审计日志与 RBAC',
          ],
          cta: '联系销售',
        },
      ],
      apiPlans: [
        {
          name: 'Birdcoder CLI (API Key)',
          price: '按量计费',
          cadence: '每百万 tokens',
          summary: '直接使用 Birdcoder Platform API Key 验证开源 CLI，随用随付。',
          includes: [
            '按 Birdcoder 模型实际 Token 计费',
            '提示词缓存最高可享 90% 折扣',
            '无最低席位数量门槛',
          ],
          cta: '查看 API 定价',
        },
        {
          name: '无头 CI 运行器',
          price: '按量计费',
          cadence: '每次工作流运行',
          badge: 'CI / CD 就绪',
          summary: '在 GitHub Actions 中通过 birdcoder exec 自动执行 PR 审查、测试生成与故障排查。',
          includes: [
            '确定性 JSON 结构化输出模式',
            '标准退出码与执行产物日志归档',
            '支持自定义 MCP 服务工具钩子',
          ],
          cta: '阅读 CI 文档',
        },
        {
          name: '企业专属通道',
          price: '定制',
          cadence: '专属吞吐保障',
          summary: '提供预留吞吐量、私有链路专线网络以及定制合规保障。',
          includes: [
            '默认启用零数据留存策略',
            '面向全组织 CI 的专属速率配额',
            '解决方案架构师全程接入支持',
          ],
          cta: '联系 Birdcoder',
        },
      ],
    },
    faq: {
      kicker: '常见疑问解答',
      headline: '常见问题',
      items: [
        {
          id: 'included-plans',
          question: '哪些 Birdcoder 订阅方案包含 Birdcoder？',
          answer:
            'Birdcoder Free、Go、Plus、Pro、商业版与企业版均已包含 Birdcoder。您可以在桌面端、CLI、IDE 扩展与 Birdcoder Cloud 中使用同一 Birdcoder 账号登录；也可为开源 CLI 配置 Birdcoder API Key 按量计费。',
        },
        {
          id: 'local-vs-cloud',
          question: 'Birdcoder 如何隔离本地仓库与云端沙箱执行环境？',
          answer:
            '在本地桌面应用中，每个并行任务都在独立隔离的 Git Worktree 中运行，并默认开启操作系统级文件系统与网络沙箱限制；在 Birdcoder Cloud 中，任务运行于一次性独立 Linux 容器内，依赖安装完成后会自动断开外网访问。',
        },
        {
          id: 'code-privacy',
          question: 'Birdcoder 会使用我的私有代码库或 Diff 训练模型吗？',
          answer:
            '对于 Birdcoder 商业版、企业版及 API 调用，我们默认严格执行零数据留存策略，绝不使用您的仓库或代码进行模型训练，并支持 SOC 2 Type II 与 SAML SSO。个人订阅用户也可随时在隐私设置中关闭训练授权。',
        },
        {
          id: 'ides-and-os',
          question: '支持哪些操作系统、编辑器和团队协作工具？',
          answer:
            'Birdcoder 桌面端支持 macOS（Apple Silicon）和 Windows 11；开源 CLI 支持 macOS、Linux 与 Windows；IDE 扩展覆盖 VS Code、Cursor、Windsurf 与 JetBrains 全系列，并可无缝联动 GitHub、Slack、Linear 及 MCP 服务。',
        },
        {
          id: 'handoff-continuity',
          question: '可以先在本地启动任务，再无缝交接给云端或 Slack 吗？',
          answer:
            '可以。您在 CLI、IDE 扩展或桌面端发起的任意任务均可携带完整上下文推送至 Birdcoder Cloud 继续后台执行，也可以直接在 Slack 中 @birdcoder 发起排查并回传 GitHub PR 进行审阅合并。',
        },
        {
          id: 'multi-agent-parity',
          question: 'Birdcoder 如何实现多 Agent 运行并与 Codex、Claude Code、OpenCode 完整对齐？',
          answer:
            'Birdcoder 原生兼容并自动识别 AGENTS.md、config.toml、CLAUDE.md、PreToolUse/PostToolUse Hooks、opencode.json、LSP 诊断、.mcp.json 与 SKILL.md，可直接把 Codex、Claude Code 与 OpenCode 调度进独立 Git Worktree 并发运行并在统一面板审阅 Diff。',
        },
      ],
    },
    footer: {
      ctaHeadline: '立即开始使用 Birdcoder 编程',
      ctaSubhead: '已包含在 Birdcoder Plus、Pro、商业版与企业版中，也可直接安装开源 CLI 在本地体验。',
      primaryCta: '下载 Birdcoder 应用',
      secondaryCta: '探索 CLI 与云端',
      tagline: 'Birdcoder 是面向桌面端、命令行、IDE 与隔离云环境的全终端软件工程智能体。',
      columns: [
        {
          heading: '核心研究',
          links: [
            { label: '研究索引', href: '#/research/overview' },
            { label: '本地与云端衔接', href: '#/research/continuity' },
            { label: '安全与对齐', href: '#/safety/sandbox' },
            { label: 'Birdcoder 基准测试', href: '#/research/benchmarks' },
          ],
        },
        {
          heading: '开发者与市场生态',
          links: [
            { label: 'API 市场', href: '#/developers/api-reference' },
            { label: 'SDK 市场', href: '#/developers/sdk-reference' },
            { label: '全域扩展与插件市场', href: '#/marketplace/api' },
            { label: 'MCP · 插件 · 智能体 · Skills', href: '#/products/appstore' },
          ],
        },
        {
          heading: '企业服务',
          links: [
            { label: '商业版与企业版', href: '#/business/enterprise' },
            { label: 'Birdcoder API', href: '#/business/api' },
            { label: '客户案例', href: '#/business/stories' },
            { label: '安全与隐私', href: '#/safety/privacy' },
          ],
        },
        {
          heading: '关于公司',
          links: [
            { label: '关于 Birdcoder', href: '#/company/about' },
            { label: '新闻动态', href: '#/company/news' },
            { label: '条款与政策', href: '#/legal/terms' },
            { label: '隐私政策', href: '#/legal/privacy' },
          ],
        },
      ],
      copyright: 'Birdcoder © 2015–2026',
      terms: '条款与政策',
      privacy: '隐私政策',
      security: '安全中心',
      icpText: 'ICP备案：京ICP备2025018924号-1',
      policeText: '京公网安备 11010802045128号',
    },
    modal: {
      title: '开始使用 Birdcoder 编程',
      subtitle: '使用您的 Birdcoder 账号或 Birdcoder API Key 登录',
      closeAria: '关闭下载弹窗',
      tabs: [
        { id: 'macos', label: 'macOS' },
        { id: 'windows', label: 'Windows' },
        { id: 'cli', label: 'CLI' },
        { id: 'ide', label: 'IDE' },
      ],
      macos: {
        title: 'Birdcoder macOS 桌面应用',
        desc: '需要 macOS 14.0+（Apple Silicon M1 及更新芯片）。内置 Git Worktree 并行调度、Diff 审阅与 Birdcoder 云同步。',
        downloadBtn: '下载 .dmg 安装包 (Apple Silicon)',
        prepared: '已准备安装包：{pkg}（拖入「应用程序」后使用 Birdcoder 账号登录即可）。',
      },
      windows: {
        title: 'Birdcoder Windows 桌面端与 CLI',
        desc: '原生支持 Windows 11 x64 与 ARM64，集成 WSL2 沙箱与 PowerShell 快速启动。',
        downloadBtn: '下载 Windows 安装程序',
        copyBtn: '复制 PowerShell 命令',
        prepared: '已准备安装包：{pkg}。',
      },
      cli: {
        copyAria: '复制 CLI 安装命令',
      },
      ide: {
        jetbrainsName: 'JetBrains 系列 IDE',
        jetbrainsCmd: '在 JetBrains 插件市场搜索并安装 "Birdcoder"',
        copiedToast: '已将扩展安装命令复制到剪贴板。',
      },
    },
  },

  ja: {
    meta: {
      title: 'Birdcoder — マルチエージェント並列駆動の AI ソフトウェア開発基盤',
      description:
        '隔離された Git Worktree とクラウドサンドボックス上で Codex、Claude Code、OpenCode を並列実行。60 以上の基盤モデルとデスクトップ・CLI・IDE・クラウド・モバイルを統合し、設計から PR マージまで完遂します。',
    },
    common: {
      copy: 'コピー',
      copied: 'コピー済み',
      close: '閉じる',
      light: 'ライト',
      dark: 'ダーク',
      system: 'システム',
    },
    preferences: {
      languageLabel: '言語',
      selectLanguageAria: '表示言語を選択',
      themeLabel: '外観',
      themeAria: 'カラーテーマを選択',
      themeNames: {
        light: 'ライト',
        dark: 'ダーク',
        system: 'システム',
      },
    },
    header: {
      homeLabel: 'ホーム',
      openPlatformCta: 'オープン基盤',
      tryCta: 'Birdcoder を試す',
      openMenuAria: 'ナビゲーションメニューを開く',
      closeMenuAria: 'ナビゲーションメニューを閉じる',
      referenceLinks: [
        { id: 'api-reference', label: 'API マーケット', href: '#/developers/api-reference' },
        { id: 'sdk-reference', label: 'SDK マーケット', href: '#/developers/sdk-reference' },
      ],
      navGroups: [
        {
          id: 'research',
          label: 'リサーチ',
          href: '#/research/overview',
          featuredTitle: '最先端のコーディング知能',
          featuredCopy: 'リポジトリやシェル、プルリクエストを横断してテスト時推論をスケーリングする仕組みをご紹介します。',
          items: [
            { label: 'Birdcoder 概要', description: 'あらゆる開発環境で動作する単一エージェント', href: '#/research/overview' },
            { label: 'ベンチマーク結果', description: 'SWE-bench Verified & Terminal-Bench', href: '#/research/benchmarks' },
            { label: 'ローカル & クラウド連携', description: 'コンテキストを失わないシームレスな引き継ぎ', href: '#/research/continuity' },
          ],
        },
        {
          id: 'products',
          label: '製品',
          href: '#/products/app',
          featuredTitle: 'Birdcoder プラットフォーム',
          featuredCopy: '1 つの Birdcoder サブスクリプションでデスクトップ、モバイル、CLI、IDE、マーケット、スキャフォールドまで利用可能。',
          items: [
            { label: 'Birdcoder App', description: 'macOS & Windows 向け並列 Worktree 司令塔', href: '#/products/app', surface: 'app' },
            { label: 'Birdcoder CLI & IDE', description: 'ターミナルエージェント & VS Code / Cursor / JetBrains', href: '#/products/cli-ide', surface: 'cli' },
            { label: 'Birdcoder Cloud', description: 'birdcoder.dev の非同期 Linux コンテナ', href: '#/products/cloud', surface: 'cloud' },
            { label: 'Birdcoder モバイル', description: 'iOS & Android で差分レビューと承認を実行', href: '#/products/mobile', surface: 'mobile' },
            { label: 'マーケット統括', description: 'API・SDK・MCP・Plugins・Agent・Skills エコシステム', href: '#/products/appstore' },
            { label: 'アプリ開発スキャフォールド', description: 'Web・モバイル・エージェント基盤を即時生成', href: '#/products/scaffolding' },
            { label: 'マルチ Agent 互換', description: 'Codex・Claude Code・OpenCode を並列実行', href: '#/products/multi-agent' },
          ],
        },
        {
          id: 'marketplace',
          label: 'マーケット',
          href: '#/products/appstore',
          featuredTitle: '統合マーケットエコシステム',
          featuredCopy: 'API・SDK・MCP・Plugins・Agent・Skills の各マーケットから選択し、その場で呼び出しテストを実行できます。',
          items: [
            { label: 'API マーケット', description: 'タスク投入・差分レビュー・サンドボックス実行 API', href: '#/marketplace/api' },
            { label: 'SDK マーケット', description: 'TypeScript / Python / Go 公式 SDK 実行コンソール', href: '#/marketplace/sdk' },
            { label: 'MCP マーケット', description: 'Postgres 解析・Figma 変数・Playwright MCP サーバー', href: '#/marketplace/mcp' },
            { label: 'Plugins マーケット', description: 'VS Code / JetBrains / GitHub Actions / モバイル連携', href: '#/marketplace/plugins' },
            { label: 'Agent マーケット', description: 'PR 監査・クエリ最適化・モバイル QA エージェント', href: '#/marketplace/agent' },
            { label: 'Skills マーケット', description: 'OWASP 監査・無停止 DDL・WCAG AA 再利用スキル', href: '#/marketplace/skills' },
          ],
        },
        {
          id: 'safety',
          label: '安全性',
          href: '#/safety/sandbox',
          featuredTitle: '設計段階からのサンドボックス保護',
          featuredCopy: 'すべてのタスクが厳格なファイルシステム境界、OS サンドボックス、隔離されたクラウド VM 上で実行されます。',
          items: [
            { label: 'サンドボックスセキュリティ', description: '読み取り専用・Worktree・クラウド VM モード', href: '#/safety/sandbox' },
            { label: '自動コードレビュー', description: 'マージ前にリグレッションを検出', href: '#/safety/reviews' },
            { label: 'エンタープライズプライバシー', description: 'データ保持ゼロ & SOC 2 Type II 準拠', href: '#/safety/privacy' },
          ],
        },
        {
          id: 'business',
          label: 'ビジネス',
          href: '#/business/stories',
          featuredTitle: '世界中の開発チームが信頼',
          featuredCopy: 'Alibaba Cloud、Tencent Cloud、ByteDance、Huawei、Xiaomi での導入事例をご覧ください。',
          items: [
            { label: '導入事例', description: 'エンジニアリングチームの声', href: '#/business/stories' },
            { label: 'Business & Enterprise', description: '共有利用枠と SAML SSO', href: '#/business/enterprise' },
            { label: 'Birdcoder API', description: '従量課金の CLI & CI 自動化', href: '#/business/api' },
          ],
        },
        {
          id: 'developers',
          label: '開発者',
          href: '#/developers/api-reference',
          featuredTitle: 'API・SDK マーケット & 開発ツール',
          featuredCopy: '分類済み API コレクション、型付き SDK マーケット、OSS CLI、IDE 拡張、スキャフォールドを一元提供します。',
          items: [
            { label: 'API マーケット', description: 'Postman 互換コレクション・環境切替・アサーション実行', href: '#/developers/api-reference' },
            { label: 'SDK マーケット', description: 'TypeScript / Python / Go / Rust / CLI パッケージ市場', href: '#/developers/sdk-reference' },
            { label: 'デスクトップ & モバイル', description: 'macOS、Windows、iOS 17+、Android 14+', href: '#/developers/desktop-mobile', surface: 'mobile' },
            { label: 'Birdcoder CLI', description: 'npm または Homebrew で導入できる OSS CLI', href: '#/developers/cli', surface: 'cli' },
            { label: 'アプリ開発スキャフォールド', description: 'フルスタック Web & ネイティブモバイルテンプレート', href: '#/developers/scaffolding' },
            { label: 'ダウンロード & クイックスタート', description: '1 分以内に全端末をセットアップ', href: '#/developers/quickstart' },
          ],
        },
        {
          id: 'company',
          label: '企業情報',
          href: '#/company/about',
          featuredTitle: 'Birdcoder について',
          featuredCopy: '安全性と再現性を備えたソフトウェア開発エージェントをすべてのエンジニアリング組織へ届けます。',
          items: [
            { label: 'Birdcoder について', description: '研究開発、エンジニアリング、ミッション', href: '#/company/about' },
            { label: 'よくある質問 (FAQ)', description: 'プラン、セキュリティ、プライバシー、対応環境', href: '#/company/faq' },
            { label: '導入事例', description: '開発チームでの Birdcoder 活用例', href: '#/company/customers' },
            { label: 'セキュリティ & コンプライアンス', description: 'SOC 2 Type II、SAML SSO、データ保持ゼロ', href: '#/company/compliance' },
          ],
        },
      ],
    },
    hero: {
      kicker: 'Birdcoder',
      positioningEyebrow: 'マルチエージェント開発ハーネス · 5 サーフェス統合デリバリー',
      headline: '複数の自律エージェントが、実装から出荷までを並列駆動',
      subhead:
        'Codex、Claude Code、OpenCode を独立した Git Worktree 上で並列実行し、国内外 60 以上の基盤モデルを最適ルーティング。デスクトップ・CLI・IDE・クラウド・モバイルを横断し、設計からテスト検証・PR 統合まで完遂します。',
      capabilityPillars: [
        'Codex · Claude Code · OpenCode',
        '60+ 基盤モデル最適ルーティング',
        'Worktree & クラウドサンドボックス隔離',
        'トレース監査・差分・PR 自動統合',
      ],
      primaryCta: 'macOS 版をダウンロード',
      secondaryCta: 'Web で試す',
      trustedBy: '国内外 60+ の主要基盤モデル・クラウド事業者に対応し、タスク別に最適ルーティング',
      copyCliAria: 'npm インストールコマンドをコピー',
      switchThemeToLight: 'プレビューをライトテーマに切り替え',
      switchThemeToDark: 'プレビューをダークテーマに切り替え',
      worktreesTitle: 'アクティブなワークツリー',
      filterAll: 'すべて',
      filterReview: 'レビュー待ち',
      filterRunning: '実行中',
      statusLabels: {
        running: '実行中',
        review_ready: 'レビュー準備完了',
        merged: 'マージ済み',
      },
      composerLabel: 'Birdcoder に新しいタスクを委譲',
      composerPlaceholder: 'Birdcoder に新しい開発タスクを指示...',
      composerSubmitAria: 'Birdcoder タスクを実行',
      completeChecks: 'チェックを完了',
      approveMerge: '承認してマージ',
      mergedToMain: 'main にマージ済み',
      changedFiles: '変更ファイル',
      agentTrace: '実行トレース',
      linesUnit: '行',
      promptLabel: 'プロンプト',
      threadOverrides: {
        'stripe-webhook-retry': {
          title: 'Stripe Webhook のべき等リトライキューを追加',
          summary: '24時間TTLのRedisアトミックロック、デッドレターフォールバック、4件の並行回帰テストを追加。',
          checksPassed: '18 / 18 テスト合格',
          updatedAt: '2分前',
          mergedUpdatedAt: '今しがたマージ',
          prompt: 'Stripe invoice.paid Webhook を並行リトライ下でべき等にし、重複配信を検証する Vitest テストを追加してください。',
          steps: [
            { label: 'Webhook ハンドラと Redis ストアを検証', detail: 'src/webhooks/stripe.ts における署名検証と台帳登録の競合区間を特定。' },
            { label: 'src/webhooks/stripe.ts を更新', detail: 'NX + PX ロック付きの acquireIdempotencyKey() で請求処理を保護。' },
            { label: 'npx vitest run tests/webhooks/stripe.test.ts', detail: '18 件合格 · 並行バースト試験で二重課金ゼロを確認。' },
          ],
        },
        'auth-session-migration': {
          title: 'OAuth コールバックを PKCE とローテーションリフレッシュトークンへ移行',
          summary: 'S256 code_challenge 検証とトークン再利用時の無効化を実装し、統合テストを実行中。',
          checksPassed: '11 / 12 チェック合格',
          checksDone: '12 / 12 チェック合格',
          updatedAt: '実行中',
          readyUpdatedAt: '準備完了',
          mergedUpdatedAt: '今しがたマージ',
          prompt: 'OAuth 2.0 コールバックで S256 PKCE 検証と使い捨てリフレッシュトークンのローテーションを強制してください。',
          steps: [
            { label: 'セッションストアとトークン発行を監査', detail: 'packages/auth/src/oauth.ts の全リフレッシュエンドポイントを特定。' },
            { label: 'packages/auth/src/pkce.ts を更新', detail: '定数時間 SHA-256 検証と再利用検知時のファミリー失効を実装。' },
            { label: 'pnpm --filter auth test --run', detail: '隔離 Linux サンドボックスでリプレイ攻撃シミュレーションを実行中...', duration: '実行中' },
          ],
        },
        'perf-query-batching': {
          title: 'ワークスペースダッシュボードの N+1 Postgres クエリを解消',
          summary: '42回の連続 COUNT クエリを単一の CTE 集計へ統合し、p95 レイテンシを 380ms から 29ms へ短縮。',
          checksPassed: '24 / 24 テスト合格',
          updatedAt: '18分前',
          mergedUpdatedAt: '今しがたマージ',
          prompt: '/api/workspaces/summary の遅延を計測し、プロジェクト別メンバー集計を単一グループ化クエリに統合してください。',
          steps: [
            { label: 'EXPLAIN ANALYZE workspace_summary.sql', detail: 'mapProjectStats() 内の 42 回の連続インデックススキャンを特定。' },
            { label: 'src/queries/workspaceSummary.ts を刷新', detail: 'メンバー・デプロイ集計を WHERE workspace_id = ANY($1) へ統合。' },
            { label: 'cargo test --workspace && npm test', detail: '24 件の単体・統合テスト合格、PR #842 マージ済み。' },
          ],
        },
        'ui-accessibility-audit': {
          title: 'CommandPalette ダイアログのキーボードフォーカス復元を修正',
          summary: 'activeElement の保持とクリーンアップ時のフォーカス復元を追加し Playwright で検証済み。',
          checksPassed: '14 / 14 アクセシビリティ検証合格',
          updatedAt: '41分前',
          mergedUpdatedAt: '今しがたマージ',
          prompt: 'CommandPalette の Tab フォーカストラップ、Escape 閉じ、元ボタンへのフォーカス復元を検証してください。',
          steps: [
            { label: 'src/components/CommandPalette.tsx を更新', detail: '開く前の document.activeElement を保持しクリーンアップ時に復元。' },
            { label: 'npx playwright test tests/a11y/palette.spec.ts', detail: 'Tab / Shift+Tab 循環および Escape 後のフォーカス復元を確認。' },
          ],
        },
      },
    },
    surfaces: {
      kicker: '1 つのエージェント、5 つの開発環境',
      headline: 'エディタ、ターミナル、スマートフォン、ブラウザのどこからでも即座に連携。',
      tablistAria: 'Birdcoder の各環境',
      copiedCta: 'コマンドをコピーしました',
      items: {
        app: {
          label: 'Birdcoder App',
          eyebrow: 'デスクトップコマンドセンター',
          headline: 'ブランチの混乱なく、並列エージェントをスマートに監督。',
          description:
            'macOS と Windows 向けに構築された Birdcoder アプリは、隔離された Git Worktree で複数タスクを並列実行し、クリーンな差分を確認してそのまま承認できます。',
          highlights: [
            'スレッドごとに独立した Git Worktree を自動作成',
            '差分レビュー、テストランナー、ターミナルを内蔵',
            'Birdcoder Cloud とのシームレスな双方向ハンドオフ',
          ],
          ctaLabel: 'macOS 版をダウンロード',
        },
        cli: {
          label: 'Birdcoder CLI',
          eyebrow: 'オープンソース CLI エージェント',
          headline: 'お使いのシェルから、高速なローカル自律ループを実行。',
          description:
            'Rust 製のオープンソース端末エージェントがリポジトリを読み取り、ファイル編集やテスト実行、MCP サーバー連携、CI でのヘッドレス実行まで担います。',
          highlights: [
            'レイテンシゼロのローカルリポジトリ解析・編集',
            '柔軟に構成可能なサンドボックスと承認ポリシー',
            'CI/CD 向けヘッドレス実行 birdcoder exec をサポート',
          ],
          ctaLabel: 'インストールコマンドをコピー',
        },
        ide: {
          label: 'IDE 拡張',
          eyebrow: 'VS Code · Cursor · JetBrains',
          headline: '開いているエディタのすぐ隣に Birdcoder を。',
          description:
            'アクティブなファイルや選択範囲、診断エラーを即座にプロンプトへ反映。ハンク単位での承認・破棄や、重いリファクタのクラウド引き継ぎも行えます。',
          highlights: [
            'アクティブタブと選択コードから自動で文脈を取得',
            'ハンク単位のインライン適用・リバート操作',
            'どの端末でも Birdcoder アカウントで設定を同期',
          ],
          ctaLabel: 'IDE 拡張をインストール',
        },
        cloud: {
          label: 'Birdcoder Cloud',
          eyebrow: 'クラウド隔離実行環境',
          headline: 'ノート PC を閉じた後も、タスクはクラウドで動き続ける。',
          description:
            'タスクごとにリポジトリとセットアップ済み Linux コンテナを起動。10 件の検証を並列実行し、テストログを確認してワンクリックで PR を作成できます。',
          highlights: [
            'リポジトリごとに再現性の高い Linux サンドボックス',
            'バックグラウンド並列実行と GitHub PR 自動同期',
            'Web・デスクトップアプリ・モバイルからいつでも確認可能',
          ],
          ctaLabel: 'Birdcoder Cloud を起動',
        },
        mobile: {
          label: 'Birdcoder モバイル',
          eyebrow: 'iOS 17+ · Android 14+',
          headline: 'ポケットから差分レビューとエージェント指示を実行。',
          description:
            'クラウドサンドボックスの完了通知をリアルタイムで受信し、iPhone や Android 上でハンク単位の差分確認、音声入力指示、PR 承認が行えます。',
          highlights: [
            'テスト合格・エラー発生時の即時プッシュ通知',
            'タッチ操作に最適化された差分ビューとワンタップ承認',
            '生体認証ログインとデスクトップ・クラウドの完全同期',
          ],
          ctaLabel: 'モバイル版を入手',
        },
      },
      appMockup: {
        title: '並列 Worktree キュー',
        platforms: 'macOS · Windows',
        footerLeft: 'ブランチ切り替えによるコンフリクトを解消',
        footerRight: 'Birdcoder Plus & Pro と同期',
        cards: [
          { wt: 'worktree-01', task: 'GraphQL リゾルバのバッチ処理を最適化', state: 'レビュー準備完了', diff: '+84 -29' },
          { wt: 'worktree-02', task: 'Playwright チェックアウトテストを追加', state: '4 / 6 スペック実行中', diff: '+112 -0' },
          { wt: 'worktree-03', task: 'Stripe SDK v17 Webhook を更新', state: '22 件のチェック合格', diff: '+47 -31' },
          { wt: 'worktree-04', task: 'BillingSettings のダーク表示コントラスト修正', state: 'main にマージ済み', diff: '+19 -14' },
        ],
      },
      cliMockup: {
        noteOverrides: {
          npm: 'Node.js 22 以上 · Birdcoder アカウントまたは API キーでサインイン',
          brew: 'Homebrew 経由で macOS / Linux ネイティブバイナリを導入',
          curl: 'Rust バイナリを ~/.local/bin に直接インストール',
          powershell: 'Windows x64 / ARM64 ネイティブバイナリ',
        },
        promptLine: '"settlement.spec.ts の不安定なタイムアウトを調査して修正"',
        step1: '• src/jobs/settlement.ts を解析（142 行）',
        step2: '• 非決定的な Date.now() モックを疑似タイマーへ置換',
        step3: '✓ vitest --repeat 20 tests/settlement.spec.ts（20/20 合格）',
      },
      ideMockup: {
        status: 'Birdcoder 拡張が有効',
        chatTitle: 'Birdcoder インラインチャット',
        userMsg: '@rateLimiter.ts incr と expire の間でクラッシュしても孤立キーが残らないように。',
        agentMsgPrefix: 'アトミックな',
        agentMsgMiddle: 'パイプラインに切り替え、',
        agentMsgSuffix: 'リカバリ保護を追加しました。',
        footerLeft: 'Cursor & JetBrains でも動作',
        footerRight: 'ハンク適用済み',
      },
      cloudMockup: {
        title: 'クラウドサンドボックス群',
        activeContainers: '3 コンテナ稼働中',
        footer: 'PC を閉じても隔離されたコンテナ内でタスクが継続実行されます。',
        vms: [
          { env: 'ubuntu-24.04 · node-22', repo: 'acme/storefront', status: 'PR #491 準備完了 · 42/42 テスト合格', time: '完了 3分12秒' },
          { env: 'ubuntu-24.04 · python-3.12', repo: 'acme/ml-inference', status: 'バッチサイズ 64 をベンチマーク中...', time: '実行中 · 1分48秒' },
          { env: 'ubuntu-24.04 · rust-1.84', repo: 'acme/edge-router', status: 'PR #118 準備完了 · 警告ゼロ', time: '完了 4分05秒' },
        ],
      },
    },
    capabilities: {
      kicker: '主な機能',
      headline: '初稿作成から本番コードレビューまで、実務のワークフローに最適化。',
      review: {
        eyebrow: '自動コードレビュー',
        headline: '人間が差分を開く前に、微細なリグレッションを検知。',
        bodyBefore: '任意の PR に',
        bodyAfter: 'とメンションするか自動レビューを有効にすると、競合状態やマイグレーション漏れ、後方互換性破壊を自動検出します。',
        prLine: '74 行目',
        commentPrefix: 'Birdcoder レビュー:',
        comment1: 'ここで',
        comment2: 'を呼ぶと、税率',
        comment3: 'が',
        comment4: 'のときに二進浮動小数点誤差が生じます。セント整数から直接スケーリングしてください。',
        resolvedLine: 'PR #918 に提案をコミット済み · pytest billing/ 合格 (34/34)',
        statusResolved: 'Birdcoder により解決済み',
        statusPending: '高信頼度のバグ · ワンクリック修正',
        resetBtn: 'プレビューをリセット',
        applyBtn: '修正案を適用',
      },
      multiAgent: {
        eyebrow: 'マルチエージェントワークスペース',
        headline: 'Codex・Claude Code・OpenCode を同時並列で委譲。',
        body: '異なるランタイムを隔離された Git Worktree で同時実行できます。Codex でバックエンド、Claude Code で React UI、OpenCode で LSP スキーマ同期を並列進行します。',
        agents: [
          { label: 'Claude Code · CLAUDE.md', detail: 'チェックアウト検証と PostToolUse チェック完了', state: '完了' },
          { label: 'Codex · AGENTS.md', detail: 'べき等性ミドルウェアを追加', state: 'テスト中' },
          { label: 'OpenCode · opencode.json', detail: 'LSP 連携で OpenAPI 3.1 スキーマを更新', state: '完了' },
        ],
      },
      skills: {
        eyebrow: 'Skills & MCP',
        headline: 'チームがすでに使っているツール群とそのまま連携。',
        bodyBefore: 'チームの規約を再利用可能な',
        bodyAfter: 'プレイブックとして定義し、Figma、Linear、Postgres、Playwright 用の MCP サーバーに接続します。',
        items: [
          { name: 'figma-mcp', desc: 'デザイントークンを参照' },
          { name: 'playwright-cli', desc: '描画 DOM を自動検証' },
          { name: 'linear-mcp', desc: 'PR を課題 ENG-412 に紐付け' },
        ],
      },
      automation: {
        eyebrow: '自動化 & CI',
        headline: '定期メンテナンスを自動運転に。',
        bodyBefore: '不安定なテストのトリアージや依存関係更新をスケジュール実行したり、GitHub Actions 内で',
        bodyAfter: 'をヘッドレス起動したりできます。',
        cmdLine2: '"main ブランチの新規 CI 失敗をトリアージ"',
      },
      sandbox: {
        eyebrow: 'サンドボックスセキュリティ',
        headline: '明示的な権限境界。',
        tabs: {
          read_only: '読み取り専用',
          workspace_write: 'サンドボックス',
          cloud_isolated: 'クラウド VM',
        },
        fsLabel: 'ファイルシステム',
        netLabel: 'ネットワーク',
        profiles: {
          read_only: {
            fsAccess: '読み取り専用マウント',
            network: '遮断',
            description: 'ファイルを一切変更せずにアーキテクチャ調査やコールグラフ追跡を安全に行えます。',
          },
          workspace_write: {
            fsAccess: '対象 Git Worktree に限定',
            network: 'OS サンドボックスで遮断',
            description: 'CLI とアプリの既定モード。OS レベルの制御により書き込みを現在のリポジトリ配下に限定します。',
          },
          cloud_isolated: {
            fsAccess: 'エフェメラル Linux コンテナ',
            network: 'エージェント実行中は無効',
            description: 'Birdcoder Cloud のタスクは専用コンテナで動作し、依存関係導入後は外部ネットワークを遮断します。',
          },
        },
      },
    },
    continuity: {
      kicker: 'ローカル & クラウドの連続性',
      headline: 'ローカルで始め、文脈を保ったままクラウドへ引き継ぎ。',
      stepOf: 'ステップ {current} / {total}',
      replay: '最初から再生',
      nextStep: '次の引き継ぎステップ',
      scenarios: [
        {
          id: 'checkout-latency',
          title: 'N+1 チェックアウトクエリを特定して修正',
          repo: 'shop/checkout-core',
          steps: [
            {
              stage: '1. ローカル CLI で調査開始',
              surface: 'Birdcoder CLI',
              statusLabel: 'ローカル文脈を取得',
              output: '148 ファイルをインデックス · CheckoutService.loadCartItems() の連続 SKU 参照を特定しバッチ化パッチを作成。',
            },
            {
              stage: '2. Birdcoder Cloud へ引き継ぎ',
              surface: 'Birdcoder Cloud',
              statusLabel: 'クラウドコンテナ同期完了',
              output: '隔離された Postgres + Redis コンテナを起動 · 64 件の統合テストと 500-RPS 負荷検証を完了。',
            },
            {
              stage: '3. 自動 PR 作成 & レビュー',
              surface: 'GitHub + Birdcoder App',
              statusLabel: 'マージ可能',
              output: 'PR #1204 を作成 · スキーマロック回帰なしを確認 · p95 レイテンシ 410ms -> 38ms に改善。',
            },
          ],
        },
        {
          id: 'security-patch',
          title: 'JWT aud 検証パッチとテスト追加',
          repo: 'core/identity-gateway',
          steps: [
            {
              stage: '1. IDE 拡張で問題を検出',
              surface: 'VS Code · Birdcoder',
              statusLabel: 'インライン監査',
              output: 'verifyServiceToken() の aud クレーム検証漏れを検知し影響する 3 サービスを特定。',
            },
            {
              stage: '2. マトリックステストを委譲',
              surface: 'Birdcoder Cloud',
              statusLabel: '並列スイート実行',
              output: 'auth-proxy、billing-api、webhooks-worker のクロスサービステストを同時実行。',
            },
            {
              stage: '3. デスクトップアプリで承認',
              surface: 'Birdcoder App',
              statusLabel: '承認・マージ済み',
              output: 'worktree-07 上で 4 ファイルの統合差分をレビューし署名付きコミットでマージ完了。',
            },
          ],
        },
        {
          id: 'slack-triage',
          title: 'Slack の @birdcoder から調査・修正を開始',
          repo: 'ops/webhooks-worker',
          steps: [
            {
              stage: '1. Slack スレッドで @birdcoder をメンション',
              surface: 'Slack + Cloud',
              statusLabel: 'スレッド文脈を同期',
              output: 'Sentry のスタックトレースを解析し、ステージング再現でコネクションプール枯渇を特定。',
            },
            {
              stage: '2. クラウドサンドボックスで修正を実行',
              surface: 'Birdcoder Cloud',
              statusLabel: 'サンドボックス検証完了',
              output: 'Keep-Alive ソケットプール上限と指数リトライジッターを実装 · 38 件の耐障害テスト合格。',
            },
            {
              stage: '3. スレッドへ PR リンクを投稿',
              surface: 'GitHub + Slack',
              statusLabel: 'main にマージ済み',
              output: 'オンコール担当者がデスクトップアプリで差分を確認し、90 秒で本番マージを完了。',
            },
          ],
        },
      ],
    },
    benchmarks: {
      kicker: '最先端のコーディング性能',
      headline: 'タスクに合わせて推論の深さを自在に調整。',
      description:
        '素早いインライン修正から複数サービスにまたがる設計移行まで、Birdcoder はテスト時計算量を滑らかに拡張し、信頼性と応答速度を両立します。',
      effortLabel: '推論レベル',
      tablistAria: '推論レベルの選択',
      profileSuffix: '推論プロファイル',
      vsBaseline: 'ベースライン比',
      priorBaseline: '前世代ベースライン',
      efforts: {
        low: {
          label: '低',
          avgTime: '平均 18秒',
          summary: '高速なインライン補完、構文リファクタ、単一ファイル編集向け。',
        },
        medium: {
          label: '中',
          avgTime: '平均 52秒',
          summary: '日常的な開発チケット向けに速度と複数ファイル検証を最適化。',
        },
        high: {
          label: '高',
          avgTime: '平均 2.1分',
          summary: 'リポジトリ横断トレース、移行計画、精密な PR 監査向け。',
        },
        xhigh: {
          label: '最高',
          avgTime: '平均 4.6分',
          summary: '複雑な並行処理バグや大規模リファクタリング向けの最大推論モード。',
        },
      },
      suites: {
        'SWE-bench Verified': {
          suite: 'SWE-bench Verified',
          description: '実際のオープンソース GitHub Issue 500 課題のエンドツーエンド解決率',
        },
        'Terminal-Bench': {
          suite: 'Terminal-Bench',
          description: 'マルチステップのシェルデバッグ、ビルド修正、環境構成タスク',
        },
        'Code Review Precision': {
          suite: 'Code Review Precision',
          description: '本番 PR における後方互換性や並行性バグの検出精度',
        },
      },
    },
    testimonials: {
      kicker: '開発チームの導入効果',
      headline: 'ビルダーたちの声',
      allTeams: 'すべて',
      quotes: {
        'alibaba-cloud': {
          company: 'Alibaba Cloud',
          author: 'Zhiyuan Chen',
          metric: '主要アーキテクチャ基盤',
          quote:
            'Alibaba Cloud では、深い推論と構造理解が求められるクラウドネイティブ基盤や設計業務において、Birdcoder CLI が他のすべてのエージェントツールを完全に置き換えました。',
          role: 'チーフアーキテクト',
        },
        'tencent-cloud': {
          company: 'Tencent Cloud',
          author: 'Mingzhe Zhou',
          metric: '反復速度 30–50% 向上',
          quote:
            'Tencent Cloud では Birdcoder により初期イテレーション時間が 30〜50% 短縮され、エンジニアが分散システム設計に集中できるようになりました。',
          role: 'モバイル・ミニプログラムリード',
        },
        bytedance: {
          company: 'ByteDance',
          author: 'Xiaowen Lin',
          metric: '1 四半期の作業を週末で',
          quote:
            'Birdcoder のおかげで、以前は四半期かかっていた高負荷プラットフォーム開発を週末で出荷できるようになりました。',
          role: 'スタッフソフトウェアエンジニア',
        },
        huawei: {
          company: 'Huawei',
          author: 'Yuhang Zhang',
          metric: 'より確実な PR マージ',
          quote:
            '最近の Birdcoder リリースは劇的な進化です。自動 PR レビューが並行処理やメモリ関連のバグを早期に防ぎ、CLI とデスクトップアプリの全社展開を進めています。',
          role: 'AI DevX チームリード',
        },
        xiaomi: {
          company: 'Xiaomi',
          author: 'Zihan Wang',
          metric: 'Python・IoT レビュー評価 1 位',
          quote:
            'バックエンド Python および IoT ゲートウェイのコードレビューベンチマークで Birdcoder が最高評価を獲得し、後方互換性の問題を的確に検出しました。',
          role: 'シニアソフトウェアエンジニア',
        },
      },
    },
    pricing: {
      kicker: 'Birdcoder に含まれます',
      headline: 'アプリ、モバイル、CLI、IDE、クラウドを 1 つのプランで。',
      tablistAria: 'Birdcoder 料金体系',
      workspaceTab: 'Birdcoder プラン',
      apiTab: 'Birdcoder API',
      workspacePlans: [
        {
          name: 'Free & Go',
          price: '$0 – $8',
          cadence: '月額',
          summary: '軽量なローカル編集や開発相談から Birdcoder を気軽に試せます。',
          includes: [
            'Web & CLI で Birdcoder を体験',
            'ローカルリポジトリの解析',
            'スタータータスク利用枠',
          ],
          cta: '無料で試す',
        },
        {
          name: 'Plus',
          price: '$20',
          cadence: '月額',
          badge: '一番人気',
          summary: '日々のソフトウェア開発に向けた全サーフェス対応のスタンダードプラン。',
          includes: [
            'App、モバイル、CLI、IDE 拡張、Cloud すべて利用可能',
            '並列 Git Worktree & 差分レビュー',
            'GitHub PR 自動コードレビュー',
          ],
          cta: 'Plus を始める',
        },
        {
          name: 'Pro',
          price: '$200',
          cadence: '月額',
          summary: 'ヘビーユーザー向けの大容量推論枠と優先クラウドサンドボックス。',
          includes: [
            '拡張された並列クラウドコンテナ枠',
            '「最高」推論レベルをアンロック',
            '優先高速モードのスループット保証',
          ],
          cta: 'Pro を始める',
        },
        {
          name: 'Business & Enterprise',
          price: '個別見積',
          cadence: 'シートあたり',
          summary: 'チームガバナンス、SAML SSO、データ保持ゼロ、組織共有利用プール。',
          includes: [
            'コードやリポジトリを学習に一切使用しません',
            '組織統一の PR レビュー & Skills ポリシー',
            'SOC 2 Type II、監査ログ、RBAC 権限制御',
          ],
          cta: '営業に問い合わせ',
        },
      ],
      apiPlans: [
        {
          name: 'Birdcoder CLI (API Key)',
          price: '従量課金',
          cadence: '100万トークンあたり',
          summary: 'Birdcoder Platform API キーでオープンソース CLI を直接認証して利用できます。',
          includes: [
            'Birdcoder モデルトークン直接課金',
            'プロンプトキャッシュで最大 90% 割引',
            '最低シート数制限なし',
          ],
          cta: 'API 料金を見る',
        },
        {
          name: 'ヘッドレス CI',
          price: '従量課金',
          cadence: 'ワークフロー実行あたり',
          badge: 'CI / CD 対応',
          summary: 'GitHub Actions 上で birdcoder exec による自動 PR レビューやテスト生成を実行。',
          includes: [
            '決定論的な JSON 出力モード',
            '構造化終了コード & アーティファクトログ',
            'カスタム MCP サーバーツール連携',
          ],
          cta: 'CI ドキュメントを見る',
        },
        {
          name: 'Enterprise Dedicated',
          price: '個別見積',
          cadence: '専用スループット',
          summary: '専用帯域の確保、プライベートリンク接続、カスタムコンプライアンス保証。',
          includes: [
            'デフォルトでデータ保持ゼロ',
            '全社 CI 向けの専用レート制限',
            'ソリューションエンジニアによる導入支援',
          ],
          cta: 'Birdcoder に相談',
        },
      ],
    },
    faq: {
      kicker: 'Q&A',
      headline: 'よくある質問',
      items: [
        {
          id: 'included-plans',
          question: 'どの Birdcoder プランに Birdcoder が含まれていますか？',
          answer:
            'Birdcoder Free、Go、Plus、Pro、Business、Enterprise の各プランに含まれています。デスクトップアプリ、CLI、IDE 拡張、クラウドで同じ Birdcoder アカウントを使用でき、CLI は Birdcoder API キーによる従量課金にも対応しています。',
        },
        {
          id: 'local-vs-cloud',
          question: 'ローカル環境とクラウドサンドボックスはどのように隔離されますか？',
          answer:
            'デスクトップアプリでは並列タスクごとに独立した Git Worktree を割り当て、OS レベルのファイル・ネットワーク制限を既定で適用します。Birdcoder Cloud ではタスク専用 Linux コンテナを起動し、依存関係導入後は外部通信を遮断します。',
        },
        {
          id: 'code-privacy',
          question: 'Birdcoder は非公開コードや差分をモデルの学習に使用しますか？',
          answer:
            'Business、Enterprise、および Birdcoder API ではデータ保持ゼロが標準適用され、コードやリポジトリを学習に一切使用しません。個人プランのユーザーもプライバシー設定からいつでも学習利用をオプトアウトできます。',
        },
        {
          id: 'ides-and-os',
          question: '対応している OS、エディタ、外部ツール連携は何ですか？',
          answer:
            'デスクトップアプリは macOS（Apple Silicon）と Windows 11 に対応。OSS 版 CLI は macOS / Linux / Windows で動作し、IDE 拡張は VS Code、Cursor、Windsurf、JetBrains をサポートします。GitHub、Slack、Linear、MCP とも連携可能です。',
        },
        {
          id: 'handoff-continuity',
          question: 'ローカルで開始した作業を途中からクラウドや Slack に引き継げますか？',
          answer:
            'はい。CLI・IDE・デスクトップアプリで始めたスレッドはリポジトリ文脈を保ったまま Birdcoder Cloud へ引き継ぐことができ、Slack の @birdcoder メンションから起動したタスクもデスクトップアプリや GitHub PR で確認できます。',
        },
        {
          id: 'multi-agent-parity',
          question: 'Codex・Claude Code・OpenCode とはどのように互換性を保っていますか？',
          answer:
            'AGENTS.md、config.toml、CLAUDE.md、PreToolUse/PostToolUse フック、opencode.json、LSP 診断、.mcp.json を自動読み込みし、各エージェントのコマンド・権限制御を Birdcoder の並列 Worktree 上でそのまま再現します。',
        },
      ],
    },
    footer: {
      ctaHeadline: 'Birdcoder で開発を始めよう',
      ctaSubhead: 'Birdcoder Plus / Pro / Business / Enterprise に含まれています。または OSS CLI でローカルから即開始できます。',
      primaryCta: 'Birdcoder アプリを入手',
      secondaryCta: 'CLI と Cloud を詳しく',
      tagline: 'Birdcoder はデスクトップ、ターミナル、IDE、隔離クラウドを網羅する Birdcoder の開発エージェントです。',
      columns: [
        {
          heading: 'リサーチ',
          links: [
            { label: '研究インデックス', href: '#/research/overview' },
            { label: 'ローカル & クラウド連携', href: '#/research/continuity' },
            { label: '安全性とアラインメント', href: '#/safety/sandbox' },
            { label: 'Birdcoder ベンチマーク', href: '#/research/benchmarks' },
          ],
        },
        {
          heading: 'マーケット & 開発者',
          links: [
            { label: 'API マーケット', href: '#/developers/api-reference' },
            { label: 'SDK マーケット', href: '#/developers/sdk-reference' },
            { label: 'マーケットカタログ一覧', href: '#/marketplace/api' },
            { label: 'MCP · Plugins · Agent · Skills', href: '#/products/appstore' },
          ],
        },
        {
          heading: 'ビジネス向け',
          links: [
            { label: 'Business & Enterprise', href: '#/business/enterprise' },
            { label: 'Birdcoder API', href: '#/business/api' },
            { label: '導入事例', href: '#/business/stories' },
            { label: 'セキュリティ & プライバシー', href: '#/safety/privacy' },
          ],
        },
        {
          heading: '企業情報',
          links: [
            { label: 'Birdcoder について', href: '#/company/about' },
            { label: 'ニュース', href: '#/company/news' },
            { label: '利用規約・ポリシー', href: '#/legal/terms' },
            { label: 'プライバシーポリシー', href: '#/legal/privacy' },
          ],
        },
      ],
      copyright: 'Birdcoder © 2015–2026',
      terms: '利用規約',
      privacy: 'プライバシー',
      security: 'セキュリティ',
      icpText: 'ICP届出：京ICP备2025018924号-1',
      policeText: '京公网安备 11010802045128号',
    },
    modal: {
      title: 'Birdcoder でコーディングを開始',
      subtitle: 'Birdcoder アカウントまたは Birdcoder API キーでサインイン',
      closeAria: 'ダウンロードモーダルを閉じる',
      tabs: [
        { id: 'macos', label: 'macOS' },
        { id: 'windows', label: 'Windows' },
        { id: 'cli', label: 'CLI' },
        { id: 'ide', label: 'IDE' },
      ],
      macos: {
        title: 'macOS 用 Birdcoder デスクトップアプリ',
        desc: 'macOS 14.0 以降（Apple Silicon M1 以降）が必要です。Git Worktree 管理、差分レビュー、Birdcoder 同期を内蔵。',
        downloadBtn: '.dmg をダウンロード (Apple Silicon)',
        prepared: 'インストーラを準備しました: {pkg}（Applications へ移動後 Birdcoder でサインインしてください）。',
      },
      windows: {
        title: 'Windows 用 Birdcoder デスクトップ & CLI',
        desc: 'Windows 11 x64 / ARM64 にネイティブ対応。WSL2 サンドボックス連携と PowerShell クイックスタート付き。',
        downloadBtn: 'Windows インストーラをダウンロード',
        copyBtn: 'PowerShell コマンドをコピー',
        prepared: 'インストーラを準備しました: {pkg}。',
      },
      cli: {
        copyAria: 'CLI インストールコマンドをコピー',
      },
      ide: {
        jetbrainsName: 'JetBrains IDEs',
        jetbrainsCmd: 'JetBrains Marketplace から "Birdcoder" をインストール',
        copiedToast: '拡張機能のインストールコマンドをコピーしました。',
      },
    },
  },

  es: {
    meta: {
      title: 'Birdcoder — Plataforma multi-agente para ingeniería de software',
      description:
        'Orquesta Codex, Claude Code y OpenCode en worktrees Git aislados y sandboxes cloud. Un único agente de ingeniería en Escritorio, CLI, IDE, Nube y Móvil con más de 60 modelos base.',
    },
    common: {
      copy: 'Copiar',
      copied: 'Copiado',
      close: 'Cerrar',
      light: 'Claro',
      dark: 'Oscuro',
      system: 'Sistema',
    },
    preferences: {
      languageLabel: 'Idioma',
      selectLanguageAria: 'Seleccionar idioma de la interfaz',
      themeLabel: 'Apariencia',
      themeAria: 'Seleccionar tema de color',
      themeNames: {
        light: 'Claro',
        dark: 'Oscuro',
        system: 'Sistema',
      },
    },
    header: {
      homeLabel: 'Inicio',
      openPlatformCta: 'Plataforma',
      tryCta: 'Probar',
      openMenuAria: 'Abrir menú de navegación',
      closeMenuAria: 'Cerrar menú de navegación',
      referenceLinks: [
        { id: 'api-reference', label: 'Mercado API', href: '#/developers/api-reference' },
        { id: 'sdk-reference', label: 'Mercado SDK', href: '#/developers/sdk-reference' },
      ],
      navGroups: [
        {
          id: 'research',
          label: 'Investigación',
          href: '#/research/overview',
          featuredTitle: 'Inteligencia de programación de frontera',
          featuredCopy: 'Descubre cómo Birdcoder escala el razonamiento en repositorios, terminales y pull requests.',
          items: [
            { label: 'Resumen de Birdcoder', description: 'El mismo agente dondequiera que programes', href: '#/research/overview' },
            { label: 'Benchmarks de código', description: 'SWE-bench Verified y Terminal-Bench', href: '#/research/benchmarks' },
            { label: 'Continuidad local y nube', description: 'Traspaso de contexto sin fricciones', href: '#/research/continuity' },
          ],
        },
        {
          id: 'products',
          label: 'Productos',
          href: '#/products/app',
          featuredTitle: 'Plataforma Birdcoder',
          featuredCopy: 'Una suscripción para escritorio, app móvil, CLI, IDE, Mercados y scaffolding de aplicaciones.',
          items: [
            { label: 'Birdcoder App', description: 'Centro de mando en macOS y Windows para worktrees paralelos', href: '#/products/app', surface: 'app' },
            { label: 'Birdcoder CLI e IDE', description: 'Agente en terminal y extensiones VS Code, Cursor y JetBrains', href: '#/products/cli-ide', surface: 'cli' },
            { label: 'Birdcoder Cloud', description: 'Contenedores Linux asíncronos en birdcoder.dev', href: '#/products/cloud', surface: 'cloud' },
            { label: 'Birdcoder Móvil', description: 'Cliente iOS y Android para revisar diffs y fusionar PRs', href: '#/products/mobile', surface: 'mobile' },
            { label: 'Centro de Mercados', description: 'Ecosistema API, SDK, MCP, Plugins, Agent y Skills', href: '#/products/appstore' },
            { label: 'Scaffolding de Apps', description: 'Genera proyectos web, móviles y microservicios', href: '#/products/scaffolding' },
            { label: 'Multi-Agente y Paridad', description: 'Codex, Claude Code y OpenCode en paralelo', href: '#/products/multi-agent' },
          ],
        },
        {
          id: 'marketplace',
          label: 'Mercados',
          href: '#/products/appstore',
          featuredTitle: 'Ecosistema Completo de Mercados',
          featuredCopy: 'Explora catálogos API, SDK, MCP, Plugins, Agent y Skills; selecciona capacidades y ejecuta pruebas en vivo.',
          items: [
            { label: 'Mercado API', description: 'Endpoints REST para tareas, revisión y sandboxes', href: '#/marketplace/api' },
            { label: 'Mercado SDK', description: 'Clientes TypeScript, Python y Go con consola en vivo', href: '#/marketplace/sdk' },
            { label: 'Mercado MCP', description: 'Servidores Postgres Explain, Figma Tokens y Playwright', href: '#/marketplace/mcp' },
            { label: 'Mercado Plugins', description: 'Plugins IDE, GitHub Actions CI y Push Biométrico', href: '#/marketplace/plugins' },
            { label: 'Mercado Agent', description: 'Agentes autónomos PR Guardian, Profiler SQL y QA Móvil', href: '#/marketplace/agent' },
            { label: 'Mercado Skills', description: 'Playbooks SKILL.md de OWASP, DDL y WCAG AA', href: '#/marketplace/skills' },
          ],
        },
        {
          id: 'safety',
          label: 'Seguridad',
          href: '#/safety/sandbox',
          featuredTitle: 'Aislamiento desde el diseño',
          featuredCopy: 'Cada tarea se ejecuta con límites explícitos de archivos, sandbox del SO y VMs aisladas.',
          items: [
            { label: 'Seguridad en Sandbox', description: 'Perfiles de solo lectura, worktree y VM en nube', href: '#/safety/sandbox' },
            { label: 'Revisiones automáticas', description: 'Detecta regresiones antes de fusionar', href: '#/safety/reviews' },
            { label: 'Privacidad empresarial', description: 'Retención cero de datos y SOC 2 Tipo II', href: '#/safety/privacy' },
          ],
        },
        {
          id: 'business',
          label: 'Empresas',
          href: '#/business/stories',
          featuredTitle: 'Confiado por equipos de ingeniería',
          featuredCopy: 'Descubre cómo los equipos de Alibaba Cloud, Tencent Cloud, ByteDance, Huawei y Xiaomi entregan más rápido con Birdcoder.',
          items: [
            { label: 'Casos de éxito', description: 'Opiniones de equipos de ingeniería', href: '#/business/stories' },
            { label: 'Business & Enterprise', description: 'Cuotas compartidas y SAML SSO', href: '#/business/enterprise' },
            { label: 'Birdcoder API', description: 'CLI y CI automatizado por consumo', href: '#/business/api' },
          ],
        },
        {
          id: 'developers',
          label: 'Desarrollo',
          href: '#/developers/api-reference',
          featuredTitle: 'Mercado API, Mercado SDK y Entornos',
          featuredCopy: 'Explora colecciones API categorizadas, clientes SDK verificados, CLI abierto, extensiones IDE y scaffolding.',
          items: [
            { label: 'Mercado API', description: 'Colecciones clasificadas, entornos, tests y export Postman', href: '#/developers/api-reference' },
            { label: 'Mercado SDK', description: 'Paquetes verificados TypeScript, Python, Go, Rust y CLI', href: '#/developers/sdk-reference' },
            { label: 'Escritorio y Móvil', description: 'macOS, Windows, iOS 17+ y Android 14+', href: '#/developers/desktop-mobile', surface: 'mobile' },
            { label: 'Birdcoder CLI', description: 'Agente de terminal vía npm o Homebrew', href: '#/developers/cli', surface: 'cli' },
            { label: 'Scaffolding de Apps', description: 'Plantillas full-stack web y móviles', href: '#/developers/scaffolding' },
            { label: 'Descarga e inicio rápido', description: 'Instala Birdcoder en menos de un minuto', href: '#/developers/quickstart' },
          ],
        },
        {
          id: 'company',
          label: 'Empresa',
          href: '#/company/about',
          featuredTitle: 'Creado por Birdcoder',
          featuredCopy: 'Construimos agentes de ingeniería de software fiables y aislados para equipos de todo el mundo.',
          items: [
            { label: 'Sobre Birdcoder', description: 'Investigación, ingeniería y misión de producto', href: '#/company/about' },
            { label: 'Preguntas frecuentes', description: 'Planes, seguridad, privacidad y compatibilidad', href: '#/company/faq' },
            { label: 'Casos de clientes', description: 'Cómo los equipos envían más rápido con Birdcoder', href: '#/company/customers' },
            { label: 'Seguridad y cumplimiento', description: 'SOC 2 Tipo II, SAML SSO y retención cero', href: '#/company/compliance' },
          ],
        },
      ],
    },
    hero: {
      kicker: 'Birdcoder',
      positioningEyebrow: 'Motor Multi-Agente · Entrega Unificada en 5 Entornos',
      headline: 'Agentes paralelos diseñados para código en producción',
      subhead:
        'Orquesta Codex, Claude Code y OpenCode en worktrees Git aislados con más de 60 modelos globales; sincroniza Escritorio, CLI, IDE, Nube y Móvil desde la arquitectura hasta el merge de PRs verificados.',
      capabilityPillars: [
        'Codex · Claude Code · OpenCode',
        'Enrutamiento 60+ Modelos',
        'Worktrees y Sandboxes Cloud',
        'Traza, Diffs y Merge PR Automático',
      ],
      primaryCta: 'Descargar para macOS',
      secondaryCta: 'Probar en web',
      trustedBy: 'Enrutamiento unificado con más de 60 modelos globales y proveedores cloud',
      copyCliAria: 'Copiar comando de instalación npm',
      switchThemeToLight: 'Cambiar vista previa a tema claro',
      switchThemeToDark: 'Cambiar vista previa a tema oscuro',
      worktreesTitle: 'Worktrees activos',
      filterAll: 'Todos',
      filterReview: 'Revisión',
      filterRunning: 'En curso',
      statusLabels: {
        running: 'En curso',
        review_ready: 'Listo para revisar',
        merged: 'Fusionado',
      },
      composerLabel: 'Delegar una nueva tarea a Birdcoder',
      composerPlaceholder: 'Asigna una nueva tarea a Birdcoder...',
      composerSubmitAria: 'Ejecutar tarea en Birdcoder',
      completeChecks: 'Completar pruebas',
      approveMerge: 'Aprobar y fusionar',
      mergedToMain: 'Fusionado en main',
      changedFiles: 'Archivos cambiados',
      agentTrace: 'Traza del agente',
      linesUnit: 'líneas',
      promptLabel: 'Instrucción',
      threadOverrides: {
        'stripe-webhook-retry': {
          title: 'Añadir cola idempotente de reintentos para webhooks de Stripe',
          summary: 'Bloqueo atómico en Redis con TTL de 24h, fallback dead-letter y 4 pruebas de concurrencia.',
          checksPassed: '18 / 18 pruebas superadas',
          updatedAt: 'hace 2 min',
          mergedUpdatedAt: 'Fusionado ahora',
          prompt: 'Garantiza idempotencia en webhooks invoice.paid bajo reintentos concurrentes y añade pruebas Vitest.',
          steps: [
            { label: 'Inspeccionado el handler de webhooks y Redis', detail: 'Detectada ventana de carrera entre firma y registro contable en src/webhooks/stripe.ts.' },
            { label: 'Actualizado src/webhooks/stripe.ts', detail: 'Liquidación protegida con acquireIdempotencyKey() usando bloqueo NX + PX.' },
            { label: 'npx vitest run tests/webhooks/stripe.test.ts', detail: '18 aprobadas (18) · ráfaga concurrente verificada con 0 cobros duplicados.' },
          ],
        },
        'auth-session-migration': {
          title: 'Migrar callback OAuth a PKCE y rotación de tokens',
          summary: 'Verificación S256 y revocación por reutilización implementadas; ejecutando suite de integración.',
          checksPassed: '11 / 12 verificaciones',
          checksDone: '12 / 12 verificaciones',
          updatedAt: 'En curso',
          readyUpdatedAt: 'Listo ahora',
          mergedUpdatedAt: 'Fusionado ahora',
          prompt: 'Actualiza el callback OAuth 2.0 para exigir verificación PKCE S256 y rotación de refresh tokens de un solo uso.',
          steps: [
            { label: 'Auditado el almacén de sesiones y emisión de tokens', detail: 'Mapeados todos los endpoints de renovación en packages/auth/src/oauth.ts.' },
            { label: 'Actualizado packages/auth/src/pkce.ts', detail: 'Añadida verificación SHA-256 en tiempo constante e invalidación familiar.' },
            { label: 'pnpm --filter auth test --run', detail: 'Ejecutando simulación de ataque replay en sandbox Linux aislado...', duration: 'En curso' },
          ],
        },
        'perf-query-batching': {
          title: 'Eliminar consultas N+1 de Postgres en el panel de trabajo',
          summary: '42 consultas secuenciales consolidadas en un único CTE; latencia p95 reducida de 380ms a 29ms.',
          checksPassed: '24 / 24 pruebas superadas',
          updatedAt: 'hace 18 min',
          mergedUpdatedAt: 'Fusionado ahora',
          prompt: 'Perfila la latencia de /api/workspaces/summary y agrupa los conteos de miembros en una única consulta.',
          steps: [
            { label: 'EXPLAIN ANALYZE workspace_summary.sql', detail: 'Identificados 42 escaneos secuenciales dentro de mapProjectStats().' },
            { label: 'Refactorizado src/queries/workspaceSummary.ts', detail: 'Conteos consolidados en una consulta parametrizada WHERE workspace_id = ANY($1).' },
            { label: 'cargo test --workspace && npm test', detail: '24 aserciones unitarias y de integración superadas; PR #842 fusionado.' },
          ],
        },
        'ui-accessibility-audit': {
          title: 'Corregir restauración de foco de teclado en CommandPalette',
          summary: 'Seguimiento de activeElement al abrir y restauración verificada en Playwright headless.',
          checksPassed: '14 / 14 pruebas a11y',
          updatedAt: 'hace 41 min',
          mergedUpdatedAt: 'Fusionado ahora',
          prompt: 'Verifica que CommandPalette atrape el foco con Tab, cierre con Escape y devuelva el foco al disparador.',
          steps: [
            { label: 'Actualizado src/components/CommandPalette.tsx', detail: 'Guardado document.activeElement al abrir y restaurado en la limpieza.' },
            { label: 'npx playwright test tests/a11y/palette.spec.ts', detail: 'Verificado ciclo Tab, Shift+Tab y restauración al pulsar Escape.' },
          ],
        },
      },
    },
    surfaces: {
      kicker: 'Un agente, cinco entornos',
      headline: 'Diseñado para acompañarte en tu editor, terminal, teléfono o navegador.',
      tablistAria: 'Entornos de Birdcoder',
      copiedCta: 'Comando copiado',
      items: {
        app: {
          label: 'Birdcoder App',
          eyebrow: 'Centro de mando de escritorio',
          headline: 'Supervisa agentes en paralelo sin caos de ramas.',
          description:
            'Creada para macOS y Windows, la app de Birdcoder ofrece un espacio tranquilo para lanzar tareas multiarchivo en worktrees Git aislados, revisar diffs limpios y aprobar cambios.',
          highlights: [
            'Worktree Git aislado por cada hilo de agente',
            'Revisión de diffs, corredor de pruebas y terminal integrados',
            'Traspaso fluido hacia y desde Birdcoder Cloud',
          ],
          ctaLabel: 'Descargar para macOS',
        },
        cli: {
          label: 'Birdcoder CLI',
          eyebrow: 'Agente de terminal open-source',
          headline: 'Bucles locales rápidos directamente dentro de tu shell.',
          description:
            'Agente de terminal open-source escrito en Rust que lee tu repositorio, edita archivos, ejecuta pruebas locales, conecta servidores MCP y se automatiza en CI con birdcoder exec.',
          highlights: [
            'Ejecución local sin latencia en tu repositorio',
            'Políticas configurables de sandbox y aprobación',
            'Automatización headless mediante birdcoder exec en CI/CD',
          ],
          ctaLabel: 'Copiar comando de instalación',
        },
        ide: {
          label: 'Extensión IDE',
          eyebrow: 'VS Code · Cursor · JetBrains',
          headline: 'Mantén a Birdcoder justo al lado de tu editor activo.',
          description:
            'Incorpora archivos abiertos, selecciones de símbolos y diagnósticos directo al prompt. Revisa cambios línea por línea o escala refactorizaciones pesadas a la nube.',
          highlights: [
            'Contexto automático de pestañas y selecciones activas',
            'Controles inline para aceptar o revertir por bloque',
            'Inicio de sesión unificado con Birdcoder en cada equipo',
          ],
          ctaLabel: 'Instalar extensión IDE',
        },
        cloud: {
          label: 'Birdcoder Cloud',
          eyebrow: 'Entornos remotos en sandbox',
          headline: 'Delega tareas que siguen ejecutándose al cerrar tu portátil.',
          description:
            'Cada tarea inicia un contenedor Linux aislado con tu repositorio precargado. Ejecuta diez experimentos en paralelo, revisa registros y abre PRs con un clic.',
          highlights: [
            'Sandboxes Linux reproducibles por repositorio',
            'Ejecución paralela en segundo plano y sync con GitHub PR',
            'Accesible desde web, app de escritorio y móvil',
          ],
          ctaLabel: 'Abrir Birdcoder Cloud',
        },
        mobile: {
          label: 'Birdcoder Móvil',
          eyebrow: 'iOS 17+ · Android 14+',
          headline: 'Revisa diffs y dirige agentes desde tu bolsillo.',
          description:
            'Recibe alertas cuando terminen los sandboxes cloud, revisa diffs bloque a bloque, dicta prompts por voz y fusiona PRs desde iPhone o Android.',
          highlights: [
            'Notificaciones push en vivo al superar pruebas',
            'Revisión táctil de diffs y fusión en 1 toque',
            'Acceso biométrico Birdcoder sincronizado con escritorio',
          ],
          ctaLabel: 'Obtener Birdcoder Móvil',
        },
      },
      appMockup: {
        title: 'Cola paralela de Worktrees',
        platforms: 'macOS · Windows',
        footerLeft: 'Cero conflictos al cambiar de rama',
        footerRight: 'Sincroniza con Birdcoder Plus y Pro',
        cards: [
          { wt: 'worktree-01', task: 'Refactorizar batching de resolvers GraphQL', state: 'Listo para revisar', diff: '+84 -29' },
          { wt: 'worktree-02', task: 'Añadir pruebas smoke de checkout Playwright', state: 'Ejecutando 4 / 6 specs', diff: '+112 -0' },
          { wt: 'worktree-03', task: 'Actualizar webhooks Stripe SDK v17', state: '22 checks superados', diff: '+47 -31' },
          { wt: 'worktree-04', task: 'Corregir contraste oscuro en BillingSettings', state: 'Fusionado en main', diff: '+19 -14' },
        ],
      },
      cliMockup: {
        noteOverrides: {
          npm: 'Node.js 22+ · Inicia sesión con Birdcoder o API key',
          brew: 'Binario nativo macOS y Linux vía Homebrew',
          curl: 'Instala el binario Rust en ~/.local/bin',
          powershell: 'Binario nativo para Windows x64 y ARM64',
        },
        promptLine: '"Rastrear timeout intermitente en settlement.spec.ts y corregir"',
        step1: '• Leído src/jobs/settlement.ts (142 líneas)',
        step2: '• Reemplazado mock Date.now() no determinista por fake timers',
        step3: '✓ Ejecutado vitest --repeat 20 tests/settlement.spec.ts (20/20)',
      },
      ideMockup: {
        status: 'Extensión Birdcoder activa',
        chatTitle: 'Chat inline de Birdcoder',
        userMsg: '@rateLimiter.ts Evita claves huérfanas si el proceso falla entre incr y expire.',
        agentMsgPrefix: 'Cambiado a pipeline atómico',
        agentMsgMiddle: 'y añadida guarda de recuperación',
        agentMsgSuffix: '.',
        footerLeft: 'Compatible con Cursor y JetBrains',
        footerRight: 'Cambio aplicado',
      },
      cloudMockup: {
        title: 'Flota de Sandboxes Cloud',
        activeContainers: '3 contenedores activos',
        footer: 'Las tareas continúan en contenedores aislados incluso tras cerrar tu portátil.',
        vms: [
          { env: 'ubuntu-24.04 · node-22', repo: 'acme/storefront', status: 'PR #491 listo · 42/42 pruebas', time: 'En 3m 12s' },
          { env: 'ubuntu-24.04 · python-3.12', repo: 'acme/ml-inference', status: 'Evaluando batch size 64...', time: 'En curso · 1m 48s' },
          { env: 'ubuntu-24.04 · rust-1.84', repo: 'acme/edge-router', status: 'PR #118 listo · Cero avisos clippy', time: 'En 4m 05s' },
        ],
      },
    },
    capabilities: {
      kicker: 'Capacidades',
      headline: 'Construido para flujos de ingeniería reales, del primer borrador a producción.',
      review: {
        eyebrow: 'Revisión automática de código',
        headline: 'Detecta regresiones sutiles antes de que nadie abra el diff.',
        bodyBefore: 'Menciona',
        bodyAfter: 'en cualquier PR o activa revisiones automáticas para detectar condiciones de carrera, migraciones omitidas y rupturas de compatibilidad.',
        prLine: 'Línea 74',
        commentPrefix: 'Revisión Birdcoder:',
        comment1: 'Llamar a',
        comment2: 'introduce deriva de punto flotante en redondeos JPY/EUR cuando',
        comment3: 'es',
        comment4: '. Convierte desde centavos enteros antes de escalar.',
        resolvedLine: 'Sugerencia confirmada en PR #918 · pytest billing/ OK (34/34)',
        statusResolved: 'Resuelto por Birdcoder',
        statusPending: 'Fallo de alta confianza · Parche en 1 clic',
        resetBtn: 'Reiniciar vista',
        applyBtn: 'Aplicar corrección',
      },
      multiAgent: {
        eyebrow: 'Espacios multi-agente',
        headline: 'Ejecuta Codex, Claude Code y OpenCode en paralelo.',
        body: 'Orquesta runtimes distintos al mismo tiempo—backend en Codex, refactor React en Claude Code y validación LSP OpenAPI en OpenCode dentro de worktrees aislados.',
        agents: [
          { label: 'Claude Code · CLAUDE.md', detail: 'Validación checkout y hooks PostToolUse OK', state: 'Listo' },
          { label: 'Codex · AGENTS.md', detail: 'Middleware de idempotencia añadido', state: 'Probando' },
          { label: 'OpenCode · opencode.json', detail: 'Esquema OpenAPI 3.1 verificado con LSP', state: 'Listo' },
        ],
      },
      skills: {
        eyebrow: 'Skills y MCP',
        headline: 'Conecta las herramientas con las que ya trabaja tu equipo.',
        bodyBefore: 'Empaqueta convenciones en manuales',
        bodyAfter: 'reutilizables y conecta servidores MCP para Figma, Linear, Postgres y Playwright.',
        items: [
          { name: 'figma-mcp', desc: 'Inspeccionar tokens de diseño' },
          { name: 'playwright-cli', desc: 'Verificar DOM renderizado' },
          { name: 'linear-mcp', desc: 'Vincular PR al issue ENG-412' },
        ],
      },
      automation: {
        eyebrow: 'Automatización y CI',
        headline: 'Pon el mantenimiento recurrente en piloto automático.',
        bodyBefore: 'Programa barridos de pruebas inestables, actualizaciones y notas de versión—o invoca',
        bodyAfter: 'sin interfaz dentro de GitHub Actions.',
        cmdLine2: '"Clasificar nuevos fallos CI en main"',
      },
      sandbox: {
        eyebrow: 'Seguridad en Sandbox',
        headline: 'Límites de permisos explícitos.',
        tabs: {
          read_only: 'Solo lectura',
          workspace_write: 'Sandbox',
          cloud_isolated: 'VM Nube',
        },
        fsLabel: 'Archivos',
        netLabel: 'Red',
        profiles: {
          read_only: {
            fsAccess: 'Montaje de solo lectura',
            network: 'Bloqueada',
            description: 'Inspecciona arquitectura y responde preguntas del código sin modificar ningún archivo.',
          },
          workspace_write: {
            fsAccess: 'Limitado al worktree Git',
            network: 'Bloqueada por el SO',
            description: 'Modo local predeterminado para CLI y App. Restringe escrituras estrictamente al repositorio activo.',
          },
          cloud_isolated: {
            fsAccess: 'Contenedor Linux efímero',
            network: 'Desactivada al ejecutar',
            description: 'Cada tarea Cloud se ejecuta en un contenedor dedicado sin acceso a internet tras instalar dependencias.',
          },
        },
      },
    },
    continuity: {
      kicker: 'Continuidad local y nube',
      headline: 'Empieza en local. Traspasa a la nube sin perder contexto.',
      stepOf: 'Paso {current} de {total}',
      replay: 'Repetir flujo',
      nextStep: 'Siguiente paso',
      scenarios: [
        {
          id: 'checkout-latency',
          title: 'Rastrear y corregir consulta N+1 en checkout',
          repo: 'shop/checkout-core',
          steps: [
            {
              stage: '1. Iniciar en local con CLI',
              surface: 'Birdcoder CLI',
              statusLabel: 'Contexto local capturado',
              output: '148 archivos indexados · Detectadas lecturas secuenciales en CheckoutService.loadCartItems() · Parche batch listo.',
            },
            {
              stage: '2. Traspasar a Birdcoder Cloud',
              surface: 'Birdcoder Cloud',
              statusLabel: 'Contenedor sincronizado',
              output: 'Contenedor Postgres + Redis levantado · 64 pruebas de integración y prueba de carga 500-RPS superadas.',
            },
            {
              stage: '3. PR automático y revisión',
              surface: 'GitHub + Birdcoder App',
              statusLabel: 'Listo para fusionar',
              output: 'PR #1204 abierto · Cero regresiones de bloqueo · Latencia p95 mejorada de 410ms a 38ms.',
            },
          ],
        },
        {
          id: 'security-patch',
          title: 'Validar audiencia JWT y añadir pruebas',
          repo: 'core/identity-gateway',
          steps: [
            {
              stage: '1. Detectado en extensión IDE',
              surface: 'VS Code · Birdcoder',
              statusLabel: 'Auditoría inline',
              output: 'Detectada falta de validación aud en verifyServiceToken() · 3 microservicios afectados señalados.',
            },
            {
              stage: '2. Delegar matriz de pruebas',
              surface: 'Birdcoder Cloud',
              statusLabel: 'Suite paralela',
              output: 'Matriz ejecutada simultáneamente en auth-proxy, billing-api y webhooks-worker.',
            },
            {
              stage: '3. Aprobar en App de escritorio',
              surface: 'Birdcoder App',
              statusLabel: 'Aprobado y fusionado',
              output: 'Diff unificado revisado en 4 archivos en worktree-07 · Fusionado con commit firmado.',
            },
          ],
        },
        {
          id: 'slack-triage',
          title: 'Lanzar desde @birdcoder en Slack',
          repo: 'ops/webhooks-worker',
          steps: [
            {
              stage: '1. Menciona @birdcoder en Slack',
              surface: 'Slack + Cloud',
              statusLabel: 'Contexto sincronizado',
              output: 'Traza Sentry analizada en el hilo · Agotamiento de pool reproducido en staging.',
            },
            {
              stage: '2. Ejecutar parche en la nube',
              surface: 'Birdcoder Cloud',
              statusLabel: 'Sandbox verificado',
              output: 'Pool de sockets keep-alive acotado con backoff exponencial · 38 pruebas superadas.',
            },
            {
              stage: '3. Publicar PR en el canal',
              surface: 'GitHub + Slack',
              statusLabel: 'Fusionado en main',
              output: 'El ingeniero de guardia revisó el diff en Birdcoder App y fusionó en 90 segundos.',
            },
          ],
        },
      ],
    },
    benchmarks: {
      kicker: 'Rendimiento de frontera',
      headline: 'Ajusta el nivel de razonamiento a cada tarea.',
      description:
        'Desde correcciones rápidas hasta migraciones multi-servicio, Birdcoder escala el cómputo en tiempo de prueba sin sacrificar fiabilidad ni latencia.',
      effortLabel: 'Esfuerzo de razonamiento',
      tablistAria: 'Nivel de esfuerzo de razonamiento',
      profileSuffix: 'perfil de razonamiento',
      vsBaseline: 'vs base anterior',
      priorBaseline: 'Línea base generación previa',
      efforts: {
        low: {
          label: 'Bajo',
          avgTime: '18s prom.',
          summary: 'Ediciones rápidas, refactorizaciones de sintaxis y cambios en un archivo.',
        },
        medium: {
          label: 'Medio',
          avgTime: '52s prom.',
          summary: 'Equilibrio entre velocidad y verificación multiarchivo para tareas diarias.',
        },
        high: {
          label: 'Alto',
          avgTime: '2.1m prom.',
          summary: 'Trazado profundo entre repositorios, planes de migración y auditorías PR.',
        },
        xhigh: {
          label: 'Extra Alto',
          avgTime: '4.6m prom.',
          summary: 'Máximo cómputo para fallos complejos de concurrencia y grandes refactors.',
        },
      },
      suites: {
        'SWE-bench Verified': {
          suite: 'SWE-bench Verified',
          description: 'Resolución completa de 500 incidencias reales de GitHub en código abierto',
        },
        'Terminal-Bench': {
          suite: 'Terminal-Bench',
          description: 'Depuración en shell multipaso, corrección de compilaciones y entorno',
        },
        'Code Review Precision': {
          suite: 'Code Review Precision',
          description: 'Detección de fallos de retrocompatibilidad y concurrencia en PRs de producción',
        },
      },
    },
    testimonials: {
      kicker: 'Equipos de ingeniería',
      headline: 'Qué dicen quienes construyen',
      allTeams: 'Todos',
      quotes: {
        'alibaba-cloud': {
          company: 'Alibaba Cloud',
          author: 'Zhiyuan Chen',
          metric: 'Plataforma principal de arquitectura',
          quote:
            'En Alibaba Cloud, Birdcoder CLI ha reemplazado por completo a cualquier otro entorno agéntico para nuestro trabajo central de arquitectura cloud que exige razonamiento profundo.',
          role: 'Arquitecto Jefe',
        },
        'tencent-cloud': {
          company: 'Tencent Cloud',
          author: 'Mingzhe Zhou',
          metric: 'Iteración 30–50% más rápida',
          quote:
            'En Tencent Cloud, Birdcoder transformó nuestra forma de construir al reducir la iteración inicial entre un 30% y un 50%, liberando a los ingenieros para diseñar sistemas distribuidos.',
          role: 'Líder Mobile y Mini-Apps',
        },
        bytedance: {
          company: 'ByteDance',
          author: 'Xiaowen Lin',
          metric: 'Fin de semana vs. trimestre',
          quote:
            'Con Birdcoder entregamos en un fin de semana lo que antes llevaba un trimestre. Se ha convertido en nuestro aliado clave para proyectos de alta concurrencia.',
          role: 'Ingeniera de Software Principal',
        },
        huawei: {
          company: 'Huawei',
          author: 'Yuhang Zhang',
          metric: 'PRs con mayor confianza',
          quote:
            'Las recientes versiones de Birdcoder suponen un salto enorme. Sus revisiones detectan fallos de concurrencia y memoria antes de fusionar en CLI y escritorio.',
          role: 'Líder de AI DevX',
        },
        xiaomi: {
          company: 'Xiaomi',
          author: 'Zihan Wang',
          metric: '#1 en benchmark Python e IoT',
          quote:
            'Birdcoder obtuvo el mejor resultado en nuestro benchmark de revisión Python y pasarelas IoT. Detectó fallos sutiles de compatibilidad que otros bots ignoraron.',
          role: 'Ingeniero de Software Sénior',
        },
      },
    },
    pricing: {
      kicker: 'Incluido con Birdcoder',
      headline: 'Una suscripción para app, móvil, CLI, IDE y nube.',
      tablistAria: 'Opciones de facturación de Birdcoder',
      workspaceTab: 'Planes Birdcoder',
      apiTab: 'Birdcoder API',
      workspacePlans: [
        {
          name: 'Free & Go',
          price: '$0 – $8',
          cadence: 'al mes',
          summary: 'Explora Birdcoder en ediciones locales ligeras y consultas rápidas de código.',
          includes: [
            'Prueba Birdcoder en Web y CLI',
            'Inspección local de repositorios',
            'Cuota inicial de tareas',
          ],
          cta: 'Probar gratis',
        },
        {
          name: 'Plus',
          price: '$20',
          cadence: 'al mes',
          badge: 'Más popular',
          summary: 'Acceso completo en todos los entornos para el desarrollo diario individual.',
          includes: [
            'App de escritorio, Móvil, CLI, IDE y Cloud',
            'Worktrees Git paralelos y diffs',
            'Revisiones automáticas en GitHub PR',
          ],
          cta: 'Obtener Plus',
        },
        {
          name: 'Pro',
          price: '$200',
          cadence: 'al mes',
          summary: 'Límites amplios de razonamiento y sandboxes prioritarios para usuarios avanzados.',
          includes: [
            'Contenedores paralelos ampliados',
            'Esfuerzo Extra Alto desbloqueado',
            'Rendimiento prioritario en modo rápido',
          ],
          cta: 'Obtener Pro',
        },
        {
          name: 'Business & Enterprise',
          price: 'A medida',
          cadence: 'por usuario',
          summary: 'Gobernanza de equipos, SAML SSO, retención cero de datos y cuotas compartidas.',
          includes: [
            'Nunca entrena con tu código o repos',
            'Políticas orgánicas de revisión y Skills',
            'SOC 2 Tipo II, auditoría y RBAC',
          ],
          cta: 'Contactar ventas',
        },
      ],
      apiPlans: [
        {
          name: 'Birdcoder CLI (API Key)',
          price: 'Pago por uso',
          cadence: 'por 1M tokens',
          summary: 'Autentica la CLI directamente con una clave API de la plataforma Birdcoder.',
          includes: [
            'Facturación directa por tokens',
            'Descuentos por caché hasta el 90%',
            'Sin mínimo de licencias',
          ],
          cta: 'Ver precios API',
        },
        {
          name: 'Headless CI',
          price: 'Pago por uso',
          cadence: 'por ejecución',
          badge: 'Listo para CI/CD',
          summary: 'Ejecuta revisiones PR, pruebas y birdcoder exec dentro de GitHub Actions.',
          includes: [
            'Modo de salida JSON determinista',
            'Códigos de salida y logs estructurados',
            'Hooks para servidores MCP propios',
          ],
          cta: 'Leer docs CI',
        },
        {
          name: 'Enterprise Dedicado',
          price: 'A medida',
          cadence: 'capacidad dedicada',
          summary: 'Capacidad aprovisionada, red privada y garantías de cumplimiento a medida.',
          includes: [
            'Retención cero de datos por defecto',
            'Límites dedicados para CI global',
            'Acompañamiento de ingeniería',
          ],
          cta: 'Hablar con Birdcoder',
        },
      ],
    },
    faq: {
      kicker: 'Preguntas y respuestas',
      headline: 'Preguntas frecuentes',
      items: [
        {
          id: 'included-plans',
          question: '¿Qué planes de Birdcoder incluyen Birdcoder?',
          answer:
            'Birdcoder está incluido en Birdcoder Free, Go, Plus, Pro, Business y Enterprise. Puedes iniciar sesión con tu cuenta Birdcoder en la app de escritorio, CLI, extensión IDE y nube, o usar una clave API de Birdcoder para facturación por consumo.',
        },
        {
          id: 'local-vs-cloud',
          question: '¿Cómo aísla Birdcoder los repositorios locales y la nube?',
          answer:
            'En local, cada tarea paralela de escritorio corre en su propio worktree Git con restricciones de archivos y red del SO. En Birdcoder Cloud, cada tarea usa un contenedor Linux efímero con acceso a internet bloqueado tras instalar dependencias.',
        },
        {
          id: 'code-privacy',
          question: '¿Birdcoder entrena con mi código privado o mis diffs?',
          answer:
            'Nunca en los planes Business, Enterprise ni en Birdcoder API: aplicamos retención cero de datos y cero entrenamiento por defecto con controles SOC 2 Tipo II y SAML SSO. Los usuarios individuales también pueden desactivar el entrenamiento en su configuración.',
        },
        {
          id: 'ides-and-os',
          question: '¿Qué sistemas operativos, editores e integraciones admite?',
          answer:
            'La app de escritorio está disponible para macOS (Apple Silicon) y Windows 11. La CLI funciona en macOS, Linux y Windows; la extensión IDE soporta VS Code, Cursor, Windsurf y JetBrains; y se integra con GitHub, Slack, Linear y servidores MCP.',
        },
        {
          id: 'handoff-continuity',
          question: '¿Puedo empezar una tarea en local y continuarla en Cloud o Slack?',
          answer:
            'Sí. Cualquier hilo iniciado en CLI, IDE o escritorio puede enviarse a Birdcoder Cloud conservando todo el contexto del repositorio, o lanzarse con @birdcoder en Slack y revisarse luego en la app o en un PR de GitHub.',
        },
        {
          id: 'multi-agent-parity',
          question: '¿Cómo logra Birdcoder paridad total con Codex, Claude Code y OpenCode?',
          answer:
            'Birdcoder detecta automáticamente AGENTS.md, config.toml, CLAUDE.md, hooks PreToolUse/PostToolUse, opencode.json, diagnósticos LSP y .mcp.json para ejecutar cada agente en worktrees Git paralelos bajo una interfaz unificada.',
        },
      ],
    },
    footer: {
      ctaHeadline: 'Empieza a programar con Birdcoder',
      ctaSubhead: 'Incluido con Birdcoder Plus, Pro, Business y Enterprise—o inicia en local con la CLI open-source.',
      primaryCta: 'Descargar Birdcoder App',
      secondaryCta: 'Explorar CLI y Nube',
      tagline: 'Birdcoder es el agente de ingeniería de software unificado en escritorio, terminal, IDE y nube aislada.',
      columns: [
        {
          heading: 'Investigación',
          links: [
            { label: 'Índice de investigación', href: '#/research/overview' },
            { label: 'Continuidad local y nube', href: '#/research/continuity' },
            { label: 'Seguridad y alineación', href: '#/safety/sandbox' },
            { label: 'Benchmarks Birdcoder', href: '#/research/benchmarks' },
          ],
        },
        {
          heading: 'Mercados y Desarrolladores',
          links: [
            { label: 'Mercado API', href: '#/developers/api-reference' },
            { label: 'Mercado SDK', href: '#/developers/sdk-reference' },
            { label: 'Catálogo de Mercados', href: '#/marketplace/api' },
            { label: 'MCP · Plugins · Agent · Skills', href: '#/products/appstore' },
          ],
        },
        {
          heading: 'Empresas',
          links: [
            { label: 'Business y Enterprise', href: '#/business/enterprise' },
            { label: 'Birdcoder API', href: '#/business/api' },
            { label: 'Casos de clientes', href: '#/business/stories' },
            { label: 'Seguridad y privacidad', href: '#/safety/privacy' },
          ],
        },
        {
          heading: 'Compañía',
          links: [
            { label: 'Sobre Birdcoder', href: '#/company/about' },
            { label: 'Noticias', href: '#/company/news' },
            { label: 'Términos y políticas', href: '#/legal/terms' },
            { label: 'Política de privacidad', href: '#/legal/privacy' },
          ],
        },
      ],
      copyright: 'Birdcoder © 2015–2026',
      terms: 'Términos y políticas',
      privacy: 'Privacidad',
      security: 'Seguridad',
      icpText: 'Registro ICP: 京ICP备2025018924号-1',
      policeText: '京公网安备 11010802045128号',
    },
    modal: {
      title: 'Empieza a programar con Birdcoder',
      subtitle: 'Inicia sesión con tu cuenta Birdcoder o tu clave API de Birdcoder',
      closeAria: 'Cerrar modal de descarga',
      tabs: [
        { id: 'macos', label: 'macOS' },
        { id: 'windows', label: 'Windows' },
        { id: 'cli', label: 'CLI' },
        { id: 'ide', label: 'IDE' },
      ],
      macos: {
        title: 'Birdcoder App de escritorio para macOS',
        desc: 'Requiere macOS 14.0+ (Apple Silicon M1 o superior). Incluye worktrees Git, revisión de diffs y sincronización Birdcoder.',
        downloadBtn: 'Descargar .dmg (Apple Silicon)',
        prepared: 'Instalador preparado: {pkg} (Inicia sesión con Birdcoder tras moverlo a Aplicaciones).',
      },
      windows: {
        title: 'Birdcoder Escritorio y CLI para Windows',
        desc: 'Soporte nativo Windows 11 x64 y ARM64 con sandbox WSL2 e inicio rápido PowerShell.',
        downloadBtn: 'Descargar instalador Windows',
        copyBtn: 'Copiar comando PowerShell',
        prepared: 'Instalador preparado: {pkg}.',
      },
      cli: {
        copyAria: 'Copiar comando de instalación CLI',
      },
      ide: {
        jetbrainsName: 'JetBrains IDEs',
        jetbrainsCmd: 'Instala "Birdcoder" desde JetBrains Marketplace',
        copiedToast: 'Comando copiado al portapapeles.',
      },
    },
  },
};
