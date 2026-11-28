export const GAME = Object.freeze({
  width: 1280,
  height: 720,
  laneX: [-1.65, 0, 1.65],
  roadWidth: 8,
  startGap: 11,
  startLives: 3,
  maxLives: 3,
  maxDistance: 900,
  stageLength: 300,
  fixedStep: 1 / 60,
  baseSpeed: 14,
  topSpeed: 26,
  accelerationDistance: 900,
  jumpDuration: 0.82,
  slideDuration: 0.55,
  dashDuration: 1.2,
  dashCooldown: 7,
  dashMultiplier: 1.6,
  decoyCharges: 3,
  decoyDuration: 1.1,
  hitGapLoss: 4,
  puddleGapLossPerSecond: 0.8,
  spawnInterval: 1.08,
  nearMissDistance: 0.4,
});

export const PALETTE = Object.freeze({
  plum: '#2a1a33',
  rose: '#8e3f4a',
  ember: '#e0662c',
  gold: '#ffd9a0',
  fog: '#d08055',
  bronze: '#b4703c',
  breast: '#e4b178',
  denim: '#4a6ea8',
  red: '#a64338',
  road: '#52382e',
  grass: '#a2753c',
  kitchen: '#28252a',
});

export const STAGES = Object.freeze([
  { id: 'farmyard', title: 'THE FARMYARD', ribbon: 'STAGE 1 — THE FARMYARD', start: 0, end: 300, sky: '#e99559', fog: '#d08055', ground: '#71503b', light: '#ffb27a' },
  { id: 'orchard', title: 'THE ORCHARD', ribbon: 'STAGE 2 — THE ORCHARD', start: 300, end: 600, sky: '#a65363', fog: '#965261', ground: '#493743', light: '#e69988' },
  { id: 'kitchen', title: 'THE KITCHEN', ribbon: 'STAGE 3 — THE KITCHEN', start: 600, end: 900, sky: '#393139', fog: '#55414a', ground: '#302b2e', light: '#ff9a4d' },
]);

export function stageAt(distance) {
  return STAGES[Math.min(2, Math.max(0, Math.floor(distance / GAME.stageLength)))];
}

export function speedAt(distance) {
  return GAME.baseSpeed + (GAME.topSpeed - GAME.baseSpeed) * Math.min(1, distance / GAME.accelerationDistance);
}
