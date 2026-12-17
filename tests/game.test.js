import { describe, expect, it } from 'vitest';
import { CAT_PHYSICS } from '../lib/game/constants.js';
import {
  FAIL_MESSAGES_EN,
  FAIL_MESSAGES_JP,
  pickFailMessage,
} from '../lib/game/i18n.js';
import {
  sanitizePlayerName,
  validateLeaderboardEntry,
} from '../lib/game/leaderboard.js';
import {
  EndlessGenerator,
  getDistrictForMeters,
  STAGES,
} from '../lib/game/levels.js';
import {
  applyCollectibleToPlayer,
  canReachPlatform,
  createInitialPlayer,
  getCatMetrics,
  stepPlatforms,
  stepPlayerPhysics,
} from '../lib/game/physics.js';
import { createDefaultSave } from '../lib/game/storage.js';

describe('Muchineko production & endless suite', () => {
  it('defaults language to English and rotates non-repeating joyful fail messages', () => {
    expect(createDefaultSave().language).toBe('en');
    expect(FAIL_MESSAGES_EN.length).toBeGreaterThanOrEqual(6);
    expect(FAIL_MESSAGES_JP.length).toBeGreaterThanOrEqual(6);

    for (const lang of ['en', 'jp']) {
      let lastIdx = -1;
      for (let i = 0; i < 20; i++) {
        const picked = pickFailMessage(lang, lastIdx);
        expect(picked.index).not.toBe(lastIdx);
        expect(picked.title.length).toBeGreaterThan(0);
        expect(picked.sub.length).toBeGreaterThan(0);
        lastIdx = picked.index;
      }
    }
  });

  it('keeps jump ability and running speed completely unchanged when eating cat food', () => {
    const cleanCat = createInitialPlayer(140, 500);
    const fedCat = createInitialPlayer(140, 500);
    const beforeMetrics = getCatMetrics();

    for (let i = 0; i < 25; i++) {
      applyCollectibleToPlayer(fedCat, {
        id: `k_${i}`,
        kind: i % 5 === 0 ? 'can' : 'kibble',
        x: 150,
        y: 470,
        radius: 13,
        collected: false,
        bobOffset: 0,
      });
    }

    const floor = [{ id: 'f', x: 0, y: 500, width: 1200, height: 260 }];
    cleanCat.jumpBufferTimer = 0.1;
    cleanCat.jumpHeld = true;
    fedCat.jumpBufferTimer = 0.1;
    fedCat.jumpHeld = true;

    const cleanRes = stepPlayerPhysics(cleanCat, floor, 1 / 60, 1);
    const fedRes = stepPlayerPhysics(fedCat, floor, 1 / 60, 1);

    expect(cleanRes.jumped).toBe(true);
    expect(fedRes.jumped).toBe(true);
    expect(fedCat.vy).toBe(cleanCat.vy);
    expect(fedCat.vx).toBe(beforeMetrics.speed);
    expect(fedCat.eatFlashTimer).toBeGreaterThan(0);
  });

  it('launches cat high from bouncy cafe awnings and carries cat smoothly on moving gondolas', () => {
    const awningRoof = [
      {
        id: 'cafe_1',
        x: 0,
        y: 500,
        width: 500,
        height: 260,
        bouncePad: { offsetX: 140, width: 80 },
        bounceTimer: 0,
      },
    ];
    const cat = createInitialPlayer(160, 500);
    const bounceRes = stepPlayerPhysics(cat, awningRoof, 1 / 60, 1);

    expect(bounceRes.bounced).toBe(true);
    expect(cat.vy).toBe(CAT_PHYSICS.bounceVelocity);
    expect(cat.grounded).toBe(false);
    expect(awningRoof[0].bounceTimer).toBeGreaterThan(0);

    // Moving gondola vertical carry
    const gondolaPlat = [
      {
        id: 'gond_1',
        x: 100,
        y: 450,
        baseX: 100,
        baseY: 450,
        dx: 0,
        dy: 0,
        width: 300,
        height: 22,
        isMoving: true,
        moveAxis: 'y',
        moveAmp: 40,
        moveSpeed: 2,
        movePhase: 0,
      },
    ];
    const rider = createInitialPlayer(160, 450);
    rider.ridingPlatformId = 'gond_1';

    stepPlatforms(gondolaPlat, 0.25, 1 / 60);
    const expectedY = gondolaPlat[0].y;
    stepPlayerPhysics(rider, gondolaPlat, 1 / 60, 1);

    expect(rider.grounded).toBe(true);
    expect(rider.y).toBeCloseTo(expectedY, 3);
  });

  it('has 10 handcrafted stages with reachable rooftops and non-blocking skybridges', () => {
    expect(STAGES).toHaveLength(10);

    for (const stage of STAGES) {
      const mainPlatforms = stage.platforms.filter((p) => !p.isSkybridge);
      for (let i = 0; i < mainPlatforms.length - 1; i++) {
        expect(
          canReachPlatform(mainPlatforms[i], mainPlatforms[i + 1], stage.speedScale),
          `${stage.id}: ${mainPlatforms[i].id} -> ${mainPlatforms[i + 1].id}`,
        ).toBe(true);
      }

      const skybridges = stage.platforms.filter((p) => p.isSkybridge);
      for (const bridge of skybridges) {
        expect(bridge.height).toBe(24);
        const predecessor = stage.platforms
          .filter((p) => p.x + p.width < bridge.x)
          .sort((a, b) => b.x - a.x)[0];
        expect(predecessor).toBeDefined();
        expect(canReachPlatform(predecessor, bridge, stage.speedScale)).toBe(true);
      }
    }
  });

  it('generates diverse non-repeating Endless buildings, bounce awnings, skybridges, gondolas, and districts', () => {
    expect(getDistrictForMeters(100).id).toBe('cafe');
    expect(getDistrictForMeters(350).id).toBe('skybridge');
    expect(getDistrictForMeters(650).id).toBe('industrial');
    expect(getDistrictForMeters(950).id).toBe('midnight');

    const gen = new EndlessGenerator();
    const { platforms, collectibles } = gen.createStarterPlatforms();
    gen.generateAhead(22000, platforms, collectibles);

    const primaryPath = platforms.filter((p) => !p.isSkybridge);
    const bridges = platforms.filter((p) => p.isSkybridge);
    const gondolas = platforms.filter((p) => p.isMoving);
    const awnings = platforms.filter((p) => p.bouncePad);
    const styles = new Set(primaryPath.map((p) => p.archStyle));

    expect(primaryPath.length).toBeGreaterThan(30);
    expect(bridges.length).toBeGreaterThan(1);
    expect(gondolas.length).toBeGreaterThan(0);
    expect(awnings.length).toBeGreaterThan(1);
    expect(styles.size).toBeGreaterThanOrEqual(6);

    for (let i = 0; i < primaryPath.length - 1; i++) {
      expect(
        canReachPlatform(primaryPath[i], primaryPath[i + 1], 1),
        `${primaryPath[i].id} -> ${primaryPath[i + 1].id}`,
      ).toBe(true);
    }
  });

  it('sanitizes and validates leaderboard submissions safely', () => {
    const cleaned = sanitizePlayerName(' <Neko>  ');
    expect(cleaned).toBe('Neko');
    expect(sanitizePlayerName('ABCDEFGHIJKLMNOPQRSTUVWXYZ').length).toBe(16);
    expect(sanitizePlayerName('   ')).toBe('Mochi');

    const ok = validateLeaderboardEntry({
      board: 'endless',
      name: '  Tama  ',
      score: 1850,
      kibble: 24,
      distance: 320,
    });
    expect(ok.valid).toBe(true);
    expect(ok.entry.name).toBe('Tama');
    expect(ok.entry.distance).toBe(320);

    expect(validateLeaderboardEntry({ board: 'invalid', score: 100 }).valid).toBe(false);
    expect(validateLeaderboardEntry({ board: 'endless', score: -5 }).valid).toBe(false);
    expect(validateLeaderboardEntry({ board: 'endless', score: 9999999 }).valid).toBe(false);
  });
});
