import assert from 'node:assert/strict';
import { test } from 'vitest';
import {
  createEnterpriseInquiryRecord,
  DEFAULT_INSTALLED_MARKETPLACE_IDS,
  generateInquiryTicketId,
  parseEnterpriseInquiry,
  parseInstalledMarketplaceIds,
  parseWaitlistRegistry,
  removeWaitlistEntry,
  toggleInstalledMarketplaceId,
  upsertWaitlistEntry,
} from '@sdkwork/birdcoder2-portal-pc-core';

test('parseWaitlistRegistry ignores corrupt JSON and invalid OS keys', () => {
  assert.deepEqual(parseWaitlistRegistry(null), {});
  assert.deepEqual(parseWaitlistRegistry('not-json'), {});
  assert.deepEqual(parseWaitlistRegistry('["a@b.com"]'), {});
  assert.deepEqual(
    parseWaitlistRegistry(
      JSON.stringify({
        harmonyos_pc: 'dev@acme.com',
        unknown_os: 'dev@acme.com',
        windows: 'invalid-email',
      }),
    ),
    { harmonyos_pc: 'dev@acme.com' },
  );
});

test('upsertWaitlistEntry and removeWaitlistEntry maintain clean OS registry', () => {
  const initial = upsertWaitlistEntry({}, 'harmonyos_pc', '  alice@example.com  ');
  assert.equal(initial.harmonyos_pc, 'alice@example.com');
  const second = upsertWaitlistEntry(initial, 'harmonyos_mobile', 'bob@example.com');
  assert.equal(second.harmonyos_mobile, 'bob@example.com');

  const removed = removeWaitlistEntry(second, 'harmonyos_pc');
  assert.equal(removed.harmonyos_pc, undefined);
  assert.equal(removed.harmonyos_mobile, 'bob@example.com');
});

test('createEnterpriseInquiryRecord generates deterministic BC-ENT ticket IDs and round-trips JSON', () => {
  const fixedNow = 1765000000000;
  const ticketA = generateInquiryTicketId('cto@company.io', fixedNow);
  const ticketB = generateInquiryTicketId('cto@company.io', fixedNow);
  assert.equal(ticketA, ticketB);
  assert.match(ticketA, /^BC-ENT-[A-Z0-9]{6}$/);

  const record = createEnterpriseInquiryRecord({
    email: '  cto@company.io ',
    teamSize: '50-200 engineers',
    notes: ' Air-gapped VPC + SSO ',
    nowMs: fixedNow,
  });
  assert.equal(record.email, 'cto@company.io');
  assert.equal(record.notes, 'Air-gapped VPC + SSO');

  const parsed = parseEnterpriseInquiry(JSON.stringify(record));
  assert.deepEqual(parsed, record);
  assert.equal(parseEnterpriseInquiry('{"email":"bad"}'), null);
});

test('parseInstalledMarketplaceIds and toggleInstalledMarketplaceId persist clean unique IDs', () => {
  assert.deepEqual(parseInstalledMarketplaceIds(null), DEFAULT_INSTALLED_MARKETPLACE_IDS);
  assert.deepEqual(parseInstalledMarketplaceIds('corrupt'), DEFAULT_INSTALLED_MARKETPLACE_IDS);
  assert.deepEqual(parseInstalledMarketplaceIds('[]'), []);
  assert.deepEqual(
    parseInstalledMarketplaceIds(JSON.stringify([' api-agent-tasks ', 'api-agent-tasks', '', 123, 'mcp-figma'])),
    ['api-agent-tasks', 'mcp-figma'],
  );

  const added = toggleInstalledMarketplaceId(['a'], 'b');
  assert.deepEqual(added, ['a', 'b']);
  const removed = toggleInstalledMarketplaceId(added, 'a');
  assert.deepEqual(removed, ['b']);
});
