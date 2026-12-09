import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAgentPulseRing,
  computeStarCount,
  computeStarTwinkle,
  findConstellationLinks,
  generateDigitalGlyphs,
  generateStarNodes,
  hexToRgbTuple,
} from './starfield';

test('hexToRgbTuple parses 6-digit hex and falls back safely on invalid input', () => {
  assert.deepEqual(hexToRgbTuple('#2563EB'), [37, 99, 235]);
  assert.deepEqual(hexToRgbTuple('059669'), [5, 150, 105]);
  assert.deepEqual(hexToRgbTuple('invalid', [10, 20, 30]), [10, 20, 30]);
});

test('generateStarNodes creates bounded multi-layer stars deterministically', () => {
  const count = computeStarCount(1440, 900);
  assert.ok(count >= 68 && count <= 148);
  const starsA = generateStarNodes(count, 42);
  const starsB = generateStarNodes(count, 42);
  assert.equal(starsA.length, count);
  assert.deepEqual(starsA[0], starsB[0]);
  assert.ok(starsA.some((s) => s.layer === 2 && s.isFlare));
  assert.ok(starsA.some((s) => s.isDigitalPixel));
});

test('generateDigitalGlyphs positions AI micro-glyphs cleanly within bounds', () => {
  const glyphs = generateDigitalGlyphs(24, 99);
  assert.equal(glyphs.length, 24);
  for (const g of glyphs) {
    assert.ok(g.nx >= 0 && g.nx <= 1);
    assert.ok(g.ny >= 0 && g.ny <= 1);
    assert.ok(g.glyph.length > 0);
  }
});

test('computeStarTwinkle stays bounded within [0, 1] and responds to proximity boost', () => {
  const t0 = computeStarTwinkle({ phase: 0, speed: 2 }, 0.5, 0);
  const tBoost = computeStarTwinkle({ phase: 0, speed: 2 }, 0.5, 1);
  assert.ok(t0 >= 0 && t0 <= 1);
  assert.ok(tBoost >= t0 && tBoost <= 1);
});

test('findConstellationLinks connects nearby stars near active mouse cursor and forms ambient parallel-agent links over time', () => {
  const stars = [
    { x: 100, y: 100, layer: 1 as const },
    { x: 150, y: 130, layer: 1 as const },
    { x: 700, y: 700, layer: 1 as const },
    { x: 740, y: 720, layer: 0 as const },
  ];
  const links = findConstellationLinks(stars, { x: 120, y: 110, active: true }, 120, 180, 32);
  assert.equal(links.length, 1);
  assert.equal(links[0].a, 0);
  assert.equal(links[0].b, 1);
  assert.equal(links[0].nearCursor, true);

  // Without active cursor, nearby layer-1 particles occasionally connect in active handshake windows
  const ambientCandidates = Array.from({ length: 12 }, (_, idx) => ({
    x: 100 + idx * 14,
    y: 120 + (idx % 2) * 18,
    layer: 1 as const,
  }));
  const ambientLinks = findConstellationLinks(
    ambientCandidates,
    { x: 0, y: 0, active: false },
    140,
    180,
    32,
    2.4
  );
  assert.ok(ambientLinks.length > 0);
  assert.ok(ambientLinks.every((l) => !l.nearCursor));
});

test('computeAgentPulseRing emits bounded pulse rings only on layer-2 hub particles during active window', () => {
  assert.equal(computeAgentPulseRing({ layer: 1, phase: 0 }, 0.2).active, false);
  const activePulse = computeAgentPulseRing({ layer: 2, phase: 0 }, 0.5);
  assert.equal(activePulse.active, true);
  assert.ok(activePulse.alpha > 0 && activePulse.alpha <= 0.26);
});
