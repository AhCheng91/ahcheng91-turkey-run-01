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

function tailColour(index) {
  return [COLORS.amber, COLORS.burnt, COLORS.cream, COLORS.amber, COLORS.burnt, COLORS.cream][index % 6];
}

function drawTail(ctx, turkey, time, ducking, silhouette, flat = COLORS.charcoal) {
  const pivotX = ducking ? -22 : -24;
  const pivotY = ducking ? -36 : -66;
  const baseLength = ducking ? 46 : 62;
  for (let index = 0; index < 6; index += 1) {
    const wobble = Math.sin(time * 5.4 + index * 0.82) * 0.03 + Math.sin(time * 2.1 + index) * 0.02;
    const angle = -2.82 + index * 0.25 + wobble;
    const length = baseLength * (index === 2 || index === 3 ? 1.08 : 1);
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);
    ctx.fillStyle = silhouette ? flat : tailColour(index);
    ctx.strokeStyle = silhouette ? flat : 'rgba(36, 26, 28, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(length * 0.48, 0, length * 0.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = silhouette ? flat : COLORS.charcoal;
    ctx.beginPath();
    ctx.ellipse(length * 0.9, 0, length * 0.095, 6.6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!silhouette) {
      ctx.fillStyle = 'rgba(247, 236, 208, 0.26)';
      ctx.beginPath();
      ctx.ellipse(length * 0.42, -2.6, length * 0.3, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawLegs(ctx, turkey, time, ducking, airborne, silhouette, flat = COLORS.charcoal) {
  const colour = silhouette ? flat : '#d9782f';
  const dark = silhouette ? flat : '#a9501e';
  const phase = turkey.legPhase;
  const hips = ducking ? [[-8, -16], [8, -16]] : [[-10, -22], [9, -22]];
  for (let index = 0; index < 2; index += 1) {
    const sign = index === 0 ? 1 : -1;
    const swing = airborne ? sign * 0.4 : Math.sin(phase + index * Math.PI) * sign;
    const kneeX = hips[index][0] + swing * 7;
    const kneeY = hips[index][1] + 8;
    const footX = hips[index][0] + swing * 17;
    const footY = airborne ? -7 + Math.abs(swing) * 4 : 0;
    ctx.strokeStyle = colour;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hips[index][0], hips[index][1]);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX + 7, footY);
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX - 5, footY + 1);
    ctx.stroke();
  }
}

export function drawTurkey(ctx, turkey, screenX, time, options = {}) {
  const scale = (options.scale ?? 1) * TURKEY_SCALE;
  const facing = options.facing ?? 1;
  const alpha = options.alpha ?? 1;
  const silhouette = options.silhouette ?? false;
  const flat = options.silhouetteColour ?? COLORS.charcoal;
  const stumbling = turkey.stumbleTime > 0;
  const ducking = turkey.duckTime > 0 && turkey.onGround && !stumbling;
  const dashing = turkey.dashTime > 0;
  const airborne = !turkey.onGround;
  const bob = airborne ? 0 : Math.sin(turkey.legPhase * 2) * 1.6;
  const bodyY = ducking ? -40 : -63 + bob * 0.4;
  const headX = ducking ? 38 : 34;
  const headY = ducking ? -58 : -100 + bob * 0.6;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(screenX, turkey.y + (options.yOffset ?? 0));
  ctx.scale(facing * scale, scale);
  if (stumbling) ctx.rotate(Math.sin(time * 26) * 0.26);
  else ctx.rotate(dashing ? 0.14 : 0.035);

  drawTail(ctx, turkey, time, ducking, silhouette, flat);
  drawLegs(ctx, turkey, time, ducking, airborne, silhouette, flat);

  const bodyGradient = ctx.createLinearGradient(-26, bodyY - 34, 30, bodyY + 30);
  if (silhouette) {
    bodyGradient.addColorStop(0, flat);
    bodyGradient.addColorStop(1, flat);
  } else {
    bodyGradient.addColorStop(0, COLORS.cream);
    bodyGradient.addColorStop(0.48, COLORS.wheat);
    bodyGradient.addColorStop(1, COLORS.amber);
  }
  ctx.fillStyle = bodyGradient;
  ctx.strokeStyle = silhouette ? flat : 'rgba(58, 36, 28, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-2, bodyY, ducking ? 44 : 43, ducking ? 29 : 37, ducking ? -0.06 : -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!silhouette) {
    ctx.fillStyle = 'rgba(255, 246, 226, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-12, bodyY - 14, 22, 15, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d68a2e';
    ctx.strokeStyle = 'rgba(122, 74, 44, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(6, bodyY + 5, ducking ? 27 : 24, ducking ? 17 : 20, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122, 74, 44, 0.42)';
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.arc(6, bodyY + 7, 9 + index * 6, -0.9, 0.9);
      ctx.stroke();
    }
  }

  const neckGradient = ctx.createLinearGradient(headX - 14, headY, headX + 12, headY + 30);
  if (silhouette) {
    neckGradient.addColorStop(0, flat);
    neckGradient.addColorStop(1, flat);
  } else {
    neckGradient.addColorStop(0, COLORS.cream);
    neckGradient.addColorStop(1, COLORS.wheat);
  }
  ctx.fillStyle = neckGradient;
  ctx.strokeStyle = silhouette ? flat : 'rgba(58, 36, 28, 0.65)';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(12, bodyY - 18);
  ctx.quadraticCurveTo(headX - 8, bodyY - 42, headX - 3, headY + 12);
  ctx.lineTo(headX + 11, headY + 14);
  ctx.quadraticCurveTo(headX + 12, bodyY - 34, 27, bodyY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = silhouette ? flat : COLORS.cream;
  ctx.strokeStyle = silhouette ? flat : 'rgba(58, 36, 28, 0.68)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(headX, headY, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!silhouette) {
    ctx.fillStyle = 'rgba(232, 161, 58, 0.28)';
    ctx.beginPath();
    ctx.arc(headX - 4, headY - 5, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  const beakX = headX + 15;
  ctx.fillStyle = silhouette ? flat : '#e08a2c';
  ctx.strokeStyle = silhouette ? flat : '#9c4f1c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(beakX - 4, headY - 5);
  ctx.lineTo(beakX + 14, headY + 1);
  ctx.lineTo(beakX - 3, headY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!silhouette) {
    const wattleBob = Math.sin(time * 7.2) * 1.6;
    ctx.fillStyle = COLORS.red;
    ctx.strokeStyle = '#9b2c22';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(headX + 7, headY + 17 + wattleBob, 5.8, 9.2, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c33a2b';
    ctx.beginPath();
    ctx.ellipse(headX + 14, headY + 11 + wattleBob * 0.6, 3.6, 7.4, 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(155, 44, 34, 0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = COLORS.charcoal;
    ctx.beginPath();
    ctx.arc(headX + 5, headY - 5, 3.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.white;
    ctx.beginPath();
    ctx.arc(headX + 6.4, headY - 6.4, 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  if (stumbling) {
    ctx.fillStyle = COLORS.gold;
    for (let index = 0; index < 3; index += 1) {
      const angle = time * 7 + index * 2.1;
      const starX = headX + Math.cos(angle) * 26;
      const starY = headY - 24 + Math.sin(angle) * 9;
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
  ctx.globalAlpha = 0.18 * squash;
  const gradient = ctx.createRadialGradient(screenX, FIELD.groundY + 4, 2, screenX, FIELD.groundY + 4, radiusX);
  gradient.addColorStop(0, 'rgba(36, 26, 28, 0.9)');
  gradient.addColorStop(0.62, 'rgba(36, 26, 28, 0.5)');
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
