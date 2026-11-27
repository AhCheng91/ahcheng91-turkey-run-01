import { FIELD, STAGES } from './config.js';
import { sunForStage } from './atmosphere.js';

const GLOW_CACHE = new Map();
let SHADOW_SPRITE = null;

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

function glowSprite(hex, radius) {
  const key = `${hex}:${radius}`;
  const cached = GLOW_CACHE.get(key);
  if (cached) return cached;
  const size = radius * 2;
  const canvas = makeCanvas(size, size);
  const g = canvas.getContext('2d');
  const colour = hexToRgb(hex);
  const gradient = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, `rgba(${colour.r}, ${colour.g}, ${colour.b}, 0.52)`);
  gradient.addColorStop(0.3, `rgba(${colour.r}, ${colour.g}, ${colour.b}, 0.23)`);
  gradient.addColorStop(0.66, `rgba(${colour.r}, ${colour.g}, ${colour.b}, 0.075)`);
  gradient.addColorStop(1, `rgba(${colour.r}, ${colour.g}, ${colour.b}, 0)`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, size, size);
  GLOW_CACHE.set(key, canvas);
  return canvas;
}

function shadowSprite() {
  if (SHADOW_SPRITE) return SHADOW_SPRITE;
  const canvas = makeCanvas(256, 64);
  const g = canvas.getContext('2d');
  const gradient = g.createRadialGradient(128, 32, 2, 128, 32, 126);
  gradient.addColorStop(0, 'rgba(58, 35, 51, 0.72)');
  gradient.addColorStop(0.5, 'rgba(48, 28, 42, 0.36)');
  gradient.addColorStop(1, 'rgba(36, 26, 28, 0)');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 256, 64);
  SHADOW_SPRITE = canvas;
  return canvas;
}

function barnWindowLights(stageIndex, cameraX) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  if (stage.id !== 'farm') return [];
  const offset = -((cameraX * 0.18) % 1560);
  const lights = [];
  for (let index = -1; index < 4; index += 1) {
    const x = offset + 160 + index * 1560;
    if (x < -90 || x > FIELD.width + 90) continue;
    lights.push({ x: x - 24, y: FIELD.groundY - 193, radius: 86, colour: '#ffcf87', intensity: 0.24 });
  }
  return lights;
}

export function stageLights(stageIndex, cameraX, time, options = {}) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  const lights = [];
  if (stage.id === 'kitchen') {
    const winX = 930 - ((cameraX * 0.015) % 180) + 84;
    lights.push({ x: winX, y: 251, radius: 220, colour: '#9cb8dc', intensity: 0.32 });
    lights.push({ x: 520, y: 590, radius: 190, colour: '#ff9a54', intensity: 0.24, flicker: 1 });
    const hazards = options.hazards ?? [];
    for (const hazard of hazards) {
      if (hazard.kind !== 'flame' || hazard.active === false) continue;
      const x = hazard.x + hazard.w / 2 - cameraX;
      if (x < -180 || x > FIELD.width + 180) continue;
      const y = hazard.y + hazard.h * 0.55;
      lights.push({
        x,
        y,
        radius: 130,
        colour: '#ff8a3d',
        intensity: 0.22 + (hazard.intensity ?? 1) * 0.18,
        flicker: 1,
      });
    }
    return lights;
  }

  const sun = sunForStage(stageIndex, cameraX, time, options);
  if (sun.visible) {
    lights.push({
      x: sun.x,
      y: sun.y,
      radius: 300,
      colour: stage.id === 'orchard' ? '#ffd38a' : '#ffc987',
      intensity: 0.3,
    });
  }
  if (stage.id === 'farm') lights.push(...barnWindowLights(stageIndex, cameraX));
  return lights;
}

export function drawLighting(ctx, stageIndex, cameraX, time, options = {}) {
  const lights = [];
  if (options.stageLights !== false) lights.push(...stageLights(stageIndex, cameraX, time, options));
  if (options.extraLights) lights.push(...options.extraLights);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const light of lights) {
    if (light.visible === false) continue;
    const radius = light.radius ?? 120;
    if (light.x + radius < 0 || light.x - radius > FIELD.width) continue;
    const sprite = glowSprite(light.colour ?? '#ffcf87', radius);
    const flicker = light.flicker ? 0.82 + 0.18 * Math.sin(time * 9.3 + light.x * 0.05) : 1;
    ctx.globalAlpha = Math.max(0, (light.intensity ?? 0.3) * flicker);
    ctx.drawImage(sprite, light.x - radius, light.y - radius);
  }
  ctx.restore();
}

export function drawCastShadow(ctx, x, groundY, length = 100, width = 34, alpha = 0.28) {
  if (length <= 0 || width <= 0) return;
  const sprite = shadowSprite();
  ctx.save();
  ctx.globalAlpha = Math.max(0.22, Math.min(0.38, alpha));
  ctx.drawImage(sprite, x, groundY - width * 0.5, length, width);
  ctx.restore();
}

export function drawRimLight(ctx, x, y, width, height, colour = 'rgba(255, 205, 140, 0.7)', alpha = 0.6, side = 'left') {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const start = side === 'left' ? Math.PI * 0.6 : -Math.PI * 0.4;
  const end = side === 'left' ? Math.PI * 1.4 : Math.PI * 0.4;
  ctx.ellipse(x, y, Math.max(1, width * 0.5), Math.max(1, height * 0.5), 0, start, end);
  ctx.stroke();
  ctx.restore();
}
