import { GAME_HEIGHT, PALETTE } from './constants.js';
import { clamp, lerp } from './physics.js';

const FAR_PATTERN = [
  { width: 115, height: 290, gap: 18, hasGrid: true },
  { width: 150, height: 375, gap: 26, hasStep: true },
  { width: 95, height: 245, gap: 20, hasPitched: true },
  { width: 165, height: 425, gap: 32, hasDome: true, hasGrid: true },
  { width: 120, height: 315, gap: 22, hasMonorail: true },
  { width: 145, height: 355, gap: 28, hasGrid: true, hasSpire: true },
  { width: 105, height: 260, gap: 16 },
  { width: 180, height: 400, gap: 30, hasStep: true, hasGrid: true },
  { width: 110, height: 335, gap: 24, hasSpire: true },
  { width: 155, height: 280, gap: 20, hasSawtooth: true },
  { width: 130, height: 360, gap: 26, hasGrid: true },
  { width: 90, height: 230, gap: 18, hasPitched: true },
  { width: 170, height: 440, gap: 34, hasStep: true, hasSpire: true },
  { width: 125, height: 300, gap: 24, hasGrid: true },
];

const MID_PATTERN = [
  { width: 135, height: 265, gap: 28, hasGrid: true },
  { width: 120, height: 345, gap: 36, hasSign: true },
  { width: 170, height: 295, gap: 26, hasDome: true, hasGrid: true },
  { width: 125, height: 235, gap: 30, hasStep: true },
  { width: 155, height: 365, gap: 32, hasGrid: true, hasSpire: true },
  { width: 110, height: 250, gap: 22, hasPitched: true },
  { width: 165, height: 320, gap: 30, hasSawtooth: true, hasGrid: true },
  { width: 130, height: 285, gap: 24, hasSign: true },
  { width: 145, height: 380, gap: 34, hasStep: true, hasGrid: true },
  { width: 115, height: 240, gap: 26, hasMonorail: true },
  { width: 160, height: 310, gap: 28, hasDome: true },
  { width: 105, height: 270, gap: 24, hasGrid: true, hasSpire: true },
  { width: 175, height: 350, gap: 34, hasStep: true },
  { width: 140, height: 260, gap: 28, hasGrid: true },
];

const STAR_SPOTS = [
  { x: 0.12, y: 0.14, r: 2.2 },
  { x: 0.24, y: 0.22, r: 1.6 },
  { x: 0.37, y: 0.11, r: 2.4 },
  { x: 0.49, y: 0.19, r: 1.7 },
  { x: 0.63, y: 0.13, r: 2.1 },
  { x: 0.72, y: 0.26, r: 1.5 },
  { x: 0.89, y: 0.16, r: 2.3 },
];

const CLOUD_PATTERN = [
  { x: 180, y: 110, w: 96, h: 24 },
  { x: 520, y: 165, w: 72, h: 20 },
  { x: 890, y: 92, w: 114, h: 26 },
  { x: 1240, y: 148, w: 84, h: 22 },
];

const SPRITE_PATHS = {
  stand: '/sprites/cat-stand.png',
  walk: '/sprites/cat-walk.png',
  bound: '/sprites/cat-bound.png',
  jump: '/sprites/cat-jump.png',
  sit: '/sprites/cat-sit.png',
};

const RUN_CYCLE = ['stand', 'walk', 'bound', 'walk'];

export class GameRenderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.sprites = this.loadCatSprites();
  }

  loadCatSprites() {
    const map = {};
    if (typeof Image === 'undefined') return map;
    for (const [key, src] of Object.entries(SPRITE_PATHS)) {
      const img = new Image();
      img.src = src;
      map[key] = img;
    }
    return map;
  }

  render(state) {
    const { ctx } = this;
    const width = state.logicalWidth;
    const height = GAME_HEIGHT;

    ctx.save();

    // Subtle dusk progression in deep Endless runs
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, width, height);

    if (state.duskFactor > 0) {
      ctx.fillStyle = `rgba(218, 210, 196, ${0.46 * state.duskFactor})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Minimalist Bauhaus Sun / Twilight Moon + Stars
    if (state.duskFactor > 0.35) {
      const starAlpha = clamp((state.duskFactor - 0.35) / 0.65, 0, 0.85);
      ctx.save();
      ctx.fillStyle = PALETTE.ink;
      ctx.globalAlpha = starAlpha * 0.45;
      for (let i = 0; i < STAR_SPOTS.length; i++) {
        const s = STAR_SPOTS[i];
        const twinkle = 0.7 + 0.3 * Math.sin(state.time * 3 + i * 1.4);
        ctx.beginPath();
        ctx.arc(width * s.x, height * s.y, s.r * twinkle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.fillStyle = state.duskFactor > 0.4 ? PALETTE.taupe : PALETTE.sand;
    ctx.beginPath();
    ctx.arc(width * 0.8, 122, 60, 0, Math.PI * 2);
    ctx.fill();

    // Slow drifting Bauhaus clouds
    this.drawClouds(state.cameraX * 0.06, width);

    // Parallax city skyline
    this.drawSkylineLayer(
      FAR_PATTERN,
      state.cameraX * 0.14,
      width,
      height,
      PALETTE.sand,
      PALETTE.sky,
      false,
    );
    this.drawSkylineLayer(
      MID_PATTERN,
      state.cameraX * 0.34,
      width,
      height,
      PALETTE.taupe,
      PALETTE.sand,
      true,
    );

    ctx.save();
    ctx.translate(-state.cameraX, 0);

    // Draw grounded buildings first, then elevated skybridges and moving gondolas on top
    const groundedRoofs = [];
    const skybridges = [];
    const gondolas = [];
    for (const plat of state.platforms) {
      if (
        plat.x + plat.width < state.cameraX - 120 ||
        plat.x > state.cameraX + width + 120
      ) {
        continue;
      }
      if (plat.isMoving) {
        gondolas.push(plat);
      } else if (plat.isSkybridge) {
        skybridges.push(plat);
      } else {
        groundedRoofs.push(plat);
      }
    }

    for (const plat of groundedRoofs) {
      this.drawPlatform(plat, state.time);
    }
    for (const bridge of skybridges) {
      this.drawSkybridge(bridge);
    }
    for (const gond of gondolas) {
      this.drawGondola(gond, state.time);
    }

    for (const item of state.collectibles) {
      if (item.collected) continue;
      if (item.x < state.cameraX - 60 || item.x > state.cameraX + width + 60) {
        continue;
      }
      this.drawCollectible(item, state.time);
    }

    this.drawParticles(state.particles);
    this.drawCat(state.player, state.time);

    ctx.restore();
    ctx.restore();
  }

  drawClouds(scrollX, viewWidth) {
    const { ctx } = this;
    const cycle = 1520;
    const offset = ((scrollX % cycle) + cycle) % cycle;

    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (let rep = -1; rep <= 2; rep++) {
      for (const c of CLOUD_PATTERN) {
        const cx = c.x - offset + rep * cycle;
        if (cx + c.w < -40 || cx > viewWidth + 40) continue;
        // Flat-bottom Bauhaus stepped cloud
        ctx.beginPath();
        ctx.roundRect(cx, c.y, c.w, c.h, [12, 12, 3, 3]);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + c.w * 0.36, c.y, c.h * 0.55, Math.PI, 0);
        ctx.arc(cx + c.w * 0.64, c.y + 2, c.h * 0.42, Math.PI, 0);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawSkylineLayer(
    pattern,
    scrollX,
    viewWidth,
    viewHeight,
    fill,
    detailFill,
    drawSigns,
  ) {
    const { ctx } = this;
    const cycleWidth = pattern.reduce((sum, b) => sum + b.width + b.gap, 0);
    const offset = ((scrollX % cycleWidth) + cycleWidth) % cycleWidth;

    let x = -offset - cycleWidth;
    let idx = 0;

    while (x < viewWidth + cycleWidth) {
      const spec = pattern[idx % pattern.length];
      const topY = viewHeight - spec.height;

      if (x + spec.width > -40 && x < viewWidth + 40) {
        ctx.fillStyle = fill;
        ctx.fillRect(x, topY, spec.width, spec.height);

        if (spec.hasStep) {
          ctx.fillRect(x + spec.width * 0.2, topY - 26, spec.width * 0.6, 26);
        }

        if (spec.hasPitched) {
          ctx.beginPath();
          ctx.moveTo(x, topY);
          ctx.lineTo(x + spec.width * 0.5, topY - 28);
          ctx.lineTo(x + spec.width, topY);
          ctx.closePath();
          ctx.fill();
        }

        if (spec.hasSawtooth) {
          const teeth = 3;
          const tw = spec.width / teeth;
          ctx.beginPath();
          for (let t = 0; t < teeth; t++) {
            const tx = x + t * tw;
            ctx.moveTo(tx, topY);
            ctx.lineTo(tx, topY - 18);
            ctx.lineTo(tx + tw, topY);
          }
          ctx.fill();
        }

        if (spec.hasMonorail) {
          ctx.fillRect(x - 10, topY + 42, spec.width + spec.gap + 20, 8);
        }

        if (spec.hasSpire) {
          const sx = x + spec.width * 0.5;
          ctx.fillRect(sx - 2, topY - 34, 4, 34);
        }

        if (spec.hasDome) {
          const cx = x + spec.width * 0.5;
          ctx.fillRect(cx - 16, topY - 24, 32, 24);
          ctx.beginPath();
          ctx.arc(cx, topY - 24, 16, Math.PI, 0);
          ctx.fill();
        }

        if (spec.hasGrid) {
          ctx.fillStyle = detailFill;
          const cols = Math.max(2, Math.floor((spec.width - 28) / 22));
          const rows = 4;
          const startX = x + 14;
          const startY = topY + 26;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              ctx.fillRect(startX + c * 22, startY + r * 24, 12, 14);
            }
          }
        }

        if (drawSigns && spec.hasSign) {
          const signW = 30;
          const signH = 112;
          const sx = x + spec.width * 0.5 - signW / 2;
          const sy = topY + 24;
          ctx.fillStyle = PALETTE.sky;
          ctx.fillRect(sx, sy, signW, signH);
          ctx.strokeStyle = PALETTE.midGrey;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx, sy, signW, signH);

          ctx.fillStyle = PALETTE.slate;
          ctx.font = '700 15px "Zen Kaku Gothic New", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ['む', 'ち', 'ね', 'こ'].forEach((ch, ci) => {
            ctx.fillText(ch, sx + signW / 2, sy + 20 + ci * 24);
          });
        }
      }

      x += spec.width + spec.gap;
      idx++;
    }
  }

  drawSkybridge(plat) {
    const { ctx } = this;
    const deckH = 24;
    const supportBottom = plat.supportBottomY ?? GAME_HEIGHT;

    // Slim architectural support pillars down to lower roof
    ctx.fillStyle = PALETTE.slate;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    const pillarPositions =
      plat.width > 260
        ? [plat.x + 28, plat.x + plat.width * 0.5 - 4, plat.x + plat.width - 36]
        : [plat.x + 26, plat.x + plat.width - 34];

    for (const px of pillarPositions) {
      const colH = Math.max(20, supportBottom - (plat.y + deckH));
      ctx.fillRect(px, plat.y + deckH, 8, colH);
      ctx.strokeRect(px, plat.y + deckH, 8, colH);
    }

    // Cantilevered deck slab + trim
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(plat.x, plat.y, plat.width, deckH);
    ctx.fillStyle = PALETTE.midGrey;
    ctx.fillRect(plat.x + 2, plat.y + 8, plat.width - 4, 4);
    ctx.fillStyle = PALETTE.taupe;
    ctx.fillRect(plat.x + 6, plat.y + deckH - 4, plat.width - 12, 3);

    if (plat.hasRailing) {
      this.drawRailing(plat.x + 10, plat.width - 20, plat.y);
    }

    if (plat.hasSign && plat.width >= 200) {
      this.drawRooftopBillboard(
        plat.x + plat.width * 0.5 - 42,
        plat.y,
        plat.signText || 'SKYBRIDGE',
      );
    }
  }

  drawGondola(plat, time) {
    const { ctx } = this;
    const deckH = 22;
    const railY = Math.min(plat.baseY, plat.y) - 95;
    const trackLeft = (plat.moveAxis === 'x' ? plat.baseX - plat.moveAmp : plat.x) - 10;
    const trackRight =
      (plat.moveAxis === 'x' ? plat.baseX + plat.moveAmp : plat.x) + plat.width + 10;

    // Overhead cable rail + end anchor brackets
    ctx.strokeStyle = PALETTE.midGrey;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(trackLeft, railY);
    ctx.lineTo(trackRight, railY);
    ctx.stroke();

    // Suspension cables from overhead trolley down to gondola deck
    const trolleyA = plat.x + 24;
    const trolleyB = plat.x + plat.width - 24;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(trolleyA, railY);
    ctx.lineTo(trolleyA, plat.y);
    ctx.moveTo(trolleyB, railY);
    ctx.lineTo(trolleyB, plat.y);
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(trolleyA, railY, 4.5, 0, Math.PI * 2);
    ctx.arc(trolleyB, railY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Gondola platform deck
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.roundRect(plat.x, plat.y, plat.width, deckH, 5);
    ctx.fill();

    ctx.fillStyle = PALETTE.sand;
    ctx.fillRect(plat.x + 8, plat.y + 7, plat.width - 16, 5);

    // Subtle animated direction chevron indicator
    const pulse = 0.55 + 0.45 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(246, 244, 238, ${pulse})`;
    ctx.beginPath();
    ctx.arc(plat.x + plat.width * 0.5, plat.y + 16, 2.2, 0, Math.PI * 2);
    ctx.fill();

    this.drawRailing(plat.x + 12, plat.width - 24, plat.y);
  }

  drawPlatform(plat, time = 0) {
    const { ctx } = this;
    const style = plat.archStyle || 'classic';
    const isSlate = plat.tint === 'slate';
    const baseFill = isSlate ? PALETTE.slate : PALETTE.ink;
    const trimFill = isSlate ? PALETTE.ink : PALETTE.midGrey;

    // Building facade body
    ctx.fillStyle = baseFill;
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

    // Top parapet cornice
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(plat.x, plat.y, plat.width, 10);
    ctx.fillStyle = trimFill;
    ctx.fillRect(plat.x, plat.y + 10, plat.width, 3);

    // Architectural rooftop silhouette add-ons (spaced cleanly so props don't collide)
    if (style === 'penthouse' && plat.width >= 260) {
      const stepW = Math.min(110, plat.width * 0.34);
      const stepX = plat.x + 22;
      ctx.fillStyle = PALETTE.slate;
      ctx.fillRect(stepX, plat.y - 26, stepW, 26);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(stepX, plat.y - 26, stepW, 26);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(stepX + stepW * 0.5 - 1.5, plat.y - 54, 3, 28);
    } else if (style === 'billboard' && plat.width >= 240) {
      this.drawRooftopBillboard(
        plat.x + 24,
        plat.y,
        plat.signText || 'むちねこ',
      );
    } else if (style === 'industrial' && plat.width >= 190) {
      // Sawtooth factory roof peaks + smokestack
      const teeth = Math.max(2, Math.floor((plat.width - 70) / 55));
      const tw = (plat.width - 70) / teeth;
      ctx.fillStyle = isSlate ? PALETTE.slate : PALETTE.ink;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      for (let t = 0; t < teeth; t++) {
        const tx = plat.x + 12 + t * tw;
        ctx.beginPath();
        ctx.moveTo(tx, plat.y);
        ctx.lineTo(tx, plat.y - 22);
        ctx.lineTo(tx + tw, plat.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Smokestack
      const sx = plat.x + plat.width - 48;
      ctx.fillStyle = PALETTE.midGrey;
      ctx.fillRect(sx, plat.y - 44, 18, 44);
      ctx.strokeRect(sx, plat.y - 44, 18, 44);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(sx - 2, plat.y - 48, 22, 6);
    } else if (style === 'station' && plat.width >= 320) {
      // Arched glass-vault station canopy
      const archW = Math.min(220, plat.width * 0.45);
      const archX = plat.x + 32;
      ctx.fillStyle = PALETTE.taupe;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(archX, plat.y);
      ctx.quadraticCurveTo(archX + archW * 0.5, plat.y - 42, archX + archW, plat.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Catenary mast on right
      const mx = plat.x + plat.width - 44;
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(mx, plat.y - 52, 4, 52);
      ctx.fillRect(mx - 14, plat.y - 48, 24, 3);
    } else if (style === 'cafe') {
      // Hanging warm cat lantern on left edge
      if (plat.width >= 260) {
        const lx = plat.x + 28;
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx, plat.y);
        ctx.lineTo(lx, plat.y - 34);
        ctx.lineTo(lx + 18, plat.y - 34);
        ctx.stroke();

        ctx.fillStyle = PALETTE.lanternGlow;
        ctx.beginPath();
        ctx.arc(lx + 18, plat.y - 22, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (style === 'glass' && plat.width >= 240) {
      // Rooftop communication dish/antenna
      const ax = plat.x + plat.width - 54;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ax, plat.y);
      ctx.lineTo(ax, plat.y - 38);
      ctx.stroke();
      ctx.fillStyle = PALETTE.sand;
      ctx.beginPath();
      ctx.arc(ax, plat.y - 38, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (plat.hasRailing) {
      const railRightMargin = plat.hasWaterTower ? 114 : 10;
      const railW = plat.width - 20 - railRightMargin;
      if (railW > 60) {
        this.drawRailing(plat.x + 10, railW, plat.y);
      }
    }

    if (plat.bouncePad) {
      this.drawBounceAwning(plat, time);
    }

    if (plat.hasWaterTower && plat.width >= 240 && style !== 'industrial') {
      this.drawWaterTower(plat.x + plat.width - 92, plat.y);
    } else if (style === 'classic' && plat.width >= 240 && !plat.bouncePad) {
      const vx = plat.x + plat.width - 68;
      ctx.fillStyle = PALETTE.taupe;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.fillRect(vx, plat.y - 18, 34, 18);
      ctx.strokeRect(vx, plat.y - 18, 34, 18);
      ctx.fillStyle = PALETTE.slate;
      ctx.fillRect(vx + 5, plat.y - 13, 14, 8);
    }

    // Vertical Japanese signboard when flagged and tall enough
    if (plat.hasSign && plat.height > 175 && plat.width >= 150) {
      const sw = 32;
      const sh = 114;
      const sx = plat.width < 200 ? plat.x + plat.width * 0.5 - sw / 2 : plat.x + 26;
      const sy = plat.y + 32;
      ctx.fillStyle = PALETTE.sand;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, sw, sh);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 16px "Zen Kaku Gothic New", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      (plat.signText || 'むちねこ')
        .slice(0, 4)
        .split('')
        .forEach((ch, idx) => {
          ctx.fillText(ch, sx + sw / 2, sy + 20 + idx * 23);
        });
    }

    // Facade windows tailored by architectural archetype
    this.drawFacadeWindows(plat, style, isSlate);
  }

  drawBounceAwning(plat, time) {
    const { ctx } = this;
    const pad = plat.bouncePad;
    const px = plat.x + pad.offsetX;
    const pw = pad.width;
    const bounceWave =
      plat.bounceTimer > 0
        ? Math.sin((0.42 - plat.bounceTimer) * 32) * 8 * (plat.bounceTimer / 0.42)
        : Math.sin(time * 4) * 1.2;

    const topY = plat.y - 12 - bounceWave;
    const h = 14 + bounceWave * 0.5;

    // Springy striped awning deck
    ctx.save();
    ctx.fillStyle = PALETTE.sky;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(px, topY, pw, h, [8, 8, 2, 2]);
    ctx.fill();

    // Diagonal Bauhaus coral-terracotta awning stripes
    ctx.save();
    ctx.clip();
    ctx.fillStyle = PALETTE.awningStripe;
    const stripeW = 14;
    for (let sx = px - 10; sx < px + pw + 10; sx += stripeW * 2) {
      ctx.fillRect(sx, topY, stripeW, h + 6);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.roundRect(px, topY, pw, h, [8, 8, 2, 2]);
    ctx.stroke();

    // Upward bounce indicator chevrons above awning
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    const bobArrow = Math.sin(time * 6) * 2.5;
    const midX = px + pw * 0.5;
    ctx.beginPath();
    ctx.moveTo(midX - 7, topY - 6 + bobArrow);
    ctx.lineTo(midX, topY - 12 + bobArrow);
    ctx.lineTo(midX + 7, topY - 6 + bobArrow);
    ctx.stroke();
    ctx.restore();
  }

  drawRailing(startX, width, roofY) {
    const { ctx } = this;
    const railTop = roofY - 17;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(startX, railTop);
    ctx.lineTo(startX + width, railTop);
    ctx.stroke();

    const step = 28;
    for (let rx = startX + 6; rx <= startX + width - 6; rx += step) {
      ctx.beginPath();
      ctx.moveTo(rx, railTop);
      ctx.lineTo(rx, roofY);
      ctx.stroke();
    }
  }

  drawWaterTower(tx, ty) {
    const { ctx } = this;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tx + 8, ty);
    ctx.lineTo(tx + 14, ty - 26);
    ctx.moveTo(tx + 44, ty);
    ctx.lineTo(tx + 38, ty - 26);
    ctx.stroke();

    ctx.fillStyle = PALETTE.midGrey;
    ctx.fillRect(tx + 8, ty - 66, 36, 40);
    ctx.strokeRect(tx + 8, ty - 66, 36, 40);

    ctx.fillStyle = PALETTE.slate;
    ctx.beginPath();
    ctx.moveTo(tx + 5, ty - 66);
    ctx.lineTo(tx + 26, ty - 82);
    ctx.lineTo(tx + 47, ty - 66);
    ctx.closePath();
    ctx.fill();
  }

  drawRooftopBillboard(bx, by, label) {
    const { ctx } = this;
    const bw = 84;
    const bh = 28;
    const topY = by - 46;

    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx + 16, by);
    ctx.lineTo(bx + 16, topY + bh);
    ctx.moveTo(bx + bw - 16, by);
    ctx.lineTo(bx + bw - 16, topY + bh);
    ctx.stroke();

    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(bx, topY, bw, bh);
    ctx.strokeRect(bx, topY, bw, bh);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 12px "Space Grotesk", "Zen Kaku Gothic New", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.slice(0, 8), bx + bw / 2, topY + bh / 2);
  }

  drawFacadeWindows(plat, style, isSlate) {
    const { ctx } = this;
    const startX = plat.x + (plat.hasSign && plat.height > 175 && plat.width >= 200 ? 82 : 24);
    const availW = plat.x + plat.width - 24 - startX;
    if (availW < 36) return;

    const darkWin = isSlate ? PALETTE.midGrey : PALETTE.slate;
    const litWin = PALETTE.taupe;

    if (style === 'glass') {
      // Bauhaus glass curtain wall with crisp diagonal reflections
      const glassH = Math.max(40, GAME_HEIGHT - plat.y - 36);
      ctx.save();
      ctx.fillStyle = isSlate ? '#555555' : '#262626';
      ctx.fillRect(startX, plat.y + 24, availW, glassH);
      ctx.beginPath();
      ctx.rect(startX, plat.y + 24, availW, glassH);
      ctx.clip();

      ctx.fillStyle = 'rgba(230, 225, 215, 0.22)';
      for (let gx = startX - 60; gx < startX + availW + 60; gx += 68) {
        ctx.beginPath();
        ctx.moveTo(gx, plat.y + 24);
        ctx.lineTo(gx + 22, plat.y + 24);
        ctx.lineTo(gx - 38, plat.y + 24 + glassH);
        ctx.lineTo(gx - 60, plat.y + 24 + glassH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      for (let wy = plat.y + 62; wy < GAME_HEIGHT - 20; wy += 38) {
        ctx.beginPath();
        ctx.moveTo(startX, wy);
        ctx.lineTo(startX + availW, wy);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (style === 'cafe') {
      // Warm glowing shopfront window bays
      const bayW = Math.min(54, Math.max(32, availW / 3 - 10));
      const bayH = 38;
      for (let wx = startX; wx + bayW <= plat.x + plat.width - 20; wx += bayW + 14) {
        ctx.fillStyle = PALETTE.lanternGlow;
        ctx.fillRect(wx, plat.y + 30, bayW, bayH);
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, plat.y + 30, bayW, bayH);
        // Upper window row below shopfront
        if (plat.y + 94 + 20 < GAME_HEIGHT) {
          ctx.fillStyle = darkWin;
          ctx.fillRect(wx + 6, plat.y + 84, bayW - 12, 20);
        }
      }
      return;
    }

    if (style === 'narrow_spire') {
      // Tall narrow vertical slit windows down center of spire
      const cx = plat.x + plat.width * 0.5;
      for (let wy = plat.y + 32; wy + 28 < GAME_HEIGHT - 10; wy += 42) {
        ctx.fillStyle = wy === plat.y + 32 ? litWin : darkWin;
        ctx.fillRect(cx - 7, wy, 14, 28);
      }
      return;
    }

    if (style === 'penthouse') {
      for (let r = 0; r < 3; r++) {
        const wy = plat.y + 30 + r * 40;
        if (wy + 16 > GAME_HEIGHT - 12) break;
        ctx.fillStyle = r === 0 ? litWin : darkWin;
        ctx.fillRect(startX, wy, availW, 14);
        ctx.fillStyle = PALETTE.ink;
        for (let mx = startX + 38; mx < startX + availW - 12; mx += 44) {
          ctx.fillRect(mx, wy, 4, 14);
        }
      }
      return;
    }

    const hasClock = (style === 'tower' || style === 'station') && availW >= 80;
    if (hasClock) {
      const cx = startX + 26;
      const cy = plat.y + 54;
      ctx.fillStyle = PALETTE.sand;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - 10);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 8, cy + 4);
      ctx.stroke();
    }

    const cols = plat.windowCols ?? Math.max(2, Math.floor(availW / 44));
    const rows = plat.windowRows ?? 3;
    const gridStartX = hasClock ? startX + 60 : startX;
    const gridAvailW = plat.x + plat.width - 22 - gridStartX;
    if (gridAvailW < 36) return;

    const colStep = Math.min(44, gridAvailW / cols);
    const winW = style === 'industrial' ? Math.min(18, colStep * 0.52) : Math.min(22, colStep * 0.62);
    const winH = style === 'industrial' ? 28 : 20;

    for (let r = 0; r < rows; r++) {
      const wy = plat.y + 32 + r * (winH + 16);
      if (wy + winH > GAME_HEIGHT - 10) break;
      for (let c = 0; c < cols; c++) {
        const wx = gridStartX + c * colStep;
        if (wx + winW > plat.x + plat.width - 18) break;
        const isLit = ((Math.round(plat.x) + r * 7 + c * 13) % 5) === 0;
        ctx.fillStyle = isLit ? litWin : darkWin;
        ctx.fillRect(wx, wy, winW, winH);
      }
    }
  }

  drawCollectible(item, time) {
    const { ctx } = this;
    const bob = Math.sin(time * 4.5 + item.bobOffset) * 4;
    const x = item.x;
    const y = item.y + bob;

    if (item.kind === 'kibble') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(time * 2.5 + item.bobOffset) * 0.14);

      ctx.fillStyle = PALETTE.kibbleFill;
      ctx.strokeStyle = PALETTE.kibbleStroke;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(12, -8, 10, 4);
      ctx.quadraticCurveTo(7, 11, 0, 10);
      ctx.quadraticCurveTo(-10, 10, -10, 2);
      ctx.quadraticCurveTo(-11, -8, 0, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PALETTE.kibbleHighlight;
      ctx.beginPath();
      ctx.ellipse(-2.5, -3.5, 3, 2, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return;
    }

    const isGoal = item.kind === 'goal_can';
    const scale = isGoal ? 1.24 : 0.96;

    ctx.save();
    ctx.translate(x, isGoal ? item.y + bob * 0.5 : y);
    ctx.scale(scale, scale);

    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    const pulse = 0.8 + 0.2 * Math.sin(time * 6);
    const rays = [
      [-11, -29, -15, -38],
      [0, -31, 0, -42],
      [11, -29, 15, -38],
    ];
    for (const [x1, y1, x2, y2] of rays) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2 * pulse, y2);
      ctx.stroke();
    }

    if (isGoal) {
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, -2, 34 + Math.sin(time * 4) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = PALETTE.sand;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-21, -18, 42, 34, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(-20, -10, 40, 20);

    ctx.fillStyle = PALETTE.sky;
    ctx.beginPath();
    ctx.arc(0, 1, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-6, -1);
    ctx.lineTo(-5, -8);
    ctx.lineTo(-1, -4);
    ctx.moveTo(6, -1);
    ctx.lineTo(5, -8);
    ctx.lineTo(1, -4);
    ctx.fill();

    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(-3, 0, 1.8, 1.8);
    ctx.fillRect(1.5, 0, 1.8, 1.8);

    ctx.fillStyle = PALETTE.taupe;
    ctx.beginPath();
    ctx.ellipse(0, -18, 21, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(2, -18, 6, 2.2, 0.1, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  drawParticles(particles) {
    const { ctx } = this;
    for (const pt of particles) {
      const alpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /**
   * Draws an unmistakable, adorable calico cat with:
   * - Round cat head & short blunt feline muzzle (no rat snout!)
   * - Two tall pointed triangular cat ears
   * - 3/4 twin expressive eyes, pink triangular nose, `:3` cat smile, and whiskers
   * - Plump calico cream body, back spot, curved tail, and 4 animated paws
   */
  drawCat(player, time) {
    const { ctx } = this;

    // Motion lines matching Run / Jump / Fall
    ctx.save();
    ctx.strokeStyle = PALETTE.midGrey;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    if (player.pose === 'run') {
      const flicker = Math.sin(time * 24) * 3;
      for (let i = 0; i < 3; i++) {
        const ly = player.y - 12 - i * 11;
        const lx = player.x - player.radiusX - 14 - i * 6 + flicker;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 18 + i * 3, ly);
        ctx.stroke();
      }
    } else if (player.pose === 'jump') {
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(player.x - player.radiusX - 10, player.y - 4);
      ctx.lineTo(player.x - player.radiusX - 34, player.y + 18);
      ctx.moveTo(player.x - player.radiusX, player.y + 4);
      ctx.lineTo(player.x - player.radiusX - 22, player.y + 25);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (player.pose === 'fall') {
      const fallPulse = (time * 32) % 10;
      for (let i = -1; i <= 1; i += 2) {
        const lx = player.x + i * (player.radiusX * 0.55);
        const ly = player.y - player.radiusY * 2.3 - 14 + fallPulse;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly - 18);
        ctx.stroke();
      }
    }
    ctx.restore();

    const gait = player.animTime * 12;
    const strideSin = Math.sin(gait);
    const runHop =
      player.pose === 'run' ? Math.max(0, Math.sin(gait - 0.5)) * 4.5 : 0;

    if (player.grounded) {
      const shadowScale = 1 - runHop * 0.03;
      ctx.fillStyle = 'rgba(30, 24, 21, 0.15)';
      ctx.beginPath();
      ctx.ellipse(
        player.x,
        player.y + 1,
        28 * shadowScale * (2 - player.squashY) * 0.52,
        4.2 * shadowScale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    ctx.save();
    ctx.translate(player.x, player.y - runHop);
    ctx.rotate(player.tilt ?? 0);
    ctx.scale(player.squashX, player.squashY);

    // Pick sprite frame from the user's hand-drawn cat set
    let spriteKey = 'stand';
    let spriteLift = 0;
    if (player.pose === 'sit') {
      spriteKey = 'sit';
    } else if (player.pose === 'jump') {
      spriteKey = 'jump';
    } else if (player.pose === 'fall') {
      spriteKey = 'bound';
    } else {
      const frameIdx = Math.floor(player.animTime * 9) % RUN_CYCLE.length;
      spriteKey = RUN_CYCLE[frameIdx];
      if (spriteKey === 'bound') {
        spriteLift = -3.5;
      }
    }

    const sprite = this.sprites?.[spriteKey];
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      const drawW = 92;
      const drawH = 72;
      const pawBaseline = drawH * (184 / 200);
      ctx.drawImage(sprite, -drawW / 2, -pawBaseline + spriteLift, drawW, drawH);

      // Cute snacking joy burst above head when eating kibble/cans
      if (player.eatFlashTimer > 0) {
        const lift = (0.42 - player.eatFlashTimer) * 26;
        ctx.fillStyle = PALETTE.catBlush;
        ctx.font = '700 15px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♥', 18, -drawH * 0.85 - lift);
      }

      ctx.restore();
      return;
    }

    const bellyDrop = (player.bellyBounce ?? 0) * 0.4;
    const bodyRx = 23 + (player.pose === 'jump' ? 2 : 0);
    const bodyRy = 16.5 + bellyDrop * 0.35;
    const bodyCenterX = -4;
    const bodyCenterY = -bodyRy - 5.5;

    const headX = 14.5;
    const headY = bodyCenterY - 10.5;
    const headRx = 16.5;
    const headRy = 14.2;

    // 1. Far-side paws behind body
    this.drawCatPaws(player, bodyCenterX, bodyCenterY, bodyRx, bodyRy, 'far');

    // 2. Plush curved calico cat tail
    this.drawCatTail(player, time, bodyCenterX - bodyRx + 4, bodyCenterY - 2);

    // 3. Plump cream torso with charcoal back & hip spots
    ctx.save();
    ctx.fillStyle = PALETTE.catCream;
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(bodyCenterX, bodyCenterY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Subtle warm belly shading
    ctx.fillStyle = PALETTE.catShade;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(
      bodyCenterX + 2,
      bodyCenterY + bodyRy * 0.55,
      bodyRx * 0.78,
      bodyRy * 0.42,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.globalAlpha = 1;

    // Calico back saddle spot & rump spot
    ctx.fillStyle = PALETTE.catSpot;
    ctx.beginPath();
    ctx.ellipse(
      bodyCenterX - 5,
      bodyCenterY - bodyRy * 0.45,
      11.5,
      8.5,
      -0.18,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bodyCenterX - bodyRx * 0.68, bodyCenterY + 2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(bodyCenterX, bodyCenterY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Near-side paws in front of body (with pink toe beans on jumps)
    this.drawCatPaws(player, bodyCenterX, bodyCenterY, bodyRx, bodyRy, 'near');

    // 5. Round kawaii cat head (short blunt profile—zero rodent snout!)
    const earBob = clamp(player.vy * 0.008, -2.5, 3.2) + (player.pose === 'run' ? strideSin * 1.1 : 0);

    // Back / Left Ear (charcoal calico ear—tall pointed cat ear!)
    ctx.fillStyle = PALETTE.catSpot;
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(headX - 11.5, headY - headRy * 0.45);
    ctx.lineTo(headX - 13.5, headY - headRy * 1.55 + earBob);
    ctx.lineTo(headX - 1.5, headY - headRy * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Far / Right Ear (cream with pink inner ear triangle—unmistakably feline!)
    ctx.fillStyle = PALETTE.catCream;
    ctx.beginPath();
    ctx.moveTo(headX + 2.5, headY - headRy * 0.86);
    ctx.lineTo(headX + 12.5, headY - headRy * 1.55 + earBob);
    ctx.lineTo(headX + 14.2, headY - headRy * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.catBlush;
    ctx.beginPath();
    ctx.moveTo(headX + 4.8, headY - headRy * 0.85);
    ctx.lineTo(headX + 11.2, headY - headRy * 1.28 + earBob);
    ctx.lineTo(headX + 12, headY - headRy * 0.56);
    ctx.closePath();
    ctx.fill();

    // Head base fill + clipped calico crown spot
    ctx.fillStyle = PALETTE.catCream;
    ctx.beginPath();
    ctx.ellipse(headX, headY, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(headX, headY, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = PALETTE.catSpot;
    ctx.beginPath();
    ctx.ellipse(headX - 9, headY - 9, 11.5, 9.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(headX, headY, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 6. Unmistakable 3/4 Cat Face (twin eyes, pink nose triangle, `:3` smile, blush, whiskers)
    this.drawCatFace(player, time, headX, headY);

    ctx.restore();
  }

  drawCatTail(player, time, baseX, baseY) {
    const { ctx } = this;
    const tailPhase = player.animTime * (player.grounded ? 11 : 13) + time * 0.3;
    const sway = Math.sin(tailPhase) * 4.5;
    const lift = clamp(-player.vy * 0.018, -7, 9);
    const tipX = baseX - 12 + sway;
    const tipY = baseY - 23 + lift;

    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(baseX - 11, baseY - 4, baseX - 17, tipY + 9, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.catSpot;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(baseX - 11, baseY - 4, baseX - 17, tipY + 9, tipX, tipY);
    ctx.stroke();
  }

  drawCatPaws(player, cx, cy, rx, ry, layer) {
    const { ctx } = this;
    const isFar = layer === 'far';
    ctx.fillStyle = isFar ? PALETTE.catShade : PALETTE.catCream;
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.3;

    const pawY = cy + ry;

    if (player.pose === 'jump') {
      const ox = isFar ? -3 : 3;
      const oy = isFar ? -2 : 1;
      // Hind leg stretched back
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.65 + ox, pawY - 1 + oy, 8, 4.4, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Front paw reaching forward
      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.68 + ox, pawY - 4 + oy, 7.6, 4.3, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (!isFar) {
        ctx.fillStyle = PALETTE.catToe;
        ctx.beginPath();
        ctx.arc(cx - rx * 0.72 + ox, pawY + oy, 1.8, 0, Math.PI * 2);
        ctx.arc(cx + rx * 0.74 + ox, pawY - 3 + oy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (player.pose === 'fall') {
      const wiggle = Math.sin(player.animTime * 22 + (isFar ? 2 : 0)) * 3;
      const sx = isFar ? -4 : 4;
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.38 + sx, pawY + wiggle, 5.8, 4.1, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.36 + sx, pawY - wiggle, 5.8, 4.1, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return;
    }

    const phase = player.animTime * 12 + (isFar ? Math.PI : 0);
    const amp = 8.5;
    const backStride = Math.sin(phase) * amp;
    const backLift = Math.max(0, Math.cos(phase)) * 4.5;
    const frontStride = Math.sin(phase + 1.05) * amp;
    const frontLift = Math.max(0, Math.cos(phase + 1.05)) * 4.5;

    ctx.beginPath();
    ctx.ellipse(
      cx - rx * 0.45 - backStride,
      pawY + 2 - backLift,
      6.4,
      4.2,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(
      cx + rx * 0.45 + frontStride,
      pawY + 2 - frontLift,
      6.4,
      4.2,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();
  }

  drawCatFace(player, time, headX, headY) {
    const { ctx } = this;
    const blinkCycle = time % 3.4;
    const isBlinking = blinkCycle > 3.24;

    const leftEyeX = headX - 0.5;
    const rightEyeX = headX + 9;
    const eyeY = headY - 1.5;

    // Soft coral cheek blushes
    ctx.fillStyle = PALETTE.catBlush;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.ellipse(headX - 5.5, headY + 4.4, 3.6, 2.1, 0, 0, Math.PI * 2);
    ctx.ellipse(headX + 12.2, headY + 4.0, 3.1, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Twin expressive eyes
    ctx.strokeStyle = PALETTE.catInk;
    ctx.fillStyle = PALETTE.catInk;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    if (player.eatFlashTimer > 0) {
      // Blissful `^ ^` snacking eyes
      ctx.beginPath();
      ctx.arc(leftEyeX, eyeY + 0.5, 2.8, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rightEyeX, eyeY + 0.5, 2.6, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.beginPath();
      ctx.moveTo(leftEyeX - 2.4, eyeY);
      ctx.lineTo(leftEyeX + 2.4, eyeY);
      ctx.moveTo(rightEyeX - 2.1, eyeY);
      ctx.lineTo(rightEyeX + 2.1, eyeY);
      ctx.stroke();
    } else {
      const rL = player.pose === 'fall' ? 3.2 : 2.8;
      const rR = player.pose === 'fall' ? 2.9 : 2.5;
      ctx.beginPath();
      ctx.arc(leftEyeX, eyeY, rL, 0, Math.PI * 2);
      ctx.arc(rightEyeX, eyeY, rR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.catCream;
      ctx.beginPath();
      ctx.arc(leftEyeX - 0.8, eyeY - 1.0, 1.0, 0, Math.PI * 2);
      ctx.arc(rightEyeX - 0.7, eyeY - 1.0, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny cute pink triangular cat nose
    ctx.fillStyle = PALETTE.catNose;
    ctx.beginPath();
    ctx.moveTo(headX + 3.2, headY + 1.2);
    ctx.lineTo(headX + 6.6, headY + 1.2);
    ctx.lineTo(headX + 4.9, headY + 3.3);
    ctx.closePath();
    ctx.fill();

    // Unmistakable `:3` cat mouth
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(headX + 3.0, headY + 4.2, 2.0, 0.05, Math.PI);
    ctx.arc(headX + 7.0, headY + 4.2, 2.0, 0, Math.PI - 0.05);
    ctx.stroke();

    // Delicate cat whiskers on both cheeks
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    // Right cheek whiskers
    ctx.moveTo(headX + 13.5, headY + 0.8);
    ctx.lineTo(headX + 21.5, headY - 0.4);
    ctx.moveTo(headX + 13.5, headY + 3.4);
    ctx.lineTo(headX + 21.5, headY + 4.4);
    // Left cheek whiskers
    ctx.moveTo(headX - 8.5, headY + 0.8);
    ctx.lineTo(headX - 15.5, headY - 0.4);
    ctx.moveTo(headX - 8.5, headY + 3.4);
    ctx.lineTo(headX - 15.5, headY + 4.4);
    ctx.stroke();
  }
}
