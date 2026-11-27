import { FIELD, STAGES } from './config.js';

const TONE_CACHE = new Map();
const VIGNETTE_CACHE = new Map();
let GRAIN_TILE = null;

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function stageAt(index) {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, index))];
}

function cacheKey(prefix, ctx, stage) {
  return `${prefix}:${stage.id}:${ctx.canvas.width}x${ctx.canvas.height}`;
}

function toneGradient(ctx, stage) {
  const key = cacheKey('tone', ctx, stage);
  const cached = TONE_CACHE.get(key);
  if (cached) return cached;
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, 'rgba(74, 106, 142, 0.1)');
  gradient.addColorStop(0.5, 'rgba(108, 108, 112, 0.018)');
  gradient.addColorStop(1, 'rgba(255, 170, 102, 0.075)');
  TONE_CACHE.set(key, gradient);
  return gradient;
}

function vignetteGradient(ctx, stage) {
  const key = cacheKey('vignette', ctx, stage);
  const cached = VIGNETTE_CACHE.get(key);
  if (cached) return cached;
  const gradient = ctx.createRadialGradient(
    FIELD.width * 0.5,
    FIELD.height * 0.46,
    250,
    FIELD.width * 0.5,
    FIELD.height * 0.46,
    790,
  );
  const edge = stage.id === 'kitchen' ? 0.4 : 0.34;
  gradient.addColorStop(0, 'rgba(20, 14, 18, 0)');
  gradient.addColorStop(0.62, 'rgba(20, 14, 18, 0.08)');
  gradient.addColorStop(0.86, `rgba(20, 14, 18, ${edge * 0.5})`);
  gradient.addColorStop(1, `rgba(20, 14, 18, ${edge})`);
  VIGNETTE_CACHE.set(key, gradient);
  return gradient;
}

function grainTile() {
  if (GRAIN_TILE) return GRAIN_TILE;
  const size = 256;
  const canvas = makeCanvas(size, size);
  const g = canvas.getContext('2d');
  const image = g.createImageData(size, size);
  let seed = 0x9e3779b9;
  for (let index = 0; index < image.data.length; index += 4) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const value = 96 + ((seed >>> 0) % 64);
    image.data[index] = value;
    image.data[index + 1] = value;
    image.data[index + 2] = value;
    image.data[index + 3] = 255;
  }
  g.putImageData(image, 0, 0);
  GRAIN_TILE = canvas;
  return canvas;
}

function splitTone(ctx, stage) {
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = toneGradient(ctx, stage);
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.restore();
}

function vignette(ctx, stage, flash) {
  ctx.save();
  ctx.fillStyle = vignetteGradient(ctx, stage);
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (flash > 0) {
    const red = ctx.createRadialGradient(
      FIELD.width / 2,
      FIELD.height / 2,
      260,
      FIELD.width / 2,
      FIELD.height / 2,
      780,
    );
    red.addColorStop(0, 'rgba(200, 60, 40, 0)');
    red.addColorStop(0.7, `rgba(200, 60, 40, ${0.1 * flash})`);
    red.addColorStop(1, `rgba(180, 40, 30, ${0.4 * flash})`);
    ctx.fillStyle = red;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  ctx.restore();
}

function grain(ctx, time) {
  const tile = grainTile();
  const driftX = (time * 2.4) % 256;
  const driftY = (time * 1.1) % 256;
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.032;
  for (let y = -256; y < FIELD.height + 256; y += 256) {
    for (let x = -256; x < FIELD.width + 256; x += 256) {
      ctx.drawImage(tile, x - driftX, y - driftY);
    }
  }
  ctx.restore();
}

function heatShimmer(ctx, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.lineCap = 'round';
  for (let row = 0; row < 6; row += 1) {
    const y = 440 + row * 34;
    ctx.strokeStyle = `rgba(255, 176, 108, ${0.05 + row * 0.008})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 390; x <= 660; x += 12) {
      const wave = Math.sin(x * 0.055 + time * 3.1 + row * 1.3) * (2 + row * 0.5);
      if (x === 390) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function applyPostFx(ctx, stageIndex, time, options = {}) {
  const stage = stageAt(stageIndex);
  splitTone(ctx, stage);
  vignette(ctx, stage, options.flash ?? 0);
  grain(ctx, time);
  if (stage.id === 'kitchen' && options.shimmer !== false) heatShimmer(ctx, time);
}
