import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_OEM_CONFIG, normalizeOemConfig } from './oem';
import { LOCALE_OPTIONS } from './preferences';
import { buildQrSvgData } from './qrMatrix';
import {
  getDefaultSocialRegion,
  getSocialChannels,
  SOCIAL_SECTION_COPY,
} from './socialChannels';

test('getDefaultSocialRegion maps zh-CN to China Mainland and other locales to Global', () => {
  assert.equal(getDefaultSocialRegion('zh-CN'), 'cn');
  assert.equal(getDefaultSocialRegion('en'), 'global');
  assert.equal(getDefaultSocialRegion('ja'), 'global');
  assert.equal(getDefaultSocialRegion('es'), 'global');
});

test('China Mainland and Global editions provide distinct social channels with real QR URLs', () => {
  const cnChannels = getSocialChannels('cn', DEFAULT_OEM_CONFIG);
  const globalChannels = getSocialChannels('global', DEFAULT_OEM_CONFIG);

  assert.deepEqual(
    cnChannels.map((c) => c.id),
    ['wechat-oa', 'wechat-group', 'douyin', 'bilibili'],
  );
  assert.deepEqual(
    globalChannels.map((c) => c.id),
    ['x', 'facebook', 'discord', 'github'],
  );

  for (const channel of [...cnChannels, ...globalChannels]) {
    assert.ok(channel.qrUrl.startsWith('https://'));
    const qr = buildQrSvgData(channel.qrUrl, 2);
    assert.ok(qr.size >= 21);
    assert.ok(qr.darkModuleCount > 100);

    for (const loc of LOCALE_OPTIONS) {
      const copy = channel.labels[loc.code];
      assert.ok(copy.name.length > 0);
      assert.ok(copy.badge.length > 0);
      assert.ok(copy.qrCaption.length > 0);
    }
  }
});

test('getSocialChannels adapts handles and QR URLs to custom OEM branding', () => {
  const oem = normalizeOemConfig({
    brandName: 'NovaCode',
    cliCommand: 'novacode',
    websiteDomain: 'novacode.ai',
  });

  const cnChannels = getSocialChannels('cn', oem);
  const globalChannels = getSocialChannels('global', oem);

  assert.ok(cnChannels[0].qrUrl.includes('novacode.ai'));
  assert.ok(cnChannels[0].handle.includes('NovaCode'));
  assert.equal(globalChannels[0].handle, '@novacode_dev');
  assert.equal(globalChannels[0].qrUrl, 'https://x.com/novacode_dev');
  assert.equal(globalChannels[1].qrUrl, 'https://www.facebook.com/novacode');
});

test('SOCIAL_SECTION_COPY provides complete localized strings for all 4 locales', () => {
  for (const loc of LOCALE_OPTIONS) {
    const copy = SOCIAL_SECTION_COPY[loc.code];
    assert.ok(copy.heading.length > 0);
    assert.ok(copy.regions.cn.length > 0);
    assert.ok(copy.regions.global.length > 0);
    assert.ok(copy.scanHint.length > 0);
    assert.ok(copy.qrAriaSuffix.length > 0);
  }

  const cnEn = getSocialChannels('cn', DEFAULT_OEM_CONFIG, 'en');
  const cnZh = getSocialChannels('cn', DEFAULT_OEM_CONFIG, 'zh-CN');
  assert.equal(cnEn[0].handle, 'Birdcoder Official WeChat');
  assert.equal(cnZh[0].handle, 'Birdcoder官方公众号');
});
