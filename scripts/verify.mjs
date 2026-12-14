#!/usr/bin/env node

/**
 * Repository verification entrypoint.
 *
 * Runs the narrow standards gates selected by this repository's surface: one
 * browser-only PC application root with an authored `etc/` deployment
 * projection. Each gate is owned by `../sdkwork-specs/tools/`; this script only
 * sequences them and never re-implements a check.
 *
 * Usage: node scripts/verify.mjs [--list]
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const specsTools = path.resolve(repositoryRoot, '..', 'sdkwork-specs', 'tools');
const appRoot = 'apps/sdkwork-birdcoder2-portal-pc';

/**
 * A gate runs a `sdkwork-specs` tool by default. `local: true` marks a gate owned
 * by this repository (an application-root verifier); its `tool` resolves from the
 * repository root instead of the standards root.
 *
 * @typedef {{ id: string, description: string, tool: string, args: string[], local?: boolean }} Gate
 */

/** @type {Gate[]} */
const GATES = [
  {
    id: 'workspace-layout',
    description: 'SDKWORK_WORKSPACE_SPEC.md — root directory dictionary, competing directories, forbidden .runtime',
    tool: 'check-workspace-layout.mjs',
    args: ['--root', '.'],
  },
  {
    id: 'agent-workflow',
    description: 'AGENTS_SPEC.md — repository and application-root AGENTS.md entrypoints and compatibility shims',
    tool: 'check-agent-workflow-standard.mjs',
    args: ['--root', '.'],
  },
  {
    id: 'repository-docs',
    description: 'DOCUMENTATION_SPEC.md — Canon documentation layout',
    tool: 'check-repository-docs-standard.mjs',
    args: ['--root', '.'],
  },
  {
    id: 'app-manifest',
    description: 'APP_MANIFEST_SPEC.md — v3 application manifest',
    tool: 'check-app-manifest-standard.mjs',
    args: ['--root', '.', '--config', `${appRoot}/agent.app.config.json`],
  },
  {
    id: 'app-manifest-deployment',
    description: 'APP_MANIFEST_SPEC.md — deployment profile and artifact binding matrix',
    tool: 'check-app-manifest-deployment-standard.mjs',
    args: ['--root', '.', '--config', `${appRoot}/agent.app.config.json`],
  },
  {
    id: 'source-config',
    description: 'SOURCE_CONFIG_SPEC.md — etc/ deployment projection for a deployable root',
    tool: 'check-source-config-standard.mjs',
    args: ['--root', appRoot, '--deployable'],
  },
  {
    id: 'browser-runtime-env',
    description: 'BROWSER_RUNTIME_ENV_SPEC.md — dev document bridge and authored carriers',
    tool: 'check-browser-runtime-env-standard.mjs',
    args: ['--root', '.'],
  },
  {
    id: 'vite-workspace-aliases',
    description: 'APP_PC_ARCHITECTURE_SPEC.md §2.0.1 — no package-specifier aliases in vite/vitest config',
    tool: 'check-vite-workspace-aliases.mjs',
    args: ['--root', appRoot],
  },
  {
    id: 'browser-build-scripts',
    description: 'PNPM_SCRIPT_SPEC.md §4.2 — canonical build:pc:* command family',
    tool: 'check-browser-build-scripts.mjs',
    args: ['--root', '.'],
  },
  {
    id: 'browser-dist-layout',
    description: 'APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md §2.1 — dist/<profile>/<envAlias>/ output',
    tool: 'check-browser-dist-layout.mjs',
    args: ['--root', appRoot],
  },
  {
    id: 'react-single-instance',
    description: 'One React runtime per browser build — libraries peer-depend, the app pins dedupe, the lockfile resolves one version',
    tool: 'check-react-single-instance.mjs',
    args: ['--root', '.', '--dist'],
  },
  {
    id: 'client-host-packages',
    description: 'APP_PC_ARCHITECTURE_SPEC.md §12 — architecture-explicit native host packages (none expected)',
    tool: 'check-client-host-packages.mjs',
    args: ['--root', appRoot],
  },
  {
    id: 'pc-architecture',
    description: 'APP_PC_ARCHITECTURE_SPEC.md §2-§3 — application-root layout, package taxonomy, thin shell, surface boundaries',
    local: true,
    tool: 'apps/sdkwork-birdcoder2-portal-pc/scripts/verify-pc-architecture.mjs',
    args: ['--root', appRoot],
  },
  {
    id: 'destructive-operation',
    description: 'DESTRUCTIVE_OPERATION_SPEC.md — managed AGENTS.md safety block is current',
    tool: 'sync-agent-destructive-operation-standard.mjs',
    args: ['--root', '.', '--check'],
  },
  {
    id: 'rollback-restriction',
    description: 'ROLLBACK_RESTRICTION_SPEC.md — managed AGENTS.md fix-forward block is current',
    tool: 'sync-agent-rollback-restriction-standard.mjs',
    args: ['--root', '.', '--check'],
  },
  {
    id: 'main-branch',
    description: 'REPOSITORY_BASELINE_SPEC.md §1 — managed AGENTS.md main-branch block is current',
    tool: 'sync-agent-main-branch-standard.mjs',
    args: ['--root', '.', '--check'],
  },
];

function main() {
  if (process.argv.includes('--list')) {
    for (const gate of GATES) {
      console.log(`${gate.id}\t${gate.description}`);
    }
    return;
  }

  const failures = [];
  for (const gate of GATES) {
    const toolPath = path.join(gate.local ? repositoryRoot : specsTools, gate.tool);
    process.stdout.write(`\n▶ [${gate.id}] ${gate.description}\n`);
    const result = spawnSync(process.execPath, [toolPath, ...gate.args], {
      cwd: repositoryRoot,
      encoding: 'utf8',
      env: process.env,
      windowsHide: true,
      maxBuffer: 64 * 1024 * 1024,
    });
    if (result.stdout) process.stdout.write(indent(result.stdout));
    if (result.stderr) process.stderr.write(indent(result.stderr));
    if (result.status !== 0) {
      failures.push({ gate: gate.id, status: result.status ?? 'signal' });
    }
  }

  console.log('');
  if (failures.length > 0) {
    console.error(`repository check failed: ${failures.length} of ${GATES.length} gate(s) did not pass`);
    for (const failure of failures) {
      console.error(`- ${failure.gate} (exit ${failure.status})`);
    }
    process.exitCode = 1;
    return;
  }
  console.log(`repository check passed: ${GATES.length} gate(s)`);
}

function indent(text) {
  return text
    .split(/\r?\n/u)
    .filter((line) => line.length > 0)
    .map((line) => `  ${line}`)
    .join('\n') + '\n';
}

main();
