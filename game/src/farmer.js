import { COLORS, FARMER, FARMER_SCALE, FIELD } from './config.js';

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
  for (let index = 0; index < 5; index += 1) {
    const phase = time * 6 + index * 1.7;
    const alpha = (0.11 + 0.14 * Math.abs(Math.sin(phase))) * strength;
    const x = -18 - index * 9 - Math.sin(phase) * 6;
    const y = -4 - Math.abs(Math.cos(phase)) * 7 - index * 2;
    ctx.fillStyle = `rgba(240, 204, 125, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 8 + index * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoot(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = COLORS.charcoal;
  ctx.strokeStyle = '#120c0d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-7, -12, 16, 14, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3b2a22';
  ctx.beginPath();
  ctx.roundRect(1, -4, 12, 6, 3);
  ctx.fill();
  ctx.restore();
}

export function drawFarmerAt(ctx, x, feetY, time, options = {}) {
  const scale = (options.scale ?? 1) * FARMER_SCALE;
  const facing = options.facing ?? 1;
  const lean = options.lean ?? 0.08;
  const run = time * 10.5;
  const bounce = Math.abs(Math.sin(run)) * 2.6;
  const swing = Math.sin(run) * 9;
  const hatBob = Math.sin(time * 8.2) * 1.4;

  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(facing * scale, scale);
  drawDust(ctx, time, options.dust ?? 1);

  ctx.save();
  ctx.translate(0, -bounce);
  ctx.rotate(lean);

  const legSwing = Math.sin(run + Math.PI) * 8;
  ctx.strokeStyle = COLORS.barn;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -66);
  ctx.lineTo(-14 + swing * 0.5, -20);
  ctx.lineTo(-16 + swing, -8);
  ctx.moveTo(10, -66);
  ctx.lineTo(12 + legSwing * 0.5, -20);
  ctx.lineTo(14 + legSwing, -8);
  ctx.stroke();
  drawBoot(ctx, -16 + swing, -5, 0.1);
  drawBoot(ctx, 14 + legSwing, -5, -0.08);

  ctx.fillStyle = COLORS.cream;
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-27, -126, 56, 62, 12);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-27, -126, 56, 62, 12);
  ctx.clip();
  ctx.strokeStyle = 'rgba(143, 47, 38, 0.55)';
  ctx.lineWidth = 2;
  for (let xLine = -24; xLine < 32; xLine += 9) {
    ctx.beginPath();
    ctx.moveTo(xLine, -128);
    ctx.lineTo(xLine, -62);
    ctx.stroke();
  }
  for (let yLine = -122; yLine < -62; yLine += 9) {
    ctx.beginPath();
    ctx.moveTo(-30, yLine);
    ctx.lineTo(32, yLine);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = COLORS.barn;
  ctx.strokeStyle = '#5e1d17';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-22, -104, 46, 44, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = COLORS.barn;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-18, -106);
  ctx.lineTo(-23, -126);
  ctx.moveTo(20, -106);
  ctx.lineTo(25, -126);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(-22, -124, 2.6, 0, Math.PI * 2);
  ctx.arc(24, -124, 2.6, 0, Math.PI * 2);
  ctx.fill();

  const armSwing = Math.sin(run + 0.8) * 7;
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, -116);
  ctx.lineTo(34 + armSwing * 0.4, -92);
  ctx.stroke();
  ctx.strokeStyle = '#dfa071';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(34 + armSwing * 0.4, -92);
  ctx.lineTo(36 + armSwing * 0.7, -80);
  ctx.stroke();

  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-24, -116);
  ctx.lineTo(-34 - armSwing * 0.4, -96);
  ctx.stroke();
  ctx.fillStyle = '#dfa071';
  ctx.beginPath();
  ctx.arc(-35 - armSwing * 0.4, -93, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dfa071';
  ctx.strokeStyle = '#a96c45';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(6, -142 + hatBob * 0.3, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6b4326';
  ctx.beginPath();
  ctx.ellipse(15, -138 + hatBob * 0.3, 11, 4.6, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(3, -145 + hatBob * 0.3, 9, 3.8, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.charcoal;
  ctx.beginPath();
  ctx.arc(12, -147 + hatBob * 0.3, 2.4, 0, Math.PI * 2);
  ctx.arc(-2, -146 + hatBob * 0.3, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.wheat;
  ctx.strokeStyle = '#a97a32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(6, -158 + hatBob, 31, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.wheat;
  ctx.beginPath();
  ctx.roundRect(-12, -180 + hatBob, 36, 23, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.charcoal;
  ctx.fillRect(-12, -163 + hatBob, 36, 5);

  if (options.handOnHat) {
    ctx.strokeStyle = COLORS.cream;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(24, -116);
    ctx.quadraticCurveTo(34, -142, 16, -158);
    ctx.stroke();
    ctx.fillStyle = '#dfa071';
    ctx.beginPath();
    ctx.arc(14, -160, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 36, 28, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  const forkAngle = Math.sin(time * 6.4) * 0.12 - 0.22;
  ctx.save();
  ctx.translate(38, -86);
  ctx.rotate(forkAngle);
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(2, -94);
  ctx.stroke();
  ctx.strokeStyle = COLORS.steel;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-12, -94);
  ctx.lineTo(-12, -122);
  ctx.moveTo(2, -94);
  ctx.lineTo(2, -124);
  ctx.moveTo(16, -94);
  ctx.lineTo(16, -122);
  ctx.stroke();
  ctx.strokeStyle = '#eef2f6';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-13.6, -94);
  ctx.lineTo(-13.6, -120);
  ctx.moveTo(0.4, -94);
  ctx.lineTo(0.4, -122);
  ctx.moveTo(14.4, -94);
  ctx.lineTo(14.4, -120);
  ctx.stroke();
  ctx.strokeStyle = '#6b4326';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-13, -94);
  ctx.lineTo(17, -94);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const closeness = farmerCloseness(farmer);
  const x = -30 + closeness * 210;
  const dust = 0.55 + closeness * 0.65;
  drawFarmerAt(ctx, x, FIELD.groundY, time, {
    scale: 0.98,
    facing: 1,
    lean: 0.12 + (farmer.lunge > 0 ? 0.08 : 0),
    dust,
  });
}
