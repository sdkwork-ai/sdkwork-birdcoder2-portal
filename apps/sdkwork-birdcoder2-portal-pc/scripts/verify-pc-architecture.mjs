import fs from 'node:fs';
import path from 'node:path';

const rootIdx = process.argv.indexOf('--root');
const rootDir = path.resolve(rootIdx >= 0 && process.argv[rootIdx + 1] ? process.argv[rootIdx + 1] : process.cwd());

const errors = [];
const warnings = [];

function check(cond, msg) {
  if (!cond) errors.push(msg);
}

// 1. Required root layout (§2)
for (const rel of [
  '.sdkwork/README.md',
  '.sdkwork/plugins/README.md',
  'skills/README.md',
  'etc/sdkwork.deployment.config.json',
  'pnpm-workspace.yaml',
  'specs/tablet-adaptation.spec.json',
  'specs/birdcoder-pc-architecture.spec.json',
  'sdks/README.md',
  'sdks/sdkwork-birdcoder-sdks.json',
  'docs/ARCHITECTURE.md',
  'src/main.tsx',
  'src/App.tsx',
  'src/AuthGate.tsx',
  'src/index.css',
  'src/bootstrap/environment.ts',
  'src/bootstrap/iamRuntime.ts',
  'src/bootstrap/sdkClients.ts',
  'src/bootstrap/routes.ts',
  'src/bootstrap/runtime.ts',
]) {
  check(fs.existsSync(path.join(rootDir, rel)), `Missing required root file: ${rel}`);
}

// 2. Environment hygiene (§2.1 / §12) — no retired composed env files
for (const forbiddenEnv of ['.env.local', '.env.release.local', '.env.development.local', '.env.production.local']) {
  check(!fs.existsSync(path.join(rootDir, forbiddenEnv)), `Forbidden composed env file exists: ${forbiddenEnv}`);
}

// 3. Vite workspace resolution (§2.0 & §2.0.1)
const viteCfgPath = path.join(rootDir, 'vite.config.ts');
if (fs.existsSync(viteCfgPath)) {
  const viteSrc = fs.readFileSync(viteCfgPath, 'utf8');
  check(viteSrc.includes('@tailwindcss/vite'), 'vite.config.ts must register @tailwindcss/vite');
  check(!/['"]@sdkwork\/[^'"]+['"]\s*:/.test(viteSrc), 'vite.config.ts must NOT declare resolve.alias for @sdkwork/* packages');
  check(!/['"]tailwindcss['"]\s*:/.test(viteSrc), 'vite.config.ts must NOT alias tailwindcss');
}

// 4. Tailwind shell entry (§2.0)
const indexCssPath = path.join(rootDir, 'src/index.css');
if (fs.existsSync(indexCssPath)) {
  const cssSrc = fs.readFileSync(indexCssPath, 'utf8');
  check(cssSrc.includes('@import "tailwindcss"'), 'src/index.css must @import "tailwindcss"');
  check(cssSrc.includes('@source "../packages/*/src"'), 'src/index.css must register @source "../packages/*/src"');
}

// 5. Package taxonomy & anti-pattern checks (§3, §3.1, §11, §12)
const pkgsDir = path.join(rootDir, 'packages');
check(fs.existsSync(pkgsDir), 'packages/ directory must exist');

const expectedPackages = [
  'sdkwork-birdcoder2-portal-pc-core',
  'sdkwork-birdcoder2-portal-pc-commons',
  'sdkwork-birdcoder2-portal-pc-shell',
  'sdkwork-birdcoder2-portal-pc-workbench',
  'sdkwork-birdcoder2-portal-pc-postman',
  'sdkwork-birdcoder2-portal-pc-marketplace',
  'sdkwork-birdcoder2-portal-pc-capabilities',
  'sdkwork-birdcoder2-portal-pc-console-core',
  'sdkwork-birdcoder2-portal-pc-console-shell',
  'sdkwork-birdcoder2-portal-pc-console-workspace',
  'sdkwork-birdcoder2-portal-pc-admin-core',
  'sdkwork-birdcoder2-portal-pc-admin-shell',
  'sdkwork-birdcoder2-portal-pc-admin-operations',
  'sdkwork-birdcoder2-portal-pc-tauri',
  'sdkwork-birdcoder2-portal-pc-electron',
  'sdkwork-birdcoder2-portal-pc-capacitor',
];

for (const pkgDirName of expectedPackages) {
  const pkgPath = path.join(pkgsDir, pkgDirName);
  check(fs.existsSync(pkgPath), `Missing expected PC package: packages/${pkgDirName}`);
  check(fs.existsSync(path.join(pkgPath, 'package.json')), `Missing package.json in packages/${pkgDirName}`);
  check(fs.existsSync(path.join(pkgPath, 'src/index.ts')), `Missing src/index.ts export boundary in packages/${pkgDirName}`);
}

const actualPackages = fs.existsSync(pkgsDir)
  ? fs.readdirSync(pkgsDir).filter((d) => fs.statSync(path.join(pkgsDir, d)).isDirectory())
  : [];

for (const dir of actualPackages) {
  check(!dir.endsWith('-pc-react'), `Forbidden legacy package name: ${dir}`);
  check(!dir.endsWith('-pc-desktop'), `Retired host alias package name: ${dir}`);
  check(!dir.endsWith('-pc-host'), `Ambiguous host package name: ${dir}`);
  check(dir.startsWith('sdkwork-birdcoder2-portal-pc-'), `Package missing normalized sdkwork-birdcoder2-portal-pc- prefix: ${dir}`);

  const srcDir = path.join(pkgsDir, dir, 'src');
  if (fs.existsSync(srcDir)) {
    const walk = (d) => {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx|css)$/.test(entry.name)) {
          const text = fs.readFileSync(full, 'utf8');
          if (entry.name.endsWith('.css')) {
            check(!text.includes('@import "tailwindcss"'), `Sub-package ${dir} must NOT @import "tailwindcss"`);
          }
          // Check no deep imports across packages
          check(
            !/@sdkwork\/birdcoder-pc-[a-z-]+\/src\//.test(text),
            `Deep package import found in ${path.relative(rootDir, full)}`
          );
          // Check pc-core / app / console do NOT import admin or backend SDKs
          if (!dir.includes('-admin-') && !dir.endsWith('-admin-core')) {
            check(
              !/(?:from|import\s*\(|require\s*\()\s*['"]@sdkwork\/birdcoder-pc-admin/.test(text),
              `Surface violation: non-admin package ${dir} imports admin package in ${path.relative(rootDir, full)}`
            );
            check(
              !/\/backend\/v3\/api/.test(text),
              `SDK boundary violation: non-admin package ${dir} references /backend/v3/api in ${path.relative(rootDir, full)}`
            );
          }
          // Check feature packages do NOT reference host globals directly (§2.2)
          if (!dir.endsWith('-tauri') && !dir.endsWith('-electron') && !dir.endsWith('-capacitor')) {
            check(
              !/window\.__TAURI__|window\.electron\b|\bCapacitor\./.test(text),
              `Host abstraction violation: ${dir} accesses native host globals directly in ${path.relative(rootDir, full)}`
            );
          }
        }
      }
    };
    walk(srcDir);
  }
}

// 6. Verify symlinked workspace resolution in node_modules/@sdkwork/
for (const pkgDirName of expectedPackages) {
  const npmName = pkgDirName.replace(/^sdkwork-/, '@sdkwork/');
  const linkPath = path.join(rootDir, 'node_modules', npmName);
  check(fs.existsSync(linkPath), `Workspace link missing in node_modules: ${npmName}`);
}

// 7. Root src thinness check
const srcFiles = fs.readdirSync(path.join(rootDir, 'src')).filter((f) => /\.(ts|tsx)$/.test(f));
for (const f of srcFiles) {
  check(
    ['main.tsx', 'App.tsx', 'AuthGate.tsx', 'vite-env.d.ts'].includes(f),
    `Root src/ should stay thin; unexpected file src/${f}`
  );
}

if (warnings.length) {
  console.warn('Architecture warnings:\n' + warnings.map((w) => '  - ' + w).join('\n'));
}
if (errors.length) {
  console.error('PC Architecture Standard Verification FAILED:\n' + errors.map((e) => '  ✗ ' + e).join('\n'));
  process.exit(1);
}
console.log(`✓ PC Architecture Standard v1.2 verified cleanly (${actualPackages.length} packages checked, 0 violations).`);
