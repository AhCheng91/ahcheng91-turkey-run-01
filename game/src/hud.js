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

function spacedWidth(ctx, value, size, weight = '700', family = FONT.ui, spacing = 2) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  let width = 0;
  for (const char of String(value)) width += ctx.measureText(char).width + spacing;
  ctx.restore();
  return Math.max(0, width - spacing);
}

function spacedText(
  ctx,
  value,
  x,
  y,
  size,
  colour,
  align = 'left',
  weight = '700',
  family = FONT.ui,
  spacing = 2,
  options = {},
) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = colour;
  if (options.shadow !== false) {
    ctx.shadowColor = 'rgba(20, 10, 16, 0.5)';
    ctx.shadowBlur = options.shadowBlur ?? Math.max(4, size * 0.35);
    ctx.shadowOffsetY = options.shadowOffsetY ?? Math.max(1, size * 0.1);
  }
  const chars = [...String(value)];
  const width = spacedWidth(ctx, value, size, weight, family, spacing);
  let cursor = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  ctx.textAlign = 'left';
  for (const char of chars) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + spacing;
  }
  ctx.restore();
}

function hudNumber(ctx, value, x, y, size, colour, align = 'right', weight = '800') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT.ui}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(20, 10, 16, 0.45)';
  ctx.shadowBlur = Math.max(4, size * 0.22);
  ctx.shadowOffsetY = Math.max(1, size * 0.06);
  ctx.fillText(value, x, y);
  ctx.restore();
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

function drawProgress(ctx, state) {
  const barWidth = HUD.barWidth;
  const barX = FIELD.width / 2 - barWidth / 2;
  const barY = 64;
  const segmentGap = 4;
  const segmentWidth = (barWidth - segmentGap * 2) / 3;
  const distance = Math.min(TOTAL_DISTANCE_M, state.distanceM);
  const distanceText = `${Math.floor(distance)} m`;
  const suffix = `/ ${formatNumber(TOTAL_DISTANCE_M)} m`;
  const distanceWidth = spacedWidth(ctx, distanceText, 42, '800', FONT.ui, 0);
  const suffixWidth = spacedWidth(ctx, suffix, 15, '600', FONT.ui, 0);
  const groupWidth = distanceWidth + 8 + suffixWidth;
  const groupX = FIELD.width / 2 - groupWidth / 2;

  hudNumber(ctx, distanceText, groupX, 48, 42, COLORS.cream, 'left');
  spacedText(ctx, suffix, groupX + distanceWidth + 8, 46, 15, COLORS.wheat, 'left', '600', FONT.ui, 0, {
    shadow: true,
  });

  for (let index = 0; index < 3; index += 1) {
    const x = barX + index * (segmentWidth + segmentGap);
    ctx.fillStyle = 'rgba(36, 26, 28, 0.58)';
    ctx.beginPath();
    ctx.roundRect(x, barY, segmentWidth, HUD.barHeight, 4);
    ctx.fill();
    const local = Math.max(0, Math.min(1, (distance - index * STAGE_LENGTH_M) / STAGE_LENGTH_M));
    if (local > 0) {
      ctx.fillStyle = index === state.stageIndex ? COLORS.gold : COLORS.amber;
      ctx.beginPath();
      ctx.roundRect(x, barY, Math.max(3, segmentWidth * local), HUD.barHeight, 4);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, barY, segmentWidth, HUD.barHeight, 4);
    ctx.stroke();
  }

  for (let index = 0; index < 3; index += 1) {
    const diamondX = barX + (index + 1) * segmentWidth + index * segmentGap + (index < 2 ? segmentGap / 2 : 0);
    const diamondY = barY + HUD.barHeight / 2;
    ctx.save();
    ctx.translate(diamondX, diamondY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = COLORS.gold;
    ctx.strokeStyle = 'rgba(36, 26, 28, 0.7)';
    ctx.lineWidth = 1;
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.strokeRect(-3.5, -3.5, 7, 7);
    ctx.restore();
  }

  const stage = STAGES[state.stageIndex];
  const stageName = stage.title;
  const nameWidth = spacedWidth(ctx, stageName, 13, '700', FONT.ui, 2.4);
  const nameY = 96;
  spacedText(ctx, stageName, FIELD.width / 2, nameY, 13, COLORS.wheat, 'center', '700', FONT.ui, 2.4, {
    shadow: true,
  });
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.72)';
  ctx.lineWidth = 1;
  const lineY = nameY - 4;
  const leftStart = FIELD.width / 2 - nameWidth / 2 - 12 - 70;
  const rightStart = FIELD.width / 2 + nameWidth / 2 + 12;
  ctx.beginPath();
  ctx.moveTo(leftStart, lineY);
  ctx.lineTo(leftStart + 70, lineY);
  ctx.moveTo(rightStart, lineY);
  ctx.lineTo(rightStart + 70, lineY);
  ctx.stroke();
  ctx.restore();
}

function drawFarmerGauge(ctx, state, time) {
  const x = FIELD.width - HUD.margin;
  const close = state.farmer.distance <= FARMER.warningDistance;
  const danger = state.farmer.distance <= FARMER.gobbleDistance;
  const pulse = 0.4 + 0.6 * Math.sin(time * 10);
  const colour = close ? COLORS.amber : COLORS.cream;
  spacedText(ctx, 'FARMER', x, 32, 12, close ? COLORS.amber : COLORS.wheat, 'right', '800', FONT.ui, 2.2, {
    shadow: true,
  });
  const distanceText = `${Math.max(0, Math.floor(state.farmer.distance))} m`;
  hudNumber(ctx, distanceText, x, 68, 36, colour, 'right');
  const numberWidth = spacedWidth(ctx, distanceText, 36, '800', FONT.ui, 0);
  const chevronX = x - numberWidth - 22;
  const chevronY = 58;
  ctx.save();
  ctx.globalAlpha = danger ? 0.62 + pulse * 0.38 : 1;
  ctx.fillStyle = close ? COLORS.amber : COLORS.cream;
  ctx.beginPath();
  ctx.moveTo(chevronX - 8, chevronY);
  ctx.lineTo(chevronX + 6, chevronY - 9);
  ctx.lineTo(chevronX + 6, chevronY + 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (danger) {
    ctx.save();
    ctx.globalAlpha = 0.45 + pulse * 0.55;
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - numberWidth, 78);
    ctx.lineTo(x, 78);
    ctx.stroke();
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
  const size = 26;
  const step = 38;
  const heartY = 50;
  for (let index = 0; index < LIVES; index += 1) {
    drawDrumstick(ctx, HUD.margin + 14 + index * step, heartY, size, index < state.lives, time);
  }

  const labelX = HUD.margin;
  spacedText(ctx, 'SCORE', labelX, 104, 12, COLORS.wheat, 'left', '700', FONT.ui, 2.4, { shadow: true });
  hudNumber(ctx, formatNumber(state.score), labelX, 138, 32, COLORS.cream, 'left');
  drawCornIcon(ctx, labelX + 8, 170, 0.62, time);
  const cornWidth = spacedWidth(ctx, 'CORN', 18, '800', FONT.ui, 1.4);
  spacedText(ctx, 'CORN', labelX + 22, 176, 18, COLORS.wheat, 'left', '800', FONT.ui, 1.4, { shadow: true });
  hudNumber(ctx, String(state.cornCount ?? 0), labelX + 30 + cornWidth, 176, 18, COLORS.cream, 'left');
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
  drawProgress(ctx, state);
  drawFarmerGauge(ctx, state, time);
  drawBanner(ctx, state);
  ctx.restore();
}

export function drawPauseVeil(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(36, 26, 28, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const glow = ctx.createRadialGradient(FIELD.width / 2, 320, 20, FIELD.width / 2, 320, 420);
  glow.addColorStop(0, 'rgba(200, 85, 43, 0.16)');
  glow.addColorStop(1, 'rgba(200, 85, 43, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.save();
  ctx.font = `900 72px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(20, 10, 16, 0.6)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  spacedTextPathless(ctx, 'PAUSED', FIELD.width / 2, 360, 72, COLORS.cream);
  ctx.restore();
  spacedText(
    ctx,
    'P to resume  -  R to restart',
    FIELD.width / 2,
    408,
    20,
    COLORS.cream,
    'center',
    '600',
    FONT.ui,
    1.6,
    { shadow: true },
  );
  ctx.restore();
}

function spacedTextPathless(ctx, value, x, y, size, colour) {
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.9)';
  ctx.lineWidth = 7;
  const width = spacedWidth(ctx, value, size, '900', FONT.display, 4);
  let cursor = x - width / 2;
  ctx.textAlign = 'left';
  for (const char of value) {
    ctx.strokeText(char, cursor, y);
    cursor += ctx.measureText(char).width + 4;
  }
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = colour;
  cursor = x - width / 2;
  for (const char of value) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + 4;
  }
}
