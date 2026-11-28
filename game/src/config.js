/* All Fowl Play tuning: a fair three-act course, controls, hazards, and autumn inks. */
export const VIEW = Object.freeze({ width: 1280, height: 720, ground: 596, heroX: 548, horizon: 470 });
export const PALETTE = Object.freeze({
  pumpkin: '#E8792B', maple: '#C2410C', butter: '#F6C667', cream: '#F7EAD3',
  barn: '#8C2F1E', plum: '#3B2438', navy: '#1B2350', glow: '#FFB24A', moon: '#7FA6C9',
  ink: '#301E29', copper: '#B96036', wheat: '#C89751', sage: '#718066', denim: '#466C81',
  dusk: Object.freeze({ sky: ['#2E1B33', '#6E3A3A', '#B85C3C', '#F0A45C'], cloud: '#8A4A44', sun: '#FFE9B0', halo: '255,196,106', hills: ['#5A3438', '#7A4433', '#9A5A36'], path: '#C2813F', rut: '#9A5C2C', grass: '#8A6A34', foreground: '#6B4620', shadow: '58,30,20', rim: '#FFD9A0' }),
  night: Object.freeze({ sky: ['#101A38', '#20304F'], moon: '#F2EBCF', tree: '#0B1424', leaves: '#101C2C', ground: ['#304153', '#131F32'], shadow: '9,19,48', bulb: '#FFC46A' }),
  hearth: Object.freeze({ wall: '#3A211F', ceiling: '#241413', brick: '#492824', floor: ['#8B5038', '#422622'], window: '#2E4A6B', fire: ['#FFB24A', '#FF7A2A'], counter: '#2A1614' }),
});
export const FONT = Object.freeze({ display: "Georgia, 'Times New Roman', serif", hud: "'DejaVu Sans', 'Helvetica Neue', Arial, sans-serif" });
export const RUN = Object.freeze({
  length: 2100, stageLength: 700, pixelsPerMetre: 25, startSpeed: 340, endSpeed: 560,
  fixedStep: 1 / 60, maxFrame: 0.1, startingFeathers: 3, maxFeathers: 4,
  startingAmmo: 3, maxAmmo: 5, initialGap: 12, maximumGap: 22,
  gapDrain: 0.19, hitGapLoss: 3.7, dashGap: 1.9, hiddenGapRate: 1.5,
  decoyDuration: 3, decoyGapRate: 1.15, cornScore: 25, nearScore: 50,
  nearDistance: 26, comboDuration: 4, maxCombo: 5, stagePlaqueDuration: 2.5,
});
export const MOTION = Object.freeze({
  gravity: 1820, jumpVelocity: -710, flapVelocity: -590, holdGravity: 0.63,
  holdDuration: 0.22, coyoteTime: 0.10, jumpBuffer: 0.14, slideSpeed: 1.1,
  dashDuration: 0.25, dashCooldown: 1.2, dashSpeed: 1.95,
  hurtDuration: 1.5, stumbleDuration: 0.65, nearSlowDuration: 0.3, nearSlowScale: 0.45,
});
export const STAGES = Object.freeze([
  { id: 0, name: 'THE FARMYARD', short: 'FARM', mood: 'Golden hour. Bad intentions.', spacing: [650, 800], hazards: ['hay', 'fence', 'goose', 'pumpkin', 'mud'], skies: ['#777B8D', '#F4B569'], ground: ['#D99B53', '#76513C'] },
  { id: 1, name: 'THE ORCHARD', short: 'ORCHARD', mood: 'Keep low. The apples have eyes.', spacing: [560, 690], hazards: ['branch', 'crate', 'dog', 'pitchfork', 'pumpkin'], skies: ['#1B2350', '#98746E'], ground: ['#9F7354', '#3B3040'] },
  { id: 2, name: 'THE KITCHEN', short: 'KITCHEN', mood: 'Out of the frying pan. Keep running.', spacing: [520, 630], hazards: ['flame', 'knife', 'pin', 'steam', 'glass'], skies: ['#3B2438', '#9E573E'], ground: ['#B4774B', '#482A2B'] },
]);
export const HAZARD = Object.freeze({
  hay: { w: 112, h: 87, ground: true }, fence: { w: 100, h: 99, ground: true },
  goose: { w: 78, h: 91, ground: true }, pumpkin: { w: 77, h: 69, ground: true },
  mud: { w: 148, h: 15, ground: true }, branch: { w: 164, h: 67, y: -160 },
  crate: { w: 99, h: 94, ground: true }, dog: { w: 119, h: 94, ground: true },
  pitchfork: { w: 158, h: 27, y: -125 }, flame: { w: 63, h: 133, ground: true },
  knife: { w: 160, h: 31, y: -119 }, pin: { w: 132, h: 47, ground: true },
  steam: { w: 68, h: 130, ground: true }, glass: { w: 144, h: 57, y: -119 },
});
export const EFFECTS = Object.freeze({ cap: 220, shake: 4, grainAlpha: 0.06, dustInterval: 0.065, pathCache: 3072 });
export const SHOT_NAMES = Object.freeze(['cover', 'farmyard', 'kitchen', 'escaped', 'caught', 'orchard', 'title']);
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const stageAt = distance => Math.min(2, Math.floor(distance / RUN.stageLength));
export const speedAt = distance => lerp(RUN.startSpeed, RUN.endSpeed, clamp(distance / RUN.length, 0, 1));
