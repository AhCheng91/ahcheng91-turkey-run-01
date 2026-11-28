/* Gravity, honest compact hit boxes, coyote time, and continuous collision detection. */
import { VIEW, MOTION, HAZARD } from './config.js';
export function integrateTurkey(turkey, dt, holdingJump) {
  turkey.previousY = turkey.y;
  turkey.coyote = turkey.grounded ? MOTION.coyoteTime : Math.max(0, turkey.coyote - dt);
  const floating = holdingJump && turkey.vy < 0 && turkey.jumpHold < MOTION.holdDuration;
  turkey.jumpHold += dt;
  turkey.vy += MOTION.gravity * (floating ? MOTION.holdGravity : 1) * dt;
  turkey.y += turkey.vy * dt;
  turkey.grounded = turkey.y >= 0;
  if (turkey.grounded) { turkey.y = 0; turkey.vy = 0; turkey.flaps = 1; }
}
export function turkeyHitBox(turkey, previous = false) {
  const y = VIEW.ground + (previous ? turkey.previousY : turkey.y);
  const low = turkey.state === 'slide' || turkey.state === 'hidden';
  return { x: turkey.x - 38, y: y - (low ? 58 : 162), w: low ? 116 : 86, h: low ? 49 : 148 };
}
export function hazardHitBox(hazard, x, time) {
  const spec = HAZARD[hazard.type];
  const bob = hazard.type === 'pumpkin' ? Math.abs(Math.sin(time * 5 + hazard.phase)) * 7 : 0;
  return { x: x - spec.w / 2 + 8, y: VIEW.ground + (spec.y ?? -spec.h) - bob + 7, w: spec.w - 16, h: spec.h - 10 };
}
export const intersects = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export function sweptCollision(previous, current, obstacle, obstacleDX = 0) {
  if (intersects(current, obstacle)) return true;
  const dx = current.x - previous.x - obstacleDX, dy = current.y - previous.y;
  const expanded = { x: obstacle.x - previous.w, y: obstacle.y - previous.h, w: obstacle.w + previous.w, h: obstacle.h + previous.h };
  const sx = previous.x - obstacleDX, sy = previous.y;
  let entry = 0, exit = 1;
  for (const [p, d, lo, hi] of [[sx, dx, expanded.x, expanded.x + expanded.w], [sy, dy, expanded.y, expanded.y + expanded.h]]) {
    if (Math.abs(d) < 0.00001) { if (p < lo || p > hi) return false; continue; }
    const a = (lo - p) / d, b = (hi - p) / d;
    entry = Math.max(entry, Math.min(a, b)); exit = Math.min(exit, Math.max(a, b));
  }
  return entry <= exit && entry >= 0 && entry <= 1;
}
export function distanceBetweenBoxes(a, b) {
  return Math.hypot(Math.max(0, a.x - b.x - b.w, b.x - a.x - a.w), Math.max(0, a.y - b.y - b.h, b.y - a.y - a.h));
}
