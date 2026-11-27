import { COLORS, FIELD } from './config.js';
import { drawTurkey } from './turkey.js';

const MAX_DRAWN = 160;

function drawFeather(ctx, particle, life) {
  const size = particle.size;
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.rot);
  ctx.globalAlpha *= life;
  const gradient = ctx.createLinearGradient(-size, 0, size, 0);
  gradient.addColorStop(0, particle.colour);
  gradient.addColorStop(0.55, '#f7ecd0');
  gradient.addColorStop(1, '#8f2f26');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(-size * 0.3, -size * 0.48, size, -size * 0.12);
  ctx.quadraticCurveTo(size * 1.05, 0, size, size * 0.12);
  ctx.quadraticCurveTo(-size * 0.3, size * 0.48, -size, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(58, 36, 28, 0.35)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247, 236, 208, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-size * 0.85, 0);
  ctx.lineTo(size * 0.8, 0);
  ctx.stroke();
  ctx.fillStyle = '#5e1d17';
  ctx.beginPath();
  ctx.ellipse(size * 0.9, 0, size * 0.16, size * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDust(ctx, particle, life) {
  const alpha = life * 0.42;
  const radius = particle.size * (1.2 - life * 0.35);
  const gradient = ctx.createRadialGradient(particle.x, particle.y, 1, particle.x, particle.y, radius);
  gradient.addColorStop(0, `rgba(255, 205, 145, ${alpha})`);
  gradient.addColorStop(0.55, `rgba(240, 204, 125, ${alpha * 0.45})`);
  gradient.addColorStop(1, 'rgba(240, 204, 125, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpark(ctx, particle, life) {
  const alpha = life * 0.9;
  const radius = particle.size * (1.2 - life * 0.3);
  const gradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, radius * 3);
  gradient.addColorStop(0, `rgba(255, 246, 226, ${alpha})`);
  gradient.addColorStop(0.35, `rgba(255, 207, 92, ${alpha * 0.7})`);
  gradient.addColorStop(1, 'rgba(255, 138, 61, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(particle.x, particle.y, radius * 3, 0, Math.PI * 2);
  ctx.fill();
  if (particle.colour === '#ffcf5c' || particle.colour === '#f0cc7d') {
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rot);
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath();
    ctx.ellipse(0, 0, particle.size * 0.7, particle.size * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawImpactStar(ctx, state, cameraX) {
  if (state.turkeyFlash <= 0) return;
  const turkey = state.turkey;
  const x = turkey.x - cameraX;
  const y = turkey.y - turkey.height * 0.82;
  const life = Math.min(1, state.turkeyFlash / (4 / 60));
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = life;
  ctx.fillStyle = COLORS.gold;
  for (let index = 0; index < 7; index += 1) {
    const angle = (index / 7) * Math.PI * 2 + state.turkeyFlash * 5;
    const inner = 9;
    const outer = 22 + (index % 2) * 7;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle - 0.12) * inner, Math.sin(angle - 0.12) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.lineTo(Math.cos(angle + 0.12) * inner, Math.sin(angle + 0.12) * inner);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = COLORS.cream;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSpeedLines(ctx, turkey, cameraX) {
  if (turkey.dashTime <= 0) return;
  const sx = turkey.x - cameraX;
  ctx.save();
  for (let index = 0; index < 7; index += 1) {
    const y = turkey.y - 26 - index * 14;
    const length = 50 + (index % 3) * 26;
    const gradient = ctx.createLinearGradient(sx - 50, y, sx - 50 - length, y);
    gradient.addColorStop(0, 'rgba(255, 207, 92, 0.32)');
    gradient.addColorStop(1, 'rgba(255, 138, 61, 0)');
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 4 - (index % 3);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - 50, y);
    ctx.lineTo(sx - 50 - length, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDashTrail(ctx, turkey, cameraX) {
  if (turkey.trail.length === 0) return;
  for (let index = 0; index < turkey.trail.length; index += 1) {
    const ghost = turkey.trail[index];
    const alpha = (index / turkey.trail.length) * 0.2;
    const fake = {
      ...turkey,
      x: ghost.x,
      y: ghost.y,
      duckTime: ghost.duckTime,
      onGround: ghost.onGround,
      stumbleTime: 0,
    };
    drawTurkey(ctx, fake, ghost.x - cameraX, turkey.animTime, {
      alpha,
      silhouette: true,
      silhouetteColour: '#ffcf5c',
    });
  }
}

export function drawEffects(ctx, state, cameraX) {
  const particles = state.particles;
  const start = Math.max(0, particles.length - MAX_DRAWN);
  for (let index = start; index < particles.length; index += 1) {
    const particle = particles[index];
    const sx = particle.x - cameraX;
    if (sx < -80 || sx > FIELD.width + 80) continue;
    const life = Math.max(0, Math.min(1, particle.life / particle.maxLife));
    ctx.save();
    ctx.globalAlpha = life;
    if (particle.kind === 'feather') drawFeather(ctx, { ...particle, x: sx }, life);
    else if (particle.kind === 'dust') drawDust(ctx, { ...particle, x: sx }, life);
    else drawSpark(ctx, { ...particle, x: sx }, life);
    ctx.restore();
  }
  drawSpeedLines(ctx, state.turkey, cameraX);
  drawImpactStar(ctx, state, cameraX);
}
