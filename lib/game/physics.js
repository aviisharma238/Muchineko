import { CAT_PHYSICS } from './constants.js';

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function getCatMetrics() {
  const { speed, jumpVelocity, bounceVelocity, gravity, radiusX, radiusY } =
    CAT_PHYSICS;
  const maxJumpHeight = (jumpVelocity * jumpVelocity) / (2 * gravity);
  const maxFlatReach = speed * ((2 * Math.abs(jumpVelocity)) / gravity);
  const maxBounceHeight = (bounceVelocity * bounceVelocity) / (2 * gravity);

  return {
    speed,
    jumpVelocity,
    bounceVelocity,
    gravity,
    radiusX,
    radiusY,
    maxJumpHeight,
    maxFlatReach,
    maxBounceHeight,
  };
}

/**
 * Checks whether a jump from `from` rooftop edge to `to` rooftop left edge
 * is physically feasible at the given speed scale (accounting for worst-case moving bounds).
 */
export function canReachPlatform(from, to, speedScale = 1) {
  const metrics = getCatMetrics();
  const fromRight = from.isMoving && from.moveAxis === 'x'
    ? from.baseX - (from.moveAmp ?? 0) + from.width
    : from.x + from.width;
  const toLeft = to.isMoving && to.moveAxis === 'x'
    ? to.baseX + (to.moveAmp ?? 0)
    : to.x;

  const fromY = from.isMoving && from.moveAxis === 'y'
    ? from.baseY + (from.moveAmp ?? 0)
    : from.y;
  const toY = to.isMoving && to.moveAxis === 'y'
    ? to.baseY - (to.moveAmp ?? 0)
    : to.y;

  const horizontalGap = Math.max(0, toLeft - fromRight);
  if (horizontalGap === 0 && toY >= fromY) return true;

  const vx = metrics.speed * speedScale;
  const v0 = metrics.jumpVelocity;
  const gUp = metrics.gravity;
  const gDown = metrics.gravity * CAT_PHYSICS.fallGravityMultiplier;
  const deltaY = toY - fromY;

  const tApex = Math.abs(v0) / gUp;
  const apexRise = (v0 * v0) / (2 * gUp);

  if (-deltaY > apexRise - 4) return false;

  const dropFromApex = apexRise + deltaY;
  const tDown = Math.sqrt(Math.max(0, (2 * dropFromApex) / gDown));
  const totalAirTime = tApex + tDown;

  const reachX = vx * totalAirTime + 18;
  return reachX >= horizontalGap;
}

export function createInitialPlayer(startX, startY) {
  const metrics = getCatMetrics();
  return {
    x: startX,
    y: startY,
    vy: 0,
    vx: metrics.speed,
    pose: 'run',
    grounded: true,
    ridingPlatformId: null,
    coyoteTimer: CAT_PHYSICS.coyoteTime,
    jumpBufferTimer: 0,
    jumpHeld: false,
    animTime: 0,
    squashX: 1,
    squashY: 1,
    tilt: 0,
    bellyBounce: 0,
    eatFlashTimer: 0,
    radiusX: metrics.radiusX,
    radiusY: metrics.radiusY,
  };
}

export function stepPlatforms(platforms, simTime, dt = 0) {
  for (const p of platforms) {
    if (p.bounceTimer && p.bounceTimer > 0) {
      p.bounceTimer = Math.max(0, p.bounceTimer - dt);
    }
    if (!p.isMoving) continue;

    const prevX = p.x;
    const prevY = p.y;
    const offset = Math.sin(simTime * p.moveSpeed + p.movePhase) * p.moveAmp;
    if (p.moveAxis === 'x') {
      p.x = p.baseX + offset;
    } else {
      p.y = p.baseY + offset;
    }
    p.dx = p.x - prevX;
    p.dy = p.y - prevY;
  }
}

export function stepPlayerPhysics(player, platforms, dt, speedScale = 1) {
  const result = {
    jumped: false,
    landed: false,
    bounced: false,
  };

  const metrics = getCatMetrics();
  player.radiusX = metrics.radiusX;
  player.radiusY = metrics.radiusY;
  player.vx = metrics.speed * speedScale;

  // Carry player with moving platform before applying horizontal run
  if (player.grounded && player.ridingPlatformId) {
    const riding = platforms.find((p) => p.id === player.ridingPlatformId);
    if (riding && riding.isMoving) {
      player.x += riding.dx ?? 0;
      player.y += riding.dy ?? 0;
    }
  }

  player.coyoteTimer = player.grounded
    ? CAT_PHYSICS.coyoteTime
    : Math.max(0, player.coyoteTimer - dt);
  player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  player.eatFlashTimer = Math.max(0, player.eatFlashTimer - dt);

  const relax = Math.min(1, dt * 13);
  player.squashX = lerp(player.squashX, 1, relax);
  player.squashY = lerp(player.squashY, 1, relax);
  player.bellyBounce = lerp(player.bellyBounce, 0, Math.min(1, dt * 11));

  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = metrics.jumpVelocity;
    player.grounded = false;
    player.ridingPlatformId = null;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    player.squashX = 0.88;
    player.squashY = 1.13;
    player.bellyBounce = -2.5;
    result.jumped = true;
  }

  const prevX = player.x;
  const prevY = player.y;
  const wasGrounded = player.grounded;

  player.x += player.vx * dt;

  if (!player.grounded) {
    let g = metrics.gravity;
    if (player.vy > 0) {
      g *= CAT_PHYSICS.fallGravityMultiplier;
    } else if (!player.jumpHeld && player.vy < 0) {
      g *= CAT_PHYSICS.jumpCutMultiplier;
    }
    player.vy = Math.min(CAT_PHYSICS.maxFallSpeed, player.vy + g * dt);
    player.y += player.vy * dt;
  }

  const footHalf = metrics.radiusX * 0.6;
  let nowGrounded = false;
  let supportPlat = null;

  for (const p of platforms) {
    if (
      prevX + footHalf <= p.x + 6 &&
      player.x + footHalf > p.x &&
      player.y > p.y + 14 &&
      player.y - metrics.radiusY * 1.55 < p.y + p.height
    ) {
      player.x = p.x - footHalf;
      player.vx = 0;
      break;
    }
  }

  let bestSupportY = Infinity;
  for (const p of platforms) {
    const overlapsX =
      player.x + footHalf > p.x && player.x - footHalf < p.x + p.width;
    if (!overlapsX) continue;

    if (player.grounded) {
      if (Math.abs(prevY - p.y) <= 14 && p.y < bestSupportY) {
        bestSupportY = p.y;
        supportPlat = p;
        nowGrounded = true;
      }
    } else if (player.vy >= 0) {
      if (prevY <= p.y + 14 && player.y >= p.y && p.y < bestSupportY) {
        bestSupportY = p.y;
        supportPlat = p;
        nowGrounded = true;
      }
    }
  }

  if (nowGrounded && supportPlat) {
    player.y = bestSupportY;
    player.vy = 0;
    player.grounded = true;
    player.ridingPlatformId = supportPlat.id;

    // Check bouncy cafe awning launch
    if (supportPlat.bouncePad) {
      const padLeft = supportPlat.x + supportPlat.bouncePad.offsetX;
      const padRight = padLeft + supportPlat.bouncePad.width;
      if (player.x + footHalf * 0.45 >= padLeft && player.x - footHalf * 0.45 <= padRight) {
        player.vy = metrics.bounceVelocity;
        player.grounded = false;
        player.ridingPlatformId = null;
        player.coyoteTimer = 0;
        player.jumpBufferTimer = 0;
        player.jumpHeld = true;
        player.squashX = 0.78;
        player.squashY = 1.24;
        supportPlat.bounceTimer = 0.42;
        result.bounced = true;
      }
    }

    if (!result.bounced && !wasGrounded) {
      player.squashX = 1.17;
      player.squashY = 0.83;
      player.bellyBounce = 3.5;
      result.landed = true;
    }
  } else {
    player.grounded = false;
    player.ridingPlatformId = null;
  }

  player.animTime += dt * (player.grounded ? 1 + (player.vx / 365) * 0.35 : 1);

  if (player.grounded) {
    player.pose = 'run';
  } else if (player.vy < 55) {
    player.pose = 'jump';
  } else {
    player.pose = 'fall';
  }

  let targetTilt = 0;
  if (player.pose === 'jump') {
    targetTilt = clamp(player.vy / 1700, -0.28, 0.04);
  } else if (player.pose === 'fall') {
    targetTilt = clamp(player.vy / 2000, 0.04, 0.22);
  } else {
    targetTilt = -Math.sin(player.animTime * 11.5) * 0.045;
  }
  player.tilt = lerp(player.tilt, targetTilt, Math.min(1, dt * 16));

  return result;
}

export function collectTouchingItems(player, collectibles) {
  const centerX = player.x;
  const centerY = player.y - player.radiusY * 0.95;
  const hitRadius = Math.max(player.radiusX, player.radiusY) + 8;
  const picked = [];

  for (const item of collectibles) {
    if (item.collected) continue;
    const dx = item.x - centerX;
    const dy = item.y - centerY;
    const r = hitRadius + item.radius;
    if (dx * dx + dy * dy <= r * r) {
      item.collected = true;
      picked.push(item);
    }
  }

  return picked;
}

export function applyCollectibleToPlayer(player, item) {
  if (item.kind === 'kibble') {
    player.eatFlashTimer = 0.28;
    player.squashX = 1.07;
    player.squashY = 0.94;
  } else if (item.kind === 'can') {
    player.eatFlashTimer = 0.42;
    player.squashX = 1.12;
    player.squashY = 0.9;
  }
}
