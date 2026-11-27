import {
  COLORS,
  FARMER,
  FIELD,
  FONT,
  HUD,
  LIVES,
  STAGES,
  STAGE_LENGTH_M,
  TOTAL_DISTANCE_M,
} from './config.js';

function formatNumber(value) {
  const digits = String(Math.max(0, Math.floor(value)));
  let out = '';
  for (let index = 0; index < digits.length; index += 1) {
    if (index > 0 && (digits.length - index) % 3 === 0) out += ',';
    out += digits[index];
  }
  return out;
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = '600', family = FONT.ui) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function drawDrumstick(ctx, x, y, size, full, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.55 + Math.sin(time * 2 + x * 0.05) * 0.03);
  const meat = ctx.createRadialGradient(-size * 0.12, -size * 0.16, 2, 0, 0, size * 0.52);
  if (full) {
    meat.addColorStop(0, COLORS.cream);
    meat.addColorStop(0.55, COLORS.wheat);
    meat.addColorStop(1, COLORS.amber);
  } else {
    meat.addColorStop(0, 'rgba(240, 204, 125, 0.14)');
    meat.addColorStop(1, 'rgba(240, 204, 125, 0.06)');
  }
  ctx.fillStyle = meat;
  ctx.strokeStyle = full ? 'rgba(58, 36, 28, 0.7)' : 'rgba(240, 204, 125, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-size * 0.12, -size * 0.06, size * 0.4, size * 0.34, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = full ? COLORS.cream : 'rgba(240, 204, 125, 0.28)';
  ctx.lineWidth = Math.max(3, size * 0.15);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.2, size * 0.16);
  ctx.lineTo(size * 0.5, size * 0.42);
  ctx.stroke();
  ctx.fillStyle = full ? COLORS.cream : 'rgba(240, 204, 125, 0.25)';
  ctx.beginPath();
  ctx.arc(size * 0.52, size * 0.46, size * 0.11, 0, Math.PI * 2);
  ctx.fill();
  if (full) {
    ctx.fillStyle = 'rgba(255, 246, 226, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.22, -size * 0.16, size * 0.1, size * 0.06, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCombo(ctx, state, time) {
  if (state.combo <= 0) return;
  const x = HUD.margin;
  const y = 166;
  const filled = state.combo % 5 === 0 && state.combo > 0 ? 5 : state.combo % 5;
  ctx.save();
  ctx.shadowColor = 'rgba(255, 207, 92, 0.9)';
  ctx.shadowBlur = state.combo >= 4 ? 14 : 6;
  for (let index = 0; index < 5; index += 1) {
    const on = index < filled;
    ctx.fillStyle = on ? COLORS.gold : 'rgba(240, 204, 125, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x + 8 + index * 18, y, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  text(ctx, `×${state.combo}`, x + 5 * 18 + 12, y + 7, 18, COLORS.wheat, 'left', '700');
  if (state.combo >= 5) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 6);
    text(ctx, 'ROW!', x + 5 * 18 + 58, y + 7, 16, COLORS.gold, 'left', '800');
  }
  ctx.restore();
}

function drawProgress(ctx, state) {
  const barX = FIELD.width / 2 - HUD.barWidth / 2;
  const barY = 54;
  const segmentGap = 5;
  const segmentWidth = (HUD.barWidth - segmentGap * 2) / 3;
  const distance = Math.min(TOTAL_DISTANCE_M, state.distanceM);

  text(ctx, `${Math.floor(distance)} m`, FIELD.width / 2, 38, 38, COLORS.cream, 'center', '800', FONT.display);
  text(ctx, `/ ${TOTAL_DISTANCE_M} m`, FIELD.width / 2 + 118, 36, 16, COLORS.wheat, 'left', '600');

  for (let index = 0; index < 3; index += 1) {
    const x = barX + index * (segmentWidth + segmentGap);
    ctx.fillStyle = 'rgba(36, 26, 28, 0.55)';
    ctx.beginPath();
    ctx.roundRect(x, barY, segmentWidth, HUD.barHeight, 4);
    ctx.fill();
    const local = Math.max(0, Math.min(1, (distance - index * STAGE_LENGTH_M) / STAGE_LENGTH_M));
    if (local > 0) {
      ctx.fillStyle = index === state.stageIndex ? COLORS.wheat : COLORS.amber;
      ctx.beginPath();
      ctx.roundRect(x, barY, Math.max(3, segmentWidth * local), HUD.barHeight, 4);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, barY, segmentWidth, HUD.barHeight, 4);
    ctx.stroke();
  }

  const stage = STAGES[state.stageIndex];
  text(
    ctx,
    `STAGE ${state.stageIndex + 1} · ${stage.title}`,
    FIELD.width / 2,
    barY + 26,
    14,
    'rgba(240, 204, 125, 0.9)',
    'center',
    '700',
  );
}

function drawFarmerGauge(ctx, state, time) {
  const x = FIELD.width - HUD.margin;
  const close = state.farmer.distance <= FARMER.warningDistance;
  const pulse = close ? 0.55 + 0.45 * Math.sin(time * 11) : 0;
  text(ctx, 'FARMER', x, 32, 15, close ? COLORS.amber : COLORS.wheat, 'right', '800');
  text(
    ctx,
    `${Math.max(0, Math.floor(state.farmer.distance))} m`,
    x,
    68,
    34,
    close ? COLORS.burnt : COLORS.cream,
    'right',
    '800',
    FONT.display,
  );
  if (close) {
    ctx.save();
    ctx.globalAlpha = 0.45 + pulse * 0.55;
    ctx.fillStyle = COLORS.burnt;
    const arrowX = x - 132;
    ctx.beginPath();
    ctx.moveTo(arrowX, 44);
    ctx.lineTo(arrowX + 20, 30);
    ctx.lineTo(arrowX + 20, 58);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawCornIcon(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(time * 2.4) * 0.08);
  const lobes = [
    { x: -5, y: 1, rx: 5, ry: 9, rot: -0.5 },
    { x: 5, y: 1, rx: 5, ry: 9, rot: 0.5 },
    { x: 0, y: -4, rx: 5, ry: 9, rot: 0 },
  ];
  for (const lobe of lobes) {
    const gradient = ctx.createLinearGradient(lobe.x - 5, lobe.y - 9, lobe.x + 5, lobe.y + 9);
    gradient.addColorStop(0, '#ffcf5c');
    gradient.addColorStop(0.5, COLORS.amber);
    gradient.addColorStop(1, '#c07a24');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(lobe.x, lobe.y, lobe.rx, lobe.ry, lobe.rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(122, 74, 44, 0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = '#4f7a3a';
  ctx.beginPath();
  ctx.ellipse(-7, 8, 4, 7, 0.6, 0, Math.PI * 2);
  ctx.ellipse(7, 8, 4, 7, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHearts(ctx, state, time) {
  const size = 38;
  for (let index = 0; index < LIVES; index += 1) {
    drawDrumstick(ctx, HUD.margin + 16 + index * (size + 8), 48, size, index < state.lives, time);
  }
  const iconX = HUD.margin + 10;
  const labelX = HUD.margin + 34;
  drawCornIcon(ctx, iconX, 88, 0.9, time);
  text(ctx, 'SCORE', labelX, 94, 13, 'rgba(240, 204, 125, 0.8)', 'left', '700');
  text(ctx, formatNumber(state.score), labelX, 128, 30, COLORS.cream, 'left', '800', FONT.display);
}

function drawBanner(ctx, state) {
  if (state.bannerTime <= 0) return;
  const progress = 1 - state.bannerTime / HUD.bannerTime;
  const ease = progress < 0.18 ? progress / 0.18 : progress > 0.82 ? (1 - progress) / 0.18 : 1;
  const width = 540;
  const height = 62;
  const x = FIELD.width / 2 - width / 2 + (1 - ease) * 640;
  const y = 128;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, ease));
  ctx.fillStyle = 'rgba(36, 26, 28, 0.86)';
  ctx.strokeStyle = COLORS.burnt;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  ctx.fillRect(x + 18, y + height / 2 - 1, 48, 2);
  ctx.fillRect(x + width - 66, y + height / 2 - 1, 48, 2);
  text(ctx, state.bannerText, x + width / 2, y + 40, 26, COLORS.cream, 'center', '800', FONT.display);
  ctx.restore();
}

export function drawHud(ctx, state, time) {
  ctx.save();
  drawHearts(ctx, state, time);
  drawCombo(ctx, state, time);
  drawProgress(ctx, state);
  drawFarmerGauge(ctx, state, time);
  drawBanner(ctx, state);
  ctx.restore();
}

export function drawPauseVeil(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(36, 26, 28, 0.7)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const glow = ctx.createRadialGradient(FIELD.width / 2, 300, 20, FIELD.width / 2, 300, 380);
  glow.addColorStop(0, 'rgba(200, 85, 43, 0.18)');
  glow.addColorStop(1, 'rgba(200, 85, 43, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'PAUSED', FIELD.width / 2, 320, 86, COLORS.cream, 'center', '800', FONT.display);
  text(
    ctx,
    'P to resume · R to restart',
    FIELD.width / 2,
    382,
    24,
    COLORS.wheat,
    'center',
    '600',
  );
  const pulse = 0.4 + 0.3 * Math.sin(time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.amber;
  ctx.beginPath();
  ctx.arc(FIELD.width / 2, 430, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
