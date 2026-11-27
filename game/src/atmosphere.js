import { COLORS, FIELD, STAGES, STAGE_PALETTES } from './config.js';
import { hash01 } from './random.js';

const SKY_CACHE = new Map();
const RIDGE_CACHE = new Map();
const CLOUD_CACHE = new Map();
const SUN_CACHE = new Map();

const RIDGE_WIDTH = 2560;
const RIDGE_HEIGHT = 260;
const CLOUD_WIDTH = 2048;
const CLOUD_HEIGHT = 280;

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function stageAt(index) {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, index))];
}

function paletteAt(index) {
  return STAGE_PALETTES[stageAt(index).palette];
}

function hexToRgb(hex) {
  if (hex.startsWith('rgb')) {
    const parts = hex.match(/[\d.]+/g) ?? ['0', '0', '0'];
    return { r: Number(parts[0]), g: Number(parts[1]), b: Number(parts[2]) };
  }
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

function mixColour(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const mix = (x, y) => Math.round(x + (y - x) * t);
  return `rgb(${mix(ca.r, cb.r)}, ${mix(ca.g, cb.g)}, ${mix(ca.b, cb.b)})`;
}

function cacheKey(prefix, ctx, stage) {
  return `${prefix}:${stage.id}:${ctx.canvas.width}x${ctx.canvas.height}`;
}

export function sunForStage(stageIndex, cameraX, time, options = {}) {
  const stage = stageAt(stageIndex);
  const palette = paletteAt(stageIndex);
  if (stage.id === 'kitchen') {
    return {
      x: 930 - ((cameraX * 0.015) % 180) + 84,
      y: 251,
      radius: 64,
      colour: 'rgba(156, 184, 220, 0.75)',
      core: 'rgba(214, 228, 246, 0.9)',
      glow: 'rgba(130, 164, 205, 0.22)',
      visible: false,
    };
  }
  const base = options.sunBase ?? 300;
  const drift = options.sunDrift ?? 0.004;
  const span = options.sunSpan ?? 900;
  const x = options.sunX ?? base - ((cameraX * drift) % span);
  const y = options.sunY ?? 330;
  return {
    x,
    y,
    radius: options.sunRadius ?? 58,
    colour: palette.sun,
    core: palette.sunCore,
    glow: palette.skyGlow,
    visible: true,
  };
}

function buildSky(ctx, stage, palette) {
  const key = cacheKey('sky', ctx, stage);
  const cached = SKY_CACHE.get(key);
  if (cached) return cached;

  const canvas = makeCanvas(FIELD.width, FIELD.height);
  const g = canvas.getContext('2d');
  if (stage.id === 'kitchen') {
    const wall = g.createLinearGradient(0, 0, 0, FIELD.height);
    wall.addColorStop(0, '#160d0c');
    wall.addColorStop(0.24, '#2b1814');
    wall.addColorStop(0.56, '#4a2a1f');
    wall.addColorStop(0.84, '#3a2018');
    wall.addColorStop(1, '#241310');
    g.fillStyle = wall;
    g.fillRect(0, 0, FIELD.width, FIELD.height);
    g.fillStyle = 'rgba(240, 204, 125, 0.04)';
    for (let x = 0; x < FIELD.width; x += 96) g.fillRect(x, 0, 1, FIELD.height);
    g.fillStyle = 'rgba(20, 12, 10, 0.28)';
    g.fillRect(0, 0, FIELD.width, 108);
  } else {
    const sky = g.createLinearGradient(0, 0, 0, FIELD.groundY + 60);
    sky.addColorStop(0, palette.skyTop);
    sky.addColorStop(0.34, palette.skyMid);
    sky.addColorStop(0.68, palette.skyLow);
    sky.addColorStop(0.88, mixColour(palette.skyLow, '#f0cc7d', 0.34));
    sky.addColorStop(1, mixColour(palette.skyLow, '#ffe6b0', 0.52));
    g.fillStyle = sky;
    g.fillRect(0, 0, FIELD.width, FIELD.height);

    const horizon = g.createLinearGradient(0, 410, 0, 570);
    horizon.addColorStop(0, 'rgba(255, 205, 135, 0)');
    horizon.addColorStop(0.55, 'rgba(255, 205, 135, 0.14)');
    horizon.addColorStop(1, 'rgba(255, 205, 135, 0)');
    g.fillStyle = horizon;
    g.fillRect(0, 400, FIELD.width, 180);

    for (let index = 0; index < 54; index += 1) {
      const x = hash01(index * 4.7 + 1.3) * FIELD.width;
      const y = 18 + hash01(index * 9.1 + 2.7) * 248;
      const alpha = 0.16 + hash01(index * 2.3) * 0.42;
      g.fillStyle = `rgba(247, 236, 208, ${alpha})`;
      g.beginPath();
      g.arc(x, y, 0.8 + hash01(index * 5.9) * 1.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  SKY_CACHE.set(key, canvas);
  return canvas;
}

function buildClouds(ctx, stage, palette) {
  const key = cacheKey('clouds', ctx, stage);
  const cached = CLOUD_CACHE.get(key);
  if (cached) return cached;
  const canvas = makeCanvas(CLOUD_WIDTH, CLOUD_HEIGHT);
  const g = canvas.getContext('2d');
  if (stage.id === 'kitchen') {
    CLOUD_CACHE.set(key, canvas);
    return canvas;
  }
  for (let index = 0; index < 7; index += 1) {
    const cx = 90 + index * 285 + hash01(index * 5.1) * 120;
    const cy = 70 + hash01(index * 3.7) * 110;
    const radius = 90 + hash01(index * 8.3) * 120;
    const squash = 0.22 + hash01(index * 2.9) * 0.1;
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, radius);
    glow.addColorStop(0, 'rgba(255, 218, 166, 0.19)');
    glow.addColorStop(0.45, 'rgba(255, 205, 145, 0.1)');
    glow.addColorStop(1, 'rgba(255, 205, 145, 0)');
    g.save();
    g.translate(cx, cy);
    g.scale(1, squash);
    g.translate(-cx, -cy);
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.fill();
    g.restore();

    const under = g.createRadialGradient(cx, cy + 14, 0, cx, cy + 14, radius * 0.8);
    under.addColorStop(0, 'rgba(122, 67, 56, 0.12)');
    under.addColorStop(1, 'rgba(122, 67, 56, 0)');
    g.save();
    g.translate(cx, cy + 14);
    g.scale(1, squash * 0.7);
    g.translate(-cx, -(cy + 14));
    g.fillStyle = under;
    g.beginPath();
    g.arc(cx, cy + 14, radius * 0.8, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  CLOUD_CACHE.set(key, canvas);
  return canvas;
}

function buildSun(ctx, stage, palette) {
  const key = cacheKey('sun', ctx, stage);
  const cached = SUN_CACHE.get(key);
  if (cached) return cached;
  const size = 620;
  const canvas = makeCanvas(size, size);
  const g = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const wash = g.createRadialGradient(cx, cy, 18, cx, cy, 300);
  wash.addColorStop(0, 'rgba(255, 226, 168, 0.36)');
  wash.addColorStop(0.28, 'rgba(255, 197, 118, 0.2)');
  wash.addColorStop(0.68, 'rgba(232, 161, 58, 0.08)');
  wash.addColorStop(1, 'rgba(232, 161, 58, 0)');
  g.fillStyle = wash;
  g.fillRect(0, 0, size, size);

  const ring = g.createRadialGradient(cx, cy, 58, cx, cy, 168);
  ring.addColorStop(0, 'rgba(255, 236, 190, 0.3)');
  ring.addColorStop(0.5, 'rgba(255, 210, 138, 0.14)');
  ring.addColorStop(1, 'rgba(255, 210, 138, 0)');
  g.fillStyle = ring;
  g.beginPath();
  g.arc(cx, cy, 168, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = palette.sun;
  g.beginPath();
  g.arc(cx, cy, 58, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = palette.sunCore;
  g.globalAlpha = 0.62;
  g.beginPath();
  g.arc(cx - 8, cy - 8, 36, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  SUN_CACHE.set(key, canvas);
  return canvas;
}

function buildRidge(ctx, stage, palette, layerIndex) {
  const key = cacheKey(`ridge${layerIndex}`, ctx, stage);
  const cached = RIDGE_CACHE.get(key);
  if (cached) return cached;
  const canvas = makeCanvas(RIDGE_WIDTH, RIDGE_HEIGHT);
  const g = canvas.getContext('2d');
  const sky = hexToRgb(palette.skyLow);
  const crowns = ['#4a2c4f', '#5b3350', '#3a2333'];
  const skyMix = [0.34, 0.18, 0.06];
  const hazeAlpha = [0.26, 0.15, 0.055];
  const configs = [
    { amp: 42, amp2: 18, k1: 2, k2: 5 },
    { amp: 50, amp2: 22, k1: 3, k2: 7 },
    { amp: 56, amp2: 26, k1: 5, k2: 11 },
  ];
  const config = configs[layerIndex];
  const crown = mixColour(crowns[layerIndex], palette.skyLow, skyMix[layerIndex]);
  const base = mixColour('#241a1c', palette.skyLow, layerIndex === 0 ? 0.16 : layerIndex === 1 ? 0.07 : 0.02);
  const topAt = (x) => {
    const f1 = (Math.PI * 2 * config.k1) / RIDGE_WIDTH;
    const f2 = (Math.PI * 2 * config.k2) / RIDGE_WIDTH;
    return 118 + Math.sin(x * f1) * config.amp + Math.sin(x * f2 + layerIndex * 1.7) * config.amp2;
  };
  const body = g.createLinearGradient(0, 76, 0, RIDGE_HEIGHT);
  body.addColorStop(0, crown);
  body.addColorStop(0.52, mixColour(crown, base, 0.48));
  body.addColorStop(1, base);
  g.beginPath();
  g.moveTo(0, RIDGE_HEIGHT);
  for (let x = 0; x <= RIDGE_WIDTH; x += 8) g.lineTo(x, topAt(x));
  g.lineTo(RIDGE_WIDTH, RIDGE_HEIGHT);
  g.closePath();
  g.fillStyle = body;
  g.fill();

  g.globalCompositeOperation = 'source-atop';
  const wash = g.createLinearGradient(0, 70, 0, RIDGE_HEIGHT);
  wash.addColorStop(0, `rgba(${sky.r}, ${sky.g}, ${sky.b}, ${hazeAlpha[layerIndex] * 0.55})`);
  wash.addColorStop(0.6, `rgba(${sky.r}, ${sky.g}, ${sky.b}, ${hazeAlpha[layerIndex]})`);
  wash.addColorStop(1, `rgba(${sky.r}, ${sky.g}, ${sky.b}, 0)`);
  g.fillStyle = wash;
  g.fillRect(0, 0, RIDGE_WIDTH, RIDGE_HEIGHT);
  g.globalCompositeOperation = 'source-over';

  g.beginPath();
  for (let x = 0; x <= RIDGE_WIDTH; x += 8) {
    const y = topAt(x);
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.strokeStyle = layerIndex === 0
    ? 'rgba(255, 196, 130, 0.2)'
    : layerIndex === 1
      ? 'rgba(255, 196, 130, 0.28)'
      : 'rgba(255, 196, 130, 0.36)';
  g.lineWidth = 2.6;
  g.stroke();

  if (layerIndex === 0) {
    const treeColour = mixColour(crown, palette.skyLow, 0.55);
    const bump = (x) =>
      7 +
      Math.sin((x * Math.PI * 2 * 19) / RIDGE_WIDTH) * 3.2 +
      Math.sin((x * Math.PI * 2 * 7) / RIDGE_WIDTH + 1.3) * 2.4;
    g.beginPath();
    g.moveTo(0, RIDGE_HEIGHT);
    for (let x = 0; x <= RIDGE_WIDTH; x += 12) g.lineTo(x, topAt(x) - bump(x));
    g.lineTo(RIDGE_WIDTH, RIDGE_HEIGHT);
    g.closePath();
    g.fillStyle = treeColour;
    g.fill();

    const taller = [0.19, 0.53, 0.81];
    for (let index = 0; index < taller.length; index += 1) {
      const x = taller[index] * RIDGE_WIDTH + Math.sin(index * 2.1) * 60;
      const base = topAt(x) - 4;
      const height = 26 + index * 7;
      const width = 12 + index * 3;
      g.fillStyle = treeColour;
      g.beginPath();
      g.moveTo(x, base - height);
      g.quadraticCurveTo(x + width * 0.7, base - height * 0.5, x + width * 0.5, base);
      g.quadraticCurveTo(x, base + 4, x - width * 0.5, base);
      g.quadraticCurveTo(x - width * 0.7, base - height * 0.5, x, base - height);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = 'rgba(255, 196, 130, 0.14)';
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x <= RIDGE_WIDTH; x += 12) {
      const y = topAt(x) - bump(x);
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  let output = canvas;
  if (layerIndex < 2) {
    const blurred = makeCanvas(RIDGE_WIDTH, RIDGE_HEIGHT);
    const bg = blurred.getContext('2d');
    bg.filter = layerIndex === 0 ? 'blur(2px)' : 'blur(1px)';
    bg.drawImage(canvas, 0, 0);
    output = blurred;
  }
  RIDGE_CACHE.set(key, output);
  return output;
}

function drawBirds(ctx, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(32, 21, 27, 0.6)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let index = 0; index < 3; index += 1) {
    const x = 220 + index * 190 + Math.sin(time * 0.12 + index) * 12;
    const y = 92 + index * 34 + Math.sin(time * 0.7 + index * 2) * 4;
    const flap = Math.sin(time * 4.2 + index * 1.7) * 3.5;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 4 - flap, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4 - flap, x + 13, y + flap);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCloudBands(ctx, stage, palette, cameraX, time) {
  if (stage.id === 'kitchen') return;
  const canvas = buildClouds(ctx, stage, palette);
  const offset = -((cameraX * 0.008 + time * 5) % CLOUD_WIDTH);
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.drawImage(canvas, offset, 132);
  ctx.drawImage(canvas, offset + CLOUD_WIDTH, 132);
  ctx.restore();
}

export function drawGodRays(ctx, stageIndex, cameraX, time, options = {}) {
  const stage = stageAt(stageIndex);
  const palette = paletteAt(stageIndex);
  const sun = sunForStage(stageIndex, cameraX, time, options);
  const isKitchen = stage.id === 'kitchen';
  const originX = isKitchen ? 930 - ((cameraX * 0.015) % 180) + 84 : sun.x;
  const originY = isKitchen ? 220 : sun.y;
  const colour = isKitchen ? 'rgba(150, 182, 220, 0.035)' : 'rgba(255, 213, 145, 0.038)';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = colour;
  for (let index = 0; index < 6; index += 1) {
    const drift = Math.sin(time * 0.18 + index * 1.3) * 28;
    const left = originX - 280 + index * 110 + drift;
    const right = left + 64 + (index % 3) * 22;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(left, FIELD.height);
    ctx.lineTo(right, FIELD.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawSky(ctx, stageIndex, cameraX, time, options = {}) {
  const stage = stageAt(stageIndex);
  const palette = paletteAt(stageIndex);
  const sky = buildSky(ctx, stage, palette);
  ctx.drawImage(sky, 0, 0);
  if (stage.id === 'kitchen') {
    drawGodRays(ctx, stageIndex, cameraX, time, options);
    return;
  }

  const sun = sunForStage(stageIndex, cameraX, time, options);
  const sprite = buildSun(ctx, stage, palette);
  ctx.drawImage(sprite, sun.x - 310, sun.y - 310);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255, 230, 180, 0.08)';
  ctx.fillRect(sun.x - 230, sun.y - 1, 460, 2);
  ctx.fillRect(sun.x - 150, sun.y + 13, 300, 1);
  ctx.fillRect(sun.x - 1, sun.y - 110, 2, 220);
  ctx.restore();

  drawCloudBands(ctx, stage, palette, cameraX, time);
  drawBirds(ctx, time);
  drawGodRays(ctx, stageIndex, cameraX, time, options);
}

export function drawRidges(ctx, stageIndex, cameraX, time) {
  const stage = stageAt(stageIndex);
  const palette = paletteAt(stageIndex);
  if (stage.id === 'kitchen') return;
  const layers = [
    { depth: 0.018, base: 438 },
    { depth: 0.045, base: 484 },
    { depth: 0.082, base: 530 },
  ];
  for (let index = 0; index < layers.length; index += 1) {
    const layer = layers[index];
    const canvas = buildRidge(ctx, stage, palette, index);
    let offset = -((cameraX * layer.depth) % RIDGE_WIDTH);
    if (offset > 0) offset -= RIDGE_WIDTH;
    const y = layer.base - 118;
    ctx.drawImage(canvas, offset, y);
    ctx.drawImage(canvas, offset + RIDGE_WIDTH, y);
    ctx.fillStyle = index === 0 ? 'rgba(232, 161, 58, 0.035)' : 'rgba(232, 161, 58, 0.05)';
    ctx.fillRect(0, layer.base + 24, FIELD.width, 46);
  }
}

export function drawHaze(ctx, stageIndex, cameraX, time) {
  const stage = stageAt(stageIndex);
  const kitchen = stage.id === 'kitchen';
  ctx.save();
  for (let index = 0; index < 5; index += 1) {
    const y = (kitchen ? 380 : 466) + index * 42;
    const x = ((cameraX * (0.035 + index * 0.008) + time * (4 + index)) % 1700) - 240;
    ctx.fillStyle = kitchen
      ? `rgba(255, 138, 61, ${0.022 + index * 0.006})`
      : `rgba(255, 205, 145, ${0.026 + index * 0.006})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 320, 13 + index * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawDust(ctx, stageIndex, cameraX, time, options = {}) {
  const stage = stageAt(stageIndex);
  const kitchen = stage.id === 'kitchen';
  const count = options.count ?? 34;
  ctx.save();
  for (let index = 0; index < count; index += 1) {
    const speed = 5 + hash01(index * 3.3) * 12;
    const x = ((hash01(index * 5.7 + 2) * 1460 + time * speed + cameraX * 0.14) % 1460) - 90;
    const y = 150 + hash01(index * 8.9 + 4) * 470 + Math.sin(time * 0.8 + index) * 9;
    const size = 0.8 + hash01(index * 2.1) * 2.1;
    const alpha = (kitchen ? 0.16 : 0.13) + hash01(index * 6.1) * 0.22;
    ctx.fillStyle = kitchen
      ? `rgba(255, 190, 135, ${alpha})`
      : `rgba(255, 224, 172, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
