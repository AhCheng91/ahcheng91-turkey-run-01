import { COLORS, FIELD, FONT } from './config.js';
import { drawDust } from './atmosphere.js';
import { drawFarmerAt } from './farmer.js';
import { HAZARD, drawHazard, makeHazard } from './hazards.js';
import { drawCastShadow, drawLighting } from './lighting.js';
import { applyPostFx } from './postfx.js';
import { hash01 } from './random.js';
import { drawBackdrop, drawGroundBand, drawVignette } from './render.js';
import { createTurkey, drawTurkey } from './turkey.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function formatNumber(value) {
  const digits = String(Math.max(0, Math.floor(value)));
  let out = '';
  for (let index = 0; index < digits.length; index += 1) {
    if (index > 0 && (digits.length - index) % 3 === 0) out += ',';
    out += digits[index];
  }
  return out;
}

function outlinedText(
  ctx,
  value,
  x,
  y,
  size,
  colour,
  align = 'center',
  weight = '900',
  family = FONT.display,
  lineWidth = 6,
  options = {},
) {
  ctx.save();
  ctx.font = `${options.italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  if (options.letterSpacing) ctx.letterSpacing = `${options.letterSpacing}px`;
  if (options.shadow !== false) {
    ctx.shadowColor = 'rgba(20, 10, 16, 0.55)';
    ctx.shadowBlur = options.shadowBlur ?? Math.max(6, size * 0.16);
    ctx.shadowOffsetY = options.shadowOffsetY ?? Math.max(2, size * 0.05);
  }
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = options.outline ?? 'rgba(36, 26, 28, 0.88)';
  ctx.strokeText(value, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
  ctx.restore();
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
    ctx.shadowBlur = options.shadowBlur ?? Math.max(4, size * 0.3);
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

function gradeFor(score) {
  if (score < 4000) {
    return { name: 'BRONZE TROT', quip: '...but the oven stays cold tonight.' };
  }
  if (score < 9000) {
    return { name: 'SILVER SPURS', quip: 'The farmer is still huffing.' };
  }
  return { name: 'GOLDEN GOBBLER', quip: 'Free range, forever.' };
}

function drawGrade(ctx, state, y, accent, options = {}) {
  const grade = gradeFor(state.score);
  outlinedText(ctx, grade.name, 640, y, 34, accent, 'center', '900', FONT.display, 4, {
    letterSpacing: 3,
    shadow: true,
  });
  outlinedText(
    ctx,
    grade.quip,
    640,
    y + 34,
    21,
    options.quipColour ?? COLORS.cream,
    'center',
    '600',
    FONT.display,
    3,
    { italic: true, shadow: true },
  );
}

function drawScoreStrip(ctx, state, best, y) {
  const x = 320;
  const width = 640;
  const height = 52;
  ctx.save();
  ctx.fillStyle = 'rgba(36, 26, 28, 0.74)';
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 14);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.92)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 1.5);
  ctx.lineTo(x + width - 18, y + 1.5);
  ctx.stroke();
  spacedText(
    ctx,
    `SCORE ${formatNumber(state.score)}   ·   DISTANCE ${formatNumber(state.distanceM)} m   ·   BEST ${formatNumber(best)}`,
    640,
    y + 33,
    15,
    COLORS.cream,
    'center',
    '700',
    FONT.ui,
    1.1,
    { shadow: true },
  );
  ctx.restore();
}

function drawRestartButton(ctx, y) {
  const x = 450;
  const width = 380;
  const height = 58;
  ctx.save();
  ctx.fillStyle = 'rgba(36, 26, 28, 0.86)';
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.92)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, width - 8, height - 8, 9);
  ctx.stroke();
  spacedText(ctx, 'R TO RUN AGAIN', 640, y + 38, 19, COLORS.cream, 'center', '800', FONT.ui, 2.4, {
    shadow: true,
  });
  ctx.restore();
}

function driftingLeaves(ctx, time, count, seedOffset = 0, size = 1) {
  for (let index = 0; index < count; index += 1) {
    const life = (time * 0.045 + hash01(index * 4.7 + seedOffset)) % 1;
    const x =
      (hash01(index * 2.3 + seedOffset) * (FIELD.width + 220) + time * (8 + hash01(index) * 10)) %
      (FIELD.width + 220);
    const y = -20 + life * (FIELD.height + 80);
    const sway = Math.sin(time * 1.7 + index * 1.4) * 22;
    ctx.save();
    ctx.translate(x + sway, y);
    ctx.rotate(time * 1.3 + index);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = index % 3 === 0 ? COLORS.amber : index % 3 === 1 ? COLORS.burnt : COLORS.wheat;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * size, 3 * size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}


function drawWarmBarnWindow(ctx, x, baseY, time, scale = 1) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  x = 0;
  baseY = 0;
  ctx.fillStyle = '#3a211c';
  ctx.strokeStyle = '#24140f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x - 128, baseY - 216, 256, 216, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240, 204, 125, 0.08)';
  ctx.lineWidth = 3;
  for (let plank = -110; plank <= 110; plank += 26) {
    ctx.beginPath();
    ctx.moveTo(x + plank, baseY - 210);
    ctx.lineTo(x + plank, baseY - 4);
    ctx.stroke();
  }

  const winW = 96;
  const winH = 112;
  const winX = x - winW / 2;
  const winY = baseY - 178;
  const glow = ctx.createRadialGradient(x, winY + winH / 2, 8, x, winY + winH / 2, 210);
  glow.addColorStop(0, 'rgba(255, 210, 122, 0.46)');
  glow.addColorStop(0.5, 'rgba(232, 161, 58, 0.2)');
  glow.addColorStop(1, 'rgba(232, 161, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 230, winY - 130, 460, 360);

  ctx.fillStyle = '#24140f';
  ctx.beginPath();
  ctx.roundRect(winX - 12, winY - 12, winW + 24, winH + 24, 7);
  ctx.fill();
  const lit = ctx.createLinearGradient(winX, winY, winX, winY + winH);
  lit.addColorStop(0, '#ffe6a6');
  lit.addColorStop(0.55, '#f0b552');
  lit.addColorStop(1, '#c8772a');
  ctx.fillStyle = lit;
  ctx.fillRect(winX, winY, winW, winH);
  ctx.fillStyle = 'rgba(255, 246, 226, 0.28)';
  ctx.beginPath();
  ctx.ellipse(winX + winW * 0.3, winY + winH * 0.24, 24, 32, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a211c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.moveTo(winX, winY + winH / 2);
  ctx.lineTo(winX + winW, winY + winH / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(58, 33, 28, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(winX + 2, winY + 2, winW - 4, winH - 4);

  ctx.fillStyle = 'rgba(255, 210, 122, 0.12)';
  ctx.beginPath();
  ctx.moveTo(winX + 4, winY + winH);
  ctx.lineTo(winX + winW - 4, winY + winH);
  ctx.lineTo(x + 158, baseY);
  ctx.lineTo(x - 158, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTitleTurkey(ctx, time) {
  const lower = makeHazard(HAZARD.HAYBALE, 806, { variant: 1 });
  const upper = makeHazard(HAZARD.HAYBALE, 810, { variant: 0 });
  upper.y = lower.y - 46;
  upper.baseY = upper.y;
  drawHazard(ctx, lower, 0, time);
  drawHazard(ctx, upper, 0, time);
  const turkey = createTurkey();
  turkey.y = upper.y;
  turkey.onGround = true;
  turkey.animTime = time;
  turkey.legPhase = 1.3;
  turkey.tailPhase = time * 2;
  turkey.duckTime = 0;
  turkey.stumbleTime = 0;
  turkey.dashTime = 0;
  drawTurkey(ctx, turkey, 852, time, { scale: 1.62, facing: -1 });
}

function drawBirdSilhouette(ctx, x, y, scale, time, colour = 'rgba(36, 26, 28, 0.62)') {
  const flap = Math.sin(time * 2.4 + x * 0.01) * 0.18;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.quadraticCurveTo(-5, -8 - flap * 12, 0, -1);
  ctx.quadraticCurveTo(5, -8 + flap * 12, 11, 0);
  ctx.stroke();
  ctx.restore();
}

function drawTitleStovepipe(ctx) {
  const x = 170;
  const topY = 390;
  const baseY = 432;
  ctx.save();
  ctx.fillStyle = '#241a1c';
  ctx.strokeStyle = 'rgba(255, 205, 140, 0.24)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x - 7, topY, 14, baseY - topY + 8, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2e2226';
  ctx.beginPath();
  ctx.roundRect(x - 11, topY - 5, 22, 7, 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 226, 184, 0.22)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 4, topY + 5);
  ctx.lineTo(x - 4, baseY);
  ctx.stroke();
  ctx.restore();
}

function drawTitleChimneySmoke(ctx, time) {
  ctx.save();
  for (let index = 0; index < 4; index += 1) {
    const life = (time * 0.16 + index * 0.23) % 1;
    const x = 172 + life * 96 + Math.sin(time * 0.8 + index * 1.7) * 10;
    const y = 386 - life * 86 - Math.sin(time * 1.1 + index) * 4;
    const radius = 10 + life * 30;
    const alpha = (0.05 + 0.38 * (1 - life)) * (0.7 + 0.3 * Math.sin(index * 2.1 + 1));
    const puff = ctx.createRadialGradient(x, y, 1, x, y, radius);
    puff.addColorStop(0, `rgba(247, 236, 208, ${alpha})`);
    puff.addColorStop(0.55, `rgba(226, 208, 182, ${alpha * 0.6})`);
    puff.addColorStop(1, 'rgba(226, 208, 182, 0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawKeycap(ctx, x, y, width, height, key, label) {
  ctx.save();
  ctx.fillStyle = 'rgba(247, 236, 208, 0.10)';
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.72)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 6);
  ctx.fill();
  ctx.stroke();
  const keyWidth = spacedWidth(ctx, key, 12, '800', FONT.ui, 1.2);
  spacedText(ctx, key, x + 10, y + height / 2 + 4, 12, COLORS.cream, 'left', '800', FONT.ui, 1.2, {
    shadow: false,
  });
  spacedText(
    ctx,
    label,
    x + 10 + keyWidth + 12,
    y + height / 2 + 4,
    11,
    COLORS.wheat,
    'left',
    '700',
    FONT.ui,
    1.2,
    { shadow: false },
  );
  ctx.restore();
}

function drawTitleRibbon(ctx, time) {
  const x = 160;
  const y = 610;
  const width = 960;
  const height = 102;
  ctx.save();
  ctx.fillStyle = 'rgba(36, 26, 28, 0.74)';
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 18);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 207, 92, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, width - 8, height - 8, 14);
  ctx.stroke();

  const chips = [
    { key: 'SPACE', label: 'JUMP' },
    { key: 'SHIFT', label: 'DASH' },
    { key: 'S', label: 'DUCK' },
    { key: 'P', label: 'PAUSE' },
  ];
  const gap = 14;
  const widths = chips.map(
    (chip) =>
      spacedWidth(ctx, chip.key, 12, '800', FONT.ui, 1.2) +
      spacedWidth(ctx, chip.label, 11, '700', FONT.ui, 1.2) +
      32,
  );
  const total = widths.reduce((sum, value) => sum + value, 0) + gap * (chips.length - 1);
  let cursor = 640 - total / 2;
  const chipY = y + 20;
  const chipHeight = 28;
  chips.forEach((chip, index) => {
    drawKeycap(ctx, cursor, chipY, widths[index], chipHeight, chip.key, chip.label);
    cursor += widths[index] + gap;
  });

  const pulse = 0.82 + 0.18 * Math.sin(time * 1.1);
  ctx.globalAlpha = pulse;
  spacedText(ctx, 'PRESS SPACE TO RUN', 640, y + 78, 22, COLORS.amber, 'center', '900', FONT.display, 2.4, {
    shadow: true,
  });
  ctx.restore();
}

export function drawTitle(ctx, time, best) {
  const cameraX = 140;
  drawBackdrop(ctx, 0, cameraX, time, { sunX: 300, barnSilo: false });
  drawGroundBand(ctx, 0, cameraX, time);

  const glow = ctx.createRadialGradient(640, 180, 40, 640, 180, 420);
  glow.addColorStop(0, 'rgba(232, 161, 58, 0.16)');
  glow.addColorStop(1, 'rgba(232, 161, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, 440);

  drawCastShadow(ctx, 92, FIELD.groundY - 112, 230, 52, 0.3);
  drawCastShadow(ctx, 302, FIELD.groundY - 24, 126, 32, 0.24);
  drawCastShadow(ctx, 784, FIELD.groundY - 24, 176, 50, 0.28);
  drawWarmBarnWindow(ctx, 180, FIELD.groundY - 112, time, 0.5);
  drawTitleStovepipe(ctx);
  drawTitleChimneySmoke(ctx, time);
  drawBirdSilhouette(ctx, 500, 300, 1.2, time);
  drawBirdSilhouette(ctx, 548, 278, 0.9, time + 0.7);
  drawFarmerAt(ctx, 330, FIELD.groundY - 24, time, { scale: 0.56, facing: 1, lean: 0.04, dust: 1.0 });
  drawTitleTurkey(ctx, time);
  driftingLeaves(ctx, time, 18, 11);
  drawDust(ctx, 0, cameraX, time);
  drawLighting(ctx, 0, cameraX, time, {
    extraLights: [{ x: 180, y: 486, radius: 150, colour: '#ffcf87', intensity: 0.34 }],
  });
  applyPostFx(ctx, 0, time, { flash: 0 });
  drawVignette(ctx, 0);
  driftingLeaves(ctx, time, 8, 77, 1.6);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 116px ${FONT.display}`;
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(20, 10, 16, 0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.9)';
  ctx.strokeText('FOWL PLAY', 640, 194);
  const titleGradient = ctx.createLinearGradient(0, 100, 0, 200);
  titleGradient.addColorStop(0, COLORS.white);
  titleGradient.addColorStop(0.55, COLORS.cream);
  titleGradient.addColorStop(1, COLORS.wheat);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = titleGradient;
  ctx.fillText('FOWL PLAY', 640, 194);
  ctx.font = `italic 600 30px ${FONT.display}`;
  ctx.fillStyle = COLORS.wheat;
  ctx.shadowColor = 'rgba(20, 10, 16, 0.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillText('a Thanksgiving jailbreak', 640, 247);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(490, 260, 300, 2);
  ctx.restore();

  if (best > 0) {
    spacedText(ctx, `BEST ${formatNumber(best)}`, FIELD.width - 32, 44, 13, COLORS.cream, 'right', '800', FONT.ui, 2, {
      shadow: true,
    });
  }

  drawTitleRibbon(ctx, time);
}

function drawPlatter(ctx, time) {
  ctx.fillStyle = '#4a2a1f';
  ctx.strokeStyle = '#2a1712';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(250, 532, 780, 128, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a4a2c';
  ctx.fillRect(262, 540, 756, 16);
  ctx.fillStyle = COLORS.cream;
  ctx.beginPath();
  ctx.roundRect(276, 552, 728, 82, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(143, 47, 38, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(276, 586);
  ctx.lineTo(1004, 586);
  ctx.stroke();

  const platterGradient = ctx.createLinearGradient(0, 500, 0, 590);
  platterGradient.addColorStop(0, '#e7ded0');
  platterGradient.addColorStop(0.5, '#c7ccd4');
  platterGradient.addColorStop(1, '#8a8f98');
  ctx.fillStyle = platterGradient;
  ctx.strokeStyle = '#6c7480';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 548, 216, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 246, 226, 0.5)';
  ctx.beginPath();
  ctx.ellipse(640, 538, 176, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(640, 528);
  for (let index = 0; index < 5; index += 1) {
    const angle = -2.5 + index * 0.32;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = [COLORS.amber, COLORS.burnt, COLORS.cream, COLORS.amber, COLORS.burnt][index];
    ctx.beginPath();
    ctx.ellipse(-48, 0, 48, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.charcoal;
    ctx.beginPath();
    ctx.ellipse(-88, 0, 7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const roast = ctx.createRadialGradient(610, 482, 12, 640, 500, 118);
  roast.addColorStop(0, '#f0a24a');
  roast.addColorStop(0.5, COLORS.burnt);
  roast.addColorStop(1, '#7a2a1c');
  ctx.fillStyle = roast;
  ctx.strokeStyle = '#5e1d17';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 500, 112, 68, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 246, 226, 0.18)';
  ctx.beginPath();
  ctx.ellipse(602, 474, 44, 22, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f0cc7d';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(560, 456);
  ctx.lineTo(532, 414);
  ctx.moveTo(600, 444);
  ctx.lineTo(584, 398);
  ctx.stroke();
  ctx.fillStyle = COLORS.cream;
  ctx.beginPath();
  ctx.arc(530, 410, 8, 0, Math.PI * 2);
  ctx.arc(582, 394, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e8c07a';
  ctx.strokeStyle = '#a96c45';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(724, 474, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e08a2c';
  ctx.beginPath();
  ctx.moveTo(744, 470);
  ctx.lineTo(768, 476);
  ctx.lineTo(744, 482);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.red;
  ctx.beginPath();
  ctx.arc(770, 476, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(770, 464);
  ctx.lineTo(774, 456);
  ctx.stroke();
  ctx.fillStyle = COLORS.forest;
  ctx.beginPath();
  ctx.ellipse(780, 460, 8, 3.4, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = COLORS.charcoal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(718, 468, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.fillStyle = COLORS.red;
  ctx.beginPath();
  ctx.ellipse(738, 492, 6, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();

  for (let index = 0; index < 7; index += 1) {
    const x = 470 + index * 54;
    const y = 560 + Math.sin(index * 2.1) * 5;
    ctx.fillStyle = index % 2 === 0 ? COLORS.forest : '#547a3f';
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 6, index * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let index = 0; index < 3; index += 1) {
    const life = ((time * 0.4 + index * 0.3) % 1);
    ctx.fillStyle = `rgba(247, 236, 208, ${(1 - life) * 0.2})`;
    ctx.beginPath();
    ctx.arc(620 + Math.sin(time + index) * 16, 448 - life * 80, 10 + life * 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCaughtFarmer(ctx, time) {
  drawFarmerAt(ctx, 1120, FIELD.groundY - 10, time, {
    scale: 1.12,
    facing: -1,
    lean: 0.03,
    dust: 0,
    handOnHat: true,
  });
  ctx.save();
  ctx.fillStyle = 'rgba(255, 246, 226, 0.75)';
  ctx.beginPath();
  ctx.arc(1104, 548, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCaught(ctx, state, best, time) {
  drawBackdrop(ctx, 2, 40, time);
  drawGroundBand(ctx, 2, 40, time);
  ctx.fillStyle = 'rgba(36, 26, 28, 0.28)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const ovenGlow = ctx.createRadialGradient(640, 470, 40, 640, 470, 370);
  ovenGlow.addColorStop(0, 'rgba(255, 150, 70, 0.28)');
  ovenGlow.addColorStop(0.6, 'rgba(255, 120, 50, 0.1)');
  ovenGlow.addColorStop(1, 'rgba(255, 120, 50, 0)');
  ctx.fillStyle = ovenGlow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  drawPlatter(ctx, time);
  drawCaughtFarmer(ctx, time);
  drawDust(ctx, 2, 40, time);
  drawLighting(ctx, 2, 40, time, { hazards: [] });
  applyPostFx(ctx, 2, time, { flash: 0 });

  outlinedText(ctx, 'CAUGHT!', 640, 150, 112, COLORS.burnt, 'center', '900', FONT.display, 8, {
    shadow: true,
  });
  outlinedText(ctx, 'well, this is awkward.', 640, 192, 26, COLORS.wheat, 'center', '600', FONT.display, 3, {
    italic: true,
    shadow: true,
  });

  drawScoreStrip(ctx, state, best, 210);
  drawGrade(ctx, state, 304, COLORS.burnt);
  drawRestartButton(ctx, 650);
}

function drawPine(ctx, x, baseY, height, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, baseY - height);
  ctx.lineTo(x + height * 0.3, baseY - height * 0.52);
  ctx.lineTo(x + height * 0.16, baseY - height * 0.52);
  ctx.lineTo(x + height * 0.44, baseY - height * 0.18);
  ctx.lineTo(x + height * 0.24, baseY - height * 0.18);
  ctx.lineTo(x + height * 0.5, baseY);
  ctx.lineTo(x - height * 0.5, baseY);
  ctx.lineTo(x - height * 0.24, baseY - height * 0.18);
  ctx.lineTo(x - height * 0.44, baseY - height * 0.18);
  ctx.lineTo(x - height * 0.16, baseY - height * 0.52);
  ctx.lineTo(x - height * 0.3, baseY - height * 0.52);
  ctx.closePath();
  ctx.fill();
}

function drawPineRidge(ctx, baseY, minHeight, maxHeight, colour, seed, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let index = -1; index < 17; index += 1) {
    const x = index * 82 + hash01(index * 2.1 + seed) * 34;
    const height = minHeight + hash01(index * 5.3 + seed) * (maxHeight - minHeight);
    drawPine(ctx, x, baseY, height, colour);
  }
  ctx.fillStyle = colour;
  ctx.fillRect(0, baseY, FIELD.width, 46);
  ctx.restore();
}

function drawRidgeHaze(ctx, y, height, alpha) {
  const haze = ctx.createLinearGradient(0, y, 0, y + height);
  haze.addColorStop(0, `rgba(232, 161, 58, ${alpha})`);
  haze.addColorStop(1, 'rgba(232, 161, 58, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, y, FIELD.width, height);
}

function drawScallopedRidge(ctx, baseY, colour, seed, step = 86, amplitude = 36) {
  ctx.beginPath();
  ctx.moveTo(-20, FIELD.height);
  ctx.lineTo(-20, baseY);
  let x = -20;
  let index = 0;
  while (x < FIELD.width + step) {
    const bump = amplitude * (0.55 + hash01(index * 3.7 + seed) * 0.45);
    const next = x + step;
    ctx.quadraticCurveTo(x + step * 0.5, baseY - bump * 1.6, next, baseY - bump * 0.15);
    x = next;
    index += 1;
  }
  ctx.lineTo(FIELD.width + 20, FIELD.height);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function drawEscapedSun(ctx, x, y, radius, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halos = [
    { scale: 1.7, alpha: 0.3 },
    { scale: 2.6, alpha: 0.16 },
    { scale: 3.8, alpha: 0.07 },
  ];
  for (const halo of halos) {
    const reach = radius * halo.scale;
    const glow = ctx.createRadialGradient(x, y, radius * 0.35, x, y, reach);
    glow.addColorStop(0, `rgba(255, 238, 194, ${halo.alpha})`);
    glow.addColorStop(1, 'rgba(232, 161, 58, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, reach, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(x, y);
  ctx.rotate(time * 0.03);
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const spread = 0.055;
    ctx.fillStyle = `rgba(255, 226, 162, ${index % 2 === 0 ? 0.06 : 0.035})`;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle - spread) * radius * 0.8, Math.sin(angle - spread) * radius * 0.8);
    ctx.lineTo(Math.cos(angle) * radius * 3.5, Math.sin(angle) * radius * 3.5);
    ctx.lineTo(Math.cos(angle + spread) * radius * 0.8, Math.sin(angle + spread) * radius * 0.8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const disc = ctx.createRadialGradient(x - radius * 0.22, y - radius * 0.28, radius * 0.12, x, y, radius);
  disc.addColorStop(0, '#fffbe8');
  disc.addColorStop(0.55, '#fff0c4');
  disc.addColorStop(1, '#f5c86a');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawEscapedTurkey(ctx, x, feetY, ink = '#22142a') {
  ctx.save();
  ctx.translate(x, feetY);

  const pivotX = -38;
  const pivotY = -142;
  const startAngle = 2.25;
  const endAngle = 3.85;
  for (let index = 0; index < 7; index += 1) {
    const angle = startAngle + (index / 6) * (endAngle - startAngle);
    const length = 94 + (index % 2) * 7;
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(length * 0.52, 0, length * 0.52, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(-4, -92, 78, 64, 0.05, 0, Math.PI * 2);
  ctx.ellipse(38, -78, 50, 52, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(22, -122);
  ctx.bezierCurveTo(28, -154, 38, -184, 50, -194);
  ctx.lineTo(78, -196);
  ctx.bezierCurveTo(74, -176, 64, -146, 58, -118);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(62, -200, 21, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(80, -205);
  ctx.quadraticCurveTo(106, -202, 112, -197);
  ctx.quadraticCurveTo(102, -192, 80, -191);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(74, -189);
  ctx.quadraticCurveTo(82, -176, 72, -176);
  ctx.quadraticCurveTo(67, -184, 70, -191);
  ctx.closePath();
  ctx.fill();

  for (const legX of [-14, 16]) {
    ctx.beginPath();
    ctx.moveTo(legX - 9, -46);
    ctx.lineTo(legX - 6, -10);
    ctx.lineTo(legX + 6, -10);
    ctx.lineTo(legX + 9, -46);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(legX - 6, -10);
    ctx.lineTo(legX + 6, -10);
    ctx.lineTo(legX + 4, -4);
    ctx.lineTo(legX - 4, -4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(legX - 4, -6);
    ctx.lineTo(legX - 22, 1);
    ctx.lineTo(legX - 19, 5);
    ctx.lineTo(legX - 2, -1);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(legX + 4, -6);
    ctx.lineTo(legX + 21, 1);
    ctx.lineTo(legX + 18, 5);
    ctx.lineTo(legX + 2, -1);
    ctx.closePath();
    ctx.fill();
  }

  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255, 205, 140, 0.6)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, -218);
  ctx.bezierCurveTo(18, -223, -8, -209, -28, -189);
  ctx.bezierCurveTo(-52, -199, -92, -211, -128, -205);
  ctx.stroke();
  ctx.restore();
}

function drawEscapedScene(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#241629');
  sky.addColorStop(0.28, '#4a2c4f');
  sky.addColorStop(0.48, '#8f4050');
  sky.addColorStop(0.64, '#c8552b');
  sky.addColorStop(0.8, '#e8a13a');
  sky.addColorStop(0.92, '#f0cc7d');
  sky.addColorStop(1, '#f7ecd0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  for (let index = 0; index < 42; index += 1) {
    const x = hash01(index * 3.1) * FIELD.width;
    const y = hash01(index * 7.7) * 330;
    ctx.fillStyle = `rgba(247, 236, 208, ${0.16 + hash01(index) * 0.42})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + hash01(index * 2) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const sunX = 640;
  const sunY = 455;
  drawEscapedSun(ctx, sunX, sunY, 70, time);
  drawBirdSilhouette(ctx, 1010, 150, 1.05, time, 'rgba(36, 26, 28, 0.55)');
  drawBirdSilhouette(ctx, 1058, 176, 0.8, time + 0.8, 'rgba(36, 26, 28, 0.5)');

  drawPineRidge(ctx, 486, 30, 66, '#6b4a63', 3, 0.62);
  drawRidgeHaze(ctx, 410, 130, 0.16);
  drawPineRidge(ctx, 516, 52, 100, '#27402c', 7, 0.95);
  drawRidgeHaze(ctx, 448, 130, 0.08);
  drawScallopedRidge(ctx, 548, '#141f16', 11, 86, 36);

  const hill = ctx.createLinearGradient(0, 560, 0, FIELD.height);
  hill.addColorStop(0, '#20301f');
  hill.addColorStop(1, '#152015');
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.lineTo(0, 610);
  ctx.bezierCurveTo(220, 572, 420, 556, 640, 580);
  ctx.bezierCurveTo(860, 602, 1080, 612, FIELD.width, 620);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 205, 140, 0.4)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255, 190, 110, 0.35)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, 610);
  ctx.bezierCurveTo(220, 572, 420, 556, 640, 580);
  ctx.bezierCurveTo(860, 602, 1080, 612, FIELD.width, 620);
  ctx.stroke();
  ctx.restore();

  for (let index = 0; index < 34; index += 1) {
    const x = index * 39 + hash01(index * 1.7) * 24;
    const y = 588 + Math.sin(index * 1.3) * 7;
    ctx.strokeStyle = index % 3 === 0 ? 'rgba(240, 204, 125, 0.5)' : 'rgba(63, 91, 58, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y + 13);
    ctx.quadraticCurveTo(x + 2, y + 5, x + 7, y);
    ctx.stroke();
  }

  drawDust(ctx, 1, 0, time);
  drawLighting(ctx, 1, 0, time, {
    stageLights: false,
    extraLights: [{ x: sunX, y: sunY, radius: 260, colour: '#ffd38a', intensity: 0.34 }],
  });

  driftingLeaves(ctx, time, 12, 42);
  applyPostFx(ctx, 1, time, { flash: 0 });
}

export function drawEscaped(ctx, state, best, time) {
  drawEscapedScene(ctx, time);

  ctx.save();
  ctx.fillStyle = 'rgba(36, 26, 28, 0.34)';
  ctx.fillRect(0, 0, FIELD.width, 384);
  const inkWash = ctx.createLinearGradient(0, 250, 0, 384);
  inkWash.addColorStop(0, 'rgba(36, 26, 28, 0)');
  inkWash.addColorStop(1, 'rgba(36, 26, 28, 0.34)');
  ctx.fillStyle = inkWash;
  ctx.fillRect(0, 250, FIELD.width, 134);
  ctx.restore();

  const titleGradient = ctx.createLinearGradient(0, 28, 0, 126);
  titleGradient.addColorStop(0, COLORS.cream);
  titleGradient.addColorStop(0.55, COLORS.wheat);
  titleGradient.addColorStop(1, COLORS.amber);
  outlinedText(ctx, 'ESCAPED!', 640, 120, 118, titleGradient, 'center', '900', FONT.display, 8, {
    shadow: true,
    shadowBlur: 18,
    shadowOffsetY: 6,
  });
  outlinedText(ctx, 'free-range at last', 640, 205, 34, COLORS.cream, 'center', '600', FONT.display, 3, {
    italic: true,
    shadow: true,
  });

  drawEscapedTurkey(ctx, 612, 585, '#1b0f20');
  drawScoreStrip(ctx, state, best, 240);
  drawGrade(ctx, state, 318, COLORS.amber);
  drawRestartButton(ctx, 610);
}
