export interface StarNode {
  id: number;
  /** Normalized 0..1 base x coordinate */
  nx: number;
  /** Normalized 0..1 base y coordinate */
  ny: number;
  /** Current computed screen x */
  x: number;
  /** Current computed screen y */
  y: number;
  /** Depth layer: 0 (far), 1 (mid), 2 (near/bright) */
  layer: 0 | 1 | 2;
  /** Base visual radius in px */
  radius: number;
  /** Whether this star renders a 4-point digital cross flare */
  isFlare: boolean;
  /** Whether this star renders a crisp pixel diamond */
  isDigitalPixel: boolean;
  /** Base twinkle phase */
  phase: number;
  /** Twinkle angular frequency */
  speed: number;
  /** Ambient drift velocity (normalized units/sec) */
  vx: number;
  vy: number;
  /** Color role */
  tone: 'white' | 'accent' | 'soft';
}

export interface DigitalStreamGlyph {
  id: number;
  /** Normalized x across flanks or full field */
  nx: number;
  /** Normalized y (wraps smoothly 0..1) */
  ny: number;
  /** Vertical speed in normalized units/sec */
  vy: number;
  glyph: string;
  opacity: number;
  phase: number;
  size: number;
}

export interface NeuralPacket {
  fromIdx: number;
  toIdx: number;
  progress: number;
  speed: number;
}

export interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface StarfieldPalette {
  primaryRgb: [number, number, number];
  accentRgb: [number, number, number];
  softRgb: [number, number, number];
  inkRgb: [number, number, number];
}

const DIGITAL_GLYPHS = ['01', '10', '::', '<>', 'AI', '✦', '0x', '◇', '00', '11'];

export function hexToRgbTuple(hex: string, fallback: [number, number, number] = [37, 99, 235]): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function createSeededRng(seed = 20261202): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function computeStarCount(width: number, height: number): number {
  if (width <= 0 || height <= 0) return 60;
  const area = width * Math.min(height, 980);
  return Math.max(68, Math.min(148, Math.round(area / 7600)));
}

export function generateStarNodes(count: number, seed = 20261202): StarNode[] {
  const rng = createSeededRng(seed);
  const nodes: StarNode[] = [];
  for (let i = 0; i < count; i++) {
    const rLayer = rng();
    const layer: 0 | 1 | 2 = rLayer < 0.5 ? 0 : rLayer < 0.84 ? 1 : 2;
    const nyBias = rng();
    // Concentrate starlight in upper sky/hero zone while still spanning below
    const ny = nyBias < 0.78 ? rng() * 0.62 : 0.62 + rng() * 0.36;
    const nx = rng();
    const tonePick = rng();
    const tone: StarNode['tone'] = tonePick < 0.56 ? 'white' : tonePick < 0.86 ? 'accent' : 'soft';
    nodes.push({
      id: i,
      nx,
      ny,
      x: 0,
      y: 0,
      layer,
      radius: layer === 0 ? 0.85 + rng() * 0.75 : layer === 1 ? 1.3 + rng() * 1.1 : 2.0 + rng() * 1.4,
      isFlare: layer === 2 && rng() < 0.65,
      isDigitalPixel: layer !== 0 && rng() < 0.32,
      phase: rng() * Math.PI * 2,
      speed: 1.1 + rng() * 2.4,
      vx: (rng() - 0.5) * (0.0022 + layer * 0.0014),
      vy: (rng() - 0.5) * (0.0016 + layer * 0.001),
      tone,
    });
  }
  return nodes;
}

export function generateDigitalGlyphs(count = 26, seed = 880421): DigitalStreamGlyph[] {
  const rng = createSeededRng(seed);
  const items: DigitalStreamGlyph[] = [];
  for (let i = 0; i < count; i++) {
    // Prefer outer hero flanks on wide screens while allowing subtle scatter
    const onLeft = i % 2 === 0;
    const flankOffset = rng() * 0.24;
    const nx = onLeft ? 0.02 + flankOffset : 0.74 + flankOffset;
    items.push({
      id: i,
      nx: Math.min(0.98, Math.max(0.02, nx)),
      ny: rng() * 0.72,
      vy: -(0.012 + rng() * 0.018),
      glyph: DIGITAL_GLYPHS[i % DIGITAL_GLYPHS.length],
      opacity: 0.22 + rng() * 0.28,
      phase: rng() * Math.PI * 2,
      size: 9 + Math.floor(rng() * 3),
    });
  }
  return items;
}

export function computeStarTwinkle(
  star: Pick<StarNode, 'phase' | 'speed'>,
  timeSec: number,
  proximityBoost = 0
): number {
  const base = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(timeSec * star.speed + star.phase));
  return Math.min(1, base + proximityBoost * 0.45);
}

export function computeAgentPulseRing(
  star: Pick<StarNode, 'phase' | 'layer'>,
  timeSec: number
): { active: boolean; progress: number; alpha: number } {
  if (star.layer !== 2) return { active: false, progress: 0, alpha: 0 };
  // Staggered 4.2s cycle per hub particle; only ~30% of cycle renders a gentle expanding pulse
  const cycle = ((timeSec * 0.24 + star.phase * 0.63) % 1 + 1) % 1;
  if (cycle > 0.36) return { active: false, progress: 0, alpha: 0 };
  const progress = cycle / 0.36;
  const alpha = Math.sin(progress * Math.PI) * 0.26;
  return { active: true, progress, alpha };
}

export function findConstellationLinks(
  stars: Pick<StarNode, 'x' | 'y' | 'layer'>[],
  cursor: { x: number; y: number; active: boolean },
  maxStarDist = 118,
  cursorRadius = 185,
  maxLinks = 64,
  timeSec = 0
): { a: number; b: number; strength: number; nearCursor: boolean }[] {
  const links: { a: number; b: number; strength: number; nearCursor: boolean }[] = [];
  const maxDistSq = maxStarDist * maxStarDist;
  const cursorRadiusSq = cursorRadius * cursorRadius;

  for (let i = 0; i < stars.length && links.length < maxLinks; i++) {
    const s1 = stars[i];
    if (s1.layer === 0) continue;

    const dCursor1Sq = cursor.active
      ? (s1.x - cursor.x) ** 2 + (s1.y - cursor.y) ** 2
      : Number.POSITIVE_INFINITY;
    const s1NearCursor = dCursor1Sq <= cursorRadiusSq;

    for (let j = i + 1; j < stars.length && links.length < maxLinks; j++) {
      const s2 = stars[j];
      if (s2.layer === 0) continue;

      const dx = s1.x - s2.x;
      const dy = s1.y - s2.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > maxDistSq) continue;

      const dCursor2Sq = cursor.active
        ? (s2.x - cursor.x) ** 2 + (s2.y - cursor.y) ** 2
        : Number.POSITIVE_INFINITY;
      const nearCursor = s1NearCursor || dCursor2Sq <= cursorRadiusSq;

      // Occasional ambient "parallel agents" connection lifecycle when particles drift near one another
      const handshakeWave = Math.sin(timeSec * 0.72 + i * 1.37 + j * 0.89);
      const ambientPulse = handshakeWave > 0.42 ? (handshakeWave - 0.42) / 0.58 : 0;
      const bothAnchor = s1.layer === 2 && s2.layer === 2;
      if (!nearCursor && !bothAnchor && ambientPulse <= 0) continue;

      const dist = Math.sqrt(distSq);
      const baseStrength = Math.max(0, 1 - dist / maxStarDist);
      const modifier = nearCursor ? 1 : bothAnchor ? 0.5 : ambientPulse * 0.46;
      const strength = baseStrength * modifier;
      if (strength <= 0.04) continue;
      links.push({ a: i, b: j, strength, nearCursor });
    }
  }

  return links;
}
