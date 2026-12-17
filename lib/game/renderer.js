import { GAME_HEIGHT, PALETTE } from './constants.js';
import { clamp } from './physics.js';

const FAR_PATTERN = [
  { width: 110, height: 290, gap: 18, hasGrid: true },
  { width: 150, height: 370, gap: 26, hasStep: true },
  { width: 95, height: 245, gap: 20 },
  { width: 165, height: 420, gap: 32, hasDome: true, hasGrid: true },
  { width: 120, height: 315, gap: 22 },
  { width: 140, height: 350, gap: 28, hasGrid: true },
];

const MID_PATTERN = [
  { width: 135, height: 265, gap: 28, hasGrid: true },
  { width: 115, height: 340, gap: 36, hasSign: true },
  { width: 170, height: 290, gap: 26, hasDome: true, hasGrid: true },
  { width: 125, height: 230, gap: 30 },
  { width: 155, height: 365, gap: 32, hasGrid: true, hasStep: true },
];

export class GameRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  render(state) {
    const { ctx } = this;
    const width = state.logicalWidth;
    const height = GAME_HEIGHT;

    ctx.save();

    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = PALETTE.sand;
    ctx.beginPath();
    ctx.arc(width * 0.78, 125, 62, 0, Math.PI * 2);
    ctx.fill();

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

    for (const plat of state.platforms) {
      if (
        plat.x + plat.width < state.cameraX - 80 ||
        plat.x > state.cameraX + width + 80
      ) {
        continue;
      }
      this.drawPlatform(plat);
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

  drawPlatform(plat) {
    const { ctx } = this;
    const baseFill = plat.tint === 'slate' ? PALETTE.slate : PALETTE.ink;
    const windowFill = plat.tint === 'slate' ? PALETTE.midGrey : PALETTE.slate;

    ctx.fillStyle = baseFill;
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(plat.x, plat.y, plat.width, 10);
    ctx.fillStyle = PALETTE.midGrey;
    ctx.fillRect(plat.x, plat.y + 10, plat.width, 3);

    if (plat.hasRailing) {
      const railTop = plat.y - 18;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(plat.x + 8, railTop);
      ctx.lineTo(plat.x + plat.width - 8, railTop);
      ctx.stroke();

      const step = 28;
      for (let rx = plat.x + 14; rx <= plat.x + plat.width - 14; rx += step) {
        ctx.beginPath();
        ctx.moveTo(rx, railTop);
        ctx.lineTo(rx, plat.y);
        ctx.stroke();
      }
    }

    if (plat.hasWaterTower) {
      const tx = plat.x + plat.width - 96;
      const ty = plat.y;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx + 8, ty);
      ctx.lineTo(tx + 14, ty - 28);
      ctx.moveTo(tx + 44, ty);
      ctx.lineTo(tx + 38, ty - 28);
      ctx.stroke();

      ctx.fillStyle = PALETTE.midGrey;
      ctx.fillRect(tx + 8, ty - 68, 36, 40);
      ctx.strokeRect(tx + 8, ty - 68, 36, 40);

      ctx.fillStyle = PALETTE.slate;
      ctx.beginPath();
      ctx.moveTo(tx + 5, ty - 68);
      ctx.lineTo(tx + 26, ty - 84);
      ctx.lineTo(tx + 47, ty - 68);
      ctx.closePath();
      ctx.fill();
    }

    if (plat.hasSign && plat.height > 170) {
      const sw = 34;
      const sh = 122;
      const sx = plat.x + Math.min(plat.width - 54, 48);
      const sy = plat.y + 34;
      ctx.fillStyle = PALETTE.sand;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, sw, sh);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 17px "Zen Kaku Gothic New", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      (plat.signText || 'むちねこ').split('').forEach((ch, idx) => {
        ctx.fillText(ch, sx + sw / 2, sy + 22 + idx * 25);
      });
    }

    const cols = plat.windowCols ?? 3;
    const rows = plat.windowRows ?? 3;
    const startX = plat.x + (plat.hasSign ? 105 : 28);
    const availW = plat.x + plat.width - 24 - startX;
    if (availW > 55) {
      const colStep = Math.min(46, availW / cols);
      const winW = Math.min(24, colStep * 0.62);
      const winH = 20;
      ctx.fillStyle = windowFill;
      for (let r = 0; r < rows; r++) {
        const wy = plat.y + 32 + r * 36;
        if (wy + winH > GAME_HEIGHT - 10) break;
        for (let c = 0; c < cols; c++) {
          const wx = startX + c * colStep;
          if (wx + winW > plat.x + plat.width - 18) break;
          ctx.fillRect(wx, wy, winW, winH);
        }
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
        const ly = player.y - player.radiusY * 2.1 - 16 + fallPulse;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly - 18);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Springy feline bounding gait (gather -> push-off -> mini-hop)
    const gait = player.animTime * 11.5;
    const strideSin = Math.sin(gait);
    const runHop =
      player.pose === 'run' ? Math.max(0, Math.sin(gait - 0.55)) * 5 : 0;

    let spineStretchX = 1;
    let spineStretchY = 1;
    let backArch = 0;
    let hindOffsetX = 0;
    let hindOffsetY = 0;
    let hindAngle = 0;
    let frontNearX = 0;
    let frontNearY = 0;
    let frontNearAngle = 0;
    let frontFarX = 0;
    let frontFarY = 0;
    let frontFarAngle = 0;

    if (player.pose === 'run') {
      if (strideSin < 0) {
        // Gather phase (matches reference chubby tucked bound)
        const gather = -strideSin;
        spineStretchX = 1 - gather * 0.04;
        spineStretchY = 1 + gather * 0.03;
        backArch = gather * 2.2;
        hindOffsetX = gather * 2.5;
        frontNearX = -gather * 3.5;
        frontFarX = -gather * 2;
      } else {
        // Push-off extension phase
        const push = strideSin;
        spineStretchX = 1 + push * 0.06;
        spineStretchY = 1 - push * 0.035;
        backArch = -push * 1.4;
        hindOffsetX = -push * 6.5;
        hindOffsetY = -push * 1.5;
        hindAngle = push * 0.28;
        frontNearX = push * 7.5;
        frontNearY = -push * 2.5;
        frontNearAngle = -push * 0.26;
        frontFarX = Math.sin(gait - 0.65) * 6;
        frontFarY = -Math.max(0, Math.sin(gait - 0.65)) * 2.5;
        frontFarAngle = -Math.sin(gait - 0.65) * 0.22;
      }
    } else if (player.pose === 'jump') {
      spineStretchX = 1.07;
      spineStretchY = 0.94;
      backArch = -1.5;
      hindOffsetX = -7;
      hindOffsetY = 2;
      hindAngle = 0.42;
      frontNearX = 8;
      frontNearY = -3;
      frontNearAngle = -0.35;
      frontFarX = 5;
      frontFarY = -1;
      frontFarAngle = -0.25;
    } else {
      // Fall pose: cozy round puffball with rapid paddling paws
      const paddle = Math.sin(player.animTime * 24);
      spineStretchX = 0.96;
      spineStretchY = 1.04;
      backArch = 1.8;
      hindOffsetX = paddle * 2.5;
      hindOffsetY = 2;
      hindAngle = paddle * 0.2;
      frontNearX = 2 + paddle * 3.5;
      frontNearY = 1 - Math.abs(paddle) * 2;
      frontNearAngle = paddle * 0.3;
      frontFarX = 2 - paddle * 3.5;
      frontFarY = 1 - Math.abs(paddle) * 2;
      frontFarAngle = -paddle * 0.3;
    }

    if (player.grounded) {
      const shadowScale = 1 - runHop * 0.035;
      ctx.fillStyle = 'rgba(30, 24, 21, 0.14)';
      ctx.beginPath();
      ctx.ellipse(
        player.x,
        player.y + 1,
        29 * shadowScale * (2 - player.squashY) * 0.52,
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
    ctx.scale(
      player.squashX * spineStretchX * 1.06,
      player.squashY * spineStretchY * 1.06,
    );

    const bellyDrop = (player.bellyBounce ?? 0) * 0.45;
    const earBob = clamp(player.vy * 0.008, -2.5, 3.5) + (player.pose === 'run' ? strideSin * 1.2 : 0);

    // 1. Far ear peeking behind crown
    ctx.fillStyle = PALETTE.catSpot;
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(15, -35);
    ctx.quadraticCurveTo(18.5, -45.5 + earBob * 0.7, 22, -44 + earBob * 0.7);
    ctx.quadraticCurveTo(25, -40, 24, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Far front paw behind chest
    this.drawCatFrontPaw(
      11 + frontFarX,
      -5 + frontFarY + bellyDrop * 0.3,
      frontFarAngle,
      true,
    );

    // 3. Plush charcoal tail
    this.drawCatTail(player, time, backArch);

    // 4. Unified seamless chubby cream body & clipped markings
    ctx.save();
    this.defineCatBodyPath(backArch, bellyDrop);
    ctx.fillStyle = PALETTE.catCream;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Subtle warm underside shading
    ctx.fillStyle = PALETTE.catShade;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(0, 0 + bellyDrop, 35, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Charcoal saddle oval on back arch
    ctx.fillStyle = PALETTE.catSpot;
    ctx.beginPath();
    ctx.ellipse(-12.5, -31.5 - backArch, 13.5, 9.5, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Charcoal crown/head cap
    ctx.beginPath();
    ctx.ellipse(10.5, -32.5, 9.5, 8.8, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Unified body ink contour
    this.defineCatBodyPath(backArch, bellyDrop);
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.7;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // 5. Near charcoal ear seamlessly flowing out of head cap
    ctx.fillStyle = PALETTE.catSpot;
    ctx.beginPath();
    ctx.moveTo(6.5, -31.5);
    ctx.quadraticCurveTo(7.5, -45.5 + earBob, 12.2, -46 + earBob);
    ctx.quadraticCurveTo(17, -45.5 + earBob, 19, -34);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6.5, -31.5);
    ctx.quadraticCurveTo(7.5, -45.5 + earBob, 12.2, -46 + earBob);
    ctx.quadraticCurveTo(17, -45.5 + earBob, 19, -34);
    ctx.stroke();

    // 6. Signature near hind leg & haunch fold
    this.drawCatHindLeg(
      hindOffsetX,
      hindOffsetY + bellyDrop * 0.4,
      hindAngle,
    );

    // 7. Near front paw
    this.drawCatFrontPaw(
      4 + frontNearX,
      -5 + frontNearY + bellyDrop * 0.3,
      frontNearAngle,
      false,
    );

    // 8. Clean side-profile face (vertical eye, blush oval, tiny nose)
    this.drawCatFace(player, time, bellyDrop);

    ctx.restore();
  }

  defineCatBodyPath(arch, bellyDrop) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.moveTo(7, -31 - arch * 0.25);
    ctx.bezierCurveTo(2, -31, -4, -39 - arch, -14, -39 - arch);
    ctx.bezierCurveTo(-26, -39 - arch, -34, -29, -34, -17);
    ctx.bezierCurveTo(-34, -7, -26, -2 + bellyDrop, -16, -2 + bellyDrop);
    ctx.bezierCurveTo(-4, -1.5 + bellyDrop, 11, -3 + bellyDrop * 0.6, 22, -6.5);
    ctx.bezierCurveTo(30, -9.5, 33, -15.5, 33, -21);
    ctx.bezierCurveTo(33, -29, 27, -37, 17, -37);
    ctx.bezierCurveTo(11.5, -37, 9, -32.5, 7, -31 - arch * 0.25);
    ctx.closePath();
  }

  drawCatTail(player, time, arch) {
    const { ctx } = this;
    const tailPhase = player.animTime * (player.grounded ? 10.5 : 13) + time * 0.4;
    const swayX = Math.sin(tailPhase) * 3.5;
    const liftY = clamp(-player.vy * 0.015, -6, 8);

    const tipX = -39 + swayX;
    const tipY = -46 + liftY - arch * 0.4;

    ctx.fillStyle = PALETTE.catSpot;
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-27, -25);
    ctx.bezierCurveTo(-34, -29, -40, -37, tipX - 3, tipY + 1);
    ctx.bezierCurveTo(tipX - 4, tipY - 4, tipX + 4, tipY - 4, tipX + 3.5, tipY + 2);
    ctx.bezierCurveTo(-34, -36, -30, -29, -24, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  drawCatHindLeg(offsetX, offsetY, angle) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(-15 + offsetX, -11 + offsetY);
    ctx.rotate(angle);

    // Cream bridge filling thigh smoothly into body
    ctx.fillStyle = PALETTE.catCream;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.quadraticCurveTo(7, 3, 9, 8);
    ctx.quadraticCurveTo(7, 11.5, -4, 11.5);
    ctx.quadraticCurveTo(-9, 10.5, -9, 5);
    ctx.quadraticCurveTo(-8, -3, -4, -9);
    ctx.closePath();
    ctx.fill();

    // Subtle warm shadow on bottom edge of paw
    ctx.fillStyle = PALETTE.catShade;
    ctx.beginPath();
    ctx.ellipse(0, 9.2, 6.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer paw outline + signature inner haunch curve
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(5, -9);
    ctx.quadraticCurveTo(6.5, -1, 4.5, 5.5);
    ctx.quadraticCurveTo(9, 6.5, 8.5, 9.5);
    ctx.quadraticCurveTo(7.5, 11.5, -3.5, 11.2);
    ctx.quadraticCurveTo(-9, 10.8, -8.5, 5);
    ctx.stroke();

    // Two tiny vertical toe ticks on hind paw
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(2.5, 8.2);
    ctx.lineTo(2.5, 10.8);
    ctx.moveTo(5.2, 8.0);
    ctx.lineTo(5.2, 10.6);
    ctx.stroke();

    ctx.restore();
  }

  drawCatFrontPaw(x, y, angle, isFar) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = isFar ? PALETTE.catShade : PALETTE.catCream;
    ctx.strokeStyle = PALETTE.catInk;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.quadraticCurveTo(-6, 3, -1, 5.2);
    ctx.quadraticCurveTo(7, 6.2, 8.5, 2.2);
    ctx.quadraticCurveTo(9, -1.5, 3, -4.5);
    ctx.fill();

    // Stroke outer paw contour, leaving upper chest join open for near paw
    ctx.beginPath();
    if (isFar) {
      ctx.moveTo(-4, -4);
      ctx.quadraticCurveTo(-6, 3, -1, 5.2);
      ctx.quadraticCurveTo(7, 6.2, 8.5, 2.2);
      ctx.quadraticCurveTo(9, -1.5, 3, -4.5);
    } else {
      ctx.moveTo(-4, -3.5);
      ctx.quadraticCurveTo(-6, 3, -1, 5.2);
      ctx.quadraticCurveTo(7, 6.2, 8.5, 2.2);
      ctx.quadraticCurveTo(8.5, -1, 4.5, -3.5);
    }
    ctx.stroke();

    ctx.restore();
  }

  drawCatFace(player, time, bellyDrop) {
    const { ctx } = this;
    const eyeX = 24.5;
    const eyeY = -22.5 + bellyDrop * 0.25;
    const blinkCycle = time % 3.4;
    const isBlinking = blinkCycle > 3.24;

    // Prominent coral-peach blush oval
    ctx.fillStyle = PALETTE.catBlush;
    ctx.beginPath();
    ctx.ellipse(20, -17.5 + bellyDrop * 0.25, 4.3, 2.5, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Minimalist side-profile vertical oval eye
    ctx.strokeStyle = PALETTE.catInk;
    ctx.fillStyle = PALETTE.catInk;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';

    if (player.eatFlashTimer > 0) {
      // Joyful closed `^` crescent when snacking
      ctx.beginPath();
      ctx.arc(eyeX, eyeY + 1, 2.6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.beginPath();
      ctx.moveTo(eyeX - 2.2, eyeY);
      ctx.lineTo(eyeX + 2.2, eyeY);
      ctx.stroke();
    } else {
      const eyeRy = player.pose === 'fall' ? 3.4 : 2.9;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 2.1, eyeRy, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny crisp eye catchlight
      ctx.fillStyle = PALETTE.catCream;
      ctx.beginPath();
      ctx.arc(eyeX - 0.5, eyeY - 1.0, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny nose dot on front muzzle curve
    ctx.fillStyle = PALETTE.catInk;
    ctx.beginPath();
    ctx.arc(32.5, -20.5 + bellyDrop * 0.25, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
