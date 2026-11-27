export const FIELD = {
  width: 1280,
  height: 720,
  groundY: 650,
  horizonY: 470,
};

export const STEP = 1 / 60;
export const PX_PER_M = 30;
export const STAGE_LENGTH_M = 400;
export const STAGE_LENGTH_PX = STAGE_LENGTH_M * PX_PER_M;
export const TOTAL_DISTANCE_M = STAGE_LENGTH_M * 3;
export const START_X = 220;

export const LIVES = 3;

export const TURKEY_SCALE = 1.25;
export const FARMER_SCALE = 1.15;

export const TURKEY = {
  width: 52,
  height: 112,
  duckHeight: 56,
  gravity: 2600,
  jumpVelocity: -1060,
  jumpCutVelocity: -360,
  coyoteTime: 0.1,
  jumpBufferTime: 0.12,
  dashDuration: 0.28,
  dashGraceDuration: 1.2,
  dashCooldown: 1.1,
  dashMultiplier: 2.35,
  dashBufferTime: 0.12,
  duckDuration: 0.5,
  stumbleDuration: 0.7,
  graceDuration: 1.2,
  stumbleHop: -330,
};

export const FARMER = {
  startDistance: 78,
  gainPer10m: 0.4,
  stumbleClose: 12,
  wishbonePush: 20,
  warningDistance: 20,
  gobbleDistance: 12,
  drawRange: 84,
};

export const SCORE = {
  distancePerMetre: 10,
  corn: 50,
  cornRowLength: 5,
  cornRowBonus: 150,
  escapeBonus: 500,
};

export const STAGES = [
  {
    id: 'farm',
    name: 'THE FARMYARD',
    title: 'THE FARMYARD',
    length: STAGE_LENGTH_M,
    speed: 312,
    palette: 'dusk',
    hazardKinds: ['haybale', 'fence', 'goose', 'pumpkin'],
  },
  {
    id: 'orchard',
    name: 'THE ORCHARD',
    title: 'THE ORCHARD',
    length: STAGE_LENGTH_M,
    speed: 348,
    palette: 'orchard',
    hazardKinds: ['log', 'basket', 'apple'],
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    title: 'THE KITCHEN',
    length: STAGE_LENGTH_M,
    speed: 386,
    palette: 'kitchen',
    hazardKinds: ['flame', 'knife', 'pot', 'steam'],
  },
];

export const COLORS = {
  plum: '#2a1b2e',
  violet: '#4a2c4f',
  burnt: '#c8552b',
  amber: '#e8a13a',
  wheat: '#f0cc7d',
  cream: '#f7ecd0',
  barn: '#8f2f26',
  forest: '#3f5b3a',
  charcoal: '#241a1c',
  white: '#fff6e2',
  ember: '#ff8a3d',
  gold: '#ffcf5c',
  red: '#d64532',
  steel: '#c7ccd4',
  wood: '#7a4a2c',
};

export const STAGE_PALETTES = {
  dusk: {
    skyTop: COLORS.plum,
    skyMid: COLORS.violet,
    skyLow: '#7b3a3a',
    skyGlow: 'rgba(232, 161, 58, 0.30)',
    sun: COLORS.amber,
    sunCore: COLORS.wheat,
    hillFar: '#3b2a40',
    hillNear: '#2e2333',
    hillEdge: '#241a2a',
    mid: '#2a1e2d',
    midLight: '#3a2a3d',
    fence: '#6b4630',
    fenceLight: '#8a5c3c',
    groundTop: COLORS.wheat,
    groundMid: COLORS.amber,
    soil: '#3a241c',
    soilDark: '#291710',
    grass: '#3a2b24',
    leaf: COLORS.burnt,
    accent: COLORS.burnt,
    haze: 'rgba(232, 161, 58, 0.10)',
  },
  orchard: {
    skyTop: '#2b1d2e',
    skyMid: '#4a2c4f',
    skyLow: '#6e4038',
    skyGlow: 'rgba(240, 204, 125, 0.24)',
    sun: COLORS.amber,
    sunCore: COLORS.cream,
    hillFar: '#333a2f',
    hillNear: '#2a2f26',
    hillEdge: '#20251d',
    mid: '#24301f',
    midLight: '#334027',
    fence: '#6b4630',
    fenceLight: '#8a5c3c',
    groundTop: '#d9b96a',
    groundMid: COLORS.amber,
    soil: '#33251c',
    soilDark: '#241812',
    grass: '#2f2a1e',
    leaf: '#c8742f',
    accent: COLORS.forest,
    haze: 'rgba(240, 204, 125, 0.08)',
  },
  kitchen: {
    skyTop: '#2a1712',
    skyMid: '#5b2f1d',
    skyLow: '#a34526',
    skyGlow: 'rgba(255, 138, 61, 0.34)',
    sun: '#ff9d4d',
    sunCore: '#ffd27a',
    hillFar: '#3d241c',
    hillNear: '#2c1a15',
    hillEdge: '#211310',
    mid: '#4a2a1f',
    midLight: '#6b3a26',
    fence: '#7a4a2c',
    fenceLight: '#9a6438',
    groundTop: '#b5653a',
    groundMid: '#8f2f26',
    soil: '#2a1712',
    soilDark: '#1d0f0c',
    grass: '#3a211a',
    leaf: '#ff8a3d',
    accent: COLORS.ember,
    haze: 'rgba(255, 138, 61, 0.10)',
  },
};

export const FONT = {
  display: 'Georgia, "Times New Roman", serif',
  ui: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"Courier New", monospace',
};

export const HUD = {
  margin: 28,
  barWidth: 400,
  barHeight: 9,
  bannerTime: 1.6,
};

export const BEST_KEY = 'fowl-play.best';

export function stageStartPx(index) {
  return index * STAGE_LENGTH_PX;
}

export function stageForDistance(metres) {
  const index = Math.max(0, Math.min(STAGES.length - 1, Math.floor(metres / STAGE_LENGTH_M)));
  return { index, stage: STAGES[index] };
}
