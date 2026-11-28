/* The escape artist: a compact, warm turkey built around a feet-at-zero frame. */
import { VIEW, MOTION } from './config.js';
import { integrateTurkey } from './physics.js';
import { drawGlow, drawText } from './lighting.js';

const FIT = .91;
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

function fillBody(ctx) {
  const gradient = ctx.createLinearGradient(0, -58, 0, 58);
  gradient.addColorStop(0, BODY_LIGHT); gradient.addColorStop(1, BODY_DARK);
  return gradient;
}

function drawTailFeather(ctx, length, width, angle, rootX = 0, backRow = false) {
  const cream = backRow ? '#D8C89F' : '#F3DFB8';
  const chestnut = backRow ? '#9F6839' : '#B5763C';
  const tip = backRow ? '#5F341F' : INK;
  ctx.save(); ctx.translate(rootX, 0); ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(2, -width * .5);
  ctx.quadraticCurveTo(-length * .13, -width * .62, -length * .38, -width * .54);
  ctx.bezierCurveTo(-length * .67, -width * .49, -length * .91, -width * .36, -length * .97, -width * .2);
  ctx.quadraticCurveTo(-length * 1.045, 0, -length * .97, width * .2);
  ctx.bezierCurveTo(-length * .91, width * .36, -length * .67, width * .49, -length * .38, width * .54);
  ctx.quadraticCurveTo(-length * .13, width * .62, 2, width * .5); ctx.closePath();
  ctx.fillStyle = cream; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = chestnut; ctx.fillRect(-length * .86, -width, length * .43, width * 2);
  ctx.fillStyle = tip; ctx.fillRect(-length * 1.06, -width, length * .11, width * 2);
  ctx.strokeStyle = '#FFF0CF'; ctx.lineWidth = 1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-length * .45, -1.2, -length * .91, 0); ctx.stroke();
  ctx.restore(); ctx.restore();
}

function drawTailFan(ctx, spread, raised, flattened, clock) {
  ctx.save(); ctx.translate(-64, -200);
  if (raised) ctx.rotate(.262);
  if (flattened) ctx.scale(1, .4);
  ctx.scale(.6, .72);
  const angles = Array.from({ length: 9 }, (_, i) => {
    const open = 10 + i * 20;
    return (70 + (open - 70) * spread) * Math.PI / 180;
  });
  const lengths = [115, 120, 125, 130, 135, 130, 125, 120, 115];
  const tips = angles.map((angle, i) => ({ x: -lengths[i] * Math.cos(angle), y: -lengths[i] * Math.sin(angle) }));

  // A single underpainting keeps the scalloped rim continuous between quills.
  ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(tips[0].x, tips[0].y);
  for (let i = 1; i < tips.length; i++) {
    const a = tips[i - 1], b = tips[i];
    ctx.quadraticCurveTo((a.x + b.x) * .5 - 6, (a.y + b.y) * .5, b.x, b.y);
  }
  ctx.lineTo(0, 19); ctx.closePath(); ctx.fillStyle = '#8A4E28'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();

  // Four darker back feathers peek out ten pixels behind the nine front feathers.
  for (const i of [0, 2, 4, 6]) {
    drawTailFeather(ctx, lengths[i] + 2, 31, angles[i], -10, true);
  }
  for (let i = 0; i < 9; i++) {
    const bob = Math.sin(clock * 4 + i * .6) * .45;
    drawTailFeather(ctx, lengths[i], 32, angles[i] + bob * Math.PI / 180, 0, false);
  }

  ctx.save(); ctx.strokeStyle = '#FFD9A0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.shadowColor = '#FFD9A0'; ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.moveTo(tips[1].x, tips[1].y);
  for (let i = 2; i < 8; i++) ctx.lineTo(tips[i].x, tips[i].y);
  ctx.stroke(); ctx.restore();
  ctx.restore();
}

function drawFoot(ctx, x, y, shade = false) {
  const outline = shade ? '#5F341F' : INK, gold = shade ? '#BE8745' : '#D89B4E';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y + 1); ctx.stroke();
  ctx.strokeStyle = gold; ctx.lineWidth = 3.7;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y + 1); ctx.stroke();
  for (const [toeX, toeY] of [[26, -1], [23, 4], [19, 7]]) {
    ctx.strokeStyle = outline; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x + toeX, y + toeY); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x + toeX, y + toeY); ctx.stroke();
  }
}

function drawLeg(ctx, second, pose, stride) {
  const offset = second ? 30 : 0;
  const hipX = -16 + offset, normalKneeX = 14 + offset;
  let kneeX = normalKneeX, kneeY = -42, ankleX = normalKneeX, ankleY = 0;
  if (pose === 'run' || pose === 'dash') {
    const swing = (second ? -1 : 1) * stride * 12.5;
    kneeX += swing * .42; ankleX += swing;
  } else if (pose === 'jump') {
    kneeX = hipX + 13; kneeY = -62; ankleX = hipX + 25; ankleY = -35;
  } else if (pose === 'flap') {
    kneeX = hipX + 18; kneeY = -60; ankleX = hipX + 27; ankleY = -17;
  } else if (pose === 'slide' || pose === 'hidden') {
    kneeX = hipX + 24; kneeY = -47; ankleX = hipX + 42; ankleY = 0;
  } else if (pose === 'stumble') {
    kneeX = hipX + 29; kneeY = -43; ankleX = hipX + 22; ankleY = -2;
  }
  const outline = second ? '#5F341F' : INK, thigh = second ? '#BE8745' : '#D89B4E';
  const shank = second ? '#BE8745' : '#E6A652';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = outline; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(hipX, -95); ctx.lineTo(kneeX, kneeY); ctx.stroke();
  ctx.strokeStyle = thigh; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(hipX, -95); ctx.lineTo(kneeX, kneeY); ctx.stroke();
  ctx.strokeStyle = outline; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(ankleX, ankleY); ctx.stroke();
  ctx.strokeStyle = shank; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(ankleX, ankleY); ctx.stroke();
  drawFoot(ctx, ankleX, ankleY, second);
  ctx.restore();
}

function drawBody(ctx) {
  ctx.save(); ctx.translate(0, -150); ctx.rotate(.21);
  ctx.fillStyle = fillBody(ctx); ctx.beginPath(); ctx.ellipse(0, 0, 78, 58, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.clip();
  const light = ctx.createRadialGradient(-36, -34, 2, -30, -33, 52);
  light.addColorStop(0, '#E5B070'); light.addColorStop(.55, 'rgba(229,176,112,.48)'); light.addColorStop(1, 'rgba(229,176,112,0)');
  ctx.fillStyle = light; ctx.fillRect(-82, -64, 92, 82); ctx.restore();

  ctx.fillStyle = fillBody(ctx); ctx.beginPath(); ctx.ellipse(44, 2, 44, 52, .07, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(0, 0, 78, 58, 0, .64, Math.PI * 2 - .64); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(44, 2, 44, 52, .07, -1.13, 1.13); ctx.stroke();
  ctx.restore();
}

function drawWing(ctx, pose) {
  ctx.save(); ctx.translate(-3, -151);
  if (pose === 'flap') ctx.rotate(-.52);
  if (pose === 'stumble') ctx.rotate(-.24);
  ctx.beginPath();
  ctx.moveTo(9, -27); ctx.quadraticCurveTo(14, -47, 34, -41);
  ctx.bezierCurveTo(57, -33, 68, -8, 61, 20);
  ctx.quadraticCurveTo(59, 29, 52, 29); ctx.quadraticCurveTo(34, 22, 21, 8);
  ctx.quadraticCurveTo(7, -6, 9, -27); ctx.closePath();
  ctx.fillStyle = '#B5763C'; ctx.fill(); ctx.strokeStyle = BODY_DARK; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = BODY_DARK; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const [x, y] of [[28, 13], [38, 19], [48, 24]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); ctx.stroke();
  }
  ctx.restore();
}

function drawNeck(ctx) {
  ctx.beginPath(); ctx.moveTo(43, -190);
  ctx.bezierCurveTo(54, -201, 60, -211, 65, -220);
  ctx.quadraticCurveTo(73, -225, 81, -222);
  ctx.bezierCurveTo(78, -205, 69, -197, 64, -187);
  ctx.quadraticCurveTo(54, -184, 43, -190); ctx.closePath();
  const neck = ctx.createLinearGradient(45, -190, 80, -225);
  neck.addColorStop(0, BODY_DARK); neck.addColorStop(.55, '#B5763C'); neck.addColorStop(1, BODY_LIGHT);
  ctx.fillStyle = neck; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.lineJoin = 'round'; ctx.stroke();
}

function drawHead(ctx, lookingUp = false) {
  ctx.save(); ctx.translate(0, 6);
  ctx.beginPath(); ctx.ellipse(78, -252, 26, 23, -.08, 0, Math.PI * 2);
  const face = ctx.createLinearGradient(63, -275, 94, -229);
  face.addColorStop(0, '#E0C1A1'); face.addColorStop(.58, '#C9A98F'); face.addColorStop(1, '#A9805F');
  ctx.fillStyle = face; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.translate(78, 0); ctx.scale(26 / 25, 1); ctx.translate(-78, 0);

  ctx.beginPath(); ctx.arc(88, -256, 3, 0, Math.PI * 2); ctx.fillStyle = '#FFFDF5'; ctx.fill();
  ctx.beginPath(); ctx.arc(88.4, -256 - (lookingUp ? 1.5 : 0), 1.5, 0, Math.PI * 2); ctx.fillStyle = '#35271F'; ctx.fill();
  ctx.beginPath(); ctx.arc(88.8, -257 - (lookingUp ? 1.7 : 0), .7, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();

  ctx.beginPath(); ctx.moveTo(100, -252); ctx.lineTo(122, -247); ctx.lineTo(100, -244); ctx.closePath();
  ctx.fillStyle = '#E8A54B'; ctx.fill(); ctx.strokeStyle = '#754421'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = '#754421'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(101, -249); ctx.lineTo(118, -248); ctx.stroke();

  ctx.beginPath(); ctx.moveTo(98, -258); ctx.bezierCurveTo(103, -264, 107, -262, 105, -257);
  ctx.quadraticCurveTo(102, -254, 99, -255); ctx.closePath();
  ctx.fillStyle = '#C2352C'; ctx.fill(); ctx.strokeStyle = '#7E241F'; ctx.lineWidth = 1; ctx.stroke();

  ctx.beginPath(); ctx.moveTo(89, -239); ctx.bezierCurveTo(99, -242, 101, -234, 97, -226);
  ctx.bezierCurveTo(95, -219, 91, -213, 87, -214); ctx.bezierCurveTo(81, -220, 84, -234, 89, -239); ctx.closePath();
  const wattle = ctx.createLinearGradient(85, -240, 98, -216);
  wattle.addColorStop(0, '#E24A39'); wattle.addColorStop(.55, '#C2352C'); wattle.addColorStop(1, '#A92322');
  ctx.fillStyle = wattle; ctx.fill(); ctx.strokeStyle = '#73251F'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

function drawRimLight(ctx) {
  ctx.save(); ctx.strokeStyle = '#FFD9A0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = '#FFD9A0'; ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.moveTo(-72, -150); ctx.quadraticCurveTo(-90, -195, -67, -213); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-47, -207); ctx.quadraticCurveTo(-12, -220, 20, -207); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(70, -263); ctx.quadraticCurveTo(83, -268, 97, -263); ctx.stroke();
  ctx.restore();
}

function drawDust(ctx, pose, stride) {
  ctx.save(); ctx.globalAlpha = .56;
  if (pose === 'slide' || pose === 'hidden') {
    ctx.strokeStyle = '#E2BE83'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-52, -10); ctx.quadraticCurveTo(-76, -14, -101, -11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-48, -4); ctx.quadraticCurveTo(-69, -6, -91, -3); ctx.stroke();
  } else if (pose === 'run' || pose === 'dash') {
    const x = -54 - Math.max(0, -stride) * 7;
    ctx.fillStyle = '#DDBE8F';
    for (const [dx, dy, r] of [[0, -6, 7], [-10, -2, 5], [8, 0, 3]]) {
      ctx.beginPath(); ctx.arc(x + dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawLooseFeathers(ctx, time) {
  ctx.save(); ctx.strokeStyle = '#F3DFB8'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  const loose = [[-112, -181, -132, -198], [-94, -215, -108, -237], [-128, -147, -151, -155]];
  for (let i = 0; i < loose.length; i++) {
    const [x1, y1, x2, y2] = loose[i], drift = Math.sin(time * 5 + i) * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x1 - 8, y1 - 5 + drift, x2, y2 + drift); ctx.stroke();
  }
  ctx.restore();
}

let silhouette;
export function drawTurkey(ctx, turkey, time, options = {}) {
  const pose = options.pose ?? turkey.state;
  const x = options.x ?? turkey.x, y = options.y ?? VIEW.ground + turkey.y;
  const scale = options.scale ?? 1;
  const scaleX = FIT * scale * (options.scaleX ?? 1), scaleY = FIT * scale * (options.scaleY ?? 1);
  if (options.silhouette) {
    if (!silhouette) {
      silhouette = document.createElement('canvas'); silhouette.width = 320; silhouette.height = 320;
      const mask = silhouette.getContext('2d');
      drawTurkey(mask, { ...turkey, grounded: true, y: 0 }, 0, { x: 160, y: 300, pose: 'flap', ghost: true });
      mask.globalCompositeOperation = 'source-in'; mask.fillStyle = '#2C3F3F'; mask.fillRect(0, 0, 320, 320);
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(scaleX, scaleY);
    ctx.filter = 'drop-shadow(2px -2px 0 #E8D49D)'; ctx.drawImage(silhouette, -160, -300); ctx.restore(); return;
  }
  if (pose === 'dash' && !options.ghost) {
    for (let i = 3; i > 0; i--) {
      ctx.save(); ctx.globalAlpha = .12 + (3 - i) * .06;
      drawTurkey(ctx, turkey, time - i * .08, { ...options, x: x - i * 42, ghost: true }); ctx.restore();
    }
  }

  const airborne = !turkey.grounded || pose === 'jump' || pose === 'flap';
  if (!options.ghost && !airborne) {
    ctx.save(); ctx.fillStyle = 'rgba(42,20,16,.35)';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 75, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  ctx.save(); ctx.translate(x, y); ctx.scale(scaleX, scaleY);
  if (pose === 'slide' || pose === 'hidden') ctx.scale(1, .55);
  const stride = Math.sin(time * 19);
  drawDust(ctx, pose, stride);
  drawTailFan(ctx, pose === 'run' || pose === 'dash' ? .85 : pose === 'slide' || pose === 'hidden' ? .5 : 1,
    pose === 'jump', pose === 'slide' || pose === 'hidden', time);
  drawLeg(ctx, true, pose, stride); drawLeg(ctx, false, pose, stride);

  ctx.save();
  if (pose === 'run' || pose === 'dash') { ctx.translate(0, -150); ctx.rotate(.17); ctx.translate(0, 150); }
  if (pose === 'stumble') { ctx.translate(0, -150); ctx.rotate(-.08); ctx.translate(0, 150); }
  drawBody(ctx);
  drawWing(ctx, pose);

  if (pose === 'stumble') {
    ctx.save(); ctx.translate(52, -190); ctx.rotate(-.38); ctx.translate(-52, 190);
    drawNeck(ctx); drawHead(ctx); ctx.restore();
  } else {
    drawNeck(ctx); drawHead(ctx, pose === 'slide' || pose === 'hidden');
  }
  drawRimLight(ctx);
  if (pose === 'stumble') drawLooseFeathers(ctx, time);
  ctx.restore();
  if (pose === 'hidden') {
    drawGlow(ctx, 35, -108, 32, '225,191,116', .16);
    drawText(ctx, 'HIDDEN', 36, -125, 13, '#F3DFB8', { align: 'center', spacing: 1 });
  }
  ctx.restore();
}
