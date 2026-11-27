import { COLORS, FIELD, STAGES, STAGE_PALETTES } from './config.js';
import { hash01 } from './random.js';
import { drawFarmer } from './farmer.js';
import { drawHazard } from './hazards.js';
import { drawGobbleCallout, drawTurkey, drawTurkeyShadow } from './turkey.js';
import { drawDashTrail, drawEffects } from './effects.js';
import { drawDust, drawHaze, drawRidges, drawSky as drawAtmosphereSky } from './atmosphere.js';
import { drawCastShadow, drawLighting } from './lighting.js';
import { applyPostFx } from './postfx.js';

export function paletteForStage(index) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, index))];
  return STAGE_PALETTES[stage.palette];
}

function drawBarn(ctx, x, baseY, scale, palette, options = {}) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  const wood = ctx.createLinearGradient(-92, 0, 92, 0);
  wood.addColorStop(0, '#a73a2c');
  wood.addColorStop(0.48, '#8f2f26');
  wood.addColorStop(1, '#6a211b');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(-90, -100);
  ctx.lineTo(0, -158);
  ctx.lineTo(90, -100);
  ctx.lineTo(90, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(58, 35, 51, 0.28)';
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(24, -112);
  ctx.lineTo(90, -100);
  ctx.lineTo(90, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#5e1d17';
  ctx.beginPath();
  ctx.moveTo(-96, -98);
  ctx.lineTo(0, -164);
  ctx.lineTo(96, -98);
  ctx.lineTo(80, -94);
  ctx.lineTo(0, -150);
  ctx.lineTo(-80, -94);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 224, 180, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-96, -98);
  ctx.lineTo(0, -164);
  ctx.lineTo(96, -98);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 246, 226, 0.18)';
  for (let plank = -74; plank <= 74; plank += 18) {
    ctx.fillRect(plank, -96, 1.4, 96);
  }

  ctx.fillStyle = '#3a2333';
  ctx.beginPath();
  ctx.roundRect(-27, -76, 54, 76, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 224, 180, 0.62)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-27, -76, 54, 76);
  ctx.strokeStyle = 'rgba(255, 224, 180, 0.44)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-23, -72);
  ctx.lineTo(23, -6);
  ctx.moveTo(23, -72);
  ctx.lineTo(-23, -6);
  ctx.stroke();

  const winX = -38;
  const winY = -92;
  const winW = 28;
  const winH = 22;
  const glow = ctx.createRadialGradient(winX + winW / 2, winY + winH / 2, 2, winX + winW / 2, winY + winH / 2, 90);
  glow.addColorStop(0, 'rgba(255, 205, 125, 0.42)');
  glow.addColorStop(0.55, 'rgba(232, 161, 58, 0.14)');
  glow.addColorStop(1, 'rgba(232, 161, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-150, -190, 300, 240);
  ctx.fillStyle = '#3a2333';
  ctx.fillRect(winX - 3, winY - 3, winW + 6, winH + 6);
  const lit = ctx.createLinearGradient(winX, winY, winX, winY + winH);
  lit.addColorStop(0, '#fff0bd');
  lit.addColorStop(0.55, '#f2b85a');
  lit.addColorStop(1, '#c8772a');
  ctx.fillStyle = lit;
  ctx.fillRect(winX, winY, winW, winH);
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.moveTo(winX, winY + winH / 2);
  ctx.lineTo(winX + winW, winY + winH / 2);
  ctx.stroke();

  if (options.silo !== false) {
    ctx.fillStyle = '#3a2333';
    ctx.beginPath();
    ctx.moveTo(104, 0);
    ctx.lineTo(104, -142);
    ctx.quadraticCurveTo(138, -176, 172, -142);
    ctx.lineTo(172, 0);
    ctx.closePath();
    ctx.fill();
    const silo = ctx.createLinearGradient(104, 0, 172, 0);
    silo.addColorStop(0, '#7a4a4a');
    silo.addColorStop(0.55, '#5b3350');
    silo.addColorStop(1, '#3a2333');
    ctx.fillStyle = silo;
    ctx.beginPath();
    ctx.moveTo(110, 0);
    ctx.lineTo(110, -138);
    ctx.quadraticCurveTo(138, -166, 166, -138);
    ctx.lineTo(166, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 226, 184, 0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(110, -8);
    ctx.lineTo(110, -138);
    ctx.quadraticCurveTo(138, -166, 166, -138);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 224, 180, 0.3)';
    ctx.lineWidth = 1.5;
    for (let band = -120; band <= -30; band += 22) {
      ctx.beginPath();
      ctx.moveTo(112, band);
      ctx.lineTo(164, band);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = 'rgba(255, 205, 140, 0.62)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(-90, -100);
  ctx.lineTo(0, -158);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(58, 35, 51, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 0);
  ctx.lineTo(90, -100);
  ctx.lineTo(0, -158);
  ctx.stroke();
  ctx.restore();
}

function drawOrchardTree(ctx, x, baseY, scale, palette, seed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = palette.mid;
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(-6, -118);
  ctx.lineTo(6, -118);
  ctx.lineTo(10, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = palette.mid;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(-30, -146);
  ctx.moveTo(2, -116);
  ctx.lineTo(34, -152);
  ctx.stroke();
  const blobs = 5;
  for (let index = 0; index < blobs; index += 1) {
    const angle = (index / blobs) * Math.PI * 2;
    const radius = 34 + hash01(seed + index * 1.7) * 22;
    const cx = Math.cos(angle) * 30;
    const cy = -170 + Math.sin(angle) * 16;
    ctx.fillStyle = index % 2 === 0 ? palette.midLight : palette.mid;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let index = 0; index < 4; index += 1) {
    const appleX = -34 + hash01(seed + index * 5.1) * 68;
    const appleY = -150 + hash01(seed + index * 3.3) * 52;
    ctx.fillStyle = 'rgba(200, 85, 43, 0.75)';
    ctx.beginPath();
    ctx.arc(appleX, appleY, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255, 198, 130, 0.28)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(-6, -118);
  ctx.stroke();
  ctx.restore();
}

function drawKitchenNear(ctx, palette, cameraX, time) {
  const spacing = 360;
  const offset = -((cameraX * 0.42) % spacing);
  for (let index = -1; index < 5; index += 1) {
    const x = offset + index * spacing;
    const body = ctx.createLinearGradient(x, FIELD.groundY - 178, x + 210, FIELD.groundY);
    body.addColorStop(0, '#6b3a26');
    body.addColorStop(0.55, '#5a3122');
    body.addColorStop(1, '#3a2018');
    ctx.fillStyle = body;
    ctx.fillRect(x, FIELD.groundY - 178, 210, 178);
    ctx.fillStyle = 'rgba(58, 35, 51, 0.42)';
    ctx.fillRect(x + 4, FIELD.groundY - 168, 194, 160);

    ctx.fillStyle = '#7a4a2c';
    ctx.fillRect(x - 2, FIELD.groundY - 184, 214, 10);
    ctx.strokeStyle = 'rgba(255, 178, 108, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 2, FIELD.groundY - 184);
    ctx.lineTo(x + 212, FIELD.groundY - 184);
    ctx.stroke();

    for (let grain = 0; grain < 7; grain += 1) {
      ctx.strokeStyle = grain % 2 === 0 ? 'rgba(58, 35, 51, 0.22)' : 'rgba(255, 205, 145, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 12, FIELD.groundY - 154 + grain * 19);
      ctx.quadraticCurveTo(x + 104, FIELD.groundY - 158 + grain * 19, x + 196, FIELD.groundY - 150 + grain * 19);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 224, 180, 0.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 18, FIELD.groundY - 152, 78, 58);
    ctx.strokeRect(x + 110, FIELD.groundY - 152, 78, 58);
    ctx.fillStyle = '#c7ccd4';
    ctx.beginPath();
    ctx.arc(x + 57, FIELD.groundY - 132, 4, 0, Math.PI * 2);
    ctx.arc(x + 149, FIELD.groundY - 132, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 138, 61, 0.1)';
    ctx.fillRect(x + 18, FIELD.groundY - 152, 78, 58);
    ctx.strokeStyle = 'rgba(255, 170, 100, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, FIELD.groundY - 168);
    ctx.lineTo(x + 4, FIELD.groundY - 8);
    ctx.stroke();
  }

  const shadow = ctx.createLinearGradient(0, FIELD.groundY - 26, 0, FIELD.groundY);
  shadow.addColorStop(0, 'rgba(58, 35, 51, 0.34)');
  shadow.addColorStop(1, 'rgba(36, 26, 28, 0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, FIELD.groundY - 26, FIELD.width, 26);

  const rack = -((cameraX * 0.42) % 240);
  for (let index = -1; index < 8; index += 1) {
    const x = rack + index * 240;
    ctx.strokeStyle = 'rgba(199, 204, 212, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, 120);
    ctx.stroke();
    ctx.fillStyle = 'rgba(58, 45, 42, 0.92)';
    ctx.beginPath();
    ctx.ellipse(x, 138, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, 138, 18, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }
}

const MID_CACHE = new Map();
const FENCE_CACHE = new Map();
const FAR_GROUND_CACHE = new Map();
const NEAR_GROUND_CACHE = new Map();

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function stageCacheKey(prefix, ctx, stage) {
  return `${prefix}:${stage.id}:${ctx.canvas.width}x${ctx.canvas.height}`;
}

function buildKitchenMid(g, palette, width) {
  const wall = g.createLinearGradient(0, 120, 0, FIELD.groundY);
  wall.addColorStop(0, palette.mid);
  wall.addColorStop(0.58, '#5a3122');
  wall.addColorStop(1, '#3a2018');
  g.fillStyle = wall;
  g.fillRect(0, 120, width, FIELD.groundY - 120);

  const tile = 74;
  g.strokeStyle = 'rgba(240, 204, 125, 0.12)';
  g.lineWidth = 2;
  for (let x = 0; x < width + tile; x += tile) {
    g.beginPath();
    g.moveTo(x, 120);
    g.lineTo(x, FIELD.groundY);
    g.stroke();
  }
  for (let y = 160; y < FIELD.groundY; y += tile) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(width, y);
    g.stroke();
  }

  for (let patch = 0; patch < 44; patch += 1) {
    g.fillStyle = patch % 2 === 0 ? 'rgba(255, 205, 145, 0.028)' : 'rgba(58, 35, 51, 0.035)';
    g.beginPath();
    g.ellipse(
      hash01(patch * 4.1) * width,
      150 + hash01(patch * 7.3) * 270,
      24 + hash01(patch * 2.9) * 46,
      12 + hash01(patch * 5.7) * 24,
      hash01(patch) * 0.5,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  for (let beamX = 0; beamX < width; beamX += 520) {
    g.fillStyle = 'rgba(58, 35, 51, 0.16)';
    g.fillRect(beamX, 120, 14, 310);
    g.strokeStyle = 'rgba(255, 196, 130, 0.13)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(beamX, 120);
    g.lineTo(beamX, 430);
    g.stroke();
  }
  g.fillStyle = 'rgba(58, 35, 51, 0.14)';
  g.fillRect(0, 120, width, 12);

  for (let herb = 0; herb < 5; herb += 1) {
    const hx = 170 + herb * 480 + hash01(herb * 3.7) * 60;
    const hy = 146 + hash01(herb * 5.1) * 20;
    g.strokeStyle = 'rgba(91, 51, 32, 0.55)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(hx, hy);
    g.lineTo(hx, hy + 12);
    g.stroke();
    for (let leaf = 0; leaf < 5; leaf += 1) {
      const angle = -0.5 + leaf * 0.24;
      const length = 20 + hash01(herb * 7.1 + leaf) * 18;
      g.save();
      g.translate(hx, hy + 12);
      g.rotate(angle);
      const leafGradient = g.createLinearGradient(0, 0, 0, length);
      leafGradient.addColorStop(0, '#5b3320');
      leafGradient.addColorStop(0.55, '#4f6336');
      leafGradient.addColorStop(1, '#7a4a2c');
      g.fillStyle = leafGradient;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-4, length * 0.45, 0, length);
      g.quadraticCurveTo(4, length * 0.45, 0, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(255, 196, 130, 0.16)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, 1);
      g.lineTo(0, length - 2);
      g.stroke();
      g.restore();
    }
  }

  for (let shelfX = -120; shelfX < width; shelfX += 520) {
    g.fillStyle = '#4a2a1f';
    g.fillRect(shelfX, 430, 360, 20);
    g.fillStyle = '#6b3a26';
    g.fillRect(shelfX, 450, 360, 120);
    g.strokeStyle = 'rgba(240, 204, 125, 0.18)';
    g.lineWidth = 2;
    for (let shelf = 0; shelf < 2; shelf += 1) {
      g.beginPath();
      g.moveTo(shelfX + 12, 484 + shelf * 34);
      g.lineTo(shelfX + 348, 484 + shelf * 34);
      g.stroke();
    }
    for (let jar = 0; jar < 5; jar += 1) {
      g.fillStyle = jar % 2 === 0 ? '#7a4a2c' : '#8f2f26';
      g.beginPath();
      g.roundRect(shelfX + 26 + jar * 62, 454 + (jar % 2) * 34, 26, 24, 5);
      g.fill();
    }
    g.strokeStyle = 'rgba(255, 198, 130, 0.2)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(shelfX, 450);
    g.lineTo(shelfX, 570);
    g.stroke();
  }

  for (let x = -80; x < width; x += 360) {
    g.strokeStyle = 'rgba(199, 204, 212, 0.52)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, 120);
    g.lineTo(x, 196);
    g.stroke();
    g.fillStyle = 'rgba(58, 45, 42, 0.92)';
    g.beginPath();
    g.ellipse(x, 208, 26, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(176, 201, 230, 0.28)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, 208, 26, 12, 0, Math.PI, 0);
    g.stroke();
  }
}

function drawKitchenWindow(ctx, palette, cameraX) {
  const winX = 930 - ((cameraX * 0.015) % 180);
  const winY = 148;
  const winW = 168;
  const winH = 206;
  const moonGlow = ctx.createRadialGradient(winX + winW / 2, winY + winH / 2, 18, winX + winW / 2, winY + winH / 2, 330);
  moonGlow.addColorStop(0, 'rgba(143, 166, 200, 0.32)');
  moonGlow.addColorStop(0.55, 'rgba(143, 166, 200, 0.12)');
  moonGlow.addColorStop(1, 'rgba(143, 166, 200, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(winX - 170, winY - 110, winW + 340, winH + 280);
  ctx.fillStyle = 'rgba(22, 14, 12, 0.94)';
  ctx.beginPath();
  ctx.roundRect(winX - 9, winY - 9, winW + 18, winH + 18, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(143, 166, 200, 0.3)';
  ctx.fillRect(winX, winY, winW, winH);
  ctx.fillStyle = 'rgba(143, 166, 200, 0.2)';
  ctx.beginPath();
  ctx.arc(winX + winW * 0.62, winY + winH * 0.32, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(22, 14, 12, 0.9)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.moveTo(winX, winY + winH / 2);
  ctx.lineTo(winX + winW, winY + winH / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(176, 201, 230, 0.34)';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(winX + 2, winY + 2, winW - 4, winH - 4);
  ctx.fillStyle = 'rgba(143, 166, 200, 0.055)';
  ctx.beginPath();
  ctx.moveTo(winX + 8, winY + winH);
  ctx.lineTo(winX + winW - 8, winY + winH);
  ctx.lineTo(winX + winW + 160, FIELD.groundY);
  ctx.lineTo(winX - 120, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
}

function drawConifer(g, x, baseY, height, width) {
  const trunk = g.createLinearGradient(x - 3, baseY, x + 3, baseY);
  trunk.addColorStop(0, '#6b4326');
  trunk.addColorStop(0.5, '#4a2a1f');
  trunk.addColorStop(1, '#3a2333');
  g.fillStyle = trunk;
  g.beginPath();
  g.moveTo(x - 2.8, baseY);
  g.quadraticCurveTo(x - 1.8, baseY - height * 0.28, x - 1.2, baseY - height * 0.42);
  g.lineTo(x + 1.2, baseY - height * 0.42);
  g.quadraticCurveTo(x + 1.8, baseY - height * 0.28, x + 2.8, baseY);
  g.closePath();
  g.fill();

  const tiers = 4;
  for (let tier = 0; tier < tiers; tier += 1) {
    const t = tier / (tiers - 1);
    const tierBase = baseY - height * 0.08 - t * height * 0.58;
    const tierHeight = height * (0.46 - t * 0.08);
    const tierWidth = width * (1 - t * 0.56);
    const topY = tierBase - tierHeight;
    const gradient = g.createLinearGradient(x - tierWidth * 0.5, topY, x + tierWidth * 0.5, tierBase);
    gradient.addColorStop(0, '#7a4a5f');
    gradient.addColorStop(0.45, '#5b3350');
    gradient.addColorStop(1, '#3a2333');
    g.fillStyle = gradient;
    g.beginPath();
    g.moveTo(x - tierWidth * 0.5, tierBase);
    g.quadraticCurveTo(x - tierWidth * 0.26, tierBase - tierHeight * 0.55, x, topY);
    g.quadraticCurveTo(x + tierWidth * 0.26, tierBase - tierHeight * 0.55, x + tierWidth * 0.5, tierBase);
    for (let lobe = 0; lobe < 4; lobe += 1) {
      const from = x + tierWidth * 0.5 - (lobe / 4) * tierWidth;
      const to = x + tierWidth * 0.5 - ((lobe + 1) / 4) * tierWidth;
      g.quadraticCurveTo((from + to) * 0.5, tierBase + tierHeight * 0.12, to, tierBase);
    }
    g.closePath();
    g.fill();
  }
  g.strokeStyle = 'rgba(255, 196, 130, 0.34)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(x - width * 0.48, baseY - height * 0.08);
  g.quadraticCurveTo(x - width * 0.2, baseY - height * 0.42, x, baseY - height * 0.66);
  g.stroke();
}

function drawDeciduous(g, x, baseY, height, width) {
  const trunk = g.createLinearGradient(x - 5, baseY, x + 5, baseY);
  trunk.addColorStop(0, '#7a4a2c');
  trunk.addColorStop(0.5, '#5b3320');
  trunk.addColorStop(1, '#3a2333');
  g.fillStyle = trunk;
  g.beginPath();
  g.moveTo(x - 4.5, baseY);
  g.quadraticCurveTo(x - 3, baseY - height * 0.25, x - 2.4, baseY - height * 0.44);
  g.lineTo(x + 2.4, baseY - height * 0.44);
  g.quadraticCurveTo(x + 3, baseY - height * 0.25, x + 4.5, baseY);
  g.closePath();
  g.fill();

  const forkY = baseY - height * 0.42;
  const branches = [
    { x: x - width * 0.28, y: baseY - height * 0.68, w: 2.8 },
    { x, y: baseY - height * 0.82, w: 2.4 },
    { x: x + width * 0.27, y: baseY - height * 0.64, w: 2.6 },
  ];
  for (const branch of branches) {
    g.strokeStyle = '#5b3320';
    g.lineWidth = branch.w * 2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, forkY);
    g.quadraticCurveTo((x + branch.x) * 0.5, branch.y + height * 0.06, branch.x, branch.y);
    g.stroke();
  }

  const clusters = [
    { x: x - width * 0.3, y: baseY - height * 0.68, r: width * 0.26 },
    { x, y: baseY - height * 0.82, r: width * 0.29 },
    { x: x + width * 0.3, y: baseY - height * 0.64, r: width * 0.24 },
  ];
  for (const cluster of clusters) {
    const gradient = g.createRadialGradient(cluster.x - cluster.r * 0.3, cluster.y - cluster.r * 0.4, 2, cluster.x, cluster.y, cluster.r);
    gradient.addColorStop(0, '#7a4a5f');
    gradient.addColorStop(0.55, '#5b3350');
    gradient.addColorStop(1, '#3a2333');
    g.fillStyle = gradient;
    g.beginPath();
    g.ellipse(cluster.x, cluster.y, cluster.r, cluster.r * 0.82, -0.1, 0, Math.PI * 2);
    g.ellipse(cluster.x - cluster.r * 0.45, cluster.y + cluster.r * 0.18, cluster.r * 0.6, cluster.r * 0.52, 0.2, 0, Math.PI * 2);
    g.ellipse(cluster.x + cluster.r * 0.4, cluster.y + cluster.r * 0.2, cluster.r * 0.56, cluster.r * 0.5, -0.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255, 196, 130, 0.3)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(cluster.x, cluster.y, cluster.r * 0.9, cluster.r * 0.72, -0.1, Math.PI * 0.65, Math.PI * 1.35);
    g.stroke();
  }
}

function buildStageMid(ctx, stage, palette, options = {}) {
  const key = stageCacheKey('mid', ctx, stage) + (options.barnSilo === false ? ':nosilo' : '');
  const cached = MID_CACHE.get(key);
  if (cached) return cached;

  if (stage.id === 'kitchen') {
    const width = 2560;
    const canvas = makeCanvas(width, FIELD.height);
    buildKitchenMid(canvas.getContext('2d'), palette, width);
    MID_CACHE.set(key, canvas);
    return canvas;
  }

  if (stage.id === 'orchard') {
    const width = 2580;
    const canvas = makeCanvas(width, FIELD.height);
    const g = canvas.getContext('2d');
    for (let index = 0; index < 6; index += 1) {
      const seed = index * 7.3;
      drawOrchardTree(g, index * 430 + 120, FIELD.groundY - 26, 0.9 + hash01(seed * 3.1) * 0.28, palette, seed);
    }
    MID_CACHE.set(key, canvas);
    return canvas;
  }

  const width = 3120;
  const canvas = makeCanvas(width, FIELD.height);
  const g = canvas.getContext('2d');
  const treeBase = FIELD.groundY - 112;
  for (let index = 0; index < 14; index += 1) {
    const x = 24 + hash01(index * 5.3 + 0.7) * (width - 48);
    if (Math.abs(x - 160) < 120 || Math.abs(x - 1720) < 120) continue;
    const type = hash01(index * 2.9 + 3.1) > 0.52 ? 'deciduous' : 'conifer';
    const height = 50 + hash01(index * 7.1) * 44;
    const treeWidth = height * (type === 'deciduous' ? 0.58 : 0.4);
    if (type === 'conifer') drawConifer(g, x, treeBase, height, treeWidth);
    else drawDeciduous(g, x, treeBase, height, treeWidth);
  }
  drawBarn(g, 160, FIELD.groundY - 112, 1, palette, { silo: options.barnSilo !== false });
  drawBarn(g, 1720, FIELD.groundY - 112, 1, palette, { silo: options.barnSilo !== false });
  MID_CACHE.set(key, canvas);
  return canvas;
}

function drawStageMid(ctx, stage, palette, cameraX, options = {}) {
  const canvas = buildStageMid(ctx, stage, palette, options);
  const depth = stage.id === 'orchard' ? 0.22 : stage.id === 'kitchen' ? 0.12 : 0.18;
  let offset = -((cameraX * depth) % canvas.width);
  if (offset > 0) offset -= canvas.width;
  ctx.drawImage(canvas, offset, 0);
  ctx.drawImage(canvas, offset + canvas.width, 0);
}

function buildFence(ctx, stage, palette) {
  if (stage.id === 'kitchen') return null;
  const key = stageCacheKey('fence', ctx, stage);
  const cached = FENCE_CACHE.get(key);
  if (cached) return cached;
  const width = 2960;
  const canvas = makeCanvas(width, FIELD.height);
  const g = canvas.getContext('2d');
  const spacing = 148;
  const baseY = FIELD.groundY - 30;
  g.strokeStyle = palette.fence;
  g.fillStyle = palette.fence;
  g.lineWidth = 5;
  for (let x = 0; x < width; x += spacing) {
    g.fillRect(x, baseY - 44, 8, 52);
    g.strokeStyle = 'rgba(255, 198, 130, 0.28)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, baseY - 42);
    g.lineTo(x, baseY + 4);
    g.stroke();
  }
  g.strokeStyle = palette.fence;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0, baseY - 32);
  g.lineTo(width, baseY - 32);
  g.moveTo(0, baseY - 14);
  g.lineTo(width, baseY - 14);
  g.stroke();
  g.strokeStyle = palette.fenceLight;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, baseY - 34);
  g.lineTo(width, baseY - 34);
  g.moveTo(0, baseY - 16);
  g.lineTo(width, baseY - 16);
  g.stroke();
  FENCE_CACHE.set(key, canvas);
  return canvas;
}

function drawFenceLayer(ctx, stage, palette, cameraX) {
  const canvas = buildFence(ctx, stage, palette);
  if (!canvas) return;
  let offset = -((cameraX * 0.36) % canvas.width);
  if (offset > 0) offset -= canvas.width;
  ctx.drawImage(canvas, offset, 0);
  ctx.drawImage(canvas, offset + canvas.width, 0);
}

function buildFarGround(ctx, stage, palette) {
  const key = stageCacheKey('far', ctx, stage);
  const cached = FAR_GROUND_CACHE.get(key);
  if (cached) return cached;
  const width = 2560;
  const height = 240;
  const canvas = makeCanvas(width, height);
  const g = canvas.getContext('2d');
  if (stage.id === 'kitchen') {
    const floor = g.createLinearGradient(0, 0, 0, height);
    floor.addColorStop(0, '#6b3a26');
    floor.addColorStop(0.55, '#4a2a1f');
    floor.addColorStop(1, '#2a1712');
    g.fillStyle = floor;
    g.fillRect(0, 0, width, height);
    g.strokeStyle = 'rgba(240, 204, 125, 0.14)';
    g.lineWidth = 2;
    for (let x = -200; x < width + 200; x += 150) {
      g.beginPath();
      g.moveTo(x, height);
      g.lineTo(1180, 8);
      g.stroke();
    }
    for (let y = 18; y < height; y += 30) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(width, y);
      g.stroke();
    }
  } else {
    const field = g.createLinearGradient(0, 0, 0, height);
    field.addColorStop(0, '#f0cc7d');
    field.addColorStop(0.18, '#e8a13a');
    field.addColorStop(0.48, '#c8772a');
    field.addColorStop(0.78, '#7a4a2c');
    field.addColorStop(1, '#3a241c');
    g.fillStyle = field;
    g.fillRect(0, 0, width, height);

    const vpX = 300;
    const vpY = 12;
    g.lineWidth = 1.8;
    for (let row = 0; row < 22; row += 1) {
      const xBottom = row * 128 - 60;
      g.strokeStyle = row % 2 === 0 ? 'rgba(91, 51, 32, 0.16)' : 'rgba(255, 224, 172, 0.1)';
      g.beginPath();
      g.moveTo(xBottom, height);
      g.quadraticCurveTo(xBottom * 0.42 + vpX * 0.58, height * 0.52, vpX, vpY);
      g.stroke();
    }

    g.strokeStyle = 'rgba(255, 224, 172, 0.13)';
    g.lineWidth = 1.5;
    for (let comb = 0; comb < 90; comb += 1) {
      const x = hash01(comb * 3.1) * width;
      const y = 18 + hash01(comb * 5.7) * 170;
      const length = 10 + hash01(comb * 2.3) * 28;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + length * 0.5, y - 3, x + length, y + 1);
      g.stroke();
    }

    g.fillStyle = 'rgba(255, 205, 145, 0.13)';
    g.fillRect(0, 0, width, 10);

    for (let stook = 0; stook < 5; stook += 1) {
      const x = 90 + stook * 520 + hash01(stook * 7.7) * 160;
      const y = 38 + hash01(stook * 3.3) * 22;
      const w = 24 + hash01(stook * 4.9) * 12;
      const h = 16 + hash01(stook * 6.1) * 10;
      g.fillStyle = 'rgba(91, 51, 32, 0.22)';
      g.beginPath();
      g.ellipse(x + 8, y + h * 0.9, w * 0.7, h * 0.28, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#c8772a';
      g.beginPath();
      g.ellipse(x, y, w, h, 0, Math.PI, Math.PI * 2);
      g.lineTo(x + w, y + h);
      g.lineTo(x - w, y + h);
      g.closePath();
      g.fill();
      g.fillStyle = '#f0cc7d';
      g.beginPath();
      g.ellipse(x - w * 0.24, y - h * 0.32, w * 0.42, h * 0.22, -0.2, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(58, 35, 51, 0.38)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x - w * 0.5, y + h * 0.4);
      g.lineTo(x + w * 0.5, y + h * 0.4);
      g.stroke();
    }

    for (let post = 0; post < 7; post += 1) {
      const x = 140 + post * 360 + hash01(post * 5.1) * 80;
      const y = 30 + hash01(post * 2.7) * 18;
      g.fillStyle = 'rgba(58, 35, 51, 0.55)';
      g.fillRect(x, y, 3, 18);
      g.strokeStyle = 'rgba(255, 196, 130, 0.26)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 18);
      g.stroke();
    }
  }
  FAR_GROUND_CACHE.set(key, canvas);
  return canvas;
}

function drawFarGround(ctx, stage, palette, cameraX) {
  const canvas = buildFarGround(ctx, stage, palette);
  const top = stage.id === 'kitchen' ? 460 : 500;
  const depth = stage.id === 'kitchen' ? 0.5 : 0.62;
  let offset = -((cameraX * depth) % canvas.width);
  if (offset > 0) offset -= canvas.width;
  ctx.drawImage(canvas, offset, top);
  ctx.drawImage(canvas, offset + canvas.width, top);
}

function buildNearGround(ctx, stage, palette) {
  const key = stageCacheKey('near', ctx, stage);
  const cached = NEAR_GROUND_CACHE.get(key);
  if (cached) return cached;
  const width = 2560;
  const height = 130;
  const canvas = makeCanvas(width, height);
  const g = canvas.getContext('2d');
  if (stage.id === 'kitchen') {
    const floor = g.createLinearGradient(0, 0, 0, height);
    floor.addColorStop(0, '#5a3122');
    floor.addColorStop(1, '#1d0f0c');
    g.fillStyle = floor;
    g.fillRect(0, 0, width, height);
    g.strokeStyle = 'rgba(240, 204, 125, 0.16)';
    g.lineWidth = 2;
    for (let x = -80; x < width + 80; x += 96) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x - 40, height);
      g.stroke();
    }
    for (let y = 16; y < height; y += 32) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(width, y);
      g.stroke();
    }
    g.fillStyle = 'rgba(255, 138, 61, 0.14)';
    g.fillRect(0, 0, width, 7);
    for (let reflection = 0; reflection < 7; reflection += 1) {
      const x = 180 + reflection * 360;
      const glow = g.createRadialGradient(x, 10, 2, x, 10, 110);
      glow.addColorStop(0, 'rgba(255, 170, 100, 0.16)');
      glow.addColorStop(0.55, 'rgba(255, 138, 61, 0.07)');
      glow.addColorStop(1, 'rgba(255, 138, 61, 0)');
      g.fillStyle = glow;
      g.beginPath();
      g.ellipse(x, 12, 110, 22, 0, 0, Math.PI * 2);
      g.fill();
    }
    for (let chip = 0; chip < 34; chip += 1) {
      const x = hash01(chip * 3.7) * width;
      const y = 22 + hash01(chip * 5.9) * 92;
      g.fillStyle = chip % 3 === 0 ? 'rgba(58, 35, 51, 0.2)' : 'rgba(255, 205, 145, 0.08)';
      g.beginPath();
      g.ellipse(x, y, 2 + hash01(chip * 2.1) * 5, 1 + hash01(chip * 4.3) * 2, hash01(chip) * 0.6, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(58, 35, 51, 0.16)';
    g.lineWidth = 1.2;
    for (let scuff = 0; scuff < 14; scuff += 1) {
      const x = hash01(scuff * 6.1) * width;
      const y = 30 + hash01(scuff * 8.3) * 80;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 12, y - 3, x + 24, y + 1);
      g.stroke();
    }
  } else {
    const bank = g.createLinearGradient(0, 0, 0, height);
    bank.addColorStop(0, palette.soil);
    bank.addColorStop(0.55, palette.soilDark);
    bank.addColorStop(1, '#1b100d');
    g.fillStyle = bank;
    g.fillRect(0, 0, width, height);

    const pathTop = 16;
    const pathBottom = 78;
    const path = g.createLinearGradient(0, pathTop, 0, pathBottom);
    path.addColorStop(0, palette.groundTop);
    path.addColorStop(0.42, palette.groundMid);
    path.addColorStop(1, palette.soil);
    g.fillStyle = path;
    g.beginPath();
    g.moveTo(0, pathTop);
    for (let x = 0; x <= width; x += 20) {
      g.lineTo(x, pathTop + Math.sin((x * Math.PI * 2 * 3) / width) * 4);
    }
    for (let x = width; x >= 0; x -= 20) {
      g.lineTo(x, pathBottom + Math.sin((x * Math.PI * 2 * 2) / width + 1.2) * 6);
    }
    g.closePath();
    g.fill();

    g.fillStyle = 'rgba(255, 210, 140, 0.12)';
    g.beginPath();
    g.moveTo(0, pathTop + 4);
    for (let x = 0; x <= width; x += 24) {
      g.lineTo(x, pathTop + 8 + Math.sin((x * Math.PI * 2 * 3) / width) * 3);
    }
    g.lineTo(width, pathTop + 20);
    for (let x = width; x >= 0; x -= 24) {
      g.lineTo(x, pathTop + 14 + Math.sin((x * Math.PI * 2 * 3) / width) * 3);
    }
    g.closePath();
    g.fill();

    for (let mark = 0; mark < 28; mark += 1) {
      const x = hash01(mark * 3.7) * width;
      const y = pathTop + 14 + hash01(mark * 5.9) * 42;
      const size = 2 + (y / pathBottom) * 5;
      g.strokeStyle = 'rgba(48, 28, 20, 0.36)';
      g.lineWidth = 1.6 + size * 0.2;
      g.beginPath();
      g.ellipse(x, y, size, size * 0.45, 0.2, 0, Math.PI * 2);
      g.stroke();
    }

    for (let leaf = 0; leaf < 16; leaf += 1) {
      const x = hash01(leaf * 4.3) * width;
      const y = 92 + hash01(leaf * 7.1) * 30;
      g.save();
      g.translate(x, y);
      g.rotate(hash01(leaf * 2.1) * Math.PI);
      g.fillStyle = leaf % 3 === 0 ? COLORS.amber : leaf % 3 === 1 ? COLORS.burnt : palette.leaf;
      g.beginPath();
      g.ellipse(0, 0, 5 + hash01(leaf) * 4, 2.2, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(255, 198, 130, 0.3)';
      g.lineWidth = 1;
      g.stroke();
      g.restore();
    }
    for (let stone = 0; stone < 9; stone += 1) {
      const x = 130 + hash01(stone * 6.3) * (width - 260);
      const y = 104 + hash01(stone * 8.7) * 18;
      g.fillStyle = 'rgba(62, 52, 48, 0.9)';
      g.beginPath();
      g.ellipse(x, y, 5 + hash01(stone) * 6, 3 + hash01(stone * 2.1) * 3, 0.2, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(255, 198, 130, 0.22)';
      g.lineWidth = 1.2;
      g.stroke();
    }

    const vineX = 760;
    g.strokeStyle = '#4f6336';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(vineX - 80, 124);
    g.quadraticCurveTo(vineX - 20, 96, vineX + 46, 116);
    g.quadraticCurveTo(vineX + 92, 128, vineX + 120, 108);
    g.stroke();
    g.fillStyle = '#6d7d3f';
    for (let leaf = 0; leaf < 6; leaf += 1) {
      g.beginPath();
      g.ellipse(vineX - 52 + leaf * 34, 112 + Math.sin(leaf) * 8, 10, 5, leaf * 0.5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#c56a25';
    g.beginPath();
    g.ellipse(vineX + 10, 120, 13, 9, 0.1, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255, 198, 130, 0.32)';
    g.lineWidth = 1.4;
    g.stroke();

  }
  NEAR_GROUND_CACHE.set(key, canvas);
  return canvas;
}

function drawNearGround(ctx, stage, palette, cameraX) {
  const canvas = buildNearGround(ctx, stage, palette);
  let offset = -(cameraX % canvas.width);
  if (offset > 0) offset -= canvas.width;
  const top = 590;
  ctx.drawImage(canvas, offset, top);
  ctx.drawImage(canvas, offset + canvas.width, top);
}

function drawGroundShadows(ctx, stage, palette, cameraX) {
  if (stage.id === 'farm' || stage.id === 'orchard') {
    const fenceOffset = -((cameraX * 0.36) % 148);
    for (let index = -1; index < 11; index += 1) {
      const x = fenceOffset + index * 148;
      drawCastShadow(ctx, x + 6, FIELD.groundY - 30, 62, 12, 0.26);
    }
  }
  if (stage.id === 'farm') {
    const offset = -((cameraX * 0.18) % 1560);
    for (let index = -1; index < 3; index += 1) {
      const x = offset + index * 1560 + 160;
      drawCastShadow(ctx, x - 92, FIELD.groundY - 112, 220, 54, 0.3);
    }
  }
}

export function drawBackdrop(ctx, stageIndex, cameraX, time, options = {}) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  const palette = STAGE_PALETTES[stage.palette];
  drawAtmosphereSky(ctx, stageIndex, cameraX, time, options);
  drawRidges(ctx, stageIndex, cameraX, time);
  drawFarGround(ctx, stage, palette, cameraX);
  drawStageMid(ctx, stage, palette, cameraX, options);
  drawFenceLayer(ctx, stage, palette, cameraX);
  if (stage.id === 'kitchen') {
    drawKitchenWindow(ctx, palette, cameraX);
    drawKitchenNear(ctx, palette, cameraX, time);
  }
  drawHaze(ctx, stageIndex, cameraX, time);
  return palette;
}

export function drawGroundBand(ctx, stageIndex, cameraX, time) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  const palette = STAGE_PALETTES[stage.palette];
  drawNearGround(ctx, stage, palette, cameraX);
  if (stage.id === 'kitchen') {
    const winX = 930 - ((cameraX * 0.015) % 180) + 84;
    const windowPool = ctx.createRadialGradient(winX, 628, 8, winX, 628, 230);
    windowPool.addColorStop(0, 'rgba(143, 166, 200, 0.12)');
    windowPool.addColorStop(0.55, 'rgba(143, 166, 200, 0.05)');
    windowPool.addColorStop(1, 'rgba(143, 166, 200, 0)');
    ctx.fillStyle = windowPool;
    ctx.beginPath();
    ctx.ellipse(winX, 640, 230, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    const ovenPool = ctx.createRadialGradient(520, 636, 8, 520, 636, 210);
    ovenPool.addColorStop(0, 'rgba(255, 138, 61, 0.18)');
    ovenPool.addColorStop(0.55, 'rgba(255, 138, 61, 0.07)');
    ovenPool.addColorStop(1, 'rgba(255, 138, 61, 0)');
    ctx.fillStyle = ovenPool;
    ctx.beginPath();
    ctx.ellipse(520, 648, 210, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawForeground(ctx, stageIndex, cameraX, time) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  if (stage.id === 'kitchen') {
    ctx.save();
    ctx.fillStyle = 'rgba(58, 35, 51, 0.42)';
    ctx.beginPath();
    ctx.ellipse(24, 720, 230, 170, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1256, 720, 210, 150, 0.16, 0, Math.PI * 2);
    ctx.fill();

    const pan = (x, y, radius, handleX, handleY) => {
      ctx.strokeStyle = 'rgba(48, 28, 42, 0.96)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x + radius * 0.55, y - radius * 0.45);
      ctx.lineTo(handleX, handleY);
      ctx.stroke();
      ctx.fillStyle = 'rgba(58, 35, 51, 0.98)';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 188, 120, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius - 2, Math.PI * 0.58, Math.PI * 1.32);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 170, 100, 0.06)';
      ctx.beginPath();
      ctx.ellipse(x - radius * 0.24, y - radius * 0.28, radius * 0.4, radius * 0.22, -0.4, 0, Math.PI * 2);
      ctx.fill();
    };
    pan(1228, 706, 66, 1120, 574);
    ctx.save();
    ctx.translate(1196, 118);
    ctx.rotate(0.08);
    ctx.strokeStyle = 'rgba(48, 28, 42, 0.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, -80);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.fillStyle = 'rgba(58, 35, 51, 0.98)';
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 42, 4);
    ctx.fill();
    const steel = ctx.createLinearGradient(-34, 26, 34, 86);
    steel.addColorStop(0, 'rgba(160, 174, 188, 0.95)');
    steel.addColorStop(0.5, 'rgba(96, 108, 120, 0.95)');
    steel.addColorStop(1, 'rgba(48, 56, 64, 0.95)');
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.moveTo(-10, 34);
    ctx.quadraticCurveTo(26, 38, 40, 64);
    ctx.quadraticCurveTo(30, 86, -6, 76);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 246, 226, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 38);
    ctx.quadraticCurveTo(24, 42, 36, 62);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 246, 226, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(20, 58);
    ctx.lineTo(36, 64);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  ctx.save();
  const leftHaze = ctx.createRadialGradient(0, 720, 10, 0, 720, 240);
  leftHaze.addColorStop(0, 'rgba(58, 35, 51, 0.42)');
  leftHaze.addColorStop(0.6, 'rgba(58, 35, 51, 0.18)');
  leftHaze.addColorStop(1, 'rgba(58, 35, 51, 0)');
  ctx.fillStyle = leftHaze;
  ctx.beginPath();
  ctx.ellipse(0, 720, 240, 170, -0.16, 0, Math.PI * 2);
  ctx.fill();
  const rightHaze = ctx.createRadialGradient(FIELD.width, 720, 10, FIELD.width, 720, 230);
  rightHaze.addColorStop(0, 'rgba(58, 35, 51, 0.42)');
  rightHaze.addColorStop(0.6, 'rgba(58, 35, 51, 0.18)');
  rightHaze.addColorStop(1, 'rgba(58, 35, 51, 0)');
  ctx.fillStyle = rightHaze;
  ctx.beginPath();
  ctx.ellipse(FIELD.width, 720, 230, 160, 0.16, 0, Math.PI * 2);
  ctx.fill();

  const drawBlade = (baseX, baseY, height, lean, widthBase, seed) => {
    const sway = Math.sin(time * 1.35 + seed) * 3.5;
    const tipX = baseX + lean + sway;
    const tipY = baseY - height;
    const baseLeft = baseX - widthBase * 0.5;
    const baseRight = baseX + widthBase * 0.5;
    const blade = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
    blade.addColorStop(0, '#3a2333');
    blade.addColorStop(0.5, '#5b3320');
    blade.addColorStop(0.82, '#7a4a2c');
    blade.addColorStop(1, '#8a4a2a');
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(baseLeft, baseY);
    ctx.quadraticCurveTo(baseX + lean * 0.22 - widthBase * 0.38, baseY - height * 0.56, tipX - 1.5, tipY);
    ctx.quadraticCurveTo(baseX + lean * 0.22 + widthBase * 0.38, baseY - height * 0.56, baseRight, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 196, 130, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(baseLeft + 1, baseY - 4);
    ctx.quadraticCurveTo(baseX + lean * 0.18 - widthBase * 0.28, baseY - height * 0.56, tipX - 1, tipY + 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(36, 26, 28, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(baseRight - 1, baseY - 4);
    ctx.quadraticCurveTo(baseX + lean * 0.24 + widthBase * 0.26, baseY - height * 0.54, tipX + 1, tipY + 2);
    ctx.stroke();

    const head = ctx.createLinearGradient(tipX, tipY + 4, tipX, tipY - 24);
    head.addColorStop(0, '#5b3320');
    head.addColorStop(0.55, '#8a4a2a');
    head.addColorStop(1, '#e8a13a');
    ctx.fillStyle = head;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY + 5);
    ctx.quadraticCurveTo(tipX - 4.6 + lean * 0.08, tipY - 8, tipX + lean * 0.14, tipY - 23);
    ctx.quadraticCurveTo(tipX + 5.2 + lean * 0.08, tipY - 8, tipX, tipY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 205, 140, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(tipX - 2, tipY - 4);
    ctx.quadraticCurveTo(tipX - 1, tipY - 12, tipX + lean * 0.1, tipY - 20);
    ctx.stroke();
    for (let grain = 0; grain < 3; grain += 1) {
      ctx.strokeStyle = 'rgba(58, 35, 51, 0.34)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(tipX - 3 + grain * 2, tipY - 8 - grain * 4);
      ctx.quadraticCurveTo(tipX + 2, tipY - 6 - grain * 4, tipX + 4, tipY - 4 - grain * 4);
      ctx.stroke();
    }
  };

  for (let index = 0; index < 7; index += 1) {
    const x = 6 + index * 17 + hash01(index * 3.1) * 8;
    drawBlade(x, 722, 130 + hash01(index * 4.7) * 110, 10 + index * 3.2, 10 + hash01(index * 2.3) * 6, index * 1.7);
  }
  for (let index = 0; index < 7; index += 1) {
    const x = FIELD.width - 6 - index * 17 - hash01(index * 5.3) * 8;
    drawBlade(x, 722, 130 + hash01(index * 2.9) * 110, -10 - index * 3.2, 10 + hash01(index * 4.1) * 6, index * 2.3 + 7);
  }

  if (stage.id === 'farm') {
    ctx.save();
    ctx.translate(46, 720);
    for (let stalk = 0; stalk < 8; stalk += 1) {
      const lean = -22 + stalk * 6;
      const height = 170 + hash01(stalk * 3.1) * 80;
      ctx.strokeStyle = 'rgba(48, 28, 42, 0.96)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(lean * 0.4, -height * 0.55, lean, -height);
      ctx.stroke();
      ctx.fillStyle = 'rgba(64, 39, 54, 0.98)';
      ctx.beginPath();
      ctx.ellipse(lean, -height + 8, 7, 22, lean * 0.01, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 196, 130, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(lean - 2, -height + 8, 4, 18, 0, Math.PI * 0.55, Math.PI * 1.35);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(48, 28, 42, 0.96)';
    ctx.beginPath();
    ctx.moveTo(86, 720);
    ctx.quadraticCurveTo(76, 610, 44, 488);
    ctx.lineTo(56, 484);
    ctx.quadraticCurveTo(94, 606, 104, 720);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 196, 130, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(86, 718);
    ctx.quadraticCurveTo(76, 610, 46, 490);
    ctx.stroke();
    ctx.restore();
  } else if (stage.id === 'orchard') {
    ctx.save();
    ctx.translate(-10, 42);
    ctx.strokeStyle = 'rgba(48, 28, 42, 0.94)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.quadraticCurveTo(100, 8, 220, 54);
    ctx.stroke();
    for (let leaf = 0; leaf < 8; leaf += 1) {
      const lx = 24 + leaf * 26;
      const ly = 18 + Math.sin(leaf * 1.3) * 18;
      ctx.fillStyle = leaf % 2 === 0 ? 'rgba(64, 39, 54, 0.96)' : 'rgba(82, 48, 70, 0.94)';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 14, 7, -0.4 + leaf * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 196, 130, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawCorn(ctx, corn, cameraX, time) {
  const sx = corn.x - cameraX;
  if (sx < -40 || sx > FIELD.width + 40) return;
  const bob = Math.sin(time * 3.1 + corn.phase) * 3;
  const cx = sx + corn.w / 2;
  const cy = corn.y + corn.h / 2 + bob;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 2.4 + corn.phase) * 0.16);
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
  halo.addColorStop(0, 'rgba(255, 207, 92, 0.36)');
  halo.addColorStop(1, 'rgba(255, 207, 92, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d7d3f';
  ctx.beginPath();
  ctx.moveTo(-2, 10);
  ctx.quadraticCurveTo(-18, 2, -14, -12);
  ctx.quadraticCurveTo(-4, -8, -1, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a9a52';
  ctx.beginPath();
  ctx.moveTo(2, 10);
  ctx.quadraticCurveTo(17, 3, 14, -11);
  ctx.quadraticCurveTo(4, -7, 1, 4);
  ctx.closePath();
  ctx.fill();
  const cob = ctx.createLinearGradient(-9, -12, 9, 12);
  cob.addColorStop(0, '#ffcf5c');
  cob.addColorStop(0.55, COLORS.amber);
  cob.addColorStop(1, '#b5651d');
  ctx.fillStyle = cob;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 74, 44, 0.55)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  for (let row = -3; row <= 3; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      const kx = col * 4.2 + (row % 2) * 1.4;
      const ky = row * 3.4;
      ctx.fillStyle = (row + col) % 2 === 0 ? '#ffe08a' : '#e8a13a';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 1.9, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255, 246, 226, 0.62)';
  ctx.beginPath();
  ctx.ellipse(-2.5, -6, 2, 4, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWishbone(ctx, wishbone, cameraX, time) {
  const sx = wishbone.x - cameraX;
  if (sx < -60 || sx > FIELD.width + 60) return;
  const bob = Math.sin(time * 2.6 + wishbone.phase) * 4;
  const cx = sx + wishbone.w / 2;
  const cy = wishbone.y + wishbone.h / 2 + bob;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 1.8 + wishbone.phase) * 0.14);
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
  halo.addColorStop(0, 'rgba(255, 207, 92, 0.42)');
  halo.addColorStop(0.55, 'rgba(255, 207, 92, 0.12)');
  halo.addColorStop(1, 'rgba(255, 207, 92, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  const bone = ctx.createLinearGradient(-16, -20, 16, 14);
  bone.addColorStop(0, '#fff6e2');
  bone.addColorStop(0.6, COLORS.cream);
  bone.addColorStop(1, '#d9b878');
  ctx.strokeStyle = bone;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, 3);
  ctx.quadraticCurveTo(-5, -10, -15, -18);
  ctx.moveTo(0, 3);
  ctx.quadraticCurveTo(5, -10, 15, -18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, 4);
  ctx.quadraticCurveTo(-4, -8, -13, -16);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(-15, -18, 3.4, 0, Math.PI * 2);
  ctx.arc(15, -18, 3.4, 0, Math.PI * 2);
  ctx.fill();
  for (let mote = 0; mote < 5; mote += 1) {
    const life = ((time * 0.35 + mote * 0.2) % 1);
    ctx.fillStyle = `rgba(255, 207, 92, ${(1 - life) * 0.5})`;
    ctx.beginPath();
    ctx.arc(-12 + mote * 6 + Math.sin(time + mote) * 3, 10 - life * 42, 1.2 + (1 - life) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx, state, cameraX) {
  const particles = state.particles;
  for (let index = 0; index < particles.length; index += 1) {
    const particle = particles[index];
    const life = Math.max(0, Math.min(1, particle.life / particle.maxLife));
    const sx = particle.x - cameraX;
    if (sx < -60 || sx > FIELD.width + 60) continue;
    ctx.save();
    ctx.globalAlpha = life;
    if (particle.kind === 'feather') {
      ctx.translate(sx, particle.y);
      ctx.rotate(particle.rot);
      ctx.fillStyle = particle.colour;
      ctx.beginPath();
      ctx.ellipse(0, 0, particle.size, particle.size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(36, 26, 28, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-particle.size, 0);
      ctx.lineTo(particle.size, 0);
      ctx.stroke();
    } else if (particle.kind === 'dust') {
      ctx.fillStyle = particle.colour;
      ctx.globalAlpha = life * 0.45;
      ctx.beginPath();
      ctx.arc(sx, particle.y, particle.size * (1.2 - life * 0.4), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.translate(sx, particle.y);
      ctx.rotate(particle.rot);
      ctx.fillStyle = particle.colour;
      ctx.beginPath();
      ctx.moveTo(0, -particle.size);
      ctx.lineTo(particle.size * 0.55, 0);
      ctx.lineTo(0, particle.size);
      ctx.lineTo(-particle.size * 0.55, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSpeedLines(ctx, turkey, cameraX) {
  if (turkey.dashTime <= 0) return;
  const sx = turkey.x - cameraX;
  ctx.save();
  ctx.strokeStyle = 'rgba(247, 236, 208, 0.35)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let index = 0; index < 7; index += 1) {
    const y = turkey.y - 26 - index * 14;
    const length = 50 + (index % 3) * 26;
    ctx.globalAlpha = 0.18 + (index % 4) * 0.06;
    ctx.beginPath();
    ctx.moveTo(sx - 50 - index * 7, y);
    ctx.lineTo(sx - 50 - length, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTrail(ctx, turkey, cameraX) {
  if (turkey.trail.length === 0) return;
  for (let index = 0; index < turkey.trail.length; index += 1) {
    const ghost = turkey.trail[index];
    const alpha = (index / turkey.trail.length) * 0.18;
    const fake = {
      ...turkey,
      x: ghost.x,
      y: ghost.y,
      duckTime: ghost.duckTime,
      onGround: ghost.onGround,
      stumbleTime: 0,
    };
    drawTurkey(ctx, fake, ghost.x - cameraX, turkey.animTime, { alpha });
  }
}

export function drawVignette(ctx, flash = 0) {
  const vignette = ctx.createRadialGradient(
    FIELD.width / 2,
    FIELD.height * 0.48,
    220,
    FIELD.width / 2,
    FIELD.height * 0.48,
    760,
  );
  vignette.addColorStop(0, 'rgba(36, 26, 28, 0)');
  vignette.addColorStop(0.62, 'rgba(36, 26, 28, 0.12)');
  vignette.addColorStop(1, 'rgba(36, 26, 28, 0.66)');
  ctx.fillStyle = vignette;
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
    red.addColorStop(0.7, `rgba(200, 60, 40, ${0.12 * flash})`);
    red.addColorStop(1, `rgba(180, 40, 30, ${0.5 * flash})`);
    ctx.fillStyle = red;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(FIELD.width * dpr));
    const height = Math.max(1, Math.round(FIELD.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    view.scale = width / FIELD.width;
    view.x = 0;
    view.y = 0;
  }

  function begin() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.charcoal;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
  }

  function drawWorld(state) {
    const time = state.time;
    const cameraX = state.cameraX;
    const shakeX = state.shake > 0.1 ? Math.sin(time * 93) * state.shake : 0;
    const shakeY = state.shake > 0.1 ? Math.cos(time * 71) * state.shake * 0.55 : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    const palette = drawBackdrop(ctx, state.stageIndex, cameraX, time);
    drawGroundBand(ctx, state.stageIndex, cameraX, time);
    const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, state.stageIndex))];
    drawGroundShadows(ctx, stage, palette, cameraX);

    const course = state.stages[state.stageIndex];
    if (course) {
      for (let index = 0; index < course.hazards.length; index += 1) {
        drawHazard(ctx, course.hazards[index], cameraX, time);
      }
      for (let index = 0; index < course.corns.length; index += 1) {
        const corn = course.corns[index];
        if (corn.active) drawCorn(ctx, corn, cameraX, time);
      }
      for (let index = 0; index < course.wishbones.length; index += 1) {
        const wishbone = course.wishbones[index];
        if (wishbone.active) drawWishbone(ctx, wishbone, cameraX, time);
      }
    }

    const closeness = Math.max(0, Math.min(1, 1 - state.farmer.distance / 84));
    const farmerX = -30 + closeness * 210;
    drawCastShadow(ctx, farmerX - 20, FIELD.groundY, 130, 34, 0.26);
    drawFarmer(ctx, state.farmer, time);
    drawDashTrail(ctx, state.turkey, cameraX);
    const turkeyScreenX = state.turkey.x - cameraX;
    drawCastShadow(ctx, turkeyScreenX - 10, FIELD.groundY, 160, 44, 0.3);
    drawTurkeyShadow(ctx, state.turkey, turkeyScreenX);
    drawTurkey(ctx, state.turkey, turkeyScreenX, time, {
      alpha: state.turkey.graceTime > 0 && Math.floor(state.turkey.graceTime * 14) % 2 === 0 ? 0.4 : 1,
      calling: state.gobbleTime > 0,
    });
    if (state.turkeyFlash > 0) {
      const flashing = { ...state.turkey, stumbleTime: 0 };
      drawTurkey(ctx, flashing, turkeyScreenX, time, {
        alpha: Math.min(1, state.turkeyFlash / (4 / 60)) * 0.92,
        silhouette: true,
        silhouetteColour: '#ffffff',
      });
    }
    if (state.gobbleTime > 0) {
      drawGobbleCallout(ctx, state.turkey, turkeyScreenX, time, state.gobbleTime);
    }
    drawEffects(ctx, state, cameraX);
    drawDust(ctx, state.stageIndex, cameraX, time);
    drawForeground(ctx, state.stageIndex, cameraX, time);
    ctx.restore();
    drawLighting(ctx, state.stageIndex, cameraX, time, {
      hazards: course ? course.hazards : [],
    });
    applyPostFx(ctx, state.stageIndex, time, { flash: state.flash });
    return palette;
  }

  resize();
  window.addEventListener('resize', resize);
  return { begin, resize, drawWorld, context: ctx, view };
}
