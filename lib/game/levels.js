function kibbleArc(prefix, startX, endX, baseY, arcHeight, count) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = startX + (endX - startX) * t;
    const parabola = 4 * t * (1 - t);
    const y = baseY - parabola * arcHeight;
    items.push({
      id: `${prefix}_k_${i}`,
      kind: 'kibble',
      x,
      y,
      radius: 13,
      collected: false,
      bobOffset: i * 0.65,
    });
  }
  return items;
}

function kibbleLine(prefix, startX, y, spacing, count) {
  const items = [];
  for (let i = 0; i < count; i++) {
    items.push({
      id: `${prefix}_l_${i}`,
      kind: 'kibble',
      x: startX + i * spacing,
      y,
      radius: 13,
      collected: false,
      bobOffset: i * 0.55,
    });
  }
  return items;
}

function roof(id, x, y, width, options = {}) {
  return {
    id,
    x,
    y,
    width,
    height: 760 - y,
    hasRailing: options.hasRailing ?? width > 280,
    hasSign: options.hasSign ?? false,
    signText: options.signText ?? 'むちねこ',
    hasWaterTower: options.hasWaterTower ?? false,
    windowCols: options.windowCols ?? Math.max(2, Math.floor(width / 110)),
    windowRows: options.windowRows ?? 3,
    tint: options.tint ?? 'ink',
  };
}

function goalCan(id, x, roofY) {
  return {
    id,
    kind: 'goal_can',
    x,
    y: roofY - 26,
    radius: 26,
    collected: false,
    bobOffset: 0,
  };
}

function bonusCan(id, x, roofY) {
  return {
    id,
    kind: 'can',
    x,
    y: roofY - 24,
    radius: 22,
    collected: false,
    bobOffset: 1.2,
  };
}

const RAW_STAGES = [
  {
    id: 'stage-1',
    nameJp: '朝のもちもち通り',
    nameEn: 'Morning Rooftops',
    speedScale: 0.96,
    goalX: 3560,
    starThresholds: [600, 950, 1250],
    platforms: [
      roof('s1_p1', 0, 500, 620, { hasRailing: true, tint: 'ink' }),
      roof('s1_p2', 740, 480, 440, { hasSign: true, tint: 'slate' }),
      roof('s1_p3', 1310, 455, 420, { hasWaterTower: true, tint: 'ink' }),
      roof('s1_p4', 1860, 495, 520, { hasRailing: true, tint: 'slate' }),
      roof('s1_p5', 2510, 465, 420, { hasSign: true, tint: 'ink' }),
      roof('s1_p6', 3060, 445, 640, { hasRailing: true, tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleLine('s1_1', 350, 466, 56, 3),
      ...kibbleArc('s1_2', 610, 750, 435, 55, 4),
      ...kibbleArc('s1_3', 1170, 1320, 415, 52, 4),
      ...kibbleLine('s1_4', 1480, 420, 56, 3),
      ...kibbleArc('s1_5', 1735, 1875, 420, 48, 3),
      ...kibbleLine('s1_6', 2050, 460, 58, 4),
      bonusCan('s1_c1', 2310, 495),
      ...kibbleArc('s1_7', 2380, 2520, 430, 55, 4),
      ...kibbleArc('s1_8', 2920, 3070, 405, 55, 4),
      goalCan('s1_goal', 3560, 445),
    ],
  },
  {
    id: 'stage-2',
    nameJp: '商店街の看板',
    nameEn: 'Downtown Signs',
    speedScale: 1.0,
    goalX: 4050,
    starThresholds: [750, 1150, 1550],
    platforms: [
      roof('s2_p1', 0, 515, 560, { hasRailing: true, tint: 'ink' }),
      roof('s2_p2_low', 685, 525, 480, { tint: 'slate' }),
      roof('s2_p2_high', 740, 390, 340, { hasSign: true, tint: 'ink' }),
      roof('s2_p3', 1295, 490, 470, { hasWaterTower: true, tint: 'ink' }),
      roof('s2_p4', 1895, 445, 360, { tint: 'slate' }),
      roof('s2_p5', 2385, 510, 560, { hasRailing: true, tint: 'ink' }),
      roof('s2_p6_low', 3075, 505, 360, { tint: 'slate' }),
      roof('s2_p6_high', 3110, 385, 270, { hasSign: true, tint: 'ink' }),
      roof('s2_p7', 3565, 460, 620, { hasRailing: true, tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s2_1', 550, 695, 440, 68, 4),
      ...kibbleLine('s2_high1', 805, 355, 56, 4),
      bonusCan('s2_can1', 1020, 390),
      ...kibbleLine('s2_low1', 830, 492, 68, 2),
      ...kibbleArc('s2_2', 1170, 1310, 440, 58, 3),
      ...kibbleLine('s2_mid', 1500, 456, 62, 3),
      ...kibbleArc('s2_3', 1760, 1905, 410, 60, 4),
      ...kibbleLine('s2_4', 2520, 476, 62, 4),
      bonusCan('s2_can2', 2830, 510),
      ...kibbleArc('s2_5', 2945, 3085, 440, 62, 4),
      ...kibbleLine('s2_high2', 3165, 350, 58, 3),
      ...kibbleArc('s2_6', 3435, 3580, 410, 58, 3),
      goalCan('s2_goal', 4050, 460),
    ],
  },
  {
    id: 'stage-3',
    nameJp: '給水塔の空',
    nameEn: 'Water Tower Skyline',
    speedScale: 1.03,
    goalX: 4380,
    starThresholds: [850, 1250, 1650],
    platforms: [
      roof('s3_p1', 0, 520, 520, { hasRailing: true, tint: 'ink' }),
      roof('s3_p2', 660, 470, 350, { hasWaterTower: true, tint: 'slate' }),
      roof('s3_p3', 1165, 420, 360, { hasSign: true, tint: 'ink' }),
      roof('s3_p4', 1685, 505, 620, { hasRailing: true, tint: 'slate' }),
      roof('s3_p5', 2450, 465, 340, { tint: 'ink' }),
      roof('s3_p6', 2940, 420, 340, { hasWaterTower: true, tint: 'slate' }),
      roof('s3_p7', 3440, 490, 390, { tint: 'ink' }),
      roof('s3_p8', 3970, 455, 560, { hasRailing: true, tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s3_1', 515, 665, 435, 62, 4),
      ...kibbleArc('s3_2', 1005, 1170, 390, 58, 4),
      bonusCan('s3_can1', 1435, 420),
      ...kibbleLine('s3_3', 1820, 470, 62, 5),
      ...kibbleArc('s3_4', 2305, 2455, 425, 60, 3),
      ...kibbleArc('s3_5', 2785, 2945, 390, 60, 4),
      ...kibbleArc('s3_6', 3285, 3445, 395, 55, 3),
      bonusCan('s3_can2', 3670, 490),
      ...kibbleArc('s3_7', 3825, 3975, 415, 55, 4),
      goalCan('s3_goal', 4380, 455),
    ],
  },
  {
    id: 'stage-4',
    nameJp: 'バウハウス高層',
    nameEn: 'Bauhaus Heights',
    speedScale: 1.07,
    goalX: 4720,
    starThresholds: [950, 1400, 1850],
    platforms: [
      roof('s4_p1', 0, 505, 500, { hasRailing: true, tint: 'ink' }),
      roof('s4_p2', 640, 465, 300, { tint: 'slate' }),
      roof('s4_p3', 1085, 430, 300, { hasSign: true, tint: 'ink' }),
      roof('s4_p4_low', 1530, 520, 480, { hasRailing: true, tint: 'slate' }),
      roof('s4_p4_high', 1560, 390, 340, { hasWaterTower: true, tint: 'ink' }),
      roof('s4_p5', 2160, 480, 520, { hasRailing: true, tint: 'ink' }),
      roof('s4_p6', 2825, 445, 290, { tint: 'slate' }),
      roof('s4_p7', 3260, 415, 300, { hasSign: true, tint: 'ink' }),
      roof('s4_p8', 3715, 495, 430, { hasRailing: true, tint: 'slate' }),
      roof('s4_p9', 4285, 455, 580, { hasWaterTower: true, tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s4_1', 495, 645, 430, 58, 4),
      ...kibbleArc('s4_2', 935, 1090, 395, 55, 4),
      ...kibbleLine('s4_high', 1620, 355, 55, 4),
      bonusCan('s4_can1', 1840, 390),
      ...kibbleLine('s4_low', 1680, 486, 70, 3),
      ...kibbleLine('s4_3', 2310, 446, 62, 4),
      ...kibbleArc('s4_4', 2680, 2830, 415, 60, 4),
      ...kibbleArc('s4_5', 3115, 3265, 380, 58, 4),
      ...kibbleArc('s4_6', 3560, 3720, 395, 55, 3),
      bonusCan('s4_can2', 3970, 495),
      ...kibbleArc('s4_7', 4140, 4290, 420, 62, 4),
      goalCan('s4_goal', 4720, 455),
    ],
  },
  {
    id: 'stage-5',
    nameJp: '満腹の夕暮れ',
    nameEn: 'Sunset Feast Finale',
    speedScale: 1.1,
    goalX: 5220,
    starThresholds: [1100, 1650, 2200],
    platforms: [
      roof('s5_p1', 0, 510, 490, { hasRailing: true, tint: 'ink' }),
      roof('s5_p2', 635, 470, 290, { hasSign: true, tint: 'slate' }),
      roof('s5_p3', 1075, 435, 290, { tint: 'ink' }),
      roof('s5_p4', 1525, 515, 560, { hasRailing: true, tint: 'slate' }),
      roof('s5_p5_low', 2235, 505, 420, { tint: 'slate' }),
      roof('s5_p5_high', 2265, 380, 310, { hasWaterTower: true, tint: 'ink' }),
      roof('s5_p6', 2810, 465, 330, { hasSign: true, tint: 'ink' }),
      roof('s5_p7', 3295, 430, 300, { tint: 'slate' }),
      roof('s5_p8', 3755, 500, 520, { hasRailing: true, tint: 'ink' }),
      roof('s5_p9', 4425, 465, 290, { tint: 'slate' }),
      roof('s5_p10', 4865, 435, 520, { hasRailing: true, hasSign: true, tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s5_1', 485, 640, 435, 62, 4),
      ...kibbleArc('s5_2', 920, 1080, 400, 58, 4),
      bonusCan('s5_can1', 1290, 435),
      ...kibbleLine('s5_3', 1680, 480, 62, 5),
      ...kibbleLine('s5_high', 2315, 345, 55, 4),
      bonusCan('s5_can2', 2525, 380),
      ...kibbleArc('s5_4', 2660, 2815, 425, 60, 3),
      ...kibbleArc('s5_5', 3135, 3300, 395, 58, 4),
      ...kibbleLine('s5_6', 3910, 466, 62, 4),
      ...kibbleArc('s5_7', 4275, 4430, 430, 60, 4),
      ...kibbleArc('s5_8', 4715, 4870, 395, 60, 4),
      goalCan('s5_goal', 5220, 435),
    ],
  },
];

export const STAGES = RAW_STAGES.map((stage, index) => ({
  ...stage,
  index,
}));

export function cloneStage(stageIndex) {
  const source = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  return {
    ...source,
    platforms: source.platforms.map((p) => ({ ...p })),
    collectibles: source.collectibles.map((c) => ({ ...c })),
  };
}

export class EndlessGenerator {
  constructor() {
    this.reset();
  }

  rand() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  reset(seed = 1337) {
    this.seed = seed;
    this.chunkCounter = 0;
    this.lastY = 500;
    this.nextX = 0;
  }

  createStarterPlatforms() {
    this.reset(Date.now() % 100000);
    const starter = roof('endless_start', 0, 500, 660, {
      hasRailing: true,
      hasSign: true,
      tint: 'ink',
    });
    this.nextX = 660;
    this.lastY = 500;
    const items = kibbleLine('endless_start', 360, 465, 58, 3);
    return { platforms: [starter], collectibles: items };
  }

  generateAhead(targetMaxX, platforms, collectibles) {
    while (this.nextX < targetMaxX) {
      this.chunkCounter++;
      const difficulty = Math.min(1, this.chunkCounter / 28);

      const gap = Math.round(115 + this.rand() * (45 + difficulty * 28));
      const deltaY = Math.round((this.rand() - 0.5) * 68);
      const nextY = Math.max(405, Math.min(545, this.lastY + deltaY));
      const width = Math.round(280 + this.rand() * (240 - difficulty * 60));

      const x = this.nextX + gap;
      const plat = roof(`endless_p_${this.chunkCounter}`, x, nextY, width, {
        hasRailing: this.rand() > 0.45,
        hasSign: this.rand() > 0.72,
        hasWaterTower: this.rand() > 0.76,
        tint: this.chunkCounter % 2 === 0 ? 'ink' : 'slate',
      });
      platforms.push(plat);

      if (this.rand() > 0.2) {
        const arcCount = this.rand() > 0.5 ? 4 : 3;
        const midBaseY = Math.min(this.lastY, nextY) - 42;
        collectibles.push(
          ...kibbleArc(
            `endless_arc_${this.chunkCounter}`,
            this.nextX - 5,
            x + 12,
            midBaseY,
            52,
            arcCount,
          ),
        );
      }

      if (this.chunkCounter % 5 === 0) {
        const highY = Math.max(350, nextY - 118);
        const highPlat = roof(
          `endless_high_${this.chunkCounter}`,
          x + 35,
          highY,
          Math.max(210, width - 80),
          { hasSign: true, tint: 'ink' },
        );
        platforms.push(highPlat);
        collectibles.push(
          ...kibbleLine(
            `endless_high_k_${this.chunkCounter}`,
            highPlat.x + 35,
            highY - 34,
            52,
            3,
          ),
        );
        if (this.chunkCounter % 10 === 0) {
          collectibles.push(
            bonusCan(
              `endless_can_${this.chunkCounter}`,
              highPlat.x + highPlat.width - 42,
              highY,
            ),
          );
        }
      } else if (width > 380 && this.rand() > 0.45) {
        collectibles.push(
          ...kibbleLine(
            `endless_line_${this.chunkCounter}`,
            x + 90,
            nextY - 34,
            58,
            3,
          ),
        );
      }

      this.nextX = x + width;
      this.lastY = nextY;
    }
  }
}
