import { COLORS, FIELD, FONT, TURKEY, TURKEY_SCALE } from './config.js';

export const TURKEY_EVENT_JUMP = 1;
export const TURKEY_EVENT_DASH = 2;
export const TURKEY_EVENT_DUCK = 4;
export const TURKEY_EVENT_LAND = 8;
export const TURKEY_EVENT_LAND_BIG = 16;

export function createTurkey() {
  return {
    x: 0,
    y: FIELD.groundY,
    vy: 0,
    width: TURKEY.width * TURKEY_SCALE,
    height: TURKEY.height * TURKEY_SCALE,
    duckHeight: TURKEY.duckHeight * TURKEY_SCALE,
    onGround: true,
    coyote: 0,
    dashTime: 0,
    dashGraceTime: 0,
    dashCooldown: 0,
    duckTime: 0,
    stumbleTime: 0,
    graceTime: 0,
    animTime: 0,
    legPhase: 0,
    tailPhase: 0,
    facing: 1,
    trail: [],
    distanceRun: 0,
  };
}

export function updateTurkey(turkey, dt, controls, runSpeed) {
  let events = 0;
  turkey.animTime += dt;
  turkey.tailPhase += dt * (3 + runSpeed / 170);

  const stunned = turkey.stumbleTime > 0;
  const dashing = turkey.dashTime > 0;

  let speed = runSpeed;
  if (dashing) speed *= TURKEY.dashMultiplier;
  if (stunned) speed *= 0.2;
  turkey.x += speed * dt;
  turkey.distanceRun += speed * dt;
  turkey.legPhase += dt * (turkey.onGround ? Math.max(5, speed / 26) : 5.5);

  if (turkey.onGround) turkey.coyote = TURKEY.coyoteTime;
  else turkey.coyote = Math.max(0, turkey.coyote - dt);

  if (!stunned) {
    if (controls.jumpBuffer > 0 && turkey.coyote > 0 && !dashing) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.onGround = false;
      turkey.coyote = 0;
      controls.jumpBuffer = 0;
      events |= TURKEY_EVENT_JUMP;
    }
    if (controls.dashBuffer > 0 && turkey.dashCooldown <= 0) {
      turkey.dashTime = TURKEY.dashDuration;
      turkey.dashGraceTime = TURKEY.dashGraceDuration;
      turkey.dashCooldown = TURKEY.dashCooldown;
      turkey.duckTime = 0;
      controls.dashBuffer = 0;
      events |= TURKEY_EVENT_DASH;
    }
    if (controls.duckBuffer > 0 && turkey.onGround && !dashing) {
      turkey.duckTime = TURKEY.duckDuration;
      controls.duckBuffer = 0;
      events |= TURKEY_EVENT_DUCK;
    }
  }

  if (!turkey.onGround) {
    if (!controls.jumpHeld && turkey.vy < TURKEY.jumpCutVelocity) turkey.vy = TURKEY.jumpCutVelocity;
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= FIELD.groundY) {
      const impact = turkey.vy;
      turkey.y = FIELD.groundY;
      turkey.vy = 0;
      turkey.onGround = true;
      events |= TURKEY_EVENT_LAND;
      if (impact > 720) events |= TURKEY_EVENT_LAND_BIG;
    }
  }

  if (turkey.dashTime > 0) {
    turkey.trail.push({ x: turkey.x, y: turkey.y, duckTime: turkey.duckTime, onGround: turkey.onGround });
    if (turkey.trail.length > 7) turkey.trail.shift();
  } else if (turkey.trail.length > 0) {
    turkey.trail.shift();
  }

  turkey.dashTime = Math.max(0, turkey.dashTime - dt);
  turkey.dashGraceTime = Math.max(0, turkey.dashGraceTime - dt);
  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);
  turkey.duckTime = Math.max(0, turkey.duckTime - dt);
  turkey.stumbleTime = Math.max(0, turkey.stumbleTime - dt);
  turkey.graceTime = Math.max(0, turkey.graceTime - dt);

  return events;
}

export function turkeyBox(turkey) {
  const ducking = turkey.duckTime > 0 && turkey.onGround;
  const height = ducking ? turkey.duckHeight : turkey.height;
  return {
    x: turkey.x - turkey.width / 2,
    y: turkey.y - height,
    width: turkey.width,
    height,
  };
}

export function turkeyInvulnerable(turkey) {
  return turkey.dashTime > 0 || turkey.dashGraceTime > 0 || turkey.graceTime > 0;
}

function featherPath(ctx, length, width) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.18, -width * 0.55, length * 0.55, -width * 0.95, length * 0.88, -width * 0.42);
  ctx.quadraticCurveTo(length * 1.02, -width * 0.1, length * 0.98, 0);
  ctx.quadraticCurveTo(length * 1.02, width * 0.1, length * 0.88, width * 0.42);
  ctx.bezierCurveTo(length * 0.55, width * 0.95, length * 0.18, width * 0.55, 0, 0);
  ctx.closePath();
}

function bodyPath(ctx, expand, ducking) {
  const rear = ducking ? { x: -8, y: -42, rx: 48, ry: 34 } : { x: -8, y: -50, rx: 48, ry: 40 };
  const breast = ducking ? { x: 20, y: -46, rx: 27, ry: 26 } : { x: 20, y: -54, rx: 27, ry: 31 };
  ctx.beginPath();
  ctx.ellipse(rear.x, rear.y, rear.rx + expand, rear.ry + expand, 0, 0, Math.PI * 2);
  ctx.ellipse(breast.x, breast.y, breast.rx + expand, breast.ry + expand, 0, 0, Math.PI * 2);
}

function drawTail(ctx, turkey, time, ducking, silhouette, flat = COLORS.charcoal) {
  const pivotX = ducking ? -22 : -22;
  const pivotY = ducking ? -48 : -62;
  const length = 56;
  const width = 20;
  const airborne = !turkey.onGround;
  const spread = (turkey.dashTime > 0 ? 1.04 : 1) + Math.min(0.04, Math.abs(turkey.vy) / 20000);
  const startAngle = -2.45;
  const endAngle = -0.75;
  const step = ((endAngle - startAngle) / 6) * spread;
  if (!silhouette) {
    const shadow = ctx.createRadialGradient(pivotX, pivotY + 4, 2, pivotX, pivotY + 4, 34);
    shadow.addColorStop(0, 'rgba(58, 35, 51, 0.28)');
    shadow.addColorStop(1, 'rgba(58, 35, 51, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.ellipse(pivotX, pivotY + 4, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let index = 0; index < 7; index += 1) {
    const wobble = Math.sin(time * 5.4 + index * 0.82) * 0.022 + Math.sin(time * 2.1 + index) * 0.012;
    const landingWobble = airborne ? 0 : Math.sin(turkey.animTime * 9 + index * 0.5) * 0.01;
    const angle = startAngle + index * step + wobble + landingWobble;
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);
    featherPath(ctx, length, width);
    if (silhouette) {
      ctx.fillStyle = flat;
      ctx.fill();
    } else {
      const gradient = ctx.createLinearGradient(0, 0, length, 0);
      gradient.addColorStop(0, '#a9501e');
      gradient.addColorStop(0.5, '#c8552b');
      gradient.addColorStop(0.82, '#e8a13a');
      gradient.addColorStop(1, '#f0cc7d');
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.save();
      featherPath(ctx, length, width);
      ctx.clip();
      ctx.fillStyle = '#5e1d17';
      ctx.fillRect(length * 0.88, -width * 1.2, length * 0.14, width * 2.4);
      ctx.restore();
      ctx.strokeStyle = 'rgba(247, 236, 208, 0.52)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(length * 0.45, -1.2, length * 0.9, 0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(58, 36, 28, 0.4)';
      ctx.lineWidth = 0.8;
      featherPath(ctx, length, width);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawLimbSegment(ctx, x1, y1, x2, y2, w1, w2, colour, outline) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length;
  const ny = dx / length;
  const gradient = ctx.createLinearGradient(x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5, x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5);
  gradient.addColorStop(0, colour.lit);
  gradient.addColorStop(0.5, colour.base);
  gradient.addColorStop(1, colour.shadow);
  ctx.beginPath();
  ctx.moveTo(x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5);
  ctx.quadraticCurveTo((x1 + x2) * 0.5 + nx * w2 * 0.62, (y1 + y2) * 0.5 + ny * w2 * 0.62, x2 + nx * w2 * 0.5, y2 + ny * w2 * 0.5);
  ctx.lineTo(x2 - nx * w2 * 0.5, y2 - ny * w2 * 0.5);
  ctx.quadraticCurveTo((x1 + x2) * 0.5 - nx * w2 * 0.62, (y1 + y2) * 0.5 - ny * w2 * 0.62, x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.9;
  ctx.stroke();
}

function drawFoot(ctx, x, y, colour, outline, silhouette, flat, tuck) {
  if (silhouette) {
    ctx.fillStyle = flat;
  }
  const toes = tuck
    ? [[x + 5, y + 2], [x + 7, y - 1], [x + 2, y + 4]]
    : [[x + 9, y], [x + 7, y + 3], [x - 5, y + 1]];
  for (const toe of toes) {
    drawLimbSegment(ctx, x, y, toe[0], toe[1], 3.4, 1.4, colour, outline);
    if (!silhouette) {
      ctx.strokeStyle = '#5e1d17';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(toe[0], toe[1]);
      ctx.lineTo(toe[0] + (toe[0] > x ? 2 : -2), toe[1] + 1.2);
      ctx.stroke();
    }
  }
}

function drawLegs(ctx, turkey, time, ducking, airborne, silhouette, flat = COLORS.charcoal) {
  const shank = silhouette ? { lit: flat, base: flat, shadow: flat } : { lit: '#f0a24a', base: '#d9782f', shadow: '#a9501e' };
  const thigh = silhouette ? { lit: flat, base: flat, shadow: flat } : { lit: '#f7ecd0', base: '#e8a13a', shadow: '#c8772a' };
  const outline = silhouette ? flat : 'rgba(58, 36, 28, 0.58)';
  const phase = turkey.legPhase;
  const hips = ducking ? [[-9, -16], [9, -16]] : [[-9, -18], [9, -18]];
  for (let index = 0; index < 2; index += 1) {
    const sign = index === 0 ? 1 : -1;
    let kneeX;
    let kneeY;
    let ankleX;
    let ankleY;
    if (airborne) {
      kneeX = hips[index][0] + sign * 6;
      kneeY = hips[index][1] + 6;
      ankleX = hips[index][0] + sign * 10;
      ankleY = -2;
    } else if (turkey.stumbleTime > 0 || ducking) {
      kneeX = hips[index][0] + sign * 8;
      kneeY = hips[index][1] + 5;
      ankleX = hips[index][0] + sign * 14;
      ankleY = 0;
    } else {
      const swing = Math.sin(phase + index * Math.PI) * sign;
      kneeX = hips[index][0] + swing * 7;
      kneeY = hips[index][1] + 6;
      ankleX = hips[index][0] + swing * 16;
      ankleY = 0;
    }
    drawLimbSegment(ctx, hips[index][0], hips[index][1], kneeX, kneeY, 10, 6, thigh, outline);
    drawLimbSegment(ctx, kneeX, kneeY, ankleX, ankleY, 5, 4.5, shank, outline);
    if (!silhouette) {
      ctx.fillStyle = '#c46a25';
      ctx.beginPath();
      ctx.arc(kneeX, kneeY, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(58, 36, 28, 0.5)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    drawFoot(ctx, ankleX, ankleY, shank, outline, silhouette, flat, airborne);
  }
}

function drawWing(ctx, ducking, silhouette, flat) {
  if (silhouette) return;
  const drop = ducking ? 8 : 0;
  const shoulderX = 19;
  const shoulderY = -68 + drop;
  ctx.save();

  const shadow = ctx.createRadialGradient(-8, -34 + drop, 3, -8, -34 + drop, 46);
  shadow.addColorStop(0, 'rgba(58, 35, 51, 0.26)');
  shadow.addColorStop(0.6, 'rgba(58, 35, 51, 0.12)');
  shadow.addColorStop(1, 'rgba(58, 35, 51, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(-8, -34 + drop, 46, 16, -0.08, 0, Math.PI * 2);
  ctx.fill();

  const wing = ctx.createLinearGradient(shoulderX, shoulderY, -46, -34 + drop);
  wing.addColorStop(0, '#fff3d4');
  wing.addColorStop(0.22, '#f7ecd0');
  wing.addColorStop(0.52, '#f0cc7d');
  wing.addColorStop(0.78, '#e8a13a');
  wing.addColorStop(1, '#b5651d');
  ctx.fillStyle = wing;
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.bezierCurveTo(8, shoulderY - 6, -18, -62 + drop, -34, -54 + drop);
  ctx.quadraticCurveTo(-40, -50 + drop, -38, -44 + drop);
  ctx.bezierCurveTo(-28, -38 + drop, -8, -38 + drop, 8, -44 + drop);
  ctx.quadraticCurveTo(16, -50 + drop, shoulderX, shoulderY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tips = [
    { rootX: -18, rootY: -58 + drop, tipX: -54, tipY: -52 + drop, w: 7 },
    { rootX: -16, rootY: -49 + drop, tipX: -56, tipY: -43 + drop, w: 7.5 },
    { rootX: -12, rootY: -40 + drop, tipX: -52, tipY: -33 + drop, w: 7 },
  ];
  for (const tip of tips) {
    const feather = ctx.createLinearGradient(tip.rootX, tip.rootY, tip.tipX, tip.tipY);
    feather.addColorStop(0, '#f0cc7d');
    feather.addColorStop(0.45, '#e8a13a');
    feather.addColorStop(0.8, '#c8552b');
    feather.addColorStop(1, '#7a2a1c');
    ctx.fillStyle = feather;
    ctx.strokeStyle = 'rgba(58, 36, 28, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tip.rootX, tip.rootY - tip.w * 0.5);
    ctx.quadraticCurveTo((tip.rootX + tip.tipX) * 0.5, tip.rootY - tip.w * 0.9, tip.tipX, tip.tipY - 1.5);
    ctx.quadraticCurveTo(tip.tipX + 1.5, tip.tipY, tip.tipX, tip.tipY + 1.5);
    ctx.quadraticCurveTo((tip.rootX + tip.tipX) * 0.5, tip.rootY + tip.w * 0.9, tip.rootX, tip.rootY + tip.w * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 246, 226, 0.7)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 2, shoulderY + 1);
  ctx.bezierCurveTo(6, shoulderY - 5, -18, -61 + drop, -32, -53 + drop);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(143, 47, 38, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(10, -58 + drop);
  ctx.quadraticCurveTo(-12, -52 + drop, -30, -45 + drop);
  ctx.stroke();
  ctx.restore();
}

function drawNeck(ctx, ducking, silhouette, flat) {
  const headX = 30;
  const headY = ducking ? -72 : -96;
  const bodyY = ducking ? -38 : -46;
  ctx.beginPath();
  ctx.moveTo(headX - 9, headY + 3);
  ctx.bezierCurveTo(headX - 12, headY + 22, 8, bodyY - 24, 7, bodyY - 10);
  ctx.lineTo(27, bodyY - 7);
  ctx.bezierCurveTo(28, bodyY - 28, headX + 12, headY + 20, headX + 11, headY + 4);
  ctx.closePath();
  if (!silhouette) {
    ctx.strokeStyle = '#3a2333';
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }
  if (silhouette) {
    ctx.fillStyle = flat;
  } else {
    const neck = ctx.createLinearGradient(headX - 12, headY, headX + 12, bodyY);
    neck.addColorStop(0, '#fff3d4');
    neck.addColorStop(0.55, '#f7ecd0');
    neck.addColorStop(1, '#e8a13a');
    ctx.fillStyle = neck;
  }
  ctx.fill();
}

function drawHead(ctx, ducking, time, silhouette, flat, calling) {
  const headX = 30;
  const headY = ducking ? -72 : -96;
  const head = ctx.createLinearGradient(headX - 14, headY - 14, headX + 12, headY + 16);
  if (silhouette) {
    head.addColorStop(0, flat);
    head.addColorStop(1, flat);
  } else {
    head.addColorStop(0, '#fff3d4');
    head.addColorStop(0.6, '#f7ecd0');
    head.addColorStop(1, '#e8a13a');
  }
  if (!silhouette) {
    ctx.fillStyle = '#3a2333';
    ctx.beginPath();
    ctx.arc(headX, headY, 15.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(headX, headY, 14, 0, Math.PI * 2);
  ctx.fill();

  const beakX = headX + 12;
  const beakGradient = ctx.createLinearGradient(beakX, headY - 6, beakX + 16, headY + 8);
  beakGradient.addColorStop(0, silhouette ? flat : '#f0a24a');
  beakGradient.addColorStop(0.6, silhouette ? flat : '#e08a2c');
  beakGradient.addColorStop(1, silhouette ? flat : '#a9501e');
  ctx.fillStyle = beakGradient;
  ctx.strokeStyle = silhouette ? flat : 'rgba(58, 36, 28, 0.55)';
  ctx.lineWidth = 0.9;
  if (calling) {
    ctx.beginPath();
    ctx.moveTo(beakX, headY - 6);
    ctx.quadraticCurveTo(beakX + 10, headY - 5, beakX + 16, headY - 1);
    ctx.quadraticCurveTo(beakX + 8, headY + 1, beakX, headY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(beakX, headY + 3);
    ctx.quadraticCurveTo(beakX + 7, headY + 4, beakX + 12, headY + 7);
    ctx.quadraticCurveTo(beakX + 6, headY + 9, beakX, headY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(beakX, headY - 6);
    ctx.quadraticCurveTo(beakX + 11, headY - 4, beakX + 16, headY + 1);
    ctx.quadraticCurveTo(beakX + 9, headY + 4, beakX, headY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!silhouette) {
      ctx.strokeStyle = 'rgba(94, 29, 23, 0.55)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(beakX + 2, headY + 1);
      ctx.quadraticCurveTo(beakX + 8, headY + 1, beakX + 14, headY + 1);
      ctx.stroke();
    }
  }

  if (silhouette) return;

  ctx.fillStyle = 'rgba(232, 161, 58, 0.2)';
  ctx.beginPath();
  ctx.ellipse(headX - 4, headY - 5, 8.5, 7.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  const wattleBob = Math.sin(time * 7.2) * 1.2;
  const wattle = ctx.createLinearGradient(headX + 2, headY + 6, headX + 12, headY + 24);
  wattle.addColorStop(0, '#e05a45');
  wattle.addColorStop(0.55, '#d64532');
  wattle.addColorStop(1, '#9b2c22');
  ctx.fillStyle = wattle;
  ctx.strokeStyle = 'rgba(94, 29, 23, 0.65)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY + 7 + wattleBob);
  ctx.bezierCurveTo(headX + 14, headY + 10, headX + 13, headY + 22, headX + 8, headY + 25 + wattleBob);
  ctx.bezierCurveTo(headX + 3, headY + 22, headX + 3, headY + 11, headX + 8, headY + 7 + wattleBob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#c33a2b';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(headX + 3, headY - 12);
  ctx.quadraticCurveTo(headX + 10, headY - 12, headX + 14, headY - 4);
  ctx.stroke();

  ctx.fillStyle = '#241a1c';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e2';
  ctx.beginPath();
  ctx.arc(headX + 6.1, headY - 6.1, 1.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(headX + 1, headY - 10);
  ctx.lineTo(headX + 9, headY - 8);
  ctx.stroke();
}

export function drawTurkey(ctx, turkey, screenX, time, options = {}) {
  const scale = (options.scale ?? 1) * TURKEY_SCALE;
  const facing = options.facing ?? 1;
  const alpha = options.alpha ?? 1;
  const silhouette = options.silhouette ?? false;
  const flat = options.silhouetteColour ?? COLORS.charcoal;
  const calling = options.calling ?? false;
  const stumbling = turkey.stumbleTime > 0;
  const ducking = turkey.duckTime > 0 && turkey.onGround && !stumbling;
  const dashing = turkey.dashTime > 0;
  const airborne = !turkey.onGround;
  const bob = airborne ? 0 : Math.sin(turkey.legPhase * 2) * 1.1;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(screenX, turkey.y + (options.yOffset ?? 0));
  ctx.scale(facing * scale, scale);
  if (stumbling) ctx.rotate(Math.sin(time * 26) * 0.26);
  else ctx.rotate(dashing ? 0.14 : 0.035);
  ctx.translate(0, bob);

  drawTail(ctx, turkey, time, ducking, silhouette, flat);
  drawNeck(ctx, ducking, silhouette, flat);
  bodyPath(ctx, silhouette ? 0 : 1.8, ducking);
  if (!silhouette) {
    ctx.fillStyle = '#3a2333';
    ctx.fill();
  }
  const body = ctx.createLinearGradient(-52, ducking ? -70 : -88, 42, ducking ? -4 : -4);
  if (silhouette) {
    body.addColorStop(0, flat);
    body.addColorStop(1, flat);
  } else {
    body.addColorStop(0, '#fff3d4');
    body.addColorStop(0.3, '#f7ecd0');
    body.addColorStop(0.62, '#f0cc7d');
    body.addColorStop(0.86, '#d68a2e');
    body.addColorStop(1, '#b5651d');
  }
  bodyPath(ctx, 0, ducking);
  ctx.fillStyle = body;
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    bodyPath(ctx, 0, ducking);
    ctx.clip();
    const bounce = ctx.createRadialGradient(-2, ducking ? -2 : -4, 4, -2, ducking ? -2 : -4, 78);
    bounce.addColorStop(0, 'rgba(255, 196, 130, 0.36)');
    bounce.addColorStop(0.55, 'rgba(255, 196, 130, 0.12)');
    bounce.addColorStop(1, 'rgba(255, 196, 130, 0)');
    ctx.fillStyle = bounce;
    ctx.fillRect(-80, -90, 160, 100);
    ctx.strokeStyle = 'rgba(143, 47, 38, 0.2)';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    for (let row = 0; row < 3; row += 1) {
      for (let scallop = 0; scallop < 5; scallop += 1) {
        const x = -48 + scallop * 9 + row * 2;
        const y = (ducking ? -24 : -32) + row * 8;
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.stroke();
      }
    }
    const tailRoot = ctx.createRadialGradient(-24, ducking ? -44 : -56, 2, -24, ducking ? -44 : -56, 28);
    tailRoot.addColorStop(0, 'rgba(58, 35, 51, 0.18)');
    tailRoot.addColorStop(1, 'rgba(58, 35, 51, 0)');
    ctx.fillStyle = tailRoot;
    ctx.beginPath();
    ctx.ellipse(-24, ducking ? -44 : -56, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawLegs(ctx, turkey, time, ducking, airborne, silhouette, flat);
  drawWing(ctx, ducking, silhouette, flat);
  drawHead(ctx, ducking, time, silhouette, flat, calling);

  if (!silhouette) {
    const rear = ducking ? { x: -8, y: -42, rx: 48, ry: 34 } : { x: -8, y: -50, rx: 48, ry: 40 };
    const breast = ducking ? { x: 20, y: -46, rx: 27, ry: 26 } : { x: 20, y: -54, rx: 27, ry: 31 };
    const leftArc = [Math.PI * 0.58, Math.PI * 1.42];
    const rightArc = [-Math.PI * 0.42, Math.PI * 0.42];
    const warmRear = facing === 1;
    ctx.strokeStyle = 'rgba(255, 205, 140, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const warm = warmRear ? rear : breast;
    const warmArc = warmRear ? leftArc : rightArc;
    ctx.ellipse(warm.x, warm.y, warm.rx, warm.ry, 0, warmArc[0], warmArc[1]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(143, 170, 200, 0.38)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const cool = warmRear ? breast : rear;
    const coolArc = warmRear ? rightArc : leftArc;
    ctx.ellipse(cool.x, cool.y, cool.rx, cool.ry, 0, coolArc[0], coolArc[1]);
    ctx.stroke();
  }

  if (stumbling) {
    ctx.fillStyle = COLORS.gold;
    for (let index = 0; index < 3; index += 1) {
      const angle = time * 7 + index * 2.1;
      const starX = 30 + Math.cos(angle) * 26;
      const starY = (ducking ? -72 : -96) - 24 + Math.sin(angle) * 9;
      ctx.beginPath();
      ctx.arc(starX, starY, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawTurkeyShadow(ctx, turkey, screenX) {
  const height = Math.max(0, FIELD.groundY - turkey.y);
  const squash = Math.max(0.35, 1 - height / 460);
  const radiusX = 50 * TURKEY_SCALE * squash;
  const radiusY = 9 * TURKEY_SCALE * squash;
  ctx.save();
  ctx.globalAlpha = 0.22 * squash;
  const gradient = ctx.createRadialGradient(screenX, FIELD.groundY + 4, 2, screenX, FIELD.groundY + 4, radiusX);
  gradient.addColorStop(0, 'rgba(58, 35, 51, 0.86)');
  gradient.addColorStop(0.62, 'rgba(48, 28, 42, 0.46)');
  gradient.addColorStop(1, 'rgba(36, 26, 28, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(screenX, FIELD.groundY + 4, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGobbleCallout(ctx, turkey, screenX, time, remaining) {
  const life = Math.max(0, Math.min(1, remaining / 0.6));
  const pop = 1 + Math.sin(Math.min(1, (1 - life) * 4) * Math.PI) * 0.18;
  const y = turkey.y - turkey.height - 50;
  ctx.save();
  ctx.globalAlpha = Math.min(1, life * 2.2);
  ctx.translate(screenX - 6, y);
  ctx.scale(pop, pop);
  ctx.font = `900 24px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(36, 26, 28, 0.9)';
  ctx.strokeText('GOBBLE!', 0, 0);
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('GOBBLE!', 0, 0);
  ctx.restore();
}
