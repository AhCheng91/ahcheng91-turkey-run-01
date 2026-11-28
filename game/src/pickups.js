/* Corn and wishbones to collect, and bouncing corn decoys that fool the farmer. */
import { VIEW, RUN, PALETTE as P } from './config.js';
import { oval, paperPath, inkLine, drawGlow } from './lighting.js';
export function drawCorn(ctx, x, y, scale = 1, tilt = -.35) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(scale, scale);
  oval(ctx, 0, -3, 13, 30, '#FFE58E', '#D79B37', .08, '#9C6C31', 1.5);
  for (let row = 0; row < 7; row++) for (let col = 0; col < 3; col++) oval(ctx, -7 + col * 7, -24 + row * 7, 3.2, 3.2, '#FFEAA0', '#E4AB48', 0, '#C68D37', .6);
  paperPath(ctx, 'M-3 31 Q-35 9-20-16 Q-15 6-3 12 Q-4-4 16-13 Q24 16-3 31Z', '#A8AD61', '#587645', '#4D6337', 1.7, -20, 32);
  inkLine(ctx, 'M-3 26 Q-16 13-20-5 M-2 26 Q12 9 14-5', '#D5CD7D', 1.3); ctx.restore();
}
export function drawWishbone(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  paperPath(ctx, 'M-5 25 L-5 6 Q-26-2-26-24 Q-24-33-17-29 Q-19-8 0-2 Q17-9 18-29 Q26-34 27-25 Q29-4 5 6 L5 25 Q0 31-5 25Z', '#FFF5D7', '#D7BD91', '#947C59', 2, -30, 30);
  inkLine(ctx, 'M-21-24 Q-22-7-4 0', '#FFFFFF', 2); ctx.restore();
}
export function drawPickup(ctx, pickup, camera, time) {
  if (pickup.collected) return;
  const x = pickup.x - camera, y = VIEW.ground + pickup.y + Math.sin(time * 3 + pickup.phase) * 5;
  if (x < -60 || x > 1340) return;
  drawGlow(ctx, x, y, 42, pickup.type === 'corn' ? '255,206,102' : '234,239,206', .18);
  if (pickup.type === 'corn') drawCorn(ctx, x, y, .8, -.3 + Math.sin(time * 2 + pickup.phase) * .1);
  else drawWishbone(ctx, x, y, .65);
  ctx.save(); ctx.globalAlpha = .6; inkLine(ctx, `M${x + 23} ${y - 18} l0 8 M${x + 19} ${y - 14} l8 0`, '#FFE1A3', 1.5); ctx.restore();
}
export function collectPickup(pickup, game) {
  pickup.collected = true;
  if (pickup.type === 'corn') { game.corn++; game.ammo = Math.min(RUN.maxAmmo, game.ammo + 1); game.score += RUN.cornScore; }
  else game.feathers = Math.min(RUN.maxFeathers, game.feathers + 1);
}
export function throwCornDecoy(game) {
  if (game.ammo <= 0) return false;
  game.ammo--; game.decoys.push({ x: game.camera + game.turkey.x + 10, y: -110, vx: game.speed + 280, vy: -350, life: 3, landed: false });
  return true;
}
export function updateDecoys(decoys, dt) {
  for (const decoy of decoys) {
    decoy.life -= dt;
    if (!decoy.landed) { decoy.x += decoy.vx * dt; decoy.vy += 1250 * dt; decoy.y += decoy.vy * dt; if (decoy.y >= -12) { decoy.y = -12; decoy.landed = true; } }
  }
  for (let i = decoys.length - 1; i >= 0; i--) if (decoys[i].life <= 0) decoys.splice(i, 1);
}
export function drawDecoys(ctx, decoys, camera, time) {
  for (const decoy of decoys) {
    const x = decoy.x - camera;
    if (x < -80 || x > 1360) continue;
    drawGlow(ctx, x, VIEW.ground + decoy.y, 48, '255,202,92', .25);
    drawCorn(ctx, x, VIEW.ground + decoy.y, .85, decoy.landed ? .7 : time * 12);
  }
}
