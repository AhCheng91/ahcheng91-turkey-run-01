import { COLORS, FIELD } from './config.js';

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

function drawHaybale(ctx, hazard, sx) {
  const y = hazard.y;
  if (hazard.stacked) {
    ctx.fillStyle = '#b57f28';
    rounded(ctx, sx + 12, y - 46, hazard.w - 24, 48, 10);
    ctx.fill();
    ctx.strokeStyle = '#6b4a1c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#8a5f22';
    ctx.lineWidth = 3;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      ctx.moveTo(sx + 20, y - 38 + index * 8);
      ctx.lineTo(sx + hazard.w - 20, y - 38 + index * 8);
      ctx.stroke();
    }
  }
  const gradient = ctx.createLinearGradient(sx, y, sx, y + hazard.h);
  gradient.addColorStop(0, COLORS.wheat);
  gradient.addColorStop(0.55, COLORS.amber);
  gradient.addColorStop(1, '#b77a25');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#7a5220';
  ctx.lineWidth = 2.4;
  rounded(ctx, sx, y, hazard.w, hazard.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(122, 82, 32, 0.6)';
  ctx.lineWidth = 2;
  for (let index = 1; index < 6; index += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 8, y + (hazard.h / 6) * index);
    ctx.lineTo(sx + hazard.w - 8, y + (hazard.h / 6) * index);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5b3a18';
  ctx.lineWidth = 5;
  for (const offset of [0.27, 0.73]) {
    ctx.beginPath();
    ctx.moveTo(sx + hazard.w * offset, y + 4);
    ctx.lineTo(sx + hazard.w * offset, y + hazard.h - 4);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(247, 236, 208, 0.4)';
  ctx.lineWidth = 1.4;
  for (let index = 0; index < 8; index += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 10 + index * 11, y + 6);
    ctx.lineTo(sx + 14 + index * 11, y + 22);
    ctx.stroke();
  }
}

function drawFence(ctx, hazard, sx) {
  const y = hazard.y;
  ctx.strokeStyle = COLORS.wood;
  ctx.fillStyle = COLORS.wood;
  ctx.lineWidth = 3;
  for (const postX of [sx + 8, sx + hazard.w - 16]) {
    rounded(ctx, postX, y, 12, hazard.h + 8, 3);
    ctx.fillStyle = '#6b4326';
    ctx.fill();
    ctx.strokeStyle = '#4a2d1a';
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a5c3c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let index = 0; index < 3; index += 1) {
    const railY = y + 10 + index * 16;
    ctx.beginPath();
    ctx.moveTo(sx + 6, railY);
    ctx.lineTo(sx + hazard.w - 6, railY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 8, railY - 2);
    ctx.lineTo(sx + hazard.w - 8, railY - 2);
    ctx.stroke();
    ctx.strokeStyle = '#8a5c3c';
    ctx.lineWidth = 7;
  }
}

function drawGoose(ctx, hazard, sx, time) {
  const y = hazard.y;
  const flap = Math.sin(time * 8 + hazard.phase) * 0.5;
  ctx.fillStyle = 'rgba(36, 26, 28, 0.2)';
  ctx.beginPath();
  ctx.ellipse(sx + 25, GROUND + 2, 23, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4efe2';
  ctx.strokeStyle = '#b9ad96';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(sx + 22, y + 28, 20, 15, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.translate(sx + 18, y + 20);
  ctx.rotate(-0.5 + flap);
  ctx.fillStyle = '#e9e2d0';
  ctx.beginPath();
  ctx.ellipse(-4, 0, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#f4efe2';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx + 33, y + 22);
  ctx.quadraticCurveTo(sx + 38, y + 6, sx + 35, y + 2);
  ctx.stroke();
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.arc(sx + 35, y + 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9ad96';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#e08a2c';
  ctx.beginPath();
  ctx.moveTo(sx + 41, y - 1);
  ctx.lineTo(sx + 51, y + 2);
  ctx.lineTo(sx + 41, y + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.charcoal;
  ctx.beginPath();
  ctx.arc(sx + 37, y - 1, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9782f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + 17, y + 42);
  ctx.lineTo(sx + 13, GROUND);
  ctx.moveTo(sx + 27, y + 42);
  ctx.lineTo(sx + 31, GROUND);
  ctx.stroke();
}

function drawPumpkin(ctx, hazard, sx) {
  const cx = sx + hazard.w / 2;
  const cy = hazard.y + hazard.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(hazard.roll);
  const gradient = ctx.createRadialGradient(-8, -10, 4, 0, 0, 34);
  gradient.addColorStop(0, '#f28a2e');
  gradient.addColorStop(0.7, COLORS.burnt);
  gradient.addColorStop(1, '#8f341c');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 45, 20, 0.75)';
  ctx.lineWidth = 2;
  for (let index = -2; index <= 2; index += 1) {
    ctx.beginPath();
    ctx.ellipse(index * 6, 0, 6, 23, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#6f7d35';
  ctx.beginPath();
  ctx.roundRect(-3, -30, 7, 10, 3);
  ctx.fill();
  ctx.restore();
}

function drawLog(ctx, hazard, sx) {
  const y = hazard.y;
  ctx.fillStyle = 'rgba(36, 26, 28, 0.18)';
  ctx.beginPath();
  ctx.ellipse(sx + hazard.w / 2, GROUND + 2, hazard.w / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const gradient = ctx.createLinearGradient(sx, y, sx, y + hazard.h);
  gradient.addColorStop(0, '#8a5a34');
  gradient.addColorStop(0.5, '#6b4326');
  gradient.addColorStop(1, '#4a2d1a');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#3b2417';
  ctx.lineWidth = 2.4;
  rounded(ctx, sx, y + 4, hazard.w, hazard.h - 8, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c08a52';
  ctx.beginPath();
  ctx.ellipse(sx + hazard.w - 8, y + hazard.h / 2, 10, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 1.6;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.ellipse(sx + hazard.w - 8, y + hazard.h / 2, 7 - index * 2.4, 13 - index * 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.4)';
  ctx.lineWidth = 1.4;
  for (let index = 0; index < 4; index += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 18 + index * 26, y + 10);
    ctx.lineTo(sx + 28 + index * 26, y + 20);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx + 34, y + 6);
  ctx.lineTo(sx + 26, y - 8);
  ctx.stroke();
}

function drawBasket(ctx, hazard, sx) {
  ctx.strokeStyle = '#7a5a36';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sx + hazard.w / 2 + Math.sin(hazard.phase) * 10, 0);
  ctx.lineTo(sx + hazard.w / 2, hazard.y + 4);
  ctx.stroke();
  const y = hazard.y;
  ctx.fillStyle = '#8a5a34';
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + 4, y + 16);
  ctx.quadraticCurveTo(sx + hazard.w / 2, y - 8, sx + hazard.w - 4, y + 16);
  ctx.stroke();
  ctx.fillStyle = '#a86b3c';
  rounded(ctx, sx + 6, y + 16, hazard.w - 12, 38, 6);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(91, 58, 34, 0.65)';
  ctx.lineWidth = 2;
  for (let index = 1; index < 4; index += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 8, y + 16 + index * 9);
    ctx.lineTo(sx + hazard.w - 8, y + 16 + index * 9);
    ctx.stroke();
  }
  for (let index = 1; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 6 + index * 14, y + 16);
    ctx.lineTo(sx + 6 + index * 14, y + 54);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.burnt;
  ctx.beginPath();
  ctx.arc(sx + 20, y + 18, 8, Math.PI, 0);
  ctx.arc(sx + 38, y + 17, 7, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = COLORS.forest;
  ctx.beginPath();
  ctx.ellipse(sx + 29, y + 13, 8, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + 8, y + 54);
  ctx.lineTo(sx + hazard.w - 8, y + 54);
  ctx.stroke();
}

function drawApple(ctx, hazard, sx, time) {
  ctx.fillStyle = 'rgba(36, 26, 28, 0.16)';
  ctx.beginPath();
  ctx.ellipse(sx + 16, GROUND + 2, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  const y = hazard.y;
  if (y < GROUND - hazard.h - 2) {
    ctx.strokeStyle = 'rgba(247, 236, 208, 0.22)';
    ctx.lineWidth = 2;
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.moveTo(sx + 8 + index * 7, y - 12 - index * 6);
      ctx.lineTo(sx + 10 + index * 7, y - 26 - index * 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = COLORS.burnt;
  ctx.strokeStyle = '#7a2a1c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(sx + 16, y + 18, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(247, 236, 208, 0.4)';
  ctx.beginPath();
  ctx.ellipse(sx + 10, y + 12, 4.5, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + 16, y + 5);
  ctx.lineTo(sx + 18, y - 4);
  ctx.stroke();
  ctx.fillStyle = COLORS.forest;
  ctx.beginPath();
  ctx.ellipse(sx + 24, y + 1, 8, 3.4, -0.4, 0, Math.PI * 2);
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

  ctx.strokeStyle = 'rgba(143, 166, 200, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 56, baseY - 4);
  ctx.lineTo(cx - 56, baseY - 118);
  ctx.quadraticCurveTo(cx - 30, baseY - 160, cx - 6, baseY - 174);
  ctx.stroke();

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
  ctx.fillStyle = '#ff8a3d';
  ctx.beginPath();
  ctx.moveTo(cx - 26, baseY - 2);
  ctx.lineTo(cx - 26, mouthY - 16);
  ctx.quadraticCurveTo(cx, mouthY - 50, cx + 26, mouthY - 16);
  ctx.lineTo(cx + 26, baseY - 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2a1813';
  ctx.fillRect(cx + 22, baseY - 184, 16, 34);
  ctx.fillStyle = '#1d0f0c';
  ctx.fillRect(cx + 18, baseY - 190, 24, 8);

  ctx.strokeStyle = '#c7ccd4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 26, baseY - 4);
  ctx.lineTo(cx + 26, baseY - 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(199, 204, 212, 0.7)';
  ctx.lineWidth = 1.5;
  for (let index = -3; index <= 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + index * 8, baseY - 10);
    ctx.lineTo(cx + index * 8, baseY);
    ctx.stroke();
  }

  const puffs = Math.sin(time * 2.2 + hazard.phase);
  ctx.fillStyle = 'rgba(240, 204, 125, 0.16)';
  ctx.beginPath();
  ctx.arc(cx + 30 + puffs * 4, baseY - 206 - Math.abs(puffs) * 10, 9, 0, Math.PI * 2);
  ctx.arc(cx + 22 + puffs * 7, baseY - 226, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlameTongues(ctx, hazard, sx, time) {
  if (hazard.intensity <= 0) return;
  const cx = sx + hazard.w / 2;
  const baseY = GROUND - 2;
  const strength = hazard.intensity;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let index = 0; index < 6; index += 1) {
    const offset = (index - 2.5) * 8;
    const wobble = Math.sin(time * 11 + index * 1.7 + hazard.phase) * 6;
    const height = hazard.h * strength * (0.55 + 0.34 * Math.abs(Math.sin(time * 7 + index)));
    const width = 16 + Math.sin(time * 9 + index) * 4;
    const x = cx + offset + wobble;
    const gradient = ctx.createLinearGradient(x, baseY, x, baseY - height);
    gradient.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
    gradient.addColorStop(0.35, 'rgba(255, 170, 60, 0.85)');
    gradient.addColorStop(0.75, 'rgba(200, 85, 43, 0.6)');
    gradient.addColorStop(1, 'rgba(200, 85, 43, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x - width / 2, baseY);
    ctx.quadraticCurveTo(x - width * 0.7, baseY - height * 0.55, x + Math.sin(time * 5 + index) * 5, baseY - height);
    ctx.quadraticCurveTo(x + width * 0.7, baseY - height * 0.55, x + width / 2, baseY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 248, 210, 0.9)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 22 * strength, 14 * strength, 26 * strength, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (let index = 0; index < 4; index += 1) {
    const sparkTime = (time * 1.7 + index * 0.37) % 1;
    const sparkX = cx + Math.sin(index * 2.4 + time * 4) * 26;
    const sparkY = baseY - 30 - sparkTime * 110 * strength;
    ctx.fillStyle = `rgba(255, 207, 92, ${(1 - sparkTime) * 0.8})`;
    ctx.beginPath();
    ctx.arc(sparkX, sparkY, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKnife(ctx, hazard, sx, time) {
  const cx = sx + hazard.w / 2;
  const cy = hazard.y + hazard.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  if (!hazard.fixed) {
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(86, 0);
    ctx.stroke();
  }
  ctx.rotate(time * 11 + hazard.phase);
  ctx.fillStyle = COLORS.wood;
  ctx.strokeStyle = '#4a2d1a';
  ctx.lineWidth = 1.6;
  rounded(ctx, -34, -5, 22, 10, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.steel;
  ctx.strokeStyle = '#6c7480';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-13, -8);
  ctx.lineTo(34, -3);
  ctx.lineTo(38, 0);
  ctx.lineTo(34, 4);
  ctx.lineTo(-13, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10, -6);
  ctx.lineTo(33, -2);
  ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.arc(-22, 0, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPot(ctx, hazard, sx) {
  const cx = sx + hazard.w / 2;
  const cy = hazard.y + hazard.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(hazard.roll);
  const gradient = ctx.createLinearGradient(0, -24, 0, 24);
  gradient.addColorStop(0, '#59606b');
  gradient.addColorStop(0.45, '#2f353d');
  gradient.addColorStop(1, '#171b20');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#101316';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 29, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3f464f';
  ctx.beginPath();
  ctx.ellipse(0, -8, 25, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f1215';
  ctx.stroke();
  ctx.strokeStyle = '#727a85';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -8, 18, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#1b1f24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-29, -2);
  ctx.lineTo(-38, -2);
  ctx.moveTo(29, -2);
  ctx.lineTo(38, -2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 246, 226, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-10, -13, 8, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSteam(ctx, hazard, sx, time) {
  ctx.fillStyle = '#2a2f35';
  ctx.strokeStyle = '#101316';
  ctx.lineWidth = 2;
  rounded(ctx, sx + 2, GROUND - 12, hazard.w - 4, 12, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#6c7480';
  ctx.lineWidth = 1.4;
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
  for (let index = 0; index < 5; index += 1) {
    const life = ((time * 0.55 + index * 0.21 + hazard.phase) % 1);
    const y = GROUND - 14 - life * hazard.h * hazard.intensity;
    const x = sx + hazard.w / 2 + Math.sin(time * 3 + index * 1.9) * 16 * life;
    const radius = 8 + life * 16;
    const alpha = (1 - life) * 0.45 * hazard.intensity;
    ctx.fillStyle = `rgba(247, 236, 208, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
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
      drawOven(ctx, hazard, sx, time);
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
