import { COLORS, FIELD, FONT } from './config.js';
import { drawDust, drawGodRays } from './atmosphere.js';
import { drawFarmerAt } from './farmer.js';
import { HAZARD, drawHazard, makeHazard } from './hazards.js';
import { drawCastShadow, drawLighting } from './lighting.js';
import { applyPostFx } from './postfx.js';
import { hash01 } from './random.js';
import { drawBackdrop, drawGroundBand } from './render.js';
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

function text(ctx, value, x, y, size, colour, align = 'center', weight = '700', family = FONT.ui) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function outlinedText(ctx, value, x, y, size, colour, align = 'center', weight = '900', family = FONT.display, lineWidth = 6) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.8)';
  ctx.strokeText(value, x, y);
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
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
  if (options.outlined) {
    outlinedText(ctx, grade.name, 640, y, 29, accent, 'center', '900', FONT.display, 7);
    outlinedText(ctx, grade.quip, 640, y + 27, 17, options.quipColour ?? COLORS.cream, 'center', '600', FONT.display, 5);
    return;
  }
  text(ctx, grade.name, 640, y, 29, accent, 'center', '900', FONT.display);
  text(ctx, grade.quip, 640, y + 27, 17, COLORS.wheat, 'center', '600', FONT.display);
}

function panel(ctx, x, y, width, height, radius = 16) {
  ctx.fillStyle = 'rgba(36, 26, 28, 0.78)';
  ctx.strokeStyle = 'rgba(200, 85, 43, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
  ctx.stroke();
}

function driftingLeaves(ctx, time, count, seedOffset = 0) {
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
    ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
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

export function drawTitle(ctx, time, best) {
  const cameraX = 140;
  drawBackdrop(ctx, 0, cameraX, time, { sunX: 300 });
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
  drawFarmerAt(ctx, 330, FIELD.groundY - 24, time, { scale: 0.56, facing: 1, lean: 0.04, dust: 1.0 });
  drawTitleTurkey(ctx, time);
  driftingLeaves(ctx, time, 22, 11);
  drawDust(ctx, 0, cameraX, time);
  drawLighting(ctx, 0, cameraX, time, {
    extraLights: [{ x: 180, y: 486, radius: 150, colour: '#ffcf87', intensity: 0.34 }],
  });
  applyPostFx(ctx, 0, time, { flash: 0 });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 116px ${FONT.display}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.9)';
  ctx.strokeText('FOWL PLAY', 640, 194);
  const titleGradient = ctx.createLinearGradient(0, 100, 0, 200);
  titleGradient.addColorStop(0, COLORS.white);
  titleGradient.addColorStop(0.55, COLORS.cream);
  titleGradient.addColorStop(1, COLORS.wheat);
  ctx.fillStyle = titleGradient;
  ctx.fillText('FOWL PLAY', 640, 194);
  ctx.fillStyle = COLORS.burnt;
  ctx.fillRect(424, 208, 432, 5);
  ctx.font = `italic 600 30px ${FONT.display}`;
  ctx.fillStyle = COLORS.wheat;
  ctx.fillText('a Thanksgiving jailbreak', 640, 247);
  ctx.restore();

  if (best > 0) {
    text(ctx, `BEST ${formatNumber(best)}`, FIELD.width - 32, 44, 17, COLORS.wheat, 'right', '800');
  }

  panel(ctx, 292, 630, 696, 78, 18);
  text(
    ctx,
    'SPACE jump  ·  SHIFT dash  ·  S duck  ·  P pause',
    640,
    662,
    17,
    COLORS.wheat,
    'center',
    '600',
  );
  const pulse = 0.62 + 0.38 * Math.sin(time * 3.4);
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE to run', 640, 696, 27, COLORS.cream, 'center', '800', FONT.display);
  ctx.restore();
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
  drawPlatter(ctx, time);
  drawCaughtFarmer(ctx, time);
  drawDust(ctx, 2, 40, time);
  drawLighting(ctx, 2, 40, time, { hazards: [] });
  applyPostFx(ctx, 2, time, { flash: 0 });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 112px ${FONT.display}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.9)';
  ctx.strokeText('CAUGHT!', 640, 150);
  ctx.fillStyle = COLORS.burnt;
  ctx.fillText('CAUGHT!', 640, 150);
  ctx.font = `italic 600 26px ${FONT.display}`;
  ctx.fillStyle = COLORS.wheat;
  ctx.fillText('well, this is awkward.', 640, 190);
  ctx.restore();

  panel(ctx, 366, 212, 548, 44, 12);
  text(
    ctx,
    `SCORE ${formatNumber(state.score)}   ·   DISTANCE ${Math.floor(state.distanceM)} m   ·   BEST ${formatNumber(best)}`,
    640,
    241,
    17,
    COLORS.cream,
    'center',
    '700',
  );
  drawGrade(ctx, state, 296, COLORS.burnt);

  panel(ctx, 448, 650, 384, 52, 12);
  text(ctx, 'R to run again', 640, 684, 24, COLORS.wheat, 'center', '800', FONT.display);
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

function drawEscapedScene(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, '#2a1b2e');
  sky.addColorStop(0.34, '#5a2c48');
  sky.addColorStop(0.62, '#c8552b');
  sky.addColorStop(0.82, '#e8a13a');
  sky.addColorStop(1, '#f0cc7d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  for (let index = 0; index < 30; index += 1) {
    const x = hash01(index * 3.1) * FIELD.width;
    const y = hash01(index * 7.7) * 230;
    ctx.fillStyle = `rgba(247, 236, 208, ${0.18 + hash01(index) * 0.4})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + hash01(index * 2) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const sunX = 380;
  const sunY = 392;
  const glow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 300);
  glow.addColorStop(0, 'rgba(255, 246, 226, 0.95)');
  glow.addColorStop(0.25, 'rgba(240, 204, 125, 0.7)');
  glow.addColorStop(1, 'rgba(232, 161, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 80, FIELD.width, 500);
  ctx.fillStyle = '#fff0c4';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 82, 0, Math.PI * 2);
  ctx.fill();
  drawGodRays(ctx, 1, 0, time, { sunX, sunY, sunRadius: 82 });

  for (let layer = 0; layer < 3; layer += 1) {
    const baseY = 500 + layer * 34;
    const colour = layer === 0 ? '#3f5b3a' : layer === 1 ? '#2f452d' : '#20301f';
    for (let index = -1; index < 16; index += 1) {
      const x = index * 96 + (layer % 2) * 48 + hash01(index * 2.1 + layer) * 30;
      const height = 120 + hash01(index * 5.3 + layer) * 120;
      drawPine(ctx, x, baseY, height, colour);
    }
    ctx.fillStyle = colour;
    ctx.fillRect(0, baseY, FIELD.width, 60);
  }

  const hill = ctx.createLinearGradient(0, 520, 0, FIELD.height);
  hill.addColorStop(0, '#20301f');
  hill.addColorStop(1, '#152015');
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.lineTo(0, 594);
  ctx.quadraticCurveTo(360, 560, 640, 540);
  ctx.quadraticCurveTo(930, 560, FIELD.width, 592);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(240, 204, 125, 0.22)';
  ctx.lineWidth = 2;
  for (let index = 0; index < 20; index += 1) {
    const x = index * 68 + hash01(index) * 20;
    const y = 556 + Math.sin(index * 1.3) * 10;
    ctx.beginPath();
    ctx.moveTo(x, y + 18);
    ctx.lineTo(x + 6, y);
    ctx.stroke();
  }

  const turkey = createTurkey();
  turkey.y = 560;
  turkey.onGround = true;
  turkey.animTime = time;
  turkey.legPhase = 0.4;
  turkey.duckTime = 0;
  turkey.stumbleTime = 0;
  turkey.dashTime = 0;
  drawTurkey(ctx, turkey, 600, time, { scale: 1.55, facing: 1, silhouette: true });
  drawDust(ctx, 1, 0, time);
  drawLighting(ctx, 1, 0, time, {
    stageLights: false,
    extraLights: [{ x: sunX, y: sunY, radius: 260, colour: '#ffd38a', intensity: 0.34 }],
  });

  for (let index = 0; index < 3; index += 1) {
    const x = 270 + index * 62;
    const y = 180 + index * 28;
    ctx.strokeStyle = 'rgba(36, 26, 28, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.quadraticCurveTo(x, y - 7, x + 10, y);
    ctx.stroke();
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 122px ${FONT.display}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 15;
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.8)';
  ctx.strokeText('ESCAPED!', 640, 168);
  const titleGradient = ctx.createLinearGradient(0, 70, 0, 180);
  titleGradient.addColorStop(0, '#fff6e2');
  titleGradient.addColorStop(0.5, COLORS.amber);
  titleGradient.addColorStop(1, COLORS.burnt);
  ctx.fillStyle = titleGradient;
  ctx.fillText('ESCAPED!', 640, 168);
  ctx.font = `italic 600 28px ${FONT.display}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText('free-range at last', 640, 212);
  ctx.restore();

  driftingLeaves(ctx, time, 16, 42);
  applyPostFx(ctx, 1, time, { flash: 0 });
}

export function drawEscaped(ctx, state, best, time) {
  drawEscapedScene(ctx, time);
  panel(ctx, 350, 236, 580, 44, 12);
  text(
    ctx,
    `SCORE ${formatNumber(state.score)}   ·   DISTANCE 1,200 m   ·   BEST ${formatNumber(best)}`,
    640,
    265,
    17,
    COLORS.cream,
    'center',
    '700',
  );
  drawGrade(ctx, state, 312, COLORS.amber, { outlined: true, quipColour: COLORS.cream });
  panel(ctx, 448, 650, 384, 52, 12);
  text(ctx, 'R to run again', 640, 684, 24, COLORS.wheat, 'center', '800', FONT.display);
}
