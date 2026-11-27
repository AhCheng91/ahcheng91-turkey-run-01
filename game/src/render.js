import { COLORS, FIELD, STAGES, STAGE_PALETTES } from './config.js';
import { hash01 } from './random.js';
import { drawFarmer } from './farmer.js';
import { drawHazard } from './hazards.js';
import { drawGobbleCallout, drawTurkey, drawTurkeyShadow } from './turkey.js';

export function paletteForStage(index) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, index))];
  return STAGE_PALETTES[stage.palette];
}

function drawSky(ctx, palette, cameraX, time, mode = 'dusk', sunXOverride = null) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.groundY + 60);
  gradient.addColorStop(0, palette.skyTop);
  gradient.addColorStop(0.48, palette.skyMid);
  gradient.addColorStop(0.82, palette.skyLow);
  gradient.addColorStop(1, palette.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 80);

  const sunX = sunXOverride ?? 1010 - ((cameraX * 0.012) % 2600);
  const sunY = mode === 'kitchen' ? 360 : 330;
  const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 260);
  glow.addColorStop(0, palette.skyGlow);
  glow.addColorStop(0.45, palette.skyGlow.replace(/[\d.]+\)$/, '0.08)'));
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);

  if (mode !== 'kitchen') {
    ctx.fillStyle = palette.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.sunCore;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(sunX - 8, sunY - 8, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    for (let index = 0; index < 26; index += 1) {
      const x = (hash01(index * 4.3) * FIELD.width + cameraX * 0.008) % FIELD.width;
      const y = 30 + hash01(index * 8.1) * 220;
      const alpha = 0.25 + hash01(index * 2.7) * 0.4;
      ctx.fillStyle = `rgba(247, 236, 208, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.1 + hash01(index) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = palette.haze;
  for (let index = 0; index < 4; index += 1) {
    const y = 270 + index * 58;
    const offset = ((cameraX * (0.04 + index * 0.01) + time * (3 + index)) % 1600) - 300;
    ctx.beginPath();
    ctx.ellipse(offset, y, 300, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, palette, cameraX, time) {
  const layers = [
    { depth: 0.045, base: 424, amp: 42, freq: 0.0024, colour: palette.hillFar, drift: 0.7 },
    { depth: 0.085, base: 486, amp: 34, freq: 0.0031, colour: palette.hillNear, drift: 1.1 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.colour;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    const scroll = cameraX * layer.depth + time * layer.drift;
    for (let x = 0; x <= FIELD.width + 24; x += 18) {
      const y =
        layer.base +
        Math.sin((x + scroll) * layer.freq) * layer.amp +
        Math.sin((x + scroll) * layer.freq * 2.37 + 1.4) * layer.amp * 0.38;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBarn(ctx, x, baseY, scale, palette) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = palette.mid;
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(-90, -100);
  ctx.lineTo(0, -158);
  ctx.lineTo(90, -100);
  ctx.lineTo(90, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.midLight;
  ctx.beginPath();
  ctx.moveTo(-96, -98);
  ctx.lineTo(0, -164);
  ctx.lineTo(96, -98);
  ctx.lineTo(80, -94);
  ctx.lineTo(0, -150);
  ctx.lineTo(-80, -94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(36, 26, 28, 0.55)';
  ctx.fillRect(-26, -74, 52, 74);
  ctx.fillStyle = palette.fence;
  ctx.fillRect(-22, -70, 44, 6);
  ctx.strokeStyle = 'rgba(240, 204, 125, 0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -64);
  ctx.lineTo(18, -64);
  ctx.moveTo(-18, -46);
  ctx.lineTo(18, -46);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232, 161, 58, 0.22)';
  ctx.fillRect(-12, -92, 24, 16);
  ctx.fillStyle = palette.mid;
  ctx.beginPath();
  ctx.moveTo(104, 0);
  ctx.lineTo(104, -142);
  ctx.quadraticCurveTo(138, -176, 172, -142);
  ctx.lineTo(172, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 204, 125, 0.12)';
  ctx.fillRect(108, -140, 60, 6);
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
  ctx.restore();
}

function drawKitchenMid(ctx, palette, cameraX, time) {
  const gradient = ctx.createLinearGradient(0, 140, 0, FIELD.groundY);
  gradient.addColorStop(0, palette.mid);
  gradient.addColorStop(0.6, '#5a3122');
  gradient.addColorStop(1, '#3a2018');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 120, FIELD.width, FIELD.groundY - 120);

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
  ctx.fillStyle = 'rgba(22, 14, 12, 0.92)';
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
  ctx.strokeStyle = 'rgba(143, 166, 200, 0.26)';
  ctx.lineWidth = 2;
  ctx.strokeRect(winX + 4, winY + 4, winW - 8, winH - 8);
  ctx.fillStyle = 'rgba(143, 166, 200, 0.055)';
  ctx.beginPath();
  ctx.moveTo(winX + 8, winY + winH);
  ctx.lineTo(winX + winW - 8, winY + winH);
  ctx.lineTo(winX + winW + 160, FIELD.groundY);
  ctx.lineTo(winX - 120, FIELD.groundY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(240, 204, 125, 0.13)';
  ctx.lineWidth = 2;
  const tile = 74;
  const offset = -((cameraX * 0.1) % tile);
  for (let x = offset - tile; x < FIELD.width + tile; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 120);
    ctx.lineTo(x, FIELD.groundY);
    ctx.stroke();
  }
  for (let y = 160; y < FIELD.groundY; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }

  const glowX = 1010 - ((cameraX * 0.09) % 1800);
  const glow = ctx.createRadialGradient(glowX, 470, 20, glowX, 470, 300);
  glow.addColorStop(0, 'rgba(255, 138, 61, 0.24)');
  glow.addColorStop(1, 'rgba(255, 138, 61, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 180, FIELD.width, 420);

  const offset2 = -((cameraX * 0.16) % 520);
  for (let index = -1; index < 4; index += 1) {
    const x = offset2 + index * 520;
    ctx.fillStyle = '#4a2a1f';
    ctx.fillRect(x, 430, 360, 20);
    ctx.fillStyle = '#6b3a26';
    ctx.fillRect(x, 450, 360, 120);
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.18)';
    ctx.lineWidth = 2;
    for (let shelf = 0; shelf < 2; shelf += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 12, 484 + shelf * 34);
      ctx.lineTo(x + 348, 484 + shelf * 34);
      ctx.stroke();
    }
    for (let jar = 0; jar < 5; jar += 1) {
      ctx.fillStyle = jar % 2 === 0 ? '#7a4a2c' : '#8f2f26';
      ctx.beginPath();
      ctx.roundRect(x + 26 + jar * 62, 454 + (jar % 2) * 34, 26, 24, 5);
      ctx.fill();
    }
  }

  const panOffset = -((cameraX * 0.2) % 360);
  for (let index = -1; index < 5; index += 1) {
    const x = panOffset + index * 360 + 80;
    ctx.strokeStyle = 'rgba(199, 204, 212, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 120);
    ctx.lineTo(x, 196);
    ctx.stroke();
    ctx.fillStyle = 'rgba(58, 45, 42, 0.9)';
    ctx.beginPath();
    ctx.ellipse(x, 208, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, 208, 26, 12, 0, Math.PI, 0);
    ctx.stroke();
  }
}

function drawFarmMid(ctx, palette, cameraX, time) {
  const spacing = 1560;
  const offset = -((cameraX * 0.18) % spacing);
  for (let index = -1; index < 3; index += 1) {
    drawBarn(ctx, offset + index * spacing + 160, FIELD.groundY - 112, 1, palette);
  }
  ctx.fillStyle = palette.hillEdge;
  ctx.fillRect(0, FIELD.groundY - 112, FIELD.width, 8);
}

function drawOrchardMid(ctx, palette, cameraX, time) {
  const spacing = 430;
  const offset = -((cameraX * 0.22) % spacing);
  for (let index = -1; index < 6; index += 1) {
    const seed = Math.floor((cameraX * 0.22) / spacing) + index;
    const x = offset + index * spacing + 120;
    drawOrchardTree(ctx, x, FIELD.groundY - 26, 0.9 + hash01(seed * 3.1) * 0.28, palette, seed * 7.3);
  }
  for (let index = 0; index < 14; index += 1) {
    const life = ((time * 0.08 + index * 0.137) % 1);
    const x = (hash01(index * 3.7) * FIELD.width + cameraX * 0.12 + Math.sin(time + index) * 18) % FIELD.width;
    const y = 180 + life * 420;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 0.9 + index);
    ctx.fillStyle = index % 3 === 0 ? 'rgba(232, 161, 58, 0.55)' : 'rgba(200, 85, 43, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFenceLine(ctx, palette, cameraX) {
  const spacing = 148;
  const offset = -((cameraX * 0.36) % spacing);
  const baseY = FIELD.groundY - 30;
  ctx.strokeStyle = palette.fence;
  ctx.fillStyle = palette.fence;
  ctx.lineWidth = 5;
  for (let index = -1; index < 11; index += 1) {
    const x = offset + index * spacing;
    ctx.fillRect(x, baseY - 44, 8, 52);
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, baseY - 32);
  ctx.lineTo(FIELD.width, baseY - 32);
  ctx.moveTo(0, baseY - 14);
  ctx.lineTo(FIELD.width, baseY - 14);
  ctx.stroke();
  ctx.strokeStyle = palette.fenceLight;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, baseY - 34);
  ctx.lineTo(FIELD.width, baseY - 34);
  ctx.moveTo(0, baseY - 16);
  ctx.lineTo(FIELD.width, baseY - 16);
  ctx.stroke();
}

function drawKitchenNear(ctx, palette, cameraX, time) {
  const spacing = 360;
  const offset = -((cameraX * 0.42) % spacing);
  for (let index = -1; index < 5; index += 1) {
    const x = offset + index * spacing;
    ctx.fillStyle = '#3a2018';
    ctx.fillRect(x, FIELD.groundY - 178, 210, 178);
    ctx.fillStyle = '#5a3122';
    ctx.fillRect(x + 8, FIELD.groundY - 168, 194, 160);
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.16)';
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
  }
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

export function drawBackdrop(ctx, stageIndex, cameraX, time, options = {}) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  const palette = STAGE_PALETTES[stage.palette];
  drawSky(ctx, palette, cameraX, time, stage.palette === 'kitchen' ? 'kitchen' : 'dusk', options.sunX ?? null);
  drawHills(ctx, palette, cameraX, time);
  if (stage.id === 'farm') {
    drawFarmMid(ctx, palette, cameraX, time);
    drawFenceLine(ctx, palette, cameraX);
  } else if (stage.id === 'orchard') {
    drawOrchardMid(ctx, palette, cameraX, time);
    drawFenceLine(ctx, palette, cameraX);
  } else {
    drawKitchenMid(ctx, palette, cameraX, time);
    drawKitchenNear(ctx, palette, cameraX, time);
  }
  return palette;
}

export function drawGroundBand(ctx, stageIndex, cameraX, time) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  const palette = STAGE_PALETTES[stage.palette];
  const y = FIELD.groundY;
  const soil = ctx.createLinearGradient(0, y, 0, FIELD.height);
  soil.addColorStop(0, palette.soil);
  soil.addColorStop(1, palette.soilDark);
  ctx.fillStyle = soil;
  ctx.fillRect(0, y, FIELD.width, FIELD.height - y);

  if (stage.id === 'kitchen') {
    ctx.fillStyle = '#6b3a26';
    ctx.fillRect(0, y, FIELD.width, 10);
    ctx.fillStyle = '#4a2a1f';
    ctx.fillRect(0, y + 10, FIELD.width, FIELD.height - y - 10);
    const tile = 64;
    const offset = -(cameraX % tile);
    ctx.strokeStyle = 'rgba(240, 204, 125, 0.16)';
    ctx.lineWidth = 2;
    for (let x = offset; x < FIELD.width + tile; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 26, FIELD.height);
      ctx.stroke();
    }
    for (let row = 0; row < 3; row += 1) {
      const rowY = y + 14 + row * 20;
      ctx.beginPath();
      ctx.moveTo(0, rowY);
      ctx.lineTo(FIELD.width, rowY);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 138, 61, 0.12)';
    ctx.fillRect(0, y + 10, FIELD.width, 6);
    return;
  }

  ctx.fillStyle = palette.groundTop;
  ctx.fillRect(0, y, FIELD.width, 14);
  ctx.fillStyle = palette.groundMid;
  ctx.fillRect(0, y + 14, FIELD.width, 10);
  ctx.fillStyle = palette.groundTop;
  ctx.fillRect(0, y + 24, FIELD.width, 4);

  const offset = -(cameraX % 48);
  ctx.strokeStyle = 'rgba(122, 82, 32, 0.5)';
  ctx.lineWidth = 2;
  for (let x = offset - 48; x < FIELD.width + 48; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x + 12, y + 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 4);
    ctx.lineTo(x + 32, y + 13);
    ctx.stroke();
  }

  const soilOffset = -(cameraX % 96);
  ctx.strokeStyle = 'rgba(240, 204, 125, 0.12)';
  ctx.lineWidth = 2;
  for (let x = soilOffset - 96; x < FIELD.width + 96; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, y + 36);
    ctx.lineTo(x + 34, y + 44);
    ctx.moveTo(x + 14, y + 56);
    ctx.lineTo(x + 52, y + 62);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.22)';
  ctx.lineWidth = 3;
  for (let x = soilOffset - 40; x < FIELD.width + 40; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, y + 70);
    ctx.lineTo(x + 46, y + 74);
    ctx.stroke();
  }
}

function drawForeground(ctx, stageIndex, cameraX, time) {
  const stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex))];
  if (stage.id === 'kitchen') {
    ctx.fillStyle = 'rgba(255, 138, 61, 0.05)';
    for (let index = 0; index < 5; index += 1) {
      const x = (index * 320 - cameraX * 0.5 + time * 8) % (FIELD.width + 200);
      ctx.beginPath();
      ctx.ellipse(x, FIELD.height - 30, 120, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const spacing = 128;
  const offset = -((cameraX * 1.18) % spacing);
  ctx.fillStyle = 'rgba(28, 20, 18, 0.85)';
  for (let index = -1; index < 12; index += 1) {
    const x = offset + index * spacing;
    const sway = Math.sin(time * 2.2 + index) * 3;
    ctx.beginPath();
    ctx.moveTo(x, FIELD.height);
    ctx.quadraticCurveTo(x + 4 + sway, FIELD.height - 22, x - 8 + sway, FIELD.height - 36);
    ctx.quadraticCurveTo(x + 4, FIELD.height - 24, x + 8, FIELD.height);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 16, FIELD.height);
    ctx.quadraticCurveTo(x + 20 + sway, FIELD.height - 16, x + 10 + sway, FIELD.height - 28);
    ctx.quadraticCurveTo(x + 26, FIELD.height - 18, x + 30, FIELD.height);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCorn(ctx, corn, cameraX, time) {
  const sx = corn.x - cameraX;
  if (sx < -40 || sx > FIELD.width + 40) return;
  const bob = Math.sin(time * 3.1 + corn.phase) * 3;
  const cx = sx + corn.w / 2;
  const cy = corn.y + corn.h / 2 + bob;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 2.4 + corn.phase) * 0.18);
  ctx.shadowColor = 'rgba(255, 207, 92, 0.55)';
  ctx.shadowBlur = 12;
  const lobes = [
    { x: -6, y: 1, rx: 6, ry: 10, rot: -0.5 },
    { x: 6, y: 1, rx: 6, ry: 10, rot: 0.5 },
    { x: 0, y: -5, rx: 6, ry: 10, rot: 0 },
  ];
  for (let index = 0; index < lobes.length; index += 1) {
    const lobe = lobes[index];
    const gradient = ctx.createLinearGradient(lobe.x - 6, lobe.y - 10, lobe.x + 6, lobe.y + 10);
    gradient.addColorStop(0, '#ffcf5c');
    gradient.addColorStop(0.5, COLORS.amber);
    gradient.addColorStop(1, '#c07a24');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(lobe.x, lobe.y, lobe.rx, lobe.ry, lobe.rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(122, 74, 44, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 246, 226, 0.75)';
  ctx.beginPath();
  ctx.ellipse(-2, -8, 2.4, 4.6, -0.3, 0, Math.PI * 2);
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
  ctx.rotate(Math.sin(time * 1.8 + wishbone.phase) * 0.16);
  ctx.shadowColor = 'rgba(255, 207, 92, 0.9)';
  ctx.shadowBlur = 22;
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, 2);
  ctx.quadraticCurveTo(-4, -12, -15, -18);
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(4, -12, 15, -18);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#e8c07a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, 3);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(-15, -18, 3.4, 0, Math.PI * 2);
  ctx.arc(15, -18, 3.4, 0, Math.PI * 2);
  ctx.fill();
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

    drawFarmer(ctx, state.farmer, time);
    drawTrail(ctx, state.turkey, cameraX);
    const turkeyScreenX = state.turkey.x - cameraX;
    drawTurkeyShadow(ctx, state.turkey, turkeyScreenX);
    drawTurkey(ctx, state.turkey, turkeyScreenX, time, {
      alpha: state.turkey.graceTime > 0 && Math.floor(state.turkey.graceTime * 14) % 2 === 0 ? 0.4 : 1,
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
    drawSpeedLines(ctx, state.turkey, cameraX);
    drawParticles(ctx, state, cameraX);
    drawForeground(ctx, state.stageIndex, cameraX, time);
    ctx.restore();
    drawVignette(ctx, state.flash);
    return palette;
  }

  resize();
  window.addEventListener('resize', resize);
  return { begin, resize, drawWorld, context: ctx, view };
}
