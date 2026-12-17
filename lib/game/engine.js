import {
  CAT_PHYSICS,
  FALL_OUT_Y,
  FIXED_DT,
  GAME_HEIGHT,
  PALETTE,
  SCORE_CONFIG,
} from './constants.js';
import {
  cloneStage,
  EndlessGenerator,
  getDistrictForMeters,
  STAGES,
} from './levels.js';
import {
  applyCollectibleToPlayer,
  clamp,
  collectTouchingItems,
  createInitialPlayer,
  stepPlatforms,
  stepPlayerPhysics,
} from './physics.js';
import { GameRenderer } from './renderer.js';

export class GameEngine {
  constructor(canvas, sound, callbacks) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }

    this.canvas = canvas;
    this.ctx = ctx;
    this.renderer = new GameRenderer(ctx);
    this.sound = sound;
    this.callbacks = callbacks;

    this.logicalWidth = 1280;
    this.dpr = 1;
    this.rafId = 0;
    this.lastTimestamp = 0;
    this.accumulator = 0;
    this.elapsedTime = 0;
    this.hudThrottle = 0;

    this.phase = 'title';
    this.mode = 'stage';
    this.stageIndex = 0;
    this.currentStage = cloneStage(0);
    this.endlessGen = new EndlessGenerator();

    this.player = createInitialPlayer(140, 500);
    this.platforms = [];
    this.collectibles = [];
    this.particles = [];
    this.cameraX = 0;

    this.comboCount = 0;
    this.comboTimer = 0;
    this.simTime = 0;
    this.nextMilestone = 250;
    this.lastDistrictId = 'cafe';
    this.milestoneText = '';
    this.milestoneTimer = 0;

    this.stats = {
      mode: 'stage',
      stageIndex: 0,
      kibbleCount: 0,
      cansCollected: 0,
      score: 0,
      distanceMeters: 0,
      elapsedSeconds: 0,
      starsEarned: 0,
    };

    this.resize();
    this.loadPreviewBackdrop();
  }

  loadPreviewBackdrop() {
    const preview = cloneStage(1);
    this.platforms = preview.platforms;
    this.collectibles = preview.collectibles;
    this.player = createInitialPlayer(220, preview.platforms[0].y);
    this.player.pose = 'run';
    this.cameraX = 80;
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const cssWidth = Math.max(320, rect?.width ?? window.innerWidth);
    const cssHeight = Math.max(320, rect?.height ?? window.innerHeight);

    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const aspect = cssWidth / cssHeight;
    this.logicalWidth = Math.max(760, Math.round(GAME_HEIGHT * aspect));

    this.canvas.width = Math.round(cssWidth * this.dpr);
    this.canvas.height = Math.round(cssHeight * this.dpr);
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTimestamp = performance.now();
    const tick = (now) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      this.update(rawDt);
      this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  startStage(stageIndex) {
    this.mode = 'stage';
    this.stageIndex = clamp(stageIndex, 0, STAGES.length - 1);
    this.currentStage = cloneStage(this.stageIndex);
    this.platforms = this.currentStage.platforms;
    this.collectibles = this.currentStage.collectibles;
    this.particles = [];
    this.accumulator = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.simTime = 0;
    this.milestoneText = '';
    this.milestoneTimer = 0;

    const firstRoof = this.platforms[0];
    this.player = createInitialPlayer(140, firstRoof.y);
    this.cameraX = Math.max(0, this.player.x - this.logicalWidth * 0.27);

    this.stats = {
      mode: 'stage',
      stageIndex: this.stageIndex,
      kibbleCount: 0,
      cansCollected: 0,
      score: 0,
      distanceMeters: 0,
      elapsedSeconds: 0,
      starsEarned: 0,
    };

    this.setPhase('playing');
  }

  startEndless() {
    this.mode = 'endless';
    const starter = this.endlessGen.createStarterPlatforms();
    this.platforms = starter.platforms;
    this.collectibles = starter.collectibles;
    this.endlessGen.generateAhead(2800, this.platforms, this.collectibles);
    this.particles = [];
    this.accumulator = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.simTime = 0;
    this.nextMilestone = 250;
    this.lastDistrictId = 'cafe';
    this.milestoneText = '';
    this.milestoneTimer = 0;

    this.player = createInitialPlayer(140, 500);
    this.cameraX = 0;

    this.stats = {
      mode: 'endless',
      stageIndex: 0,
      kibbleCount: 0,
      cansCollected: 0,
      score: 0,
      distanceMeters: 0,
      elapsedSeconds: 0,
      starsEarned: 0,
    };

    this.setPhase('playing');
  }

  restartRun() {
    if (this.mode === 'stage') {
      this.startStage(this.stageIndex);
    } else {
      this.startEndless();
    }
  }

  returnToTitle() {
    this.loadPreviewBackdrop();
    this.setPhase('title');
  }

  togglePause() {
    if (this.phase === 'playing') {
      this.setPhase('paused');
    } else if (this.phase === 'paused') {
      this.setPhase('playing');
    }
  }

  pressJump() {
    if (this.phase !== 'playing') return;
    this.player.jumpBufferTimer = CAT_PHYSICS.jumpBufferTime;
    this.player.jumpHeld = true;
  }

  releaseJump() {
    this.player.jumpHeld = false;
  }

  getPhase() {
    return this.phase;
  }

  setPhase(phase) {
    this.phase = phase;
    this.emitHud();
    this.callbacks.onPhaseChange(phase, { ...this.stats });
  }

  update(rawDt) {
    this.elapsedTime += rawDt;

    if (this.phase === 'title') {
      this.cameraX = 110 + Math.sin(this.elapsedTime * 0.4) * 55;
      this.player.animTime += rawDt;

      const cycle = this.elapsedTime % 3.4;
      const baseRoofY = 515;
      if (cycle < 1.0) {
        this.player.y = baseRoofY;
        this.player.vy = 0;
        this.player.grounded = true;
        this.player.pose = 'sit';
        this.player.tilt = 0;
      } else if (cycle < 2.4) {
        this.player.y = baseRoofY;
        this.player.vy = 0;
        this.player.grounded = true;
        this.player.pose = 'run';
        this.player.tilt = -Math.sin(this.player.animTime * 11) * 0.03;
      } else {
        const t = (cycle - 2.4) / 1.0;
        const arc = 4 * t * (1 - t);
        this.player.y = baseRoofY - arc * 105;
        this.player.vy = (t - 0.5) * 700;
        this.player.grounded = false;
        this.player.pose = t < 0.55 ? 'jump' : 'fall';
        this.player.tilt = t < 0.55 ? -0.18 * (1 - t) : 0.14 * (t - 0.5);
      }
      return;
    }

    if (this.phase !== 'playing') {
      return;
    }

    this.accumulator += rawDt;
    while (this.accumulator >= FIXED_DT) {
      this.stepSimulation(FIXED_DT);
      this.accumulator -= FIXED_DT;
      if (this.phase !== 'playing') break;
    }

    this.hudThrottle += rawDt;
    if (this.hudThrottle >= 0.05) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  }

  stepSimulation(dt) {
    this.simTime += dt;
    const speedScale =
      this.mode === 'stage'
        ? this.currentStage.speedScale
        : 1 + Math.min(0.28, this.stats.distanceMeters / 3200);

    stepPlatforms(this.platforms, this.simTime, dt);

    const stepResult = stepPlayerPhysics(
      this.player,
      this.platforms,
      dt,
      speedScale,
    );

    if (stepResult.bounced) {
      this.sound.playBounce();
      this.spawnSparkles(this.player.x, this.player.y, 10, PALETTE.awningStripe);
    } else if (stepResult.jumped) {
      this.sound.playJump();
      this.spawnDust(this.player.x - 10, this.player.y, 5, 1);
    }

    if (stepResult.landed) {
      this.sound.playLand();
      this.spawnDust(this.player.x, this.player.y, 5, 1.1);
    }

    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) {
        this.comboCount = 0;
      }
    }
    if (this.milestoneTimer > 0) {
      this.milestoneTimer = Math.max(0, this.milestoneTimer - dt);
      if (this.milestoneTimer === 0) {
        this.milestoneText = '';
      }
    }

    const picked = collectTouchingItems(this.player, this.collectibles);
    for (const item of picked) {
      if (item.kind === 'goal_can') {
        this.stats.cansCollected += 1;
        this.stats.score += SCORE_CONFIG.stageClearBase;
        this.stats.starsEarned = this.computeStars(this.stats.score);
        this.spawnSparkles(item.x, item.y, 18, PALETTE.ink);
        this.sound.playStageClear();
        this.setPhase('stage_clear');
        return;
      }

      applyCollectibleToPlayer(this.player, item);
      if (item.kind === 'kibble') {
        this.comboCount = Math.min(12, this.comboCount + 1);
        this.comboTimer = 1.45;
        const mult = this.comboCount >= 6 ? 2 : 1;
        this.stats.kibbleCount += 1;
        this.stats.score += SCORE_CONFIG.kibblePoints * mult;
        this.spawnCrumbs(item.x, item.y, 6);
        this.sound.playKibble();
      } else if (item.kind === 'can') {
        this.stats.cansCollected += 1;
        this.stats.score += SCORE_CONFIG.canPoints;
        this.spawnSparkles(item.x, item.y, 12, PALETTE.ink);
        this.sound.playCan();
      }
    }

    this.stats.elapsedSeconds += dt;
    const meters = Math.max(0, Math.floor((this.player.x - 140) / 20));
    if (meters > this.stats.distanceMeters) {
      if (this.mode === 'endless') {
        this.stats.score += (meters - this.stats.distanceMeters) * 4;
        const district = getDistrictForMeters(meters);
        if (district.id !== this.lastDistrictId) {
          this.lastDistrictId = district.id;
          this.milestoneText = district.nameEn.toUpperCase();
          this.milestoneTimer = 2.4;
        }
        if (meters >= this.nextMilestone) {
          this.stats.score += SCORE_CONFIG.milestonePoints;
          this.milestoneText = `${this.nextMilestone}m! +${SCORE_CONFIG.milestonePoints}`;
          this.milestoneTimer = 2.0;
          this.nextMilestone += 250;
          this.spawnSparkles(this.player.x, this.player.y - 36, 14, PALETTE.ink);
          this.sound.playCan();
        }
      }
      this.stats.distanceMeters = meters;
    }

    const targetCamX = Math.max(0, this.player.x - this.logicalWidth * 0.27);
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 12);

    if (this.mode === 'endless') {
      this.endlessGen.generateAhead(
        this.cameraX + this.logicalWidth + 1600,
        this.platforms,
        this.collectibles,
      );
      const cullX = this.cameraX - 600;
      this.platforms = this.platforms.filter((p) => p.x + p.width > cullX);
      this.collectibles = this.collectibles.filter((c) => c.x > cullX);
    }

    this.updateParticles(dt);

    if (this.player.y > FALL_OUT_Y) {
      this.sound.playFall();
      this.setPhase('game_over');
    }
  }

  computeStars(score) {
    const [s1, s2, s3] = this.currentStage.starThresholds;
    if (score >= s3) return 3;
    if (score >= s2) return 2;
    if (score >= s1) return 1;
    return 1;
  }

  spawnDust(x, y, count, spread) {
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y - 2,
        vx: dir * (25 + Math.random() * 55) * spread,
        vy: -(18 + Math.random() * 48) * spread,
        radius: 3 + Math.random() * 3.5,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
        color: PALETTE.taupe,
        kind: 'dust',
      });
    }
  }

  spawnCrumbs(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 75;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        radius: 2.5 + Math.random() * 2,
        life: 0.38,
        maxLife: 0.38,
        color: PALETTE.kibbleFill,
        kind: 'crumb',
      });
    }
  }

  spawnSparkles(x, y, count, primaryColor = PALETTE.ink) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const spd = 60 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 20,
        radius: 3.2 + Math.random() * 2.5,
        life: 0.55,
        maxLife: 0.55,
        color: i % 2 === 0 ? primaryColor : PALETTE.taupe,
        kind: 'sparkle',
      });
    }
  }

  updateParticles(dt) {
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }

  draw() {
    const scaleX = this.canvas.width / this.logicalWidth;
    const scaleY = this.canvas.height / GAME_HEIGHT;
    const duskFactor =
      this.mode === 'endless'
        ? clamp((this.stats.distanceMeters - 150) / 850, 0, 1)
        : 0;

    this.ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    this.renderer.render({
      cameraX: this.cameraX,
      time: this.elapsedTime,
      logicalWidth: this.logicalWidth,
      duskFactor,
      player: this.player,
      platforms: this.platforms,
      collectibles: this.collectibles,
      particles: this.particles,
    });
  }

  emitHud() {
    const progressRatio =
      this.mode === 'stage'
        ? clamp((this.player.x - 140) / (this.currentStage.goalX - 140), 0, 1)
        : 0;

    this.callbacks.onHudUpdate({
      phase: this.phase,
      mode: this.mode,
      stageIndex: this.stageIndex,
      stageCount: STAGES.length,
      kibbleCount: this.stats.kibbleCount,
      cansCollected: this.stats.cansCollected,
      score: this.stats.score,
      distanceMeters: this.stats.distanceMeters,
      district: getDistrictForMeters(this.stats.distanceMeters),
      progressRatio,
      comboCount: this.comboCount,
      milestoneText: this.milestoneText,
      stats: { ...this.stats },
    });
  }
}
