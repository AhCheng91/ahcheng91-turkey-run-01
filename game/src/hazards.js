import { COLORS, FIELD } from './config.js';
import { hash01 } from './random.js';

export const HAZARD = {
  HAYBALE: 'haybale',
  FENCE: 'fence',
  GOOSE: 'goose',
  PUMPKIN: 'pumpkin',
  LOG: 'log',
  BASKET: 'basket',
  APPLE: 'apple',
  FLAME: 'flame',
  KNIFE: 'knife',
  POT: 'pot',
  STEAM: 'steam',
};

const GROUND = FIELD.groundY;

export function makeHazard(kind, x, options = {}) {
  const base = {
    kind,
    x,
    baseX: x,
    phase: options.phase ?? 0,
    variant: options.variant ?? 0,
    active: true,
    roll: 0,
    warn: false,
    intensity: 0,
  };
  switch (kind) {
    case HAZARD.HAYBALE: {
      const wide = options.variant === 1;
      const w = wide ? 96 : 86;
      const h = wide ? 54 : 62;
      return { ...base, w, h, y: GROUND - h, baseY: GROUND - h, stacked: options.variant === 2 };
    }
    case HAZARD.FENCE:
      return { ...base, w: 120, h: 46, y: GROUND - 46, baseY: GROUND - 46 };
    case HAZARD.GOOSE:
      return { ...base, w: 48, h: 42, y: GROUND - 42, baseY: GROUND - 42, peck: options.phase ?? 0 };
    case HAZARD.PUMPKIN:
      return { ...base, w: 56, h: 48, y: GROUND - 48, baseY: GROUND - 48, speed: options.speed ?? 64 + (options.variant ?? 0) * 12 };
    case HAZARD.LOG:
      return { ...base, w: 130, h: 44, y: GROUND - 44, baseY: GROUND - 44 };
    case HAZARD.BASKET:
      return {
        ...base,
        w: 54,
        h: 56,
        y: GROUND - 180,
        baseY: GROUND - 180,
        amp: options.amp ?? 48,
        speed: options.speed ?? 1.7,
      };
    case HAZARD.APPLE:
      return {
        ...base,
        w: 30,
        h: 32,
        y: GROUND - 292,
        startY: GROUND - 292,
        baseY: GROUND - 292,
        period: options.period ?? 2.6,
        fallTime: 0.9,
        restTime: 1.15,
      };
    case HAZARD.FLAME:
      return {
        ...base,
        w: 58,
        h: 124,
        y: GROUND - 136,
        baseY: GROUND - 136,
        period: options.period ?? 2.35,
        activeDuration: options.activeDuration ?? 1.05,
        warning: 0.28,
      };
    case HAZARD.KNIFE:
      return {
        ...base,
        w: 70,
        h: 34,
        y: GROUND - 128,
        baseY: GROUND - 128,
        speed: options.speed ?? 330,
        span: 540,
        fixed: options.fixed ?? false,
      };
    case HAZARD.POT:
      return { ...base, w: 58, h: 46, y: GROUND - 46, baseY: GROUND - 46, speed: options.speed ?? 88 + (options.variant ?? 0) * 10 };
    case HAZARD.STEAM:
      return {
        ...base,
        w: 54,
        h: 96,
        y: GROUND - 104,
        baseY: GROUND - 104,
        period: options.period ?? 2.5,
        activeDuration: options.activeDuration ?? 0.95,
      };
    default:
      return { ...base, w: 60, h: 60, y: GROUND - 60, baseY: GROUND - 60 };
  }
}

export function updateHazard(hazard, time, dt) {
  switch (hazard.kind) {
    case HAZARD.GOOSE:
      hazard.y = hazard.baseY - Math.abs(Math.sin(time * 4.2 + hazard.phase)) * 6;
      break;
    case HAZARD.PUMPKIN:
      hazard.x -= hazard.speed * dt;
      hazard.roll += (hazard.speed * dt) / 26;
      break;
    case HAZARD.POT:
      hazard.x -= hazard.speed * dt;
      hazard.roll += (hazard.speed * dt) / 24;
      break;
    case HAZARD.BASKET:
      hazard.x = hazard.baseX + Math.sin(time * hazard.speed + hazard.phase) * hazard.amp;
      hazard.y = hazard.baseY + Math.sin(time * 2.1 + hazard.phase) * 4;
      break;
    case HAZARD.APPLE: {
      const cycle = (time + hazard.phase) % hazard.period;
      if (cycle < hazard.fallTime) {
        const progress = cycle / hazard.fallTime;
        hazard.y = hazard.startY + (GROUND - hazard.h - hazard.startY) * progress * progress;
      } else if (cycle < hazard.fallTime + hazard.restTime) {
        hazard.y = GROUND - hazard.h;
      } else {
        hazard.y = hazard.startY;
      }
      break;
    }
    case HAZARD.FLAME: {
      const cycle = (time + hazard.phase) % hazard.period;
      hazard.active = cycle < hazard.activeDuration;
      hazard.warn = !hazard.active && cycle < hazard.activeDuration + hazard.warning;
      hazard.intensity = hazard.active ? 1 : hazard.warn ? 0.18 : 0;
      break;
    }
    case HAZARD.KNIFE:
      if (hazard.fixed) {
        hazard.x = hazard.baseX;
      } else {
        const travel = (time * hazard.speed + hazard.phase * 140) % hazard.span;
        hazard.x = hazard.baseX + hazard.span * 0.5 - travel;
      }
      break;
    case HAZARD.STEAM: {
      const cycle = (time + hazard.phase) % hazard.period;
      hazard.active = cycle < hazard.activeDuration;
      hazard.warn = !hazard.active && cycle < hazard.activeDuration + 0.3;
      hazard.intensity = hazard.active ? 1 : hazard.warn ? 0.25 : 0;
      break;
    }
    default:
      break;
  }
}

export function hazardBox(hazard) {
  if (hazard.kind === HAZARD.FLAME || hazard.kind === HAZARD.STEAM) {
    if (!hazard.active) return null;
  }
  if (hazard.kind === HAZARD.APPLE && hazard.y < GROUND - 250) return null;
  return { x: hazard.x, y: hazard.y, width: hazard.w, height: hazard.h };
}

function rounded(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

function plumShadow(ctx, x, y, rx, ry, alpha = 0.24) {
  const gradient = ctx.createRadialGradient(x, y, 1, x, y, rx);
  gradient.addColorStop(0, `rgba(58, 35, 51, ${alpha})`);
  gradient.addColorStop(0.65, `rgba(48, 28, 42, ${alpha * 0.45})`);
  gradient.addColorStop(1, 'rgba(36, 26, 28, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHaybale(ctx, hazard, sx) {
  const x = sx;
  const y = hazard.y;
  const w = hazard.w;
  const h = hazard.h;
  ctx.fillStyle = 'rgba(58, 35, 51, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.55, GROUND + 3, w * 0.54, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (hazard.stacked) {
    ctx.save();
    ctx.translate(x + w / 2, y - 22);
    ctx.scale(0.82, 0.82);
    ctx.translate(-x - w / 2, -y + 22);
    drawHaybale(ctx, { ...hazard, stacked: false, y: y - 30, h: h * 0.68 }, sx + 12);
    ctx.restore();
  }

  const top = y;
  const bottom = y + h;
  ctx.beginPath();
  ctx.moveTo(x + 6, bottom - 3);
  ctx.quadraticCurveTo(x - 2, bottom - h * 0.5, x + 8, top + h * 0.22);
  for (let lobe = 0; lobe < 5; lobe += 1) {
    const lx = x + 8 + (lobe / 5) * (w - 16);
    const nx = x + 8 + ((lobe + 1) / 5) * (w - 16);
    ctx.quadraticCurveTo((lx + nx) * 0.5, top - 6 - (lobe % 2) * 2, nx, top + h * 0.18);
  }
  ctx.quadraticCurveTo(x + w + 2, bottom - h * 0.5, x + w - 6, bottom - 3);
  ctx.quadraticCurveTo(x + w / 2, bottom + 5, x + 6, bottom - 3);
  ctx.closePath();
  const straw = ctx.createLinearGradient(x, top, x, bottom);
  straw.addColorStop(0, '#f0cc7d');
  straw.addColorStop(0.42, '#e8a13a');
  straw.addColorStop(0.78, '#c8772a');
  straw.addColorStop(1, '#8a4a1a');
  ctx.fillStyle = straw;
  ctx.fill();
  ctx.strokeStyle = '#5b3a18';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.lineCap = 'round';
  for (let stroke = 0; stroke < 32; stroke += 1) {
    const px = x + 8 + hash01(stroke * 3.1) * (w - 16);
    const py = top + 8 + hash01(stroke * 5.7) * (h - 14);
    const length = 5 + hash01(stroke * 2.3) * 12;
    const bend = Math.sin(py * 0.2 + stroke) * 4;
    ctx.strokeStyle = stroke % 3 === 0 ? 'rgba(91, 58, 24, 0.5)' : 'rgba(255, 224, 172, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + length * 0.5, py + bend, px + length, py + bend * 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 12, top + 8);
  ctx.quadraticCurveTo(x + w / 2, top + 2, x + w - 12, top + 9);
  ctx.stroke();

  for (const offset of [0.28, 0.72]) {
    const tx = x + w * offset;
    ctx.strokeStyle = '#5b3a18';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(tx, top + 6);
    ctx.quadraticCurveTo(tx - 2, top + h * 0.55, tx + 1, bottom - 5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 224, 172, 0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(tx - 1, top + 8);
    ctx.lineTo(tx, bottom - 7);
    ctx.stroke();
    ctx.strokeStyle = '#3a2333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(tx, top + h * 0.45, 4, 2.6, -0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawFence(ctx, hazard, sx) {
  const y = hazard.y;
  const w = hazard.w;
  const h = hazard.h;
  ctx.fillStyle = 'rgba(58, 35, 51, 0.22)';
  ctx.beginPath();
  ctx.ellipse(sx + w / 2 + 8, GROUND + 3, w * 0.48, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const postX of [sx + 6, sx + w - 20]) {
    const wood = ctx.createLinearGradient(postX, y, postX + 14, y);
    wood.addColorStop(0, '#8a5c3c');
    wood.addColorStop(0.5, '#6b4326');
    wood.addColorStop(1, '#3a2333');
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(postX, y + h + 8);
    ctx.quadraticCurveTo(postX - 1, y + h * 0.45, postX + 2, y + 3);
    ctx.lineTo(postX + 10, y);
    ctx.quadraticCurveTo(postX + 13, y + h * 0.4, postX + 13, y + h + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 36, 28, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 196, 130, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(postX + 2, y + 8);
    ctx.quadraticCurveTo(postX + 3, y + h * 0.5, postX + 4, y + h + 6);
    ctx.stroke();
  }

  for (let index = 0; index < 3; index += 1) {
    const railY = y + 9 + index * 16;
    const rail = ctx.createLinearGradient(0, railY - 3, 0, railY + 5);
    rail.addColorStop(0, '#a97145');
    rail.addColorStop(0.55, '#7a4a2c');
    rail.addColorStop(1, '#4a2d1a');
    ctx.fillStyle = rail;
    ctx.beginPath();
    ctx.moveTo(sx + 4, railY + 3);
    ctx.quadraticCurveTo(sx + w * 0.35, railY - 2, sx + w - 8, railY + 1);
    ctx.lineTo(sx + w - 6, railY + 6);
    ctx.quadraticCurveTo(sx + w * 0.45, railY + 7, sx + 6, railY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 36, 28, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 205, 140, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx + 8, railY);
    ctx.quadraticCurveTo(sx + w * 0.45, railY - 2, sx + w - 10, railY + 1);
    ctx.stroke();
  }

  for (let tuft = 0; tuft < 7; tuft += 1) {
    const tx = sx + 10 + tuft * (w - 20) / 6;
    const th = 8 + hash01(tuft * 4.1) * 12;
    ctx.strokeStyle = tuft % 2 === 0 ? '#5b3320' : '#7a4a2c';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, GROUND);
    ctx.quadraticCurveTo(tx - 2, GROUND - th * 0.55, tx + Math.sin(tuft) * 3, GROUND - th);
    ctx.stroke();
  }
}

function drawGoose(ctx, hazard, sx, time) {
  const y = hazard.y;
  const flap = Math.sin(time * 8 + hazard.phase) * 0.45;
  const peck = Math.max(0, Math.sin(time * 2.4 + hazard.phase)) * 0.5;
  ctx.fillStyle = 'rgba(58, 35, 51, 0.22)';
  ctx.beginPath();
  ctx.ellipse(sx + 25, GROUND + 2, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 205, 145, 0.18)';
  ctx.beginPath();
  ctx.arc(sx + 4, GROUND - 5, 10, 0, Math.PI * 2);
  ctx.arc(sx - 2, GROUND - 10, 7, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createLinearGradient(sx + 4, y + 10, sx + 44, y + 44);
  body.addColorStop(0, '#fffaf0');
  body.addColorStop(0.55, '#f4efe2');
  body.addColorStop(1, '#cfc4ad');
  ctx.fillStyle = body;
  ctx.strokeStyle = 'rgba(91, 80, 64, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(sx + 23, y + 29, 22, 16, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let layer = 0; layer < 3; layer += 1) {
    ctx.save();
    ctx.translate(sx + 16 - layer * 2, y + 24 + layer * 2);
    ctx.rotate(-0.5 + flap + layer * 0.08);
    const wing = ctx.createLinearGradient(-14, -6, 12, 8);
    wing.addColorStop(0, '#fffaf0');
    wing.addColorStop(0.55, '#e9e2d0');
    wing.addColorStop(1, '#bfb39a');
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 15 - layer * 2, 6 - layer, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(91, 80, 64, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  const neckX = sx + 34;
  const neckY = y + 22;
  const headX = sx + 38 + Math.sin(time * 2 + hazard.phase) * 2;
  const headY = y + 2 + peck * 12;
  ctx.strokeStyle = '#f4efe2';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.bezierCurveTo(neckX + 8, neckY - 10, headX - 8, headY + 12, headX, headY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(191, 179, 154, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(neckX + 3, neckY);
  ctx.bezierCurveTo(neckX + 9, neckY - 9, headX - 6, headY + 11, headX + 2, headY + 2);
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = 'rgba(91, 80, 64, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(headX, headY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e08a2c';
  ctx.beginPath();
  ctx.moveTo(headX + 5, headY - 2);
  ctx.quadraticCurveTo(headX + 15, headY, headX + 6, headY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a1c';
  ctx.beginPath();
  ctx.arc(headX + 2, headY - 2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b3320';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(headX - 2, headY - 7);
  ctx.lineTo(headX + 4, headY - 5);
  ctx.stroke();

  ctx.strokeStyle = '#d9782f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(sx + 17, y + 42);
  ctx.lineTo(sx + 14, GROUND);
  ctx.moveTo(sx + 28, y + 42);
  ctx.lineTo(sx + 31, GROUND);
  ctx.stroke();
  ctx.strokeStyle = '#a9501e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sx + 14, GROUND);
  ctx.lineTo(sx + 9, GROUND);
  ctx.moveTo(sx + 14, GROUND);
  ctx.lineTo(sx + 16, GROUND - 3);
  ctx.moveTo(sx + 31, GROUND);
  ctx.lineTo(sx + 36, GROUND);
  ctx.moveTo(sx + 31, GROUND);
  ctx.lineTo(sx + 29, GROUND - 3);
  ctx.stroke();
}

function drawPumpkin(ctx, hazard, sx) {
  const cx = sx + hazard.w / 2;
  const cy = hazard.y + hazard.h / 2;
  ctx.save();
  if (hazard.speed) {
    ctx.strokeStyle = 'rgba(232, 161, 58, 0.18)';
    ctx.lineWidth = 3;
    for (let blur = 0; blur < 3; blur += 1) {
      ctx.beginPath();
      ctx.arc(cx + 18 + blur * 5, cy, 22 + blur * 3, -0.7, 0.7);
      ctx.stroke();
    }
  }
  ctx.translate(cx, cy);
  ctx.rotate(hazard.roll);
  const base = ctx.createRadialGradient(-8, -10, 3, 0, 0, 30);
  base.addColorStop(0, '#f6a23a');
  base.addColorStop(0.6, '#c8552b');
  base.addColorStop(1, '#7a2a1c');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let rib = 0; rib < 7; rib += 1) {
    const offset = (rib - 3) * 6.6;
    const shade = ctx.createLinearGradient(offset - 5, -20, offset + 5, 20);
    shade.addColorStop(0, 'rgba(255, 205, 120, 0.28)');
    shade.addColorStop(0.5, rib % 2 === 0 ? 'rgba(200, 85, 43, 0.18)' : 'rgba(122, 42, 28, 0.24)');
    shade.addColorStop(1, 'rgba(91, 51, 32, 0.18)');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.ellipse(offset, 0, 4.8, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(122, 45, 20, 0.55)';
  ctx.lineWidth = 1.2;
  for (let rib = 0; rib < 7; rib += 1) {
    const offset = (rib - 3) * 6.6;
    ctx.beginPath();
    ctx.ellipse(offset, 0, 5, 22, 0, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 246, 226, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-10, -10, 6, 4, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4f6336';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -23);
  ctx.quadraticCurveTo(-2, -32, 6, -35);
  ctx.stroke();
  ctx.strokeStyle = '#6d7d3f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, -35);
  ctx.quadraticCurveTo(14, -33, 12, -27);
  ctx.stroke();
  ctx.restore();
}

function drawLog(ctx, hazard, sx) {
  const y = hazard.y;
  const w = hazard.w;
  const h = hazard.h;
  ctx.fillStyle = 'rgba(58, 35, 51, 0.22)';
  ctx.beginPath();
  ctx.ellipse(sx + w / 2 + 8, GROUND + 2, w * 0.52, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const bark = ctx.createLinearGradient(sx, y, sx, y + h);
  bark.addColorStop(0, '#8a5a34');
  bark.addColorStop(0.45, '#6b4326');
  bark.addColorStop(1, '#3a2333');
  ctx.fillStyle = bark;
  ctx.strokeStyle = '#3b2417';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(sx + 8, y + 8);
  ctx.quadraticCurveTo(sx + w * 0.3, y + 1, sx + w - 8, y + 6);
  ctx.lineTo(sx + w - 4, y + h - 6);
  ctx.quadraticCurveTo(sx + w * 0.55, y + h + 2, sx + 10, y + h - 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.5)';
  ctx.lineWidth = 1.4;
  for (let ridge = 0; ridge < 6; ridge += 1) {
    const rx = sx + 18 + ridge * 16;
    ctx.beginPath();
    ctx.moveTo(rx, y + 8);
    ctx.quadraticCurveTo(rx + 4, y + h * 0.5, rx - 2, y + h - 8);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 196, 130, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(sx + 12, y + 9);
  ctx.quadraticCurveTo(sx + w * 0.45, y + 3, sx + w - 12, y + 8);
  ctx.stroke();
  const cut = ctx.createRadialGradient(sx + w - 10, y + h / 2, 2, sx + w - 10, y + h / 2, 12);
  cut.addColorStop(0, '#e0b47a');
  cut.addColorStop(0.6, '#c08a52');
  cut.addColorStop(1, '#8a5a34');
  ctx.fillStyle = cut;
  ctx.beginPath();
  ctx.ellipse(sx + w - 9, y + h / 2, 10, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 1.4;
  for (let ring = 0; ring < 4; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(sx + w - 9, y + h / 2, 7 - ring * 1.6, 13 - ring * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(79, 99, 54, 0.75)';
  for (let moss = 0; moss < 5; moss += 1) {
    ctx.beginPath();
    ctx.ellipse(sx + 18 + moss * 22, y + 6 + (moss % 2) * 4, 8, 3.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBasket(ctx, hazard, sx) {
  const y = hazard.y;
  const w = hazard.w;
  ctx.strokeStyle = '#7a5a36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx + w / 2, y + 4);
  ctx.quadraticCurveTo(sx + w / 2 + 10, y - 20, sx + w / 2 + 18, y + 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 205, 140, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sx + w / 2 + 1, y + 4);
  ctx.quadraticCurveTo(sx + w / 2 + 11, y - 18, sx + w / 2 + 17, y + 4);
  ctx.stroke();
  const body = ctx.createLinearGradient(sx, y + 14, sx, y + 54);
  body.addColorStop(0, '#b77a45');
  body.addColorStop(0.55, '#8a5a34');
  body.addColorStop(1, '#4a2d1a');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(sx + 6, y + 16);
  ctx.quadraticCurveTo(sx + w / 2, y + 8, sx + w - 6, y + 16);
  ctx.lineTo(sx + w - 9, y + 50);
  ctx.quadraticCurveTo(sx + w / 2, y + 58, sx + 9, y + 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.55)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 8, y + 22 + row * 8);
    ctx.quadraticCurveTo(sx + w / 2, y + 19 + row * 8, sx + w - 8, y + 22 + row * 8);
    ctx.stroke();
  }
  for (let col = 0; col < 4; col += 1) {
    const cx = sx + 12 + col * 10;
    ctx.beginPath();
    ctx.moveTo(cx, y + 18);
    ctx.quadraticCurveTo(cx + 2, y + 36, cx - 1, y + 52);
    ctx.stroke();
  }
  ctx.fillStyle = '#d64532';
  ctx.strokeStyle = '#7a2a1c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(sx + 20, y + 18, 7, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx + 36, y + 17, 6, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 246, 226, 0.4)';
  ctx.beginPath();
  ctx.ellipse(sx + 17, y + 14, 2.5, 1.4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4f6336';
  ctx.beginPath();
  ctx.ellipse(sx + 27, y + 12, 7, 2.6, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawApple(ctx, hazard, sx, time) {
  const y = hazard.y;
  ctx.fillStyle = 'rgba(58, 35, 51, 0.18)';
  ctx.beginPath();
  ctx.ellipse(sx + 16, GROUND + 2, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  if (y < GROUND - hazard.h - 2) {
    ctx.strokeStyle = 'rgba(255, 207, 92, 0.28)';
    ctx.lineWidth = 2;
    for (let index = 0; index < 4; index += 1) {
      ctx.beginPath();
      ctx.arc(sx + 16, y + 16, 14 + index * 3, -0.9, 0.9);
      ctx.stroke();
    }
  }
  const red = ctx.createRadialGradient(sx + 11, y + 12, 2, sx + 16, y + 18, 15);
  red.addColorStop(0, '#f0704f');
  red.addColorStop(0.55, '#d64532');
  red.addColorStop(1, '#7a2a1c');
  ctx.fillStyle = red;
  ctx.strokeStyle = '#7a2a1c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(sx + 16, y + 18, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 246, 226, 0.55)';
  ctx.beginPath();
  ctx.ellipse(sx + 10, y + 12, 4, 5.5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + 16, y + 5);
  ctx.quadraticCurveTo(sx + 17, y - 1, sx + 20, y - 5);
  ctx.stroke();
  const leaf = ctx.createLinearGradient(sx + 20, y - 4, sx + 30, y + 4);
  leaf.addColorStop(0, '#6d7d3f');
  leaf.addColorStop(1, '#3f5b3a');
  ctx.fillStyle = leaf;
  ctx.beginPath();
  ctx.moveTo(sx + 19, y - 2);
  ctx.quadraticCurveTo(sx + 26, y - 8, sx + 32, y - 1);
  ctx.quadraticCurveTo(sx + 25, y + 4, sx + 19, y - 2);
  ctx.closePath();
  ctx.fill();
}

function drawOven(ctx, hazard, sx, time) {
  const cx = sx + hazard.w / 2;
  const baseY = GROUND;
  ctx.fillStyle = '#3b211a';
  ctx.strokeStyle = '#24140f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 56, baseY);
  ctx.lineTo(cx - 56, baseY - 118);
  ctx.quadraticCurveTo(cx, baseY - 176, cx + 56, baseY - 118);
  ctx.lineTo(cx + 56, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const cool = ctx.createLinearGradient(cx - 56, baseY - 176, cx + 22, baseY);
  cool.addColorStop(0, 'rgba(143, 166, 200, 0.2)');
  cool.addColorStop(0.55, 'rgba(143, 166, 200, 0.05)');
  cool.addColorStop(1, 'rgba(143, 166, 200, 0)');
  ctx.fillStyle = cool;
  ctx.beginPath();
  ctx.moveTo(cx - 56, baseY);
  ctx.lineTo(cx - 56, baseY - 118);
  ctx.quadraticCurveTo(cx, baseY - 176, cx + 56, baseY - 118);
  ctx.lineTo(cx + 56, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 74, 44, 0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const rowY = baseY - 24 - row * 24;
    ctx.beginPath();
    ctx.moveTo(cx - 52, rowY);
    ctx.lineTo(cx + 52, rowY);
    ctx.stroke();
    for (let col = 0; col < 3; col += 1) {
      const brickX = cx - 52 + ((row % 2) * 18 + col * 36);
      ctx.beginPath();
      ctx.moveTo(brickX, rowY);
      ctx.lineTo(brickX, rowY - 24);
      ctx.stroke();
    }
  }
  const mouthY = baseY - 30;
  const glow = ctx.createRadialGradient(cx, mouthY - 20, 4, cx, mouthY - 20, 62);
  glow.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
  glow.addColorStop(0.45, 'rgba(255, 138, 61, 0.7)');
  glow.addColorStop(1, 'rgba(143, 47, 38, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, mouthY - 20, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#140b09';
  ctx.beginPath();
  ctx.moveTo(cx - 34, baseY);
  ctx.lineTo(cx - 34, mouthY - 18);
  ctx.quadraticCurveTo(cx, mouthY - 64, cx + 34, mouthY - 18);
  ctx.lineTo(cx + 34, baseY);
  ctx.closePath();
  ctx.fill();
  const fire = ctx.createLinearGradient(cx, baseY, cx, mouthY - 44);
  fire.addColorStop(0, '#ffcf5c');
  fire.addColorStop(0.5, '#ff8a3d');
  fire.addColorStop(1, '#8f2f26');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.moveTo(cx - 26, baseY - 2);
  ctx.lineTo(cx - 26, mouthY - 16);
  ctx.quadraticCurveTo(cx, mouthY - 50, cx + 26, mouthY - 16);
  ctx.lineTo(cx + 26, baseY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c7ccd4';
  ctx.lineWidth = 3;
  for (let bar = -2; bar <= 2; bar += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + bar * 10, baseY - 4);
    ctx.lineTo(cx + bar * 10, baseY - 24);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 26, baseY - 2);
  ctx.lineTo(cx + 26, baseY - 2);
  ctx.stroke();
  for (let shimmer = 0; shimmer < 4; shimmer += 1) {
    ctx.strokeStyle = `rgba(255, 176, 108, ${0.06 + shimmer * 0.01})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = cx - 38; x <= cx + 38; x += 8) {
      const wave = Math.sin(x * 0.08 + time * 4 + shimmer) * (1.5 + shimmer * 0.6);
      if (x === cx - 38) ctx.moveTo(x, mouthY - 60 + shimmer * 8 + wave);
      else ctx.lineTo(x, mouthY - 60 + shimmer * 8 + wave);
    }
    ctx.stroke();
  }
}

function drawFlameTongues(ctx, hazard, sx, time) {
  if (hazard.intensity <= 0) return;
  const cx = sx + hazard.w / 2;
  const baseY = GROUND - 2;
  const strength = hazard.intensity;
  const layers = [
    { width: 28, height: 0.82, colours: ['rgba(255, 248, 210, 0.95)', 'rgba(255, 230, 140, 0.8)', 'rgba(255, 180, 80, 0)'], speed: 9 },
    { width: 42, height: 0.68, colours: ['rgba(255, 190, 70, 0.85)', 'rgba(255, 138, 61, 0.65)', 'rgba(200, 85, 43, 0)'], speed: 7 },
    { width: 58, height: 0.52, colours: ['rgba(200, 85, 43, 0.55)', 'rgba(143, 47, 38, 0.28)', 'rgba(94, 29, 23, 0)'], speed: 5 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let layer = 0; layer < layers.length; layer += 1) {
    const l = layers[layer];
    for (let index = 0; index < 5; index += 1) {
      const offset = (index - 2) * (l.width * 0.28);
      const wobble = Math.sin(time * l.speed + index * 1.7 + hazard.phase + layer) * (5 + layer * 2);
      const height = hazard.h * strength * l.height * (0.62 + 0.3 * Math.abs(Math.sin(time * (l.speed * 0.7) + index)));
      const x = cx + offset + wobble;
      const gradient = ctx.createLinearGradient(x, baseY, x, baseY - height);
      gradient.addColorStop(0, l.colours[0]);
      gradient.addColorStop(0.45, l.colours[1]);
      gradient.addColorStop(1, l.colours[2]);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(x - l.width * 0.18, baseY);
      ctx.quadraticCurveTo(x - l.width * 0.34, baseY - height * 0.55, x + Math.sin(time * 4 + index) * 6, baseY - height);
      ctx.quadraticCurveTo(x + l.width * 0.34, baseY - height * 0.55, x + l.width * 0.18, baseY);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  for (let ember = 0; ember < 8; ember += 1) {
    const life = ((time * 1.4 + ember * 0.19) % 1);
    const x = cx + Math.sin(ember * 2.1 + time * 3.2) * 34;
    const y = baseY - 24 - life * 130 * strength;
    ctx.fillStyle = `rgba(255, 207, 92, ${(1 - life) * 0.8})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (1 - life) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let band = 0; band < 3; band += 1) {
    ctx.strokeStyle = `rgba(255, 190, 120, ${0.06 - band * 0.012})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = cx - 60; x <= cx + 60; x += 10) {
      const y = baseY - 90 - band * 28 + Math.sin(x * 0.1 + time * 4 + band) * 4;
      if (x === cx - 60) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawKnife(ctx, hazard, sx, time) {
  const cx = sx + hazard.w / 2;
  const cy = hazard.y + hazard.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  if (!hazard.fixed) {
    ctx.strokeStyle = 'rgba(255, 207, 92, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 48, -0.8, 0.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 246, 226, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.lineTo(92, 0);
    ctx.stroke();
  }
  ctx.rotate(time * 11 + hazard.phase);
  const handle = ctx.createLinearGradient(-36, -6, -12, 6);
  handle.addColorStop(0, '#8a5a34');
  handle.addColorStop(0.55, '#5b3320');
  handle.addColorStop(1, '#3a2333');
  ctx.fillStyle = handle;
  ctx.strokeStyle = '#4a2d1a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-36, -5);
  ctx.quadraticCurveTo(-24, -8, -12, -5);
  ctx.lineTo(-12, 5);
  ctx.quadraticCurveTo(-24, 8, -36, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c7ccd4';
  for (const rivet of [-30, -20]) {
    ctx.beginPath();
    ctx.arc(rivet, 0, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7a4a2c';
  ctx.beginPath();
  ctx.roundRect(-14, -7, 8, 14, 2);
  ctx.fill();
  const blade = ctx.createLinearGradient(-8, -8, 36, 8);
  blade.addColorStop(0, '#eef2f6');
  blade.addColorStop(0.45, '#c7ccd4');
  blade.addColorStop(1, '#7d8792');
  ctx.fillStyle = blade;
  ctx.strokeStyle = '#5c6670';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-6, -7);
  ctx.quadraticCurveTo(18, -9, 36, -2);
  ctx.quadraticCurveTo(40, 0, 36, 3);
  ctx.quadraticCurveTo(18, 8, -6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, -5);
  ctx.quadraticCurveTo(18, -7, 34, -1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4, 5);
  ctx.quadraticCurveTo(18, 7, 34, 2);
  ctx.stroke();
  ctx.restore();
}

function drawPot(ctx, hazard, sx) {
  const cx = sx + hazard.w / 2;
  const cy = hazard.y + hazard.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(hazard.roll);
  const body = ctx.createLinearGradient(-24, -24, 24, 24);
  body.addColorStop(0, '#6a707a');
  body.addColorStop(0.45, '#343a42');
  body.addColorStop(1, '#171b20');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#101316';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a5058';
  ctx.beginPath();
  ctx.ellipse(0, -7, 25, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f1215';
  ctx.stroke();
  ctx.strokeStyle = '#9aa2ac';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -8, 20, 7, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = '#2a2f35';
  ctx.beginPath();
  ctx.ellipse(0, -12, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f1215';
  ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.strokeStyle = '#4a2d1a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-4, -20, 8, 5, 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#7a4a2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -12, 25, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.strokeStyle = '#1b1f24';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(-38, 0);
  ctx.moveTo(28, 0);
  ctx.lineTo(38, 0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 246, 226, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-10, -10, 7, 3.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 236, 208, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, -26);
  ctx.bezierCurveTo(-6, -36, 8, -44, 0, -54);
  ctx.stroke();
  ctx.restore();
}

function drawSteam(ctx, hazard, sx, time) {
  ctx.fillStyle = '#2a2f35';
  ctx.strokeStyle = '#101316';
  ctx.lineWidth = 1.8;
  rounded(ctx, sx + 2, GROUND - 12, hazard.w - 4, 12, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#6c7480';
  ctx.lineWidth = 1.2;
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 8 + index * 10, GROUND - 10);
    ctx.lineTo(sx + 8 + index * 10, GROUND - 2);
    ctx.stroke();
  }
  if (hazard.intensity <= 0) {
    ctx.fillStyle = 'rgba(240, 204, 125, 0.12)';
    ctx.beginPath();
    ctx.ellipse(sx + hazard.w / 2, GROUND - 16, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  for (let index = 0; index < 7; index += 1) {
    const life = ((time * 0.45 + index * 0.16 + hazard.phase) % 1);
    const y = GROUND - 16 - life * hazard.h * hazard.intensity;
    const x = sx + hazard.w / 2 + Math.sin(time * 2.6 + index * 1.7) * 18 * life;
    const radius = 6 + life * 20;
    const alpha = (1 - life) * 0.32 * hazard.intensity;
    const puff = ctx.createRadialGradient(x, y, 1, x, y, radius);
    puff.addColorStop(0, `rgba(247, 236, 208, ${alpha})`);
    puff.addColorStop(0.55, `rgba(200, 214, 226, ${alpha * 0.55})`);
    puff.addColorStop(1, 'rgba(143, 166, 200, 0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(143, 166, 200, ${alpha * 0.5})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.82, Math.PI * 0.7, Math.PI * 1.3);
    ctx.stroke();
  }
}

export function drawHazard(ctx, hazard, cameraX, time) {
  const sx = hazard.x - cameraX;
  if (sx < -220 || sx > FIELD.width + 220) return;
  switch (hazard.kind) {
    case HAZARD.HAYBALE:
      drawHaybale(ctx, hazard, sx);
      break;
    case HAZARD.FENCE:
      drawFence(ctx, hazard, sx);
      break;
    case HAZARD.GOOSE:
      drawGoose(ctx, hazard, sx, time);
      break;
    case HAZARD.PUMPKIN:
      drawPumpkin(ctx, hazard, sx);
      break;
    case HAZARD.LOG:
      drawLog(ctx, hazard, sx);
      break;
    case HAZARD.BASKET:
      drawBasket(ctx, hazard, sx);
      break;
    case HAZARD.APPLE:
      drawApple(ctx, hazard, sx, time);
      break;
    case HAZARD.FLAME:
      if (hazard.oven !== false) drawOven(ctx, hazard, sx, time);
      drawFlameTongues(ctx, hazard, sx, time);
      break;
    case HAZARD.KNIFE:
      drawKnife(ctx, hazard, sx, time);
      break;
    case HAZARD.POT:
      drawPot(ctx, hazard, sx);
      break;
    case HAZARD.STEAM:
      drawSteam(ctx, hazard, sx, time);
      break;
    default:
      break;
  }
}
