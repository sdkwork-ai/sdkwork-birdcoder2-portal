import React, { useEffect, useRef } from 'react';
import type { AccentPalette } from '@sdkwork/birdcoder2-portal-pc-core';
import {
  computeAgentPulseRing,
  computeStarCount,
  computeStarTwinkle,
  DigitalStreamGlyph,
  findConstellationLinks,
  generateDigitalGlyphs,
  generateStarNodes,
  hexToRgbTuple,
  NeuralPacket,
  PulseWave,
  StarNode,
} from '../utils/starfield';

interface HeroStarfieldCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
  accentPalette: AccentPalette;
  isDark: boolean;
}

export function HeroStarfieldCanvas({
  containerRef,
  accentPalette,
  isDark,
}: HeroStarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const paletteRef = useRef({ accentPalette, isDark });
  paletteRef.current = { accentPalette, isDark };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth || 1280;
    let height = container.clientHeight || 860;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let stars: StarNode[] = generateStarNodes(computeStarCount(width, height));
    const glyphs: DigitalStreamGlyph[] = generateDigitalGlyphs(28);
    const waves: PulseWave[] = [];
    const packets: NeuralPacket[] = [];

    const pointer = {
      targetX: width * 0.5,
      targetY: height * 0.3,
      smoothX: width * 0.5,
      smoothY: height * 0.3,
      active: false,
      lastPulseAt: 0,
    };

    const syncSize = () => {
      const nextW = container.clientWidth || 1280;
      const nextH = container.clientHeight || 860;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (Math.abs(nextW - width) > 2 || Math.abs(nextH - height) > 2) {
        width = nextW;
        height = nextH;
        const targetCount = computeStarCount(width, height);
        if (Math.abs(targetCount - stars.length) > 16) {
          stars = generateStarNodes(targetCount);
        }
      }
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.dataset.starCount = String(stars.length);
    };

    syncSize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncSize())
        : null;
    resizeObserver?.observe(container);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const dist = Math.hypot(x - pointer.targetX, y - pointer.targetY);
      pointer.targetX = x;
      pointer.targetY = y;
      if (!pointer.active) {
        pointer.smoothX = x;
        pointer.smoothY = y;
        pointer.active = true;
        canvas.dataset.mouseActive = 'true';
      }
      const now = performance.now();
      if (!prefersReducedMotion && dist > 62 && now - pointer.lastPulseAt > 360) {
        pointer.lastPulseAt = now;
        waves.push({ x, y, radius: 8, maxRadius: 125, alpha: 0.34 });
        if (waves.length > 6) waves.shift();
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      canvas.dataset.mouseActive = 'false';
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      waves.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 10,
        maxRadius: 210,
        alpha: 0.52,
      });
      if (waves.length > 8) waves.shift();
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;
    let isInViewport = true;
    let isPageVisible = typeof document === 'undefined' ? true : !document.hidden;
    let hasRenderedOnce = false;

    const drawCrossFlare = (
      x: number,
      y: number,
      size: number,
      colorRgba: string,
      coreRgba: string
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = colorRgba;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(size, 0);
      ctx.moveTo(0, -size);
      ctx.lineTo(0, size);
      ctx.stroke();

      // Subtle diagonal micro-glint
      const diag = size * 0.45;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(-diag, -diag);
      ctx.lineTo(diag, diag);
      ctx.moveTo(-diag, diag);
      ctx.lineTo(diag, -diag);
      ctx.stroke();

      ctx.fillStyle = coreRgba;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.2, size * 0.24), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = prefersReducedMotion ? 0 : Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedSec += dt;

      // Smooth pointer tracking
      const ease = prefersReducedMotion ? 1 : Math.min(1, dt * 11);
      pointer.smoothX += (pointer.targetX - pointer.smoothX) * ease;
      pointer.smoothY += (pointer.targetY - pointer.smoothY) * ease;

      const { accentPalette: pal, isDark: dark } = paletteRef.current;
      const primaryRgb = hexToRgbTuple(pal.primary, [37, 99, 235]);
      const accentRgb = hexToRgbTuple(pal.darkAccent, [56, 189, 248]);
      const softRgb = hexToRgbTuple(pal.darkAccentSoft, [147, 197, 253]);
      const inkRgb = hexToRgbTuple(pal.accentText, [29, 78, 216]);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const offsetXRatio = pointer.active ? (pointer.smoothX / Math.max(1, width) - 0.5) * 2 : 0;
      const offsetYRatio = pointer.active ? (pointer.smoothY / Math.max(1, height) - 0.5) * 2 : 0;

      // 1. Subtle AI Neural Horizon Grid + Sweep Wave in upper hero backdrop
      const horizonY = Math.min(height * 0.62, 540);
      const gridStep = 56;
      const scanProgress = (elapsedSec * 0.14) % 1;
      const scanX = scanProgress * (width + 240) - 120;

      if (!prefersReducedMotion) {
        const scanGrad = ctx.createRadialGradient(
          scanX,
          horizonY * 0.45,
          12,
          scanX,
          horizonY * 0.45,
          260
        );
        const scanAlpha = dark ? 0.12 : 0.18;
        scanGrad.addColorStop(
          0,
          `rgba(${dark ? accentRgb.join(',') : '255,255,255'}, ${scanAlpha})`
        );
        scanGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, 0, width, horizonY);
      }

      // Faint digital node dots at intersections near cursor or scan wave
      for (let gx = gridStep; gx < width; gx += gridStep) {
        for (let gy = gridStep; gy < horizonY; gy += gridStep) {
          const distCursor = pointer.active
            ? Math.hypot(gx - pointer.smoothX, gy - pointer.smoothY)
            : 9999;
          const distScan = Math.abs(gx - scanX);
          const reveal = Math.max(
            distCursor < 180 ? (1 - distCursor / 180) * 0.55 : 0,
            distScan < 140 ? (1 - distScan / 140) * 0.28 : 0
          );
          if (reveal > 0.03) {
            ctx.fillStyle = dark
              ? `rgba(${accentRgb.join(',')}, ${reveal * 0.65})`
              : `rgba(${inkRgb.join(',')}, ${reveal * 0.32})`;
            ctx.fillRect(gx - 0.75, gy - 0.75, 1.5, 1.5);
          }
        }
      }

      // 2. Cursor Volumetric AI Illumination Aura
      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          4,
          pointer.smoothX,
          pointer.smoothY,
          210
        );
        if (dark) {
          aura.addColorStop(0, `rgba(${accentRgb.join(',')}, 0.22)`);
          aura.addColorStop(0.5, `rgba(${primaryRgb.join(',')}, 0.09)`);
          aura.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          aura.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
          aura.addColorStop(0.5, `rgba(${primaryRgb.join(',')}, 0.1)`);
          aura.addColorStop(1, 'rgba(255,255,255,0)');
        }
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.smoothX, pointer.smoothY, 210, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. AI Digital Telemetry Micro-Glyphs on Hero Flanks
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const g of glyphs) {
        if (!prefersReducedMotion) {
          g.ny += g.vy * dt;
          if (g.ny < -0.04) g.ny = 0.74;
        }
        const px = g.nx * width + offsetXRatio * 8;
        const py = g.ny * height + offsetYRatio * 5;
        const distCursor = pointer.active
          ? Math.hypot(px - pointer.smoothX, py - pointer.smoothY)
          : 9999;
        const distScan = Math.abs(px - scanX);
        const boost =
          (distCursor < 180 ? (1 - distCursor / 180) * 0.55 : 0) +
          (distScan < 120 ? (1 - distScan / 120) * 0.22 : 0);
        const shimmer = 0.5 + 0.5 * Math.sin(elapsedSec * 1.8 + g.phase);
        const alpha = Math.min(0.85, g.opacity * (0.55 + 0.45 * shimmer) + boost);

        ctx.font = `500 ${g.size}px "IBM Plex Mono", ui-monospace, monospace`;
        ctx.fillStyle = dark
          ? `rgba(${softRgb.join(',')}, ${alpha * 0.72})`
          : `rgba(${inkRgb.join(',')}, ${alpha * 0.48})`;
        ctx.fillText(g.glyph, px, py);
      }

      // 4. Advance Star Coordinates & Parallax
      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.nx += s.vx * dt;
          s.ny += s.vy * dt;
          if (s.nx < -0.02) s.nx = 1.02;
          if (s.nx > 1.02) s.nx = -0.02;
          if (s.ny < -0.02) s.ny = 0.98;
          if (s.ny > 0.98) s.ny = -0.02;
        }
        const parallaxFactor = s.layer === 0 ? 5 : s.layer === 1 ? 13 : 24;
        let sx = s.nx * width - offsetXRatio * parallaxFactor;
        let sy = s.ny * height - offsetYRatio * (parallaxFactor * 0.7);

        // Subtle magnetic pull when cursor approaches
        if (pointer.active) {
          const dx = pointer.smoothX - sx;
          const dy = pointer.smoothY - sy;
          const d = Math.hypot(dx, dy);
          if (d > 12 && d < 175) {
            const pull = (1 - d / 175) * (s.layer === 2 ? 9 : 5);
            sx += (dx / d) * pull;
            sy += (dy / d) * pull;
          }
        }
        s.x = sx;
        s.y = sy;
      }

      // 5. Constellation & Parallel-Agent Neural Connections
      const links = findConstellationLinks(
        stars,
        { x: pointer.smoothX, y: pointer.smoothY, active: pointer.active },
        width < 640 ? 104 : 142,
        190,
        58,
        elapsedSec
      );
      canvas.dataset.neuralLinks = String(links.length);

      for (const link of links) {
        const s1 = stars[link.a];
        const s2 = stars[link.b];
        const lineAlpha = link.strength * (link.nearCursor ? (dark ? 0.56 : 0.42) : dark ? 0.34 : 0.24);
        ctx.strokeStyle = dark
          ? `rgba(${accentRgb.join(',')}, ${lineAlpha})`
          : `rgba(${inkRgb.join(',')}, ${lineAlpha})`;
        ctx.lineWidth = link.nearCursor ? 1.05 : 0.72;
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(s2.x, s2.y);
        ctx.stroke();
      }

      // Cursor-to-nearby-star direct neural tendrils
      if (pointer.active) {
        let cursorEdges = 0;
        for (let i = 0; i < stars.length && cursorEdges < 10; i++) {
          const s = stars[i];
          if (s.layer === 0) continue;
          const dist = Math.hypot(s.x - pointer.smoothX, s.y - pointer.smoothY);
          if (dist < 165) {
            cursorEdges++;
            const alpha = (1 - dist / 165) * (dark ? 0.52 : 0.44);
            ctx.strokeStyle = dark
              ? `rgba(${softRgb.join(',')}, ${alpha})`
              : `rgba(${primaryRgb.join(',')}, ${alpha})`;
            ctx.lineWidth = 0.95;
            ctx.beginPath();
            ctx.moveTo(pointer.smoothX, pointer.smoothY);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();
          }
        }
      }

      // 6. Flowing Neural Data Packets along Constellation Links
      if (!prefersReducedMotion && links.length > 0) {
        while (packets.length < Math.min(7, links.length)) {
          const pick = links[Math.floor((packets.length * 7 + elapsedSec * 3) % links.length)];
          packets.push({
            fromIdx: pick.a,
            toIdx: pick.b,
            progress: (packets.length * 0.27) % 1,
            speed: 0.45 + (packets.length % 3) * 0.22,
          });
        }
        for (let i = packets.length - 1; i >= 0; i--) {
          const pkt = packets[i];
          pkt.progress += pkt.speed * dt;
          const sFrom = stars[pkt.fromIdx];
          const sTo = stars[pkt.toIdx];
          if (!sFrom || !sTo || pkt.progress >= 1) {
            const pick = links[Math.floor((elapsedSec * 19 + i) % links.length)];
            pkt.fromIdx = pick.a;
            pkt.toIdx = pick.b;
            pkt.progress = 0;
            continue;
          }
          const px = sFrom.x + (sTo.x - sFrom.x) * pkt.progress;
          const py = sFrom.y + (sTo.y - sFrom.y) * pkt.progress;
          ctx.fillStyle = dark
            ? `rgba(255, 255, 255, 0.9)`
            : `rgba(${primaryRgb.join(',')}, 0.85)`;
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7. Render Multi-Layer Twinkling Stars, Digital Pixel Diamonds, Cross Flares & AI Digital Pulses
      for (const s of stars) {
        const dCursor = pointer.active
          ? Math.hypot(s.x - pointer.smoothX, s.y - pointer.smoothY)
          : 9999;
        const proximity = dCursor < 185 ? 1 - dCursor / 185 : 0;
        const distScan = Math.abs(s.x - scanX);
        const scanBoost = !prefersReducedMotion && distScan < 95 ? (1 - distScan / 95) * 0.35 : 0;
        const twinkle = computeStarTwinkle(s, elapsedSec, Math.min(1, proximity + scanBoost));
        const alpha = dark
          ? Math.min(0.98, 0.24 + twinkle * 0.72)
          : Math.min(0.95, 0.3 + twinkle * 0.62);

        const rgb =
          s.tone === 'white'
            ? dark
              ? '255, 255, 255'
              : '255, 255, 255'
            : s.tone === 'accent'
            ? dark
              ? accentRgb.join(',')
              : primaryRgb.join(',')
            : dark
            ? softRgb.join(',')
            : '255, 255, 255';

        const r = s.radius * (0.88 + twinkle * 0.34 + proximity * 0.55);

        // Subtle AI digital pulse ring radiating from bright parallel-agent hub particles
        if (!prefersReducedMotion) {
          const agentPulse = computeAgentPulseRing(s, elapsedSec);
          if (agentPulse.active) {
            const ringR = r * 2.2 + agentPulse.progress * 22;
            const ringAlpha = agentPulse.alpha * (dark ? 1.05 : 0.85);
            ctx.strokeStyle = dark
              ? `rgba(${accentRgb.join(',')}, ${ringAlpha})`
              : `rgba(${primaryRgb.join(',')}, ${ringAlpha})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.arc(s.x, s.y, ringR, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        if (s.isFlare && (twinkle > 0.62 || proximity > 0.2)) {
          const flareSize = r * (2.9 + proximity * 2.2);
          const flareColor = dark
            ? `rgba(${s.tone === 'white' ? '255,255,255' : accentRgb.join(',')}, ${alpha * 0.88})`
            : `rgba(${s.tone === 'accent' ? inkRgb.join(',') : '255,255,255'}, ${alpha * 0.9})`;
          const coreColor = dark ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.98)';
          drawCrossFlare(s.x, s.y, flareSize, flareColor, coreColor);

          // Soft bloom ring
          const bloom = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, flareSize * 1.4);
          bloom.addColorStop(
            0,
            `rgba(${dark ? accentRgb.join(',') : '255,255,255'}, ${alpha * 0.38})`
          );
          bloom.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = bloom;
          ctx.beginPath();
          ctx.arc(s.x, s.y, flareSize * 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (s.isDigitalPixel) {
          // Crisp rotated diamond pixel star
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          const dSize = r * 1.65;
          ctx.fillRect(-dSize * 0.5, -dSize * 0.5, dSize, dSize);
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 8. Expanding Digital Pulse Rings on Pointer Sweep / Click
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += dt * 190;
        const progress = w.radius / w.maxRadius;
        if (progress >= 1) {
          waves.splice(i, 1);
          continue;
        }
        const a = w.alpha * (1 - progress);
        ctx.strokeStyle = dark
          ? `rgba(${accentRgb.join(',')}, ${a})`
          : `rgba(${primaryRgb.join(',')}, ${a})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      hasRenderedOnce = true;

      if (!prefersReducedMotion && isInViewport && isPageVisible) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const startOrStopLoop = () => {
      if (prefersReducedMotion) {
        if (!hasRenderedOnce) {
          renderFrame(performance.now());
        }
        return;
      }

      if (isInViewport && isPageVisible) {
        if (!rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(renderFrame);
        }
      } else {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (!hasRenderedOnce) {
          renderFrame(performance.now());
        }
      }
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isInViewport = entry.isIntersecting;
              startOrStopLoop();
            },
            { threshold: 0.01 },
          )
        : null;
    intersectionObserver?.observe(container);

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      startOrStopLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startOrStopLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-starfield-canvas"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none z-0"
    />
  );
}
