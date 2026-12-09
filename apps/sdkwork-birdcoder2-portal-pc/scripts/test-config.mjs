import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const rootDir = process.cwd();
const browserDir = path.join(rootDir, 'config/browser');

const profiles = ['standalone', 'cloud'];
const envs = ['development', 'test', 'staging', 'demo', 'production'];

for (const profile of profiles) {
  for (const env of envs) {
    const file = path.join(browserDir, `runtime-env.${profile}.${env}.example.json`);
    assert.ok(fs.existsSync(file), `Missing browser runtime config: ${path.basename(file)}`);
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(json.deploymentProfile, profile);
    assert.equal(json.lifecycleEnvironment, env);
    assert.equal(json.runtimeTarget, 'browser');
    assert.ok(!JSON.stringify(json).includes('CHANGE_ME'), `${path.basename(file)} has unresolved placeholder`);
    if (profile === 'standalone') {
      assert.equal(json.sdkBaseUrls.appApiBaseUrl, '/');
      assert.equal(json.sdkBaseUrls.iamBaseUrl, '/');
    } else {
      assert.ok(json.sdkBaseUrls.appApiBaseUrl.startsWith('https://api'), `${path.basename(file)} cloud URL invalid`);
    }
    if (env === 'production') {
      assert.ok(!JSON.stringify(json).includes('localhost') && !JSON.stringify(json).includes('127.0.0.1'), 'Production config must never reference localhost');
    }
  }
}

const tabletSpec = JSON.parse(fs.readFileSync(path.join(rootDir, 'specs/tablet-adaptation.spec.json'), 'utf8'));
assert.equal(tabletSpec.tabletArchitecture, 'tauri');
assert.ok(tabletSpec.targets.includes('tablet-ipados'));
assert.ok(tabletSpec.targets.includes('tablet-android'));

console.log('✓ Config matrix preflight verified cleanly (10 browser configs + tablet adaptation spec).');
