export const PALETTE = {
  ink: '#111111',
  catInk: '#1E1815',
  catSpot: '#2B2623',
  catCream: '#FAF6EC',
  catShade: '#E8DEC9',
  catBlush: '#F09C8C',
  catNose: '#DA8B84',
  catToe: '#E5A49D',
  slate: '#333333',
  midGrey: '#777777',
  taupe: '#BEB8AD',
  sand: '#E6E1D7',
  sky: '#F6F4EE',
  kibbleFill: '#785A46',
  kibbleHighlight: '#9B7A62',
  kibbleStroke: '#2B1E17',
  awningStripe: '#D98B7E',
  lanternGlow: '#F2CFA0',
};

export const GAME_HEIGHT = 720;
export const FIXED_DT = 1 / 60;
export const FALL_OUT_Y = GAME_HEIGHT + 90;

export const CAT_PHYSICS = {
  speed: 365,
  jumpVelocity: -790,
  bounceVelocity: -1040,
  gravity: 1620,
  fallGravityMultiplier: 1.18,
  jumpCutMultiplier: 1.85,
  maxFallSpeed: 1060,
  coyoteTime: 0.11,
  jumpBufferTime: 0.12,
  radiusX: 27,
  radiusY: 22,
};

export const SCORE_CONFIG = {
  kibblePoints: 50,
  canPoints: 350,
  stageClearBase: 500,
  milestonePoints: 250,
};
