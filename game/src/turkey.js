/* The escape artist: nine hand-painted tail feathers and a warm, articulated silhouette. */
import { VIEW, MOTION, PALETTE as P } from './config.js';
import { integrateTurkey } from './physics.js';
import { drawGlow, drawContactShadow, drawText } from './lighting.js';

const INK = '#6B3A22';
const BODY_LIGHT = '#C98B4A';
const BODY_DARK = '#8A4E28';

export function createTurkey() {
  return { x: VIEW.heroX, y: 0, previousY: 0, vy: 0, grounded: true, state: 'run', flaps: 1, coyote: 0.1, jumpHold: 0, dash: 0, dashCooldown: 0, hurt: 0, stumble: 0, flapPose: 0, anim: 0, hidden: false };
}

export function updateTurkey(turkey, input, dt, inCover, sound) {
  turkey.anim += dt; turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);
  turkey.dash = Math.max(0, turkey.dash - dt); turkey.hurt = Math.max(0, turkey.hurt - dt);
  turkey.stumble = Math.max(0, turkey.stumble - dt); turkey.flapPose = Math.max(0, turkey.flapPose - dt);
  if (input.take('dash') && turkey.dashCooldown <= 0) { turkey.dash = MOTION.dashDuration; turkey.dashCooldown = MOTION.dashCooldown; sound('dash'); }
  if ((turkey.grounded || turkey.coyote > 0 || turkey.flaps > 0) && input.take('jump')) {
    if (turkey.grounded || turkey.coyote > 0) { turkey.vy = MOTION.jumpVelocity; turkey.jumpHold = 0; turkey.grounded = false; turkey.coyote = 0; sound('jump'); }
    else if (turkey.flaps > 0) { turkey.vy = MOTION.flapVelocity; turkey.flaps--; turkey.flapPose = .35; turkey.jumpHold = 0; sound('flap'); }
  }
  integrateTurkey(turkey, dt, input.held('jump'));
  turkey.hidden = input.held('slide') && turkey.grounded && inCover;
  turkey.state = turkey.stumble > 0 ? 'stumble' : turkey.dash > 0 ? 'dash' : turkey.hidden ? 'hidden' : input.held('slide') && turkey.grounded ? 'slide' : turkey.flapPose > 0 ? 'flap' : !turkey.grounded ? 'jump' : 'run';
}

export function stumbleTurkey(turkey) { turkey.hurt = MOTION.hurtDuration; turkey.stumble = MOTION.stumbleDuration; turkey.vy = -175; }

function drawFeatherBlade(ctx, length, width, backRow = false) {
  const cream = backRow ? '#D8C8A7' : '#F3DFB8';
  const band = backRow ? '#9F6839' : '#B5763C';
  const dark = backRow ? '#58341F' : INK;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.quadraticCurveTo(-width * 1.45, -length * .24, -width, -length * .68);
  ctx.quadraticCurveTo(-width * .72, -length * .92, 0, -length);
  ctx.quadraticCurveTo(width * .72, -length * .92, width, -length * .68);
  ctx.quadraticCurveTo(width * 1.45, -length * .24, 0, 3);
  ctx.closePath();
  const blade = new Path2D();
  blade.moveTo(0, 3); blade.quadraticCurveTo(-width * 1.45, -length * .24, -width, -length * .68);
  blade.quadraticCurveTo(-width * .72, -length * .92, 0, -length);
  blade.quadraticCurveTo(width * .72, -length * .92, width, -length * .68);
  blade.quadraticCurveTo(width * 1.45, -length * .24, 0, 3); blade.closePath();
  const fill = ctx.createLinearGradient(-width, 0, width, -length);
  fill.addColorStop(0, backRow ? '#C7B58F' : '#E8D1A5'); fill.addColorStop(.48, cream); fill.addColorStop(1, backRow ? '#B7A47D' : '#D8BE8F');
  ctx.fillStyle = fill; ctx.fill(blade);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke(blade);
  ctx.save(); ctx.clip(blade);
  ctx.fillStyle = band; ctx.fillRect(-width * 2, -length * .78, width * 4, length * .105);
  ctx.fillStyle = dark; ctx.fillRect(-width * 2, -length * 1.02, width * 4, length * .15);
  ctx.restore();
  ctx.strokeStyle = '#FFF0CF'; ctx.lineWidth = 1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(-1, -length * .42, 0, -length * .86); ctx.stroke();
}

function drawTailFan(ctx, spread, clock) {
  const feathers = [
    { count: 5, start: -165, step: 37.5, length: 143, width: 10.5, back: true },
    { count: 4, start: -150, step: 40, length: 139, width: 11.5, back: false },
  ];
  ctx.save(); ctx.translate(-47, -93);
  for (const row of feathers) {
    for (let i = 0; i < row.count; i++) {
      const centered = i - (row.count - 1) / 2;
      const baseAngle = row.start + i * row.step;
      const angle = -90 + (baseAngle + 90) * spread;
      const bob = Math.sin(clock * 5 + i * .8) * .9;
      const shorten = row.back ? .92 : 1;
      ctx.save(); ctx.translate(row.back ? -5 : 1, row.back ? 4 : 0);
      ctx.rotate(angle * Math.PI / 180 + bob * Math.PI / 180);
      if (row.back) ctx.globalAlpha *= .88;
      drawFeatherBlade(ctx, row.length * shorten, row.width, row.back);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawLeg(ctx, x, stride, far, tucked = false) {
  const phase = far ? -stride : stride;
  const hipX = x, hipY = -51;
  const kneeX = x + phase * (tucked ? 11 : 14) + (far ? -2 : 2);
  const kneeY = tucked ? -32 : -25 + Math.abs(phase) * 2;
  const ankleX = x - phase * (tucked ? 7 : 12) + (far ? -1 : 1);
  const ankleY = tucked ? -22 : -3;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = far ? '#9C6435' : '#6B3A22'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.stroke();
  ctx.strokeStyle = far ? '#C58642' : '#D89B4E'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.stroke();
  ctx.strokeStyle = '#6B3A22'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(ankleX, ankleY); ctx.stroke();
  ctx.strokeStyle = far ? '#C58642' : '#D89B4E'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(ankleX, ankleY); ctx.stroke();
  ctx.fillStyle = '#D89B4E'; ctx.strokeStyle = '#6B3A22'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(kneeX, kneeY, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(ankleX, ankleY, 3.2, 0, Math.PI * 2); ctx.fill();
  const footY = ankleY + (tucked ? 2 : 2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6B3A22'; ctx.lineWidth = 5.8;
  ctx.beginPath(); ctx.moveTo(ankleX, footY); ctx.lineTo(ankleX + 22, footY + 2); ctx.stroke();
  ctx.strokeStyle = '#D89B4E'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(ankleX, footY); ctx.lineTo(ankleX + 22, footY + 2); ctx.stroke();
  for (const [toeX, toeY] of [[20, 0], [16, 3], [12, 5]]) {
    ctx.strokeStyle = '#6B3A22'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(ankleX + 5, footY); ctx.lineTo(ankleX + toeX, footY + toeY); ctx.stroke();
    ctx.strokeStyle = '#D89B4E'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ankleX + 5, footY); ctx.lineTo(ankleX + toeX, footY + toeY); ctx.stroke();
  }
  ctx.restore();
}

function drawBody(ctx) {
  ctx.save(); ctx.translate(-8, -96); ctx.rotate(.12);
  ctx.beginPath(); ctx.ellipse(0, 0, 75, 60, 0, 0, Math.PI * 2);
  const body = ctx.createLinearGradient(0, -60, 0, 60);
  body.addColorStop(0, BODY_LIGHT); body.addColorStop(1, BODY_DARK);
  ctx.fillStyle = body; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save(); ctx.clip();
  const glow = ctx.createRadialGradient(-32, -39, 1, -25, -31, 56);
  glow.addColorStop(0, 'rgba(255,231,180,.64)'); glow.addColorStop(.48, 'rgba(229,176,112,.32)'); glow.addColorStop(1, 'rgba(229,176,112,0)');
  ctx.fillStyle = glow; ctx.fillRect(-78, -64, 90, 83);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,226,176,.32)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(-3, -1, 69, 54, 0, 3.55, 4.85); ctx.stroke();
  ctx.restore();
}

function drawWing(ctx, x, y, rotation, flared, far = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(-31, -15); ctx.bezierCurveTo(-20, -42, 9, -48, 31, -28);
  ctx.bezierCurveTo(47, -14, 49, 5, 33, 15); ctx.bezierCurveTo(15, 24, -9, 14, -31, -15); ctx.closePath();
  const wing = ctx.createLinearGradient(-8, -45, 15, 20);
  wing.addColorStop(0, far ? '#9F6438' : '#C58748'); wing.addColorStop(1, '#B5763C');
  ctx.fillStyle = wing; ctx.fill(); ctx.strokeStyle = '#8A4E28'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#F3DFB8'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-22, -20); ctx.quadraticCurveTo(-4, -43, 17, -34); ctx.stroke();
  const tips = flared ? [[25, -16, 43, -37], [31, -8, 55, -22], [32, 1, 56, -3]] : [[19, -8, 38, -22], [23, -1, 44, -11], [24, 7, 44, 1]];
  for (const [x1, y1, x2, y2] of tips) {
    ctx.strokeStyle = '#8A4E28'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x1 - 6, y1); ctx.quadraticCurveTo(x2 - 7, y2 + 4, x2, y2); ctx.stroke();
    ctx.strokeStyle = '#B5763C'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x1 - 6, y1); ctx.quadraticCurveTo(x2 - 7, y2 + 4, x2, y2); ctx.stroke();
    ctx.strokeStyle = '#E9C998'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1 - 2, y1 - 2); ctx.lineTo(x2 - 1, y2 - 2); ctx.stroke();
  }
  ctx.restore();
}

function drawNeck(ctx, backTilt = 0) {
  ctx.save(); ctx.translate(backTilt, 0);
  ctx.beginPath(); ctx.moveTo(18, -127); ctx.bezierCurveTo(33, -151, 40, -178, 51, -196);
  ctx.quadraticCurveTo(62, -203, 75, -196); ctx.bezierCurveTo(68, -179, 65, -160, 61, -145);
  ctx.quadraticCurveTo(46, -132, 18, -127); ctx.closePath();
  const neck = ctx.createLinearGradient(28, -128, 66, -198);
  neck.addColorStop(0, BODY_DARK); neck.addColorStop(.48, '#B8753E'); neck.addColorStop(1, BODY_LIGHT);
  ctx.fillStyle = neck; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.moveTo(49, -183); ctx.quadraticCurveTo(61, -178, 69, -180); ctx.lineTo(67, -172); ctx.quadraticCurveTo(56, -169, 46, -175); ctx.closePath();
  ctx.fillStyle = '#F3DFB8'; ctx.fill(); ctx.strokeStyle = '#A96E3D'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  ctx.restore();
}

function drawHead(ctx, backward = false) {
  ctx.save(); if (backward) { ctx.translate(-5, -5); ctx.rotate(-.22); }
  ctx.beginPath(); ctx.ellipse(62, -211, 23, 23, -.08, 0, Math.PI * 2);
  const face = ctx.createLinearGradient(48, -235, 77, -190);
  face.addColorStop(0, '#E2C5A8'); face.addColorStop(.56, '#C9A98F'); face.addColorStop(1, '#A9805F');
  ctx.fillStyle = face; ctx.fill(); ctx.strokeStyle = '#6B3A22'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(68, -201, 13, 7, .1, 0, Math.PI * 2);
  const shade = ctx.createLinearGradient(0, -208, 0, -194); shade.addColorStop(0, 'rgba(169,128,95,0)'); shade.addColorStop(1, 'rgba(142,96,67,.72)');
  ctx.fillStyle = shade; ctx.fill(); ctx.restore();
  // A bright, readable 9 px eye with a dark iris and a single catchlight.
  ctx.beginPath(); ctx.ellipse(69, -216, 4.5, 5.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#FFFDF5'; ctx.fill(); ctx.strokeStyle = '#77513C'; ctx.lineWidth = .8; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(70, -216, 2.1, 3.1, -.1, 0, Math.PI * 2); ctx.fillStyle = '#35271F'; ctx.fill();
  ctx.beginPath(); ctx.arc(70.7, -217.5, .9, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.strokeStyle = '#6B3A22'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(63, -224); ctx.quadraticCurveTo(68, -228, 74, -225); ctx.stroke();
  // Golden hooked beak, with a dark dividing line and a red snood above it.
  ctx.beginPath(); ctx.moveTo(78, -212); ctx.quadraticCurveTo(92, -215, 105, -208); ctx.quadraticCurveTo(98, -199, 80, -201); ctx.closePath();
  const beak = ctx.createLinearGradient(81, -214, 99, -198); beak.addColorStop(0, '#FFD078'); beak.addColorStop(.52, '#E8A54B'); beak.addColorStop(1, '#D98732');
  ctx.fillStyle = beak; ctx.fill(); ctx.strokeStyle = '#754421'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = '#754421'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(81, -205); ctx.quadraticCurveTo(92, -204, 101, -207); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, -217); ctx.bezierCurveTo(84, -226, 91, -220, 88, -215); ctx.quadraticCurveTo(86, -211, 82, -212); ctx.closePath();
  ctx.fillStyle = '#C2352C'; ctx.fill(); ctx.strokeStyle = '#7E241F'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

function drawWattle(ctx) {
  ctx.beginPath(); ctx.moveTo(78, -203); ctx.bezierCurveTo(87, -202, 91, -196, 89, -188);
  ctx.bezierCurveTo(88, -180, 83, -174, 77, -177); ctx.bezierCurveTo(70, -181, 72, -191, 75, -198); ctx.closePath();
  const red = ctx.createLinearGradient(72, -202, 91, -178); red.addColorStop(0, '#E24A39'); red.addColorStop(.52, '#C2352C'); red.addColorStop(1, '#A92322');
  ctx.fillStyle = red; ctx.fill(); ctx.strokeStyle = '#73251F'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = '#81221F'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(82, -198); ctx.quadraticCurveTo(78, -190, 80, -181); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,151,109,.68)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(75, -197); ctx.quadraticCurveTo(73, -191, 75, -187); ctx.stroke();
}

function drawDust(ctx, state, stride) {
  ctx.save();
  if (state === 'slide') {
    ctx.strokeStyle = 'rgba(222,189,135,.66)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-59 - i * 7, -4 - i * 3); ctx.quadraticCurveTo(-77 - i * 7, -8 - i * 4, -94 - i * 9, -5 - i * 4); ctx.stroke(); }
  } else if (state === 'run' || state === 'dash') {
    const x = -40 - Math.max(0, -stride) * 7;
    ctx.fillStyle = 'rgba(221,190,143,.5)';
    for (const [dx, dy, r] of [[0, -5, 8], [-12, -2, 6], [8, 0, 4]]) { ctx.beginPath(); ctx.arc(x + dx, dy, r, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

function drawRim(ctx) {
  ctx.save(); ctx.globalAlpha *= .7; ctx.strokeStyle = '#FFD9A0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = '#FFD9A0'; ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.moveTo(-69, -127); ctx.quadraticCurveTo(-83, -102, -73, -73); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-51, -96); ctx.quadraticCurveTo(-112, -147, -100, -215); ctx.quadraticCurveTo(-91, -232, -82, -229); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, -220); ctx.quadraticCurveTo(49, -237, 62, -237); ctx.quadraticCurveTo(77, -236, 81, -224); ctx.stroke();
  ctx.restore();
}

let silhouette = null;
export function drawTurkey(ctx, turkey, time, options = {}) {
  const low = turkey.state === 'slide' || turkey.state === 'hidden';
  const x = options.x ?? turkey.x, y = options.y ?? VIEW.ground + turkey.y, scale = options.scale ?? 1;
  if (options.silhouette) {
    if (!silhouette) {
      silhouette = document.createElement('canvas'); silhouette.width = 450; silhouette.height = 340;
      const mask = silhouette.getContext('2d');
      drawTurkey(mask, { ...turkey, grounded: true, y: 0 }, 0, { x: 240, y: 310, ghost: true });
      mask.globalCompositeOperation = 'source-in'; mask.fillStyle = '#2C3F3F'; mask.fillRect(0, 0, 450, 340);
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.filter = 'drop-shadow(2px -2px 0 #E8D49D)'; ctx.drawImage(silhouette, -240, -310); ctx.restore(); return;
  }
  if (!options.silhouette) drawContactShadow(ctx, x, VIEW.ground, low ? 112 : 104, turkey.y);
  ctx.save(); ctx.fillStyle = 'rgba(49,31,22,.44)'; ctx.beginPath(); ctx.ellipse(x + 1, VIEW.ground + 2, 28, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (turkey.state === 'dash' && !options.ghost) {
    for (let i = 3; i > 0; i--) { ctx.save(); ctx.globalAlpha = .12 + (3 - i) * .06; drawTurkey(ctx, turkey, time - i * .08, { ...options, x: x - i * 42, ghost: true }); ctx.restore(); }
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const slide = turkey.state === 'slide', hidden = turkey.state === 'hidden' || turkey.hidden;
  const jump = turkey.state === 'jump', flap = turkey.state === 'flap';
  const stumble = turkey.state === 'stumble';
  const stride = turkey.grounded ? Math.sin(time * 19) : .62;
  if (stumble) ctx.rotate(Math.sin(time * 36) * .15);
  if (slide || hidden) { ctx.translate(4, -4); ctx.scale(1.07, .55); ctx.rotate(-.08); }
  else if (turkey.state === 'dash') { ctx.scale(1.13, .91); ctx.rotate(.08); }
  else if (turkey.grounded) { ctx.rotate(.17); ctx.translate(0, Math.sin(time * 19) * 2.5); }
  else if (jump) ctx.rotate(.035);
  // Contact shadow is part one; a compact 6 px oval remains on the ground in every pose.
  drawDust(ctx, slide ? 'slide' : turkey.state, stride);
  ctx.save();
  if (jump) ctx.rotate(.26); else if (hidden) ctx.rotate(-.48); else if (stumble) ctx.rotate(-.12);
  drawTailFan(ctx, flap ? 1.08 : slide ? .48 : hidden ? .66 : 1, time);
  ctx.restore();
  const tucked = jump || slide || hidden;
  drawLeg(ctx, -25, stride, true, tucked);
  drawBody(ctx);
  const wingFlared = flap || stumble;
  drawWing(ctx, -9, -111, flap ? -.55 : stumble ? -.86 : .14, wingFlared, true);
  drawLeg(ctx, 16, stride, false, tucked);
  drawWing(ctx, -29, -108, flap ? -.57 : stumble ? .92 : -.03, wingFlared, false);
  drawNeck(ctx, stumble ? -9 : 0);
  drawHead(ctx, stumble);
  drawWattle(ctx);
  if (stumble) {
    ctx.save(); ctx.strokeStyle = '#F3DFB8'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const [x1, y1, x2, y2] of [[-117, -183, -145, -198], [-137, -154, -158, -161], [-102, -216, -121, -238], [-91, -179, -106, -162]]) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.restore(); drawText(ctx, '!', 110, -196, 24, '#F3C56D', { serif: true });
  }
  drawRim(ctx);
  ctx.restore();
  if (hidden) {
    drawGlow(ctx, x + 35, y - 108, 32, '225,191,116', .16);
    drawText(ctx, 'HIDDEN', x + 36, y - 125, 13, '#F3DFB8', { align: 'center', spacing: 1 });
  }
}
