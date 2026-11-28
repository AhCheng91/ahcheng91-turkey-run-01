/* Exact reproducible photo moments, using the same characters, HUD, hazards and game renderer. */
import { VIEW, SHOT_NAMES } from './config.js';
import { createHazard } from './course.js';
import { emitParticles } from './effects.js';
import { createScenery, drawScenery, drawForeground } from './scenery.js';
import { drawFarmer, readFarmerX } from './farmer.js';
import { drawHayBale, drawPumpkin, drawCarvingKnife, drawFlameJet, drawHazard } from './hazards.js';
import { drawCorn, drawPickup, drawDecoys } from './pickups.js';
import { drawEffects } from './effects.js';
import { paperPath, oval, inkLine, drawGlow, drawContactShadow, drawCastShadow, endSceneLighting } from './lighting.js';
export function readShotName(search = location.search) {
  const name = new URLSearchParams(search).get('shot'); return SHOT_NAMES.includes(name) ? name : null;
}
export function stageShot(game, name) {
  game.shot = name; game.time = 24.36; game.elapsed = 103; game.sceneCamera = 0; game.stagePlaque = 0;
  game.mode = ['cover', 'title'].includes(name) ? 'title' : name === 'escaped' || name === 'caught' ? name : 'playing';
  game.score = 11250; game.best = 12840; game.corn = 23; game.ammo = 3; game.feathers = 1;
  game.distance = 1868; game.stage = 2; game.camera = game.distance * 25; game.speed = 532;
  game.farmer.gap = 4; game.farmer.state = 'ALMOST'; game.farmerX = 243; game.farmerScale = .9;
  game.combo = 3; game.comboTime = 3.1; game.bestCombo = 5; game.closeShave = 0;
  game.turkey.x = 590; game.turkey.y = 0; game.turkey.state = 'slide'; game.turkey.grounded = true;
  const hazard = (type, x, phase = 0, angle) => { const h = createHazard(type, game.camera + x, phase); if (angle !== undefined) h.angle = angle; return h; };
  const corn = (x, y) => ({ type: 'corn', x: game.camera + x, y, collected: false, phase: x * .01 });
  game.course.hazards = [hazard('flame', 412, 1), hazard('knife', 612, 0, -.22), hazard('knife', 774, 1, .24), hazard('steam', 873, 2), hazard('pin', 1129, 3)];
  game.course.pickups = [corn(935, -191), corn(1000, -230), corn(1070, -211)];
  if (name === 'cover' || name === 'title') {
    game.turkey.x = 430; game.turkey.state = 'flap'; game.turkey.y = 0; game.turkey.grounded = true;
    game.farmerX = 1000; game.farmerScale = 1.08; game.feathers = 3;
    game.course.hazards = [hazard('knife', 830, 1, -.23)];
    game.course.pickups = [];
  }
  if (name === 'farmyard') {
    game.stage = 0; game.distance = 212; game.camera = 5300; game.score = 3840; game.best = 6120;
    game.corn = 12; game.ammo = 3; game.feathers = 2; game.elapsed = 16;
    game.farmer.gap = 9; game.farmer.state = 'CHASE'; game.farmerX = 233;
    game.farmerX = 215;
    game.turkey.x = 455; game.turkey.y = -95; game.turkey.state = 'jump'; game.turkey.grounded = false;
    game.course.hazards = [hazard('hay', 475), hazard('goose', 800), hazard('pumpkin', 985, 1)];
    game.course.pickups = [corn(620, -11), corn(668, -24)];
    game.combo = 1;
  }
  if (name === 'kitchen') {
    game.turkey.x = 500; game.turkey.state = 'slide';
    game.farmerX = 245;
    game.course.hazards = [hazard('flame', 330, 1), hazard('knife', 700, 0, -.12), hazard('knife', 860, 1, .1), hazard('steam', 770, 2)];
    game.course.pickups = [];
  }
  if (name === 'orchard') {
    game.stage = 1; game.distance = 1043; game.camera = 26075; game.score = 7890; game.best = 12840;
    game.corn = 19; game.feathers = 2; game.farmer.gap = 6; game.farmer.state = 'CHASE';
    game.turkey.x = 595; game.turkey.state = 'slide'; game.turkey.y = 0;
    game.course.hazards = [hazard('pumpkin', 390), hazard('branch', 610), hazard('pitchfork', 785), hazard('dog', 1000), hazard('crate', 1210)];
    game.course.pickups = [corn(738, -70), corn(833, -60), corn(930, -65)];
  }
  if (name === 'escaped') {
    game.stage = 2; game.distance = 2100; game.score = 12840; game.best = 12840; game.corn = 34; game.elapsed = 118; game.bestCombo = 5; game.grade = 'S';
  }
  if (name === 'caught') { game.score = 11250; game.distance = 1868; game.elapsed = 103; game.corn = 23; game.feathers = 0; }
  game.turkey.previousY = game.turkey.y;
  for (const x of [130, 180, 238, 310]) emitParticles(game.effects, 'dust', game.camera + x, 589, 7);
  if (game.stage === 2) { emitParticles(game.effects, 'spark', game.camera + 450, 509, 11); emitParticles(game.effects, 'steam', game.camera + 890, 466, 8); }
  if (name === 'farmyard') emitParticles(game.effects, 'feather', game.camera + 445, 365, 6);
  // Advance only the particle pool once to give the staged dust and sparks natural separation.
  for (const p of game.effects.particles) if (p.life > 0) { const step = .1 + (p.size % 5) * .025; p.x += p.vx * step; p.y += p.vy * step; p.rotation += p.spin * step; }
  return game;
}

/* Presentation lives here so frozen photographs and live play share the same bird.
   The final canvas pass is called by HUD/screens; no simulation or collision code is replaced. */
const sets = new Map();
function sceneSet(game, poster = false) {
  const key = `${game.seed}:${poster}`;
  if (!sets.has(key)) sets.set(key, createScenery(game.seed, poster));
  return sets.get(key);
}
function blade(ctx, front) {
  const shape = new Path2D('M-17 8 Q-28-38-28-112 C-30-160 30-160 28-112 Q28-38 17 8Z');
  ctx.fillStyle = front ? '#D8A05E' : '#A96B34'; ctx.fill(shape);
  ctx.save(); ctx.clip(shape);
  paperPath(ctx, 'M-15 8 Q-23-36-20-73 Q0-85 20-73 Q23-36 15 8Z', '#F3DFB8', '#DDC18E', '#F3DFB8', 0, -80, 8);
  ctx.fillStyle = '#B5763C'; ctx.fillRect(-34, -112.5, 68, 22.5);
  ctx.fillStyle = '#6B3A22'; ctx.fillRect(-34, -153, 68, 13);
  inkLine(ctx, 'M0 0 Q-2-37 0-82', '#F3DFB8', 1);
  ctx.restore();
}
function solidFan(ctx, flat = false) {
  ctx.save(); ctx.translate(flat ? -55 : -46, flat ? 5 : 20);
  if (flat) { ctx.rotate(-.05); ctx.scale(1.12, .28); }
  // A joined underpainting closes every seam; the overlapping tips make the scalloped rim.
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.arc(0, 0, 137, -175 * Math.PI / 180, -25 * Math.PI / 180); ctx.closePath();
  ctx.fillStyle = '#A96B34'; ctx.fill(); ctx.strokeStyle = '#6B3A22'; ctx.lineWidth = 3; ctx.stroke();
  for (const row of [[0, 2, 4, 6, 8], [1, 3, 5, 7]]) for (const i of row) {
    ctx.save(); ctx.rotate((-85 + i * 18.75) * Math.PI / 180); blade(ctx, i % 2 === 1); ctx.restore();
  }
  ctx.restore();
}
function birdLeg(ctx, hipX, pose, far, stride) {
  const dark = '#6B3A22', gold = far ? '#B87939' : '#E6A652';
  let kneeX = hipX + (far ? -14 : 10), kneeY = 90, ankleX = hipX + stride * (far ? -20 : 20), ankleY = 130;
  if (pose === 'jump' || pose === 'flap') { kneeX = hipX + 18; kneeY = 49; ankleX = hipX + 6; ankleY = 57; }
  if (pose === 'slide' || pose === 'hidden') { kneeX = hipX + (far ? -15 : 31); kneeY = 27; ankleX = hipX + (far ? -31 : 88); ankleY = 29; }
  const d = `M${hipX} 46 L${kneeX} ${kneeY} L${ankleX} ${ankleY} l25 1 m-17 0 l12 6 m-16-6 l9 9`;
  inkLine(ctx, d, dark, 9); inkLine(ctx, d, gold, 5);
}
let freedomBird;
export function drawComposedTurkey(ctx, turkey, time, options = {}) {
  const pose = options.pose ?? turkey.state, low = pose === 'slide' || pose === 'hidden';
  const x = options.x ?? turkey.x, y = options.y ?? VIEW.ground + turkey.y - (low ? 52 : 132), scale = options.scale ?? 1;
  if (options.silhouette) {
    if (!freedomBird) {
      freedomBird = document.createElement('canvas'); freedomBird.width = 440; freedomBird.height = 360;
      const mask = freedomBird.getContext('2d');
      drawComposedTurkey(mask, turkey, 0, { x: 235, y: 175, scale: 1, pose: 'run' });
      mask.globalCompositeOperation = 'source-in'; mask.fillStyle = '#293F3C'; mask.fillRect(0, 0, 440, 360);
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.shadowColor = '#FFE8AA'; ctx.shadowBlur = 14;
    ctx.filter = 'drop-shadow(-2px -3px 0 #FFE6A2) drop-shadow(2px 0 0 #D6C688)';
    ctx.drawImage(freedomBird, -235, -175); ctx.restore(); return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const stride = Math.sin(time * 19);
  ctx.save(); if (pose === 'jump') ctx.translate(25, 0); solidFan(ctx, low); ctx.restore();
  birdLeg(ctx, -20, pose, true, stride);
  // Far wing, egg-shaped breast, then the near wing give the hero a three-quarter turn.
  if (!low) paperPath(ctx, 'M25-34 Q77-83 84-48 Q87-27 49-6Z', '#BD8044', '#8A4E28', '#6B3A22', 2, -83, 0);
  oval(ctx, 0, 0, low ? 84 : 68, low ? 42 : 79, '#C98B4A', '#8A4E28', low ? -.08 : -.18, '#6B3A22', 2.5);
  ctx.save(); ctx.globalAlpha = .37; oval(ctx, 18, -20, low ? 53 : 44, low ? 23 : 55, '#F4CF8D', '#C98B4A', -.2, '#C98B4A', 0); ctx.restore();
  birdLeg(ctx, 17, pose, false, stride);
  ctx.save(); ctx.translate(-17, low ? -6 : -5);
  ctx.rotate(options.lifted ? -.85 : pose === 'jump' || pose === 'flap' ? -.43 : .16);
  paperPath(ctx, 'M-36-20 Q-25-62 9-51 Q34-47 41-18 L62-6 L38-2 L60 9 L33 9 L48 22 Q-8 30-36-20Z', '#D8A05E', '#9D6032', '#754126', 2, -60, 30);
  inkLine(ctx, 'M-25-22 Q-15-47 8-39 M-8-3 L31 13 M2-14 L37 3', '#EBC58B', 2); ctx.restore();
  const hx = low ? 82 : 61, hy = low ? -91 : -115;
  paperPath(ctx, low ? 'M41-20 Q55-51 66-82 L88-82 Q88-55 74-24Z' : 'M24-51 Q38-77 46-108 L67-109 Q65-82 59-59Z', '#C98B4A', '#8A4E28', '#6B3A22', 2, hy, -20);
  inkLine(ctx, low ? 'M63-64 L82-61' : 'M43-88 L64-85', '#F3DFB8', 5);
  oval(ctx, hx, hy, 23, 25, '#E2C2A0', '#C9A98F', -.07, '#6B3A22', 2);
  paperPath(ctx, `M${hx + 16} ${hy - 2} Q${hx + 30} ${hy - 5} ${hx + 43} ${hy + 5} Q${hx + 30} ${hy + 13} ${hx + 17} ${hy + 10}Z`, '#FFD57C', '#D78A38', '#754421', 1.5, hy - 5, hy + 13);
  inkLine(ctx, `M${hx + 20} ${hy + 5} l18 0`, '#80502A', 1);
  oval(ctx, hx + 8, hy - 5, 6, 7, '#FFFCED', '#FFFCED', 0, '#6B3A22', 1);
  oval(ctx, hx + 10, hy - 4, 3, 4, '#30221C', '#30221C', 0, '#30221C', 0);
  oval(ctx, hx + 11, hy - 6, 1.1, 1.4, '#FFFFFF', '#FFFFFF', 0, '#FFFFFF', 0);
  inkLine(ctx, `M${hx + 1} ${hy - 16} q7 -4 15 0`, '#6B3A22', 2.5);
  paperPath(ctx, `M${hx + 18} ${hy + 10} Q${hx + 33} ${hy + 12} ${hx + 28} ${hy + 31} Q${hx + 24} ${hy + 44} ${hx + 15} ${hy + 35} Q${hx + 9} ${hy + 27} ${hx + 18} ${hy + 10}Z`, '#E34D37', '#AE2724', '#79271F', 1.5, hy + 10, hy + 40);
  paperPath(ctx, `M${hx + 17} ${hy - 7} q3 -15 11 -9 q5 7 -5 12Z`, '#D83E2E', '#B52F27', '#79271F', 1, hy - 16, hy);
  inkLine(ctx, low ? 'M-67-12 Q-85 7-67 21' : 'M-51-42 Q-71-2-53 32', '#E9B876', 2);
  if (low) {
    inkLine(ctx, 'M-107 42 L-187 45 M-97 55 L-157 58', '#E2BE83B8', 3);
  }
  ctx.restore();
}
export function drawDriftingFeather(ctx, x, y, angle = -.5, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  paperPath(ctx, 'M0 17 C-23 4-20-24-2-31 Q18-31 15-10 Q13 7 0 17Z', '#F3DFB8', '#D8A05E', '#8A4E28', 1, -31, 17);
  inkLine(ctx, 'M0 20 L1-23', '#FFF0CE', 1); ctx.restore();
}
function stagedFarmer(ctx, game, x, y, scale, raised = false) {
  if (!raised) { drawFarmer(ctx, game.farmer, game.time, { x, y, scale }); return; }
  // The search pose raises the lantern. Crop its gameplay question mark out of the poster.
  if (!raisedFarmer) {
    raisedFarmer = document.createElement('canvas'); raisedFarmer.width = 430; raisedFarmer.height = 390;
    const c = raisedFarmer.getContext('2d');
    drawFarmer(c, { state: 'SEARCH' }, 0, { x: 200, y: 330, scale: 1, lunge: -.14 });
    oval(c, 212, 140, 6, 8, '#44271E', '#44271E', 0, '#9D6041', 1);
    inkLine(c, 'M209 135 L215 135', '#F1D4AC', 1);
  }
  ctx.drawImage(raisedFarmer, 0, 43, 430, 347, x - 200 * scale, y - 287 * scale, 430 * scale, 347 * scale);
}
let raisedFarmer;
function knife(ctx, x, y, angle, length = 90, trail = 40) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  inkLine(ctx, `M${length / 2 + 5} -3 l${trail} 0 M${length / 2 + 9} 4 l${trail * .72} 0`, '#F9D89EB3', 2);
  drawCarvingKnife(ctx, 0, 0, 0, length / 214, false);
  inkLine(ctx, 'M-19-13 L-19-4 M-24-8.5 L-14-8.5', '#FFFADE', 1.5); ctx.restore();
}
function peckingGoose(ctx, x, y) {
  drawContactShadow(ctx, x, y, 55);
  oval(ctx, x, y - 29, 40, 26, '#FFF4D7', '#C5C5AC', -.08, '#737365', 2);
  paperPath(ctx, `M${x - 16} ${y - 38} q34 -22 35 10 q-18 17 -43 2Z`, '#FFF9E5', '#D9D6BC', '#989D85', 1.5, y - 50, y - 12);
  paperPath(ctx, `M${x + 21} ${y - 35} Q${x + 52} ${y - 43} ${x + 54} ${y - 19} L${x + 54} ${y - 9} L${x + 75} ${y - 3} L${x + 51} ${y + 2} Q${x + 34} ${y - 1} ${x + 34} ${y - 16} L${x + 16} ${y - 17}Z`, '#FFF4D7', '#C5C5AC', '#737365', 1.5, y - 43, y);
  paperPath(ctx, `M${x + 64} ${y - 7} l18 6 -20 4Z`, '#F5B349', '#C47B32', '#9A652E', 1);
  oval(ctx, x + 54, y - 11, 2.6, 2.6, '#352D26', '#352D26', 0, '#352D26', 0);
  inkLine(ctx, `M${x - 15} ${y - 8} v8 h-17 M${x + 12} ${y - 7} v8 h16`, '#CF853B', 4);
}
export function drawPosterScene(ctx, game, time) {
  const set = sceneSet(game, true);
  ctx.save(); ctx.filter = 'brightness(1.08) blur(2px)'; drawScenery(ctx, set, 2, 0, time); endSceneLighting(ctx);
  stagedFarmer(ctx, game, 1000, 643, 1.08, true);
  knife(ctx, 830, 360, -.2, 150, 60);
  drawForeground(ctx, set, 2); ctx.restore();
  const space = ctx.createLinearGradient(0, 0, 0, 335); space.addColorStop(0, '#211313D9'); space.addColorStop(.78, '#211313A6'); space.addColorStop(1, '#21131300');
  ctx.fillStyle = space; ctx.fillRect(0, 0, 730, 335);
  drawContactShadow(ctx, 430, 672, 175);
  drawComposedTurkey(ctx, game.turkey, time, { x: 430, y: 470, scale: 1.485, pose: 'run', lifted: true });
  for (const [x, y, a, s] of [[226, 462, -.8, .66], [624, 396, .7, .63], [694, 492, 1.1, .51], [265, 576, -.5, .56]]) drawDriftingFeather(ctx, x, y, a, s);
}
export function drawPlayComposition(ctx, game, time) {
  if (!['playing', 'paused'].includes(game.mode)) return;
  const set = sceneSet(game), staged = Boolean(game.shot), camera = game.sceneCamera ?? game.camera;
  drawScenery(ctx, set, game.stage, camera, time);
  if (game.shot === 'farmyard') {
    endSceneLighting(ctx);
    ctx.save(); ctx.translate(285, 556); ctx.scale(1, .3); drawGlow(ctx, 0, 0, 72, '255,190,91', .5); ctx.restore();
    stagedFarmer(ctx, game, 215, 555, .9);
    drawCastShadow(ctx, 475, 658, 150);
    ctx.save(); ctx.translate(475, 658); ctx.scale(150 / 132, 110 / 88); drawHayBale(ctx, 0, 0); ctx.restore();
    oval(ctx, 455, 548, 42, 5, '#4B302A70', '#4B302A00', 0, '#4B302A', 0);
    peckingGoose(ctx, 800, 600); drawCastShadow(ctx, 985, 602, 84); drawPumpkin(ctx, 985, 602, 1, -.35);
    inkLine(ctx, 'M938 558 Q923 578 935 597 M928 549 Q908 575 920 598', '#F1C67D', 2);
    drawCorn(ctx, 620, 585, .75, -.3); drawCorn(ctx, 668, 572, .75, .2);
    drawForeground(ctx, set, 0);
    drawComposedTurkey(ctx, game.turkey, time, { x: 455, y: 425, scale: 1.12, pose: 'jump' });
    for (const [x, y, a] of [[345, 375, -.7], [315, 398, -.3], [363, 349, .6]]) drawDriftingFeather(ctx, x, y, a, .65);
    return;
  }
  if (game.shot === 'kitchen') {
    endSceneLighting(ctx);
    roundDoorway(ctx);
    stagedFarmer(ctx, game, 245, 610, .87);
    drawFlameJet(ctx, 330, 660, time, .92);
    knife(ctx, 700, 455, -.12); knife(ctx, 860, 470, .1);
    knife(ctx, 1140, 555, -1.15, 90, 0);
    ctx.save(); ctx.globalAlpha = .32; ctx.filter = 'blur(2px)';
    inkLine(ctx, 'M770 430 C733 408 800 397 770 380 S760 348 780 333 M790 415 Q811 394 791 377', '#EFE3CB', 8); ctx.restore();
    drawForeground(ctx, set, 2);
    drawContactShadow(ctx, 500, 658, 147);
    drawComposedTurkey(ctx, game.turkey, time, { x: 500, y: 600, scale: 1.3, pose: 'slide' });
    return;
  }
  drawEffects(ctx, game.effects, game.camera, 'back');
  drawFarmer(ctx, game.farmer, time, { x: staged ? game.farmerX : readFarmerX(game.farmer), scale: game.farmerScale ?? .87 });
  for (const pickup of game.course.pickups) drawPickup(ctx, pickup, game.camera, time);
  for (const hazard of game.course.hazards) drawHazard(ctx, hazard, game.camera, time);
  drawDecoys(ctx, game.decoys, game.camera, time);
  drawEffects(ctx, game.effects, game.camera, 'front'); drawForeground(ctx, set, game.stage);
  drawContactShadow(ctx, game.turkey.x, VIEW.ground, 100, game.turkey.y);
  const low = ['slide', 'hidden'].includes(game.turkey.state);
  // Match the original collision silhouette: the illustration follows state but never writes it.
  drawComposedTurkey(ctx, game.turkey, time, { scale: low ? .9 : .83, y: VIEW.ground + game.turkey.y - (low ? 48 : 110) });
  if (game.turkey.hidden) {
    for (const cover of game.course.covers) {
      const x = cover.x - game.camera; if (x < -250 || x > 1400) continue;
      for (let i = 0; i < 18; i++) { const xx = x + i * cover.w / 18; inkLine(ctx, `M${xx} 597 q-12 -25 ${Math.sin(i) * 12} ${-40 - Math.sin(i * 11) * 20}`, '#8E8A4E', 3); }
    }
  }
}
function roundDoorway(ctx) {
  paperPath(ctx, 'M137 612 L137 323 Q217 264 292 323 L292 612Z', '#241A20', '#18151C', '#674736', 6, 285, 612);
  inkLine(ctx, 'M144 610 L144 326 Q214 279 285 326', '#92704B', 2);
}
