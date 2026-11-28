/* A fixed 220-object particle pool: feathers, dust, steam, sparks, trails and impact shake. */
import { EFFECTS, PALETTE as P, VIEW } from './config.js';
import { createRandom, between } from './random.js';
import { oval, inkLine, drawText } from './lighting.js';
export function createEffects(seed) {
  return { rng: createRandom(seed ^ 0xEEFF), cursor: 0, particles: Array.from({ length: EFFECTS.cap }, () => ({ life: 0 })), shake: 0, flash: 0, slow: 0, dustClock: 0, messages: [] };
}
export function emitParticles(effects, type, x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    const p = effects.particles[effects.cursor++ % EFFECTS.cap], rng = effects.rng;
    p.type = type; p.x = x; p.y = y; p.life = p.maxLife = between(rng, .45, type === 'steam' ? 2 : 1.1);
    p.vx = between(rng, type === 'dust' ? -130 : -240, type === 'dust' ? -30 : 180);
    p.vy = between(rng, type === 'steam' ? -100 : -210, -30);
    p.size = between(rng, type === 'dust' ? 9 : 3, type === 'dust' ? 25 : 12);
    p.rotation = between(rng, -3, 3); p.spin = between(rng, -5, 5); p.color = type === 'feather' ? (rng() > .5 ? P.butter : P.cream) : type === 'spark' ? '#FFDB87' : '#D9BA89';
  }
}
export function addFloatingMessage(effects, text, x, y, color = P.butter, size = 27) { effects.messages.push({ text, x, y, life: 1.65, color, size }); }
export function impactFeedback(effects) { effects.shake = .3; effects.flash = .12; }
export function updateEffects(effects, dt, turkey, camera, speed) {
  effects.shake = Math.max(0, effects.shake - dt); effects.flash = Math.max(0, effects.flash - dt); effects.slow = Math.max(0, effects.slow - dt);
  effects.dustClock -= dt;
  if (turkey.grounded && effects.dustClock <= 0 && !turkey.hidden) { emitParticles(effects, 'dust', camera + turkey.x - 40, VIEW.ground - 4, 2); effects.dustClock = EFFECTS.dustInterval; }
  for (const p of effects.particles) {
    if (p.life <= 0) continue;
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rotation += p.spin * dt;
    if (p.type !== 'steam') p.vy += (p.type === 'feather' ? 220 : 340) * dt;
    else p.x += Math.sin(p.life * 4) * 12 * dt;
  }
  for (const message of effects.messages) { message.life -= dt; message.y -= dt * 25; message.x -= speed * dt * .25; }
  for (let i = effects.messages.length - 1; i >= 0; i--) if (effects.messages[i].life <= 0) effects.messages.splice(i, 1);
}
export function drawEffects(ctx, effects, camera, layer = 'front') {
  for (const p of effects.particles) {
    if (p.life <= 0 || (layer === 'back') !== (p.type === 'dust' || p.type === 'steam')) continue;
    const x = p.x - camera;
    if (x < -50 || x > VIEW.width + 50 || p.y > 740 || p.y < -50) continue;
    ctx.save(); ctx.globalAlpha = Math.min(1, p.life / p.maxLife) * (p.type === 'dust' ? .35 : .85); ctx.translate(x, p.y); ctx.rotate(p.rotation);
    if (p.type === 'feather') { oval(ctx, 0, 0, p.size * .42, p.size * 1.4, p.color, '#AE7F4D', .3, '#915B36', .8); inkLine(ctx, `M0 ${p.size} L0 ${-p.size}`, P.cream, 1); }
    else if (p.type === 'spark') { inkLine(ctx, `M0 0 L${-p.vx * .04} ${-p.vy * .04}`, '#FFE19B', 2); }
    else oval(ctx, 0, 0, p.size, p.size * .65, p.type === 'steam' ? '#EEE3D2' : '#ECD2A4', p.color, 0, p.color, 0);
    ctx.restore();
  }
  if (layer === 'front') for (const message of effects.messages) {
    ctx.save(); ctx.globalAlpha = Math.min(1, message.life * 2); drawText(ctx, message.text, message.x - camera, message.y, message.size, message.color, { align: 'center', serif: true, spacing: 1 }); ctx.restore();
  }
}
