import { FARMER, FARMER_SCALE, FIELD } from './config.js';

export function createFarmer() {
  return {
    distance: FARMER.startDistance,
    bob: 0,
    dustTimer: 0,
    lunge: 0,
    hatBob: 0,
  };
}

export function updateFarmer(farmer, dt, metresAdvanced) {
  farmer.distance -= metresAdvanced * (FARMER.gainPer10m / 10);
  farmer.bob += dt * 9.5;
  farmer.hatBob += dt * 8.2;
  farmer.lunge = Math.max(0, farmer.lunge - dt);
}

export function farmerCloseness(farmer) {
  return Math.max(0, Math.min(1, 1 - farmer.distance / FARMER.drawRange));
}

function drawDust(ctx, time, strength) {
  ctx.save();
  for (let index = 0; index < 8; index += 1) {
    const phase = time * 6 + index * 1.4;
    const alpha = (0.1 + 0.16 * Math.abs(Math.sin(phase))) * strength;
    const x = -20 - index * 8 - Math.sin(phase) * 7;
    const y = -3 - Math.abs(Math.cos(phase)) * 8 - index * 2;
    ctx.fillStyle = `rgba(255, 205, 145, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 7 + index * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoot(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#2c1a16';
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-8, -14, 17, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a2a1f';
  ctx.beginPath();
  ctx.roundRect(2, -5, 15, 7, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 196, 130, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-6, -1);
  ctx.stroke();
  ctx.fillStyle = '#1f1412';
  ctx.fillRect(1, 1, 16, 3);
  ctx.restore();
}

function drawLantern(ctx, x, y, time, alert) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 10.5) * 0.12;
  ctx.rotate(sway);
  ctx.strokeStyle = '#3a2333';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.quadraticCurveTo(0, -22, 8, -22);
  ctx.stroke();
  ctx.fillStyle = '#3a2333';
  ctx.beginPath();
  ctx.roundRect(-8, -12, 16, 22, 4);
  ctx.fill();
  const glass = ctx.createLinearGradient(-6, -9, 6, 9);
  glass.addColorStop(0, 'rgba(255, 236, 190, 0.92)');
  glass.addColorStop(0.5, 'rgba(255, 184, 90, 0.86)');
  glass.addColorStop(1, 'rgba(200, 119, 42, 0.8)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.roundRect(-5, -9, 10, 16, 2);
  ctx.fill();
  const flame = ctx.createRadialGradient(0, 0, 1, 0, 0, 8);
  flame.addColorStop(0, '#fff6e2');
  flame.addColorStop(0.5, '#ffcf5c');
  flame.addColorStop(1, 'rgba(255, 138, 61, 0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-3, -7);
  ctx.lineTo(2, -5);
  ctx.stroke();
  if (alert) {
    ctx.fillStyle = 'rgba(255, 207, 92, 0.9)';
    ctx.beginPath();
    ctx.arc(3, -1, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFarmerAt(ctx, x, feetY, time, options = {}) {
  const scale = (options.scale ?? 1) * FARMER_SCALE;
  const facing = options.facing ?? 1;
  const alert = options.alert ?? false;
  const lean = (options.lean ?? 0.08) + (alert ? 0.06 : 0);
  const run = time * 10.5;
  const bounce = Math.abs(Math.sin(run)) * 3.2;
  const swing = Math.sin(run) * 10;
  const legSwing = Math.sin(run + Math.PI) * 10;
  const armSwing = Math.sin(run + 0.8) * 8;
  const hatBob = Math.sin(time * 8.2) * 1.5;
  const warmSide = facing === 1 ? -1 : 1;

  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(facing * scale, scale);

  const pool = ctx.createRadialGradient(54, -4, 4, 54, -4, 104);
  pool.addColorStop(0, 'rgba(255, 190, 100, 0.2)');
  pool.addColorStop(0.55, 'rgba(255, 150, 70, 0.08)');
  pool.addColorStop(1, 'rgba(255, 138, 61, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(54, -4, 104, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  drawDust(ctx, time, options.dust ?? 1);

  ctx.save();
  ctx.translate(0, -bounce);
  ctx.rotate(lean);

  ctx.strokeStyle = '#3d5568';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -70);
  ctx.lineTo(-15 + swing * 0.45, -24);
  ctx.lineTo(-17 + swing, -8);
  ctx.moveTo(11, -70);
  ctx.lineTo(13 + legSwing * 0.45, -24);
  ctx.lineTo(15 + legSwing, -8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(58, 35, 51, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -64);
  ctx.lineTo(-17 + swing, -10);
  ctx.moveTo(11, -64);
  ctx.lineTo(15 + legSwing, -10);
  ctx.stroke();
  drawBoot(ctx, -17 + swing, -5, 0.12);
  drawBoot(ctx, 15 + legSwing, -5, -0.08);

  const shirt = ctx.createLinearGradient(-32, -130, 30, -64);
  shirt.addColorStop(0, '#fff0d8');
  shirt.addColorStop(0.55, '#f7ecd0');
  shirt.addColorStop(1, '#dfa071');
  ctx.fillStyle = shirt;
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.78)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-31, -130, 62, 66, 14);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-31, -130, 62, 66, 14);
  ctx.clip();
  ctx.strokeStyle = 'rgba(143, 47, 38, 0.5)';
  ctx.lineWidth = 2;
  for (let xLine = -32; xLine < 34; xLine += 10) {
    ctx.beginPath();
    ctx.moveTo(xLine, -132);
    ctx.lineTo(xLine, -62);
    ctx.stroke();
  }
  for (let yLine = -128; yLine < -60; yLine += 10) {
    ctx.beginPath();
    ctx.moveTo(-34, yLine);
    ctx.lineTo(34, yLine);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#3d5568';
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.86)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-21, -105, 42, 48, 7);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#3d5568';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-18, -106);
  ctx.lineTo(-23, -128);
  ctx.moveTo(20, -106);
  ctx.lineTo(25, -128);
  ctx.stroke();
  ctx.fillStyle = '#2c3f4e';
  ctx.fillRect(-14, -96, 28, 20);
  ctx.strokeStyle = 'rgba(255, 224, 180, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-13, -95, 26, 18);
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.arc(-20, -126, 2.6, 0, Math.PI * 2);
  ctx.arc(22, -126, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2c1a16';
  ctx.fillRect(-22, -70, 46, 9);
  ctx.fillStyle = '#c7ccd4';
  ctx.fillRect(-4, -71, 10, 11);
  ctx.fillStyle = '#7a4a2c';
  ctx.fillRect(22, -70, 8, 22);
  ctx.fillStyle = '#c7ccd4';
  ctx.beginPath();
  ctx.moveTo(24, -52);
  ctx.lineTo(34, -54);
  ctx.lineTo(33, -42);
  ctx.lineTo(23, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.strokeStyle = '#f7ecd0';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(23, -118);
  ctx.lineTo(35 + armSwing * 0.35, -94);
  ctx.stroke();
  ctx.strokeStyle = '#dfa071';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(35 + armSwing * 0.35, -94);
  ctx.lineTo(38 + armSwing * 0.6, -82);
  ctx.stroke();

  ctx.strokeStyle = '#f7ecd0';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-24, -118);
  ctx.lineTo(-34 - armSwing * 0.35, -96);
  ctx.stroke();
  ctx.strokeStyle = '#dfa071';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-34 - armSwing * 0.35, -96);
  ctx.lineTo(-38 - armSwing * 0.6, -86);
  ctx.stroke();

  const headX = 6;
  const headY = -146 + hatBob * 0.3;
  ctx.fillStyle = '#dfa071';
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.82)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(headX, headY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(58, 35, 51, 0.26)';
  ctx.lineWidth = 1;
  for (let dot = 0; dot < 9; dot += 1) {
    ctx.beginPath();
    ctx.arc(headX - 10 + dot * 2.8, headY + 9 + (dot % 3) * 2, 0.8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#c8552b';
  ctx.beginPath();
  ctx.arc(headX + 11, headY + 3, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4326';
  ctx.beginPath();
  ctx.ellipse(headX + 4, headY + 9, 12, 4.8, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX - 5, headY + 7, 8, 3.6, -0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#241a1c';
  ctx.beginPath();
  ctx.arc(headX + 11, headY - 6, 2.7, 0, Math.PI * 2);
  ctx.arc(headX - 1, headY - 6, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (alert) {
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath();
    ctx.arc(headX + 11.8, headY - 6.6, 1, 0, Math.PI * 2);
    ctx.arc(headX - 0.2, headY - 6.6, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.92)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(headX + 6, headY - 12);
  ctx.lineTo(headX + 14, headY - 8);
  ctx.moveTo(headX - 6, headY - 11);
  ctx.lineTo(headX + 1, headY - 8);
  ctx.stroke();

  ctx.fillStyle = '#f0cc7d';
  ctx.strokeStyle = '#a97a32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(headX, headY - 14 + hatBob, 34, 8, -0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0cc7d';
  ctx.beginPath();
  ctx.roundRect(headX - 16, headY - 38 + hatBob, 38, 25, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a2333';
  ctx.fillRect(headX - 16, headY - 22 + hatBob, 38, 5);
  ctx.strokeStyle = 'rgba(255, 246, 226, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(headX - 13, headY - 35 + hatBob);
  ctx.lineTo(headX + 19, headY - 35 + hatBob);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 205, 140, 0.7)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(headX, headY, 17, warmSide < 0 ? Math.PI * 0.6 : -Math.PI * 0.4, warmSide < 0 ? Math.PI * 1.4 : Math.PI * 0.4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(58, 35, 51, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(warmSide < 0 ? 31 : -31, -126);
  ctx.lineTo(warmSide < 0 ? 33 : -33, -72);
  ctx.stroke();

  drawLantern(ctx, -40 - armSwing * 0.6, -76, time, alert);

  if (!options.handOnHat) {
    const forkAngle = Math.sin(time * 6.4) * 0.1 - 0.3;
    ctx.save();
    ctx.translate(40, -86);
    ctx.rotate(forkAngle);
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(2, -100);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 196, 130, 0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-1, 10);
    ctx.lineTo(1, -98);
    ctx.stroke();
    ctx.strokeStyle = '#c7ccd4';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-13, -100);
    ctx.lineTo(-13, -130);
    ctx.moveTo(2, -100);
    ctx.lineTo(2, -132);
    ctx.moveTo(17, -100);
    ctx.lineTo(17, -130);
    ctx.stroke();
    ctx.strokeStyle = '#fff6e2';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-14.6, -100);
    ctx.lineTo(-14.6, -128);
    ctx.moveTo(0.4, -100);
    ctx.lineTo(0.4, -130);
    ctx.moveTo(15.4, -100);
    ctx.lineTo(15.4, -128);
    ctx.stroke();
    ctx.strokeStyle = '#6b4326';
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(-14, -100);
    ctx.lineTo(18, -100);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = '#f7ecd0';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(23, -118);
    ctx.quadraticCurveTo(36, -144, 17, -160);
    ctx.stroke();
    ctx.fillStyle = '#dfa071';
    ctx.beginPath();
    ctx.arc(15, -162, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 36, 28, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const closeness = farmerCloseness(farmer);
  const x = farmer.screenX ?? (-30 + closeness * 210);
  const dust = 0.55 + closeness * 0.65;
  drawFarmerAt(ctx, x, FIELD.groundY, time, {
    scale: 0.98,
    facing: 1,
    lean: 0.12 + (farmer.lunge > 0 ? 0.08 : 0),
    dust,
    alert: farmer.distance < 12,
  });
}
