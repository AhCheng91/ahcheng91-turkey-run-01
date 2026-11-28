/* Shared paper-cut brushes, warm glows, grounded shadows, and a cached film-grain finish. */
import { VIEW, PALETTE as P, FONT, EFFECTS } from './config.js';
import { createRandom } from './random.js';
const paths = new Map();
// Only the live scenery-to-foreground pass receives material lighting. Cached sets,
// the HUD and screen artwork retain their own brushes and colours.
const sceneLights = new WeakMap();
const materialColors = new Map();
export function beginSceneLighting(ctx, stage, ovenX = 1045) {
  sceneLights.set(ctx, { stage, ovenX, lantern: null });
}
export function endSceneLighting(ctx) { sceneLights.delete(ctx); }
export function mixColor(color, target, amount) {
  if (!/^#[\da-f]{6}$/i.test(color)) return color;
  const a = parseInt(color.slice(1), 16), b = parseInt(target.slice(1), 16);
  const channel = shift => Math.round(((a >> shift) & 255) * (1 - amount) + ((b >> shift) & 255) * amount).toString(16).padStart(2, '0');
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}
function materialColor(ctx, color, lower = false) {
  const light = sceneLights.get(ctx);
  if (!light || light.stage === 0 || !/^#[\da-f]{6}$/i.test(color)) return color;
  const transform = ctx.getTransform(), x = transform.e, y = transform.f - 90;
  const source = light.stage === 1 ? light.lantern : { x: light.ovenX, y: 500 };
  const reach = light.stage === 1 ? 420 : 570;
  const warmth = source ? Math.max(0, 1 - Math.hypot(x - source.x, (y - source.y) * .7) / reach) : 0;
  const amount = Math.round((light.stage === 1 ? .42 - warmth * .24 : .25 - warmth * .19) * 20) / 20;
  const tint = light.stage === 1 ? '#162D4D' : '#251C2A';
  const key = `${color}:${tint}:${amount}:${lower}`;
  if (!materialColors.has(key)) materialColors.set(key, mixColor(color, tint, Math.min(.65, amount + (lower ? .1 : 0))));
  return materialColors.get(key);
}
const shadowStamps = new Map();
function shadowStamp(width, stage) {
  width = Math.round(width);
  const key = `${width}:${stage === 1 ? 1 : 0}`;
  if (shadowStamps.has(key)) return shadowStamps.get(key);
  const length = width * 2.2, depth = Math.min(43, width * .24), rgb = stage === 1 ? P.night.shadow : P.dusk.shadow;
  const canvas = document.createElement('canvas'), x = Math.ceil(length * 1.08 + 12), y = Math.ceil(depth * .24 + 12);
  canvas.width = Math.ceil(x + width * .65 + 12); canvas.height = Math.ceil(y + depth * 1.65 + 12);
  const ctx = canvas.getContext('2d');
  ctx.translate(x, y);
  ctx.filter = 'blur(4px)';
  const shade = ctx.createLinearGradient(-length, depth, width * .35, 0);
  shade.addColorStop(0, `rgba(${rgb},.03)`); shade.addColorStop(.2, `rgba(${rgb},.32)`); shade.addColorStop(.7, `rgba(${rgb},.4)`); shade.addColorStop(1, `rgba(${rgb},.4)`);
  ctx.fillStyle = shade; ctx.beginPath();
  ctx.moveTo(width * .45, 0); ctx.quadraticCurveTo(0, -depth * .24, -width * .5, 0);
  ctx.lineTo(-length, depth * .9); ctx.quadraticCurveTo(-length * 1.08, depth * 1.3, -length * .86, depth * 1.55);
  ctx.lineTo(width * .28, depth * .3); ctx.quadraticCurveTo(width * .6, depth * .2, width * .45, 0); ctx.fill();
  ctx.filter = 'none';
  const contact = ctx.createRadialGradient(0, 1, 0, 0, 1, width * .52);
  contact.addColorStop(0, `rgba(${rgb},.4)`); contact.addColorStop(1, `rgba(${rgb},0)`);
  ctx.scale(1, .15); ctx.fillStyle = contact; ctx.fillRect(-width, -width, width * 2, width * 2);
  const stamp = { canvas, x, y };
  if (shadowStamps.size >= 48) shadowStamps.delete(shadowStamps.keys().next().value);
  shadowStamps.set(key, stamp); return stamp;
}
export function drawCastShadow(ctx, x, y, width, stage = 0, altitude = 0) {
  const stamp = shadowStamp(width, stage);
  ctx.save(); ctx.globalAlpha *= Math.max(.45, 1 - Math.abs(altitude) / 600);
  ctx.drawImage(stamp.canvas, x - stamp.x, y + 2 - stamp.y); ctx.restore();
}
// Asset outline segments stay here with the light pass, leaving actor geometry intact.
const rimEdges = new Map([
  ['M0 8 C-16-18-32-76-23-118 Q-10-157 10-144 C36-125 28-64 0 8Z', 'M-23-118 Q-10-157 10-144 Q20-137 24-123'],
  ['M-42-145 Q-1-164 39-131 Q65-101 45-56 Q10-28-43-43 Q-77-63-72-100 Q-63-126-42-145Z', 'M-42-145 Q-1-164 39-131'],
  ['M-28-273 L-21-309 Q7-326 35-306 L48-274Z', 'M-21-309 Q7-326 35-306'],
  ['M-35-214 Q7-235 39-198 L52-126 Q8-93-56-126 L-64-173Z', 'M-35-214 Q7-235 39-198'],
  ['M-62-80 L43-88 L62-73 L-44-65Z', 'M-62-80 L43-88 L62-73'],
]);
function finishRim(ctx, data) {
  const light = sceneLights.get(ctx), edge = rimEdges.get(data);
  if (!light || !edge) return;
  ctx.save(); ctx.globalAlpha *= light.stage === 1 ? .78 : .95;
  ctx.strokeStyle = P.dusk.rim; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = '#FFC46A'; ctx.shadowBlur = 5; ctx.stroke(cachedPath(edge)); ctx.restore();
}
function cachedPath(data) {
  let path = paths.get(data);
  if (!path) { if (paths.size >= EFFECTS.pathCache) paths.delete(paths.keys().next().value); path = new Path2D(data); paths.set(data, path); }
  return path;
}
export function paperPath(ctx, data, light, dark = light, line = P.ink, width = 2, top = -220, bottom = 0) {
  const scene = sceneLights.get(ctx);
  if (scene && (data.startsWith('M-62-80 L43-88 L62-73 L65-5') || data.startsWith('M-49-105 L-39-117') || data.startsWith('M-51-89 L48-89'))) drawCastShadow(ctx, 0, 0, data.startsWith('M-62') ? 132 : data.startsWith('M-51') ? 104 : 122, scene.stage);
  const path = cachedPath(data);
  const gradient = ctx.createLinearGradient(35, top, -35, bottom);
  gradient.addColorStop(0, materialColor(ctx, light)); gradient.addColorStop(1, materialColor(ctx, dark, true));
  ctx.fillStyle = gradient; ctx.fill(path);
  if (width) { ctx.strokeStyle = line; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.stroke(path); }
  finishRim(ctx, data);
}
export function oval(ctx, x, y, rx, ry, light, dark = light, rotation = 0, line = P.ink, width = 2) {
  const scene = sceneLights.get(ctx);
  if (scene && ((rx === 42 && ry === 34) || (rx === 41 && ry === 27) || (rx === 50 && ry === 31))) {
    // Pumpkin coordinates are rotated about their centre; project its foot back to the ground.
    const m = ctx.getTransform(), point = m.transformPoint({ x, y });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawCastShadow(ctx, point.x, rx === 42 ? point.y + 32 * Math.hypot(m.a, m.b) : point.y + (rx === 41 ? 32 : 43) * Math.hypot(m.a, m.b), rx * 2 * Math.hypot(m.a, m.b), scene.stage); ctx.restore();
  }
  const gradient = ctx.createLinearGradient(x + rx * 0.5, y - ry, x - rx, y + ry);
  gradient.addColorStop(0, materialColor(ctx, light)); gradient.addColorStop(1, materialColor(ctx, dark, true));
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = gradient; ctx.fill();
  if (width) { ctx.strokeStyle = line; ctx.lineWidth = width; ctx.stroke(); }
  if (scene && rx === 33 && ry === 31 && light === '#B6CCC0') {
    ctx.save(); ctx.strokeStyle = P.dusk.rim; ctx.lineWidth = 4; ctx.shadowColor = '#FFC46A'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke(); ctx.restore();
  }
}
export function inkLine(ctx, data, color = P.cream, width = 2) {
  const path = cachedPath(data);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path);
}
export function roundRect(ctx, x, y, w, h, r, light, dark = light, border = '#85603C', width = 1.5) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  gradient.addColorStop(0, light); gradient.addColorStop(1, dark);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = gradient; ctx.fill();
  if (width) { ctx.strokeStyle = border; ctx.lineWidth = width; ctx.stroke(); }
}
export function drawText(ctx, text, x, y, size = 22, color = P.cream, options = {}) {
  ctx.save(); ctx.font = `${options.italic ? 'italic ' : ''}${options.weight ?? 700} ${size}px ${options.serif ? FONT.display : FONT.hud}`;
  ctx.textAlign = options.align ?? 'left'; ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = `${options.spacing ?? 0}px`;
  const outline = options.outline ?? 3;
  ctx.lineJoin = 'round'; if (outline > 0) ctx.lineWidth = outline; ctx.strokeStyle = options.stroke ?? '#382330';
  ctx.shadowColor = 'rgba(20,14,22,.45)'; ctx.shadowBlur = options.shadow ?? 4; ctx.shadowOffsetY = 2;
  if (outline > 0) ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.restore();
}
export function drawGlow(ctx, x, y, radius, color = '255,178,74', strength = 0.4, additive = false) {
  const scene = sceneLights.get(ctx);
  if (scene && radius === 115 && color === '255,182,78') {
    const m = ctx.getTransform(), source = m.transformPoint({ x, y }); scene.lantern = source;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(source.x + 32, VIEW.ground); ctx.scale(1, .3);
    drawGlow(ctx, 0, 0, scene.stage === 1 ? 260 : 150, '255,164,65', scene.stage === 1 ? .34 : .12); ctx.restore();
  }
  ctx.save(); ctx.globalCompositeOperation = scene || additive ? 'lighter' : 'screen';
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(${color},${strength})`); gradient.addColorStop(0.38, `rgba(${color},${strength * .35})`); gradient.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = gradient; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2); ctx.restore();
}
export function drawContactShadow(ctx, x, y, size = 90, altitude = 0) {
  const scene = sceneLights.get(ctx);
  if (scene) { drawCastShadow(ctx, x, y, size * 1.65, scene.stage, altitude); return; }
  ctx.save(); ctx.translate(x - 12, y + 5); ctx.scale(1, .2);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
  gradient.addColorStop(0, `rgba(40,24,28,${.42 - Math.min(.2, Math.abs(altitude) / 1000)})`); gradient.addColorStop(1, 'rgba(40,24,28,0)');
  ctx.fillStyle = gradient; ctx.fillRect(-size, -size, size * 2, size * 2); ctx.restore();
}
export function createLighting(seed) {
  const finish = document.createElement('canvas'); finish.width = VIEW.width; finish.height = VIEW.height;
  const ctx = finish.getContext('2d');
  const vignette = ctx.createRadialGradient(640, 360, 190, 640, 360, Math.hypot(640, 360));
  vignette.addColorStop(0, 'rgba(15,12,23,0)'); vignette.addColorStop(.55, 'rgba(15,12,23,.07)'); vignette.addColorStop(1, 'rgba(15,12,23,.25)');
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const grain = document.createElement('canvas'); grain.width = 256; grain.height = 256;
  const grainCtx = grain.getContext('2d'), image = grainCtx.createImageData(256, 256), rng = createRandom(seed ^ 0xCAFE);
  for (let i = 0; i < image.data.length; i += 4) { const n = Math.floor(rng() * 255); image.data[i] = n; image.data[i + 1] = n; image.data[i + 2] = n; image.data[i + 3] = 255; }
  grainCtx.putImageData(image, 0, 0);
  return { finish, grain };
}
export function drawLighting(ctx, lighting) {
  ctx.drawImage(lighting.finish, 0, 0);
  ctx.save(); ctx.globalAlpha = EFFECTS.grainAlpha; ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = ctx.createPattern(lighting.grain, 'repeat'); ctx.fillRect(0, 0, VIEW.width, VIEW.height); ctx.restore();
}
