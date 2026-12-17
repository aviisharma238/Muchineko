import { describe, expect, it } from 'vitest';
import {
  FAIL_MESSAGES_EN,
  FAIL_MESSAGES_JP,
  pickFailMessage,
} from '../lib/game/i18n.js';
import { EndlessGenerator, STAGES } from '../lib/game/levels.js';
import {
  applyCollectibleToPlayer,
  canReachPlatform,
  createInitialPlayer,
  getCatMetrics,
  stepPlayerPhysics,
} from '../lib/game/physics.js';
import { createDefaultSave } from '../lib/game/storage.js';

describe('Muchineko cat food runner', () => {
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

  it('keeps every rooftop across all 5 stages reachable', () => {
    for (const stage of STAGES) {
      const mainPlatforms = stage.platforms.filter((p) => !p.id.includes('high'));
      for (let i = 0; i < mainPlatforms.length - 1; i++) {
        expect(
          canReachPlatform(mainPlatforms[i], mainPlatforms[i + 1], stage.speedScale),
          `${stage.id}: ${mainPlatforms[i].id} -> ${mainPlatforms[i + 1].id}`,
        ).toBe(true);
      }

      const highPlatforms = stage.platforms.filter((p) => p.id.includes('high'));
      for (const high of highPlatforms) {
        const predecessor = stage.platforms
          .filter((p) => p.x + p.width < high.x)
          .sort((a, b) => b.x - a.x)[0];
        expect(predecessor).toBeDefined();
        expect(canReachPlatform(predecessor, high, stage.speedScale)).toBe(true);
      }
    }
  });

  it('ensures endless generator primary rooftops stay reachable', () => {
    const gen = new EndlessGenerator();
    const { platforms, collectibles } = gen.createStarterPlatforms();
    gen.generateAhead(8000, platforms, collectibles);

    const primaryRoofs = platforms.filter((p) => !p.id.includes('high'));
    expect(primaryRoofs.length).toBeGreaterThan(10);

    for (let i = 0; i < primaryRoofs.length - 1; i++) {
      expect(canReachPlatform(primaryRoofs[i], primaryRoofs[i + 1], 1)).toBe(
        true,
      );
    }
  });
});
