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
    isSkybridge: false,
    archStyle: options.archStyle ?? 'classic',
    hasRailing: options.hasRailing ?? width > 280,
    hasSign: options.hasSign ?? false,
    signText: options.signText ?? 'むちねこ',
    hasWaterTower: options.hasWaterTower ?? false,
    windowCols: options.windowCols ?? Math.max(2, Math.floor(width / 100)),
    windowRows: options.windowRows ?? 3,
    tint: options.tint ?? 'ink',
  };
}

function skybridge(id, x, y, width, supportBottomY, options = {}) {
  return {
    id,
    x,
    y,
    width,
    height: 24,
    isSkybridge: true,
    supportBottomY,
    archStyle: 'skybridge',
    hasRailing: options.hasRailing ?? true,
    hasSign: options.hasSign ?? false,
    signText: options.signText ?? 'SKYBRIDGE',
    hasWaterTower: false,
    tint: 'ink',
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
      roof('s1_p1', 0, 500, 620, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s1_p2', 740, 480, 440, { hasSign: true, archStyle: 'billboard', signText: 'むちねこ', tint: 'slate' }),
      roof('s1_p3', 1310, 455, 420, { hasWaterTower: true, archStyle: 'tower', tint: 'ink' }),
      roof('s1_p4', 1860, 495, 520, { hasRailing: true, archStyle: 'penthouse', tint: 'slate' }),
      roof('s1_p5', 2510, 465, 420, { hasSign: true, archStyle: 'classic', tint: 'ink' }),
      roof('s1_p6', 3060, 445, 640, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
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
      roof('s2_p1', 0, 515, 560, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s2_p2_low', 685, 525, 480, { archStyle: 'billboard', signText: 'KIBBLE', tint: 'slate' }),
      skybridge('s2_p2_high', 740, 390, 340, 525, { hasSign: true, signText: 'CAT WALK' }),
      roof('s2_p3', 1295, 490, 470, { hasWaterTower: true, archStyle: 'tower', tint: 'ink' }),
      roof('s2_p4', 1895, 445, 360, { archStyle: 'penthouse', tint: 'slate' }),
      roof('s2_p5', 2385, 510, 560, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s2_p6_low', 3075, 505, 360, { archStyle: 'classic', tint: 'slate' }),
      skybridge('s2_p6_high', 3110, 385, 270, 505, { hasSign: true, signText: 'むちねこ' }),
      roof('s2_p7', 3565, 460, 620, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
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
      roof('s3_p1', 0, 520, 520, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s3_p2', 660, 470, 350, { hasWaterTower: true, archStyle: 'tower', tint: 'slate' }),
      roof('s3_p3', 1165, 420, 360, { hasSign: true, archStyle: 'penthouse', tint: 'ink' }),
      roof('s3_p4', 1685, 505, 620, { hasRailing: true, archStyle: 'billboard', signText: 'NEKO', tint: 'slate' }),
      roof('s3_p5', 2450, 465, 340, { archStyle: 'classic', tint: 'ink' }),
      roof('s3_p6', 2940, 420, 340, { hasWaterTower: true, archStyle: 'tower', tint: 'slate' }),
      roof('s3_p7', 3440, 490, 390, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s3_p8', 3970, 455, 560, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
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
      roof('s4_p1', 0, 505, 500, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
      roof('s4_p2', 640, 465, 300, { archStyle: 'classic', tint: 'slate' }),
      roof('s4_p3', 1085, 430, 300, { hasSign: true, archStyle: 'billboard', signText: 'BAUHAUS', tint: 'ink' }),
      roof('s4_p4_low', 1530, 520, 480, { hasRailing: true, archStyle: 'classic', tint: 'slate' }),
      skybridge('s4_p4_high', 1560, 390, 340, 520, { signText: 'HIGH LINE' }),
      roof('s4_p5', 2160, 480, 520, { hasRailing: true, archStyle: 'tower', hasWaterTower: true, tint: 'ink' }),
      roof('s4_p6', 2825, 445, 290, { archStyle: 'classic', tint: 'slate' }),
      roof('s4_p7', 3260, 415, 300, { hasSign: true, archStyle: 'penthouse', tint: 'ink' }),
      roof('s4_p8', 3715, 495, 430, { hasRailing: true, archStyle: 'billboard', signText: 'カリカリ', tint: 'slate' }),
      roof('s4_p9', 4285, 455, 580, { hasWaterTower: true, archStyle: 'tower', tint: 'ink' }),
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
    nameJp: '夕暮れテラス',
    nameEn: 'Sunset Terraces',
    speedScale: 1.1,
    goalX: 5220,
    starThresholds: [1100, 1650, 2200],
    platforms: [
      roof('s5_p1', 0, 510, 490, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s5_p2', 635, 470, 290, { hasSign: true, archStyle: 'billboard', signText: 'SUNSET', tint: 'slate' }),
      roof('s5_p3', 1075, 435, 290, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s5_p4', 1525, 515, 560, { hasRailing: true, archStyle: 'tower', tint: 'slate' }),
      roof('s5_p5_low', 2235, 505, 420, { archStyle: 'classic', tint: 'slate' }),
      skybridge('s5_p5_high', 2265, 380, 310, 505, { signText: 'TERRACE' }),
      roof('s5_p6', 2810, 465, 330, { hasSign: true, archStyle: 'penthouse', tint: 'ink' }),
      roof('s5_p7', 3295, 430, 300, { archStyle: 'classic', tint: 'slate' }),
      roof('s5_p8', 3755, 500, 520, { hasRailing: true, archStyle: 'billboard', signText: 'むちねこ', tint: 'ink' }),
      roof('s5_p9', 4425, 465, 290, { archStyle: 'tower', tint: 'slate' }),
      roof('s5_p10', 4865, 435, 520, { hasRailing: true, hasSign: true, archStyle: 'penthouse', tint: 'ink' }),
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
  {
    id: 'stage-6',
    nameJp: 'ネオン路地裏',
    nameEn: 'Neon Alleyway',
    speedScale: 1.12,
    goalX: 5420,
    starThresholds: [1150, 1700, 2250],
    platforms: [
      roof('s6_p1', 0, 515, 460, { hasRailing: true, archStyle: 'billboard', signText: 'NEON', tint: 'ink' }),
      roof('s6_p2', 610, 465, 310, { archStyle: 'tower', tint: 'slate' }),
      roof('s6_p3_low', 1075, 520, 540, { archStyle: 'classic', tint: 'slate' }),
      skybridge('s6_p3_high', 1120, 385, 380, 520, { signText: 'ALLEY' }),
      roof('s6_p4', 1770, 470, 320, { hasSign: true, archStyle: 'billboard', signText: 'CAT CAFE', tint: 'ink' }),
      roof('s6_p5', 2250, 425, 310, { archStyle: 'penthouse', tint: 'slate' }),
      roof('s6_p6', 2720, 505, 540, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s6_p7_low', 3420, 510, 460, { archStyle: 'tower', hasWaterTower: true, tint: 'slate' }),
      skybridge('s6_p7_high', 3470, 380, 310, 510, { signText: 'SIGNWAY' }),
      roof('s6_p8', 4045, 465, 340, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s6_p9', 4545, 435, 300, { archStyle: 'billboard', signText: 'MEOW', tint: 'slate' }),
      roof('s6_p10', 5005, 445, 560, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s6_1', 455, 615, 430, 62, 4),
      ...kibbleArc('s6_2', 915, 1080, 420, 58, 3),
      ...kibbleLine('s6_high1', 1185, 350, 56, 5),
      bonusCan('s6_can1', 1455, 385),
      ...kibbleArc('s6_3', 1615, 1775, 415, 60, 4),
      ...kibbleArc('s6_4', 2085, 2255, 395, 58, 4),
      ...kibbleLine('s6_5', 2860, 470, 62, 4),
      ...kibbleLine('s6_high2', 3530, 345, 55, 4),
      bonusCan('s6_can2', 3735, 380),
      ...kibbleArc('s6_6', 3885, 4050, 415, 58, 3),
      ...kibbleArc('s6_7', 4380, 4550, 400, 60, 4),
      ...kibbleArc('s6_8', 4840, 5010, 395, 60, 4),
      goalCan('s6_goal', 5420, 445),
    ],
  },
  {
    id: 'stage-7',
    nameJp: '時計台の広場',
    nameEn: 'Clocktower Square',
    speedScale: 1.14,
    goalX: 5620,
    starThresholds: [1200, 1800, 2400],
    platforms: [
      roof('s7_p1', 0, 510, 470, { hasRailing: true, archStyle: 'tower', tint: 'ink' }),
      roof('s7_p2', 630, 460, 270, { archStyle: 'tower', tint: 'slate' }),
      roof('s7_p3', 1060, 410, 270, { archStyle: 'tower', hasWaterTower: true, tint: 'ink' }),
      roof('s7_p4', 1495, 505, 540, { hasRailing: true, archStyle: 'penthouse', tint: 'slate' }),
      roof('s7_p5_low', 2195, 515, 480, { archStyle: 'classic', tint: 'slate' }),
      skybridge('s7_p5_high', 2240, 385, 340, 515, { signText: 'PLAZA' }),
      roof('s7_p6', 2840, 470, 320, { archStyle: 'billboard', signText: 'CHIME', tint: 'ink' }),
      roof('s7_p7', 3325, 420, 280, { archStyle: 'tower', tint: 'slate' }),
      roof('s7_p8', 3770, 495, 510, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s7_p9', 4445, 455, 290, { archStyle: 'tower', tint: 'slate' }),
      roof('s7_p10', 4895, 420, 280, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s7_p11', 5330, 445, 460, { hasRailing: true, archStyle: 'tower', hasWaterTower: true, tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s7_1', 465, 635, 430, 62, 4),
      ...kibbleArc('s7_2', 895, 1065, 380, 58, 4),
      bonusCan('s7_can1', 1245, 410),
      ...kibbleLine('s7_3', 1640, 470, 62, 5),
      ...kibbleLine('s7_high', 2300, 350, 56, 4),
      bonusCan('s7_can2', 2530, 385),
      ...kibbleArc('s7_4', 2675, 2845, 420, 58, 3),
      ...kibbleArc('s7_5', 3155, 3330, 390, 58, 4),
      ...kibbleLine('s7_6', 3920, 460, 64, 4),
      ...kibbleArc('s7_7', 4275, 4450, 420, 60, 4),
      ...kibbleArc('s7_8', 4730, 4900, 385, 60, 4),
      ...kibbleArc('s7_9', 5170, 5335, 385, 55, 3),
      goalCan('s7_goal', 5620, 445),
    ],
  },
  {
    id: 'stage-8',
    nameJp: 'スカイブリッジ',
    nameEn: 'Skybridge District',
    speedScale: 1.16,
    goalX: 5900,
    starThresholds: [1300, 1950, 2600],
    platforms: [
      roof('s8_p1', 0, 520, 460, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
      roof('s8_p2_low', 625, 525, 470, { archStyle: 'classic', tint: 'slate' }),
      skybridge('s8_p2_high', 665, 390, 360, 525, { signText: 'BRIDGE 1' }),
      roof('s8_p3', 1265, 455, 290, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s8_p4', 1725, 415, 290, { archStyle: 'tower', tint: 'slate' }),
      roof('s8_p5_low', 2185, 515, 560, { hasRailing: true, archStyle: 'classic', tint: 'slate' }),
      skybridge('s8_p5_high', 2245, 380, 420, 515, { signText: 'BRIDGE 2' }),
      roof('s8_p6', 2920, 465, 330, { archStyle: 'billboard', signText: 'SKYLINE', tint: 'ink' }),
      roof('s8_p7', 3425, 425, 280, { archStyle: 'penthouse', tint: 'slate' }),
      roof('s8_p8_low', 3875, 510, 460, { archStyle: 'classic', tint: 'slate' }),
      skybridge('s8_p8_high', 3920, 385, 340, 510, { signText: 'BRIDGE 3' }),
      roof('s8_p9', 4505, 460, 330, { archStyle: 'tower', hasWaterTower: true, tint: 'ink' }),
      roof('s8_p10', 5005, 425, 290, { archStyle: 'penthouse', tint: 'slate' }),
      roof('s8_p11', 5465, 445, 580, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s8_1', 455, 630, 440, 65, 4),
      ...kibbleLine('s8_high1', 725, 355, 56, 5),
      bonusCan('s8_can1', 980, 390),
      ...kibbleArc('s8_2', 1090, 1270, 420, 58, 3),
      ...kibbleArc('s8_3', 1550, 1730, 385, 58, 4),
      ...kibbleLine('s8_high2', 2310, 345, 58, 5),
      bonusCan('s8_can2', 2615, 380),
      ...kibbleLine('s8_low2', 2350, 480, 72, 3),
      ...kibbleArc('s8_4', 2740, 2925, 420, 58, 3),
      ...kibbleArc('s8_5', 3245, 3430, 395, 58, 4),
      ...kibbleLine('s8_high3', 3980, 350, 56, 4),
      bonusCan('s8_can3', 4215, 385),
      ...kibbleArc('s8_6', 4330, 4510, 410, 60, 4),
      ...kibbleArc('s8_7', 4830, 5010, 395, 60, 4),
      ...kibbleArc('s8_8', 5290, 5470, 390, 60, 4),
      goalCan('s8_goal', 5900, 445),
    ],
  },
  {
    id: 'stage-9',
    nameJp: '真夜中の屋上急行',
    nameEn: 'Midnight Express',
    speedScale: 1.19,
    goalX: 6150,
    starThresholds: [1400, 2100, 2800],
    platforms: [
      roof('s9_p1', 0, 505, 450, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
      roof('s9_p2', 625, 455, 270, { archStyle: 'classic', tint: 'slate' }),
      roof('s9_p3', 1070, 405, 270, { archStyle: 'billboard', signText: 'EXPRESS', tint: 'ink' }),
      roof('s9_p4', 1515, 495, 320, { archStyle: 'tower', tint: 'slate' }),
      roof('s9_p5', 2010, 450, 270, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s9_p6_low', 2455, 515, 520, { hasRailing: true, archStyle: 'classic', tint: 'slate' }),
      skybridge('s9_p6_high', 2510, 385, 380, 515, { signText: 'MIDNIGHT' }),
      roof('s9_p7', 3155, 460, 280, { archStyle: 'classic', tint: 'ink' }),
      roof('s9_p8', 3610, 415, 270, { archStyle: 'tower', hasWaterTower: true, tint: 'slate' }),
      roof('s9_p9', 4055, 490, 360, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s9_p10', 4590, 445, 280, { archStyle: 'billboard', signText: 'むちねこ', tint: 'slate' }),
      roof('s9_p11', 5045, 405, 290, { archStyle: 'penthouse', tint: 'ink' }),
      roof('s9_p12', 5510, 440, 780, { hasRailing: true, archStyle: 'tower', tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s9_1', 445, 630, 425, 62, 4),
      ...kibbleArc('s9_2', 890, 1075, 375, 60, 4),
      bonusCan('s9_can1', 1270, 405),
      ...kibbleArc('s9_3', 1335, 1520, 395, 58, 3),
      ...kibbleArc('s9_4', 1830, 2015, 415, 58, 4),
      ...kibbleLine('s9_high1', 2575, 350, 56, 5),
      bonusCan('s9_can2', 2840, 385),
      ...kibbleArc('s9_5', 2970, 3160, 415, 58, 3),
      ...kibbleArc('s9_6', 3430, 3615, 385, 58, 4),
      ...kibbleLine('s9_7', 4135, 456, 62, 4),
      ...kibbleArc('s9_8', 4410, 4595, 410, 60, 4),
      ...kibbleArc('s9_9', 4865, 5050, 375, 60, 4),
      ...kibbleArc('s9_10', 5330, 5515, 380, 58, 4),
      bonusCan('s9_can3', 5800, 440),
      goalCan('s9_goal', 6150, 440),
    ],
  },
  {
    id: 'stage-10',
    nameJp: '大満腹フィナーレ',
    nameEn: 'Grand Cat Feast',
    speedScale: 1.22,
    goalX: 6550,
    starThresholds: [1600, 2400, 3200],
    platforms: [
      roof('s10_p1', 0, 510, 460, { hasRailing: true, archStyle: 'penthouse', tint: 'ink' }),
      roof('s10_p2', 640, 465, 280, { archStyle: 'billboard', signText: 'FINALE', tint: 'slate' }),
      roof('s10_p3_low', 1100, 520, 490, { archStyle: 'classic', tint: 'slate' }),
      skybridge('s10_p3_high', 1145, 385, 370, 520, { signText: 'FEAST 1' }),
      roof('s10_p4', 1770, 445, 280, { archStyle: 'tower', tint: 'ink' }),
      roof('s10_p5', 2230, 405, 280, { archStyle: 'penthouse', tint: 'slate' }),
      roof('s10_p6', 2690, 495, 480, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s10_p7_low', 3350, 515, 520, { archStyle: 'tower', hasWaterTower: true, tint: 'slate' }),
      skybridge('s10_p7_high', 3400, 380, 390, 515, { signText: 'FEAST 2' }),
      roof('s10_p8', 4050, 455, 280, { archStyle: 'billboard', signText: 'むちねこ', tint: 'ink' }),
      roof('s10_p9', 4510, 415, 280, { archStyle: 'penthouse', tint: 'slate' }),
      roof('s10_p10', 4970, 490, 440, { hasRailing: true, archStyle: 'classic', tint: 'ink' }),
      roof('s10_p11', 5590, 445, 290, { archStyle: 'tower', tint: 'slate' }),
      roof('s10_p12', 6060, 420, 640, { hasRailing: true, hasSign: true, archStyle: 'penthouse', tint: 'ink' }),
    ],
    collectibles: [
      ...kibbleArc('s10_1', 455, 645, 430, 64, 4),
      ...kibbleArc('s10_2', 915, 1105, 425, 60, 4),
      ...kibbleLine('s10_high1', 1205, 350, 56, 5),
      bonusCan('s10_can1', 1470, 385),
      ...kibbleArc('s10_3', 1585, 1775, 405, 60, 4),
      ...kibbleArc('s10_4', 2045, 2235, 375, 60, 4),
      bonusCan('s10_can2', 2440, 405),
      ...kibbleLine('s10_5', 2810, 460, 64, 5),
      ...kibbleLine('s10_high2', 3465, 345, 56, 5),
      bonusCan('s10_can3', 3745, 380),
      ...kibbleArc('s10_6', 3865, 4055, 415, 60, 3),
      ...kibbleArc('s10_7', 4325, 4515, 385, 60, 4),
      ...kibbleLine('s10_8', 5090, 455, 64, 4),
      ...kibbleArc('s10_9', 5405, 5595, 410, 60, 4),
      ...kibbleArc('s10_10', 5875, 6065, 380, 60, 4),
      goalCan('s10_goal', 6550, 420),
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

const ARCH_STYLES = ['classic', 'penthouse', 'billboard', 'tower'];
const SIGNS = ['むちねこ', 'NEKO', 'KIBBLE', 'CAT CAFE', 'MEOW'];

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
    this.setPieceIndex = 0;
    this.lastY = 500;
    this.nextX = 0;
  }

  createStarterPlatforms() {
    this.reset(Date.now() % 100000);
    const starter = roof('endless_start', 0, 500, 660, {
      hasRailing: true,
      hasSign: true,
      archStyle: 'penthouse',
      tint: 'ink',
    });
    this.nextX = 660;
    this.lastY = 500;
    const items = kibbleLine('endless_start', 360, 465, 58, 3);
    return { platforms: [starter], collectibles: items };
  }

  generateAhead(targetMaxX, platforms, collectibles) {
    while (this.nextX < targetMaxX) {
      const piece = this.setPieceIndex % 5;
      this.setPieceIndex++;

      if (piece === 0) {
        this.emitStandardOrBillboard(platforms, collectibles);
      } else if (piece === 1) {
        this.emitDualDeckSkybridge(platforms, collectibles);
      } else if (piece === 2) {
        this.emitStaircaseAscent(platforms, collectibles);
      } else if (piece === 3) {
        this.emitTwinSpireTowers(platforms, collectibles);
      } else {
        this.emitPenthouseDash(platforms, collectibles);
      }
    }
  }

  emitStandardOrBillboard(platforms, collectibles) {
    this.chunkCounter++;
    const difficulty = Math.min(1, this.chunkCounter / 32);
    const gap = Math.round(125 + this.rand() * (45 + difficulty * 35));
    const deltaY = Math.round((this.rand() - 0.5) * 60);
    const nextY = Math.max(415, Math.min(535, this.lastY + deltaY));
    const width = Math.round(300 + this.rand() * 190);
    const x = this.nextX + gap;

    const style = ARCH_STYLES[this.chunkCounter % ARCH_STYLES.length];
    const plat = roof(`endless_p_${this.chunkCounter}`, x, nextY, width, {
      hasRailing: this.rand() > 0.4,
      hasSign: this.rand() > 0.65,
      hasWaterTower: style === 'tower',
      archStyle: style,
      signText: SIGNS[this.chunkCounter % SIGNS.length],
      tint: this.chunkCounter % 2 === 0 ? 'ink' : 'slate',
    });
    platforms.push(plat);

    const midBaseY = Math.min(this.lastY, nextY) - 42;
    collectibles.push(
      ...kibbleArc(
        `endless_arc_${this.chunkCounter}`,
        this.nextX - 5,
        x + 12,
        midBaseY,
        56,
        this.rand() > 0.4 ? 4 : 3,
      ),
    );

    this.nextX = x + width;
    this.lastY = nextY;
  }

  emitDualDeckSkybridge(platforms, collectibles) {
    this.chunkCounter++;
    const gap = 140 + Math.round(this.rand() * 30);
    const lowY = Math.max(480, Math.min(530, this.lastY + 20));
    const width = 460 + Math.round(this.rand() * 90);
    const x = this.nextX + gap;

    const lowPlat = roof(`endless_low_${this.chunkCounter}`, x, lowY, width, {
      archStyle: 'classic',
      hasRailing: true,
      tint: 'slate',
    });
    platforms.push(lowPlat);

    const highY = lowY - 125;
    const highPlat = skybridge(
      `endless_bridge_${this.chunkCounter}`,
      x + 42,
      highY,
      width - 96,
      lowY,
      { signText: SIGNS[this.chunkCounter % SIGNS.length] },
    );
    platforms.push(highPlat);

    collectibles.push(
      ...kibbleArc(
        `endless_bridge_arc_${this.chunkCounter}`,
        this.nextX - 5,
        x + 10,
        Math.min(this.lastY, lowY) - 40,
        58,
        3,
      ),
      ...kibbleLine(
        `endless_bridge_k_${this.chunkCounter}`,
        highPlat.x + 40,
        highY - 34,
        58,
        4,
      ),
      bonusCan(
        `endless_bridge_can_${this.chunkCounter}`,
        highPlat.x + highPlat.width - 44,
        highY,
      ),
    );

    this.nextX = x + width;
    this.lastY = lowY;
  }

  emitStaircaseAscent(platforms, collectibles) {
    for (let step = 0; step < 3; step++) {
      this.chunkCounter++;
      const gap = 135 + Math.round(this.rand() * 25);
      const nextY = Math.max(380, this.lastY - 38);
      const width = 260 + Math.round(this.rand() * 60);
      const x = this.nextX + gap;

      const plat = roof(`endless_stair_${this.chunkCounter}`, x, nextY, width, {
        archStyle: step === 2 ? 'penthouse' : 'classic',
        hasRailing: step === 2,
        tint: step % 2 === 0 ? 'ink' : 'slate',
      });
      platforms.push(plat);

      collectibles.push(
        ...kibbleArc(
          `endless_stair_k_${this.chunkCounter}`,
          this.nextX - 4,
          x + 10,
          nextY - 20,
          52,
          3,
        ),
      );
      if (step === 2) {
        collectibles.push(
          bonusCan(`endless_stair_can_${this.chunkCounter}`, x + width - 55, nextY),
        );
      }

      this.nextX = x + width;
      this.lastY = nextY;
    }
  }

  emitTwinSpireTowers(platforms, collectibles) {
    for (let t = 0; t < 2; t++) {
      this.chunkCounter++;
      const gap = 155 + Math.round(this.rand() * 28);
      const nextY = t === 0 ? 450 : 425;
      const width = 285;
      const x = this.nextX + gap;

      platforms.push(
        roof(`endless_tower_${this.chunkCounter}`, x, nextY, width, {
          archStyle: 'tower',
          hasWaterTower: t === 1,
          hasRailing: false,
          tint: t === 0 ? 'slate' : 'ink',
        }),
      );

      collectibles.push(
        ...kibbleArc(
          `endless_tower_k_${this.chunkCounter}`,
          this.nextX - 4,
          x + 10,
          Math.min(this.lastY, nextY) - 42,
          60,
          4,
        ),
      );

      this.nextX = x + width;
      this.lastY = nextY;
    }
  }

  emitPenthouseDash(platforms, collectibles) {
    this.chunkCounter++;
    const gap = 140;
    const nextY = 495;
    const width = 560;
    const x = this.nextX + gap;

    platforms.push(
      roof(`endless_penthouse_${this.chunkCounter}`, x, nextY, width, {
        archStyle: 'penthouse',
        hasRailing: true,
        hasSign: true,
        signText: 'むちねこ',
        tint: 'ink',
      }),
    );

    collectibles.push(
      ...kibbleLine(`endless_pent_k_${this.chunkCounter}`, x + 150, nextY - 36, 62, 5),
    );

    this.nextX = x + width;
    this.lastY = nextY;
  }
}
