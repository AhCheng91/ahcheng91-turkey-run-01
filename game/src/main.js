/* Boot, a fixed 60 Hz simulation, complete run state, accessibility, and canvas composition. */
import { VIEW, RUN, MOTION, STAGES, EFFECTS, PALETTE as P, stageAt, speedAt } from './config.js';
import { seedFromLocation } from './random.js';
import { createInput } from './input.js';
import { turkeyHitBox, hazardHitBox, sweptCollision, distanceBetweenBoxes, intersects } from './physics.js';
import { createTurkey, updateTurkey, drawTurkey, stumbleTurkey } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, distractFarmer, readFarmerX } from './farmer.js';
import { buildCourse, isTurkeyInCover, visibleCourseItems } from './course.js';
import { updateHazards, drawHazard, spawnPitchforkVolley, spawnKnifeVolley } from './hazards.js';
import { drawPickup, collectPickup, throwCornDecoy, updateDecoys, drawDecoys } from './pickups.js';
import { createScenery, drawScenery, drawForeground } from './scenery.js';
import { createEffects, updateEffects, drawEffects, emitParticles, impactFeedback } from './effects.js';
import { createLighting, drawLighting, drawText, roundRect, inkLine, oval } from './lighting.js';
import { drawHud, number } from './hud.js';
import { drawTitleScreen, drawPauseScreen, drawStagePlaque, drawEscapedScreen, drawCaughtScreen } from './screens.js';
import { createAudio } from './audio.js';
import { stageShot, readShotName } from './shots.js';
const canvas = document.querySelector('#game'), ctx = canvas.getContext('2d', { alpha: false });
const status = document.querySelector('#status'), seed = seedFromLocation();
const scenery = createScenery(seed), lighting = createLighting(seed), audio = createAudio();
const input = createInput(canvas, audio.unlock);
let savedBest = 0;
try { savedBest = Math.max(0, Number(localStorage.getItem('fowl-play-best')) || 0); } catch { /* Sandboxed hosts can disable storage. */ }
export function createRunState(runSeed) {
  return {
    seed: runSeed, mode: 'playing', shot: null, time: 0, elapsed: 0, camera: 0, sceneCamera: null,
    distance: 0, stage: 0, speed: RUN.startSpeed, score: 0, best: savedBest,
    corn: 0, ammo: RUN.startingAmmo, feathers: RUN.startingFeathers, combo: 0, comboTime: 0, bestCombo: 0,
    turkey: createTurkey(), farmer: createFarmer(), course: buildCourse(runSeed), effects: createEffects(runSeed),
    decoys: [], stagePlaque: RUN.stagePlaqueDuration, closeShave: 0, volleyClock: 8, statusMetres: 0, stepClock: 0,
  };
}
export let game = createRunState(seed);
const shotName = readShotName();
stageShot(game, shotName ?? 'cover');
if (!shotName) { game.shot = null; game.attractStart = game.camera; }
function announce(text) { status.textContent = text; }
export function startRun() {
  game = createRunState(seed); input.clear(); audio.play('stage');
  announce('Run! Space jumps and flaps. S slides or hides. Shift dashes. E throws a corn decoy.');
}
function finishRun(escaped) {
  game.mode = escaped ? 'escaped' : 'caught';
  game.score = Math.floor(game.score) + (escaped ? game.feathers * 300 : 0);
  game.grade = game.score >= 12000 ? 'S' : game.score >= 9000 ? 'A' : game.score >= 6000 ? 'B' : 'C';
  savedBest = Math.max(savedBest, game.score); game.best = savedBest;
  try { localStorage.setItem('fowl-play-best', String(savedBest)); } catch { /* The run still finishes without storage. */ }
  audio.play(escaped ? 'escaped' : 'caught');
  announce(`${escaped ? 'Escaped! Freedom at last.' : 'Caught!'} Score ${number(game.score)}. Press space to ${escaped ? 'run' : 'try'} again.`);
}
function hitTurkey(hazard) {
  hazard.hit = true; game.feathers--; game.combo = 0; game.comboTime = 0;
  game.farmer.gap = Math.max(0, game.farmer.gap - RUN.hitGapLoss);
  stumbleTurkey(game.turkey); impactFeedback(game.effects); audio.play('hurt');
  emitParticles(game.effects, 'feather', game.camera + game.turkey.x, VIEW.ground + game.turkey.y - 90, 18);
  announce(`Ouch! ${game.feathers} feathers left. Farmer ${Math.ceil(game.farmer.gap)} metres behind. Dash or use a decoy!`);
}
function awardCloseShave() {
  game.combo = Math.min(RUN.maxCombo, game.combo + 1); game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.comboTime = RUN.comboDuration; game.score += RUN.nearScore * game.combo;
  game.closeShave = 1.65; game.effects.slow = MOTION.nearSlowDuration; audio.play('near');
  emitParticles(game.effects, 'feather', game.camera + game.turkey.x - 40, VIEW.ground + game.turkey.y - 90, 7);
}
function checkCourseCollisions(moved, dt) {
  const current = turkeyHitBox(game.turkey), previous = turkeyHitBox(game.turkey, true);
  for (const hazard of visibleCourseItems(game.course.hazards, game.camera)) {
    if (hazard.passed) continue;
    const box = hazardHitBox(hazard, hazard.x - game.camera, game.time);
    if (!hazard.hit) hazard.nearest = Math.min(hazard.nearest, distanceBetweenBoxes(current, box));
    if (!hazard.hit && game.turkey.hurt <= 0 && game.turkey.dash <= 0 && sweptCollision(previous, current, box, -moved + hazard.vx * dt)) hitTurkey(hazard);
    if (box.x + box.w < current.x - 2) { hazard.passed = true; if (!hazard.hit && hazard.nearest > 0 && hazard.nearest <= RUN.nearDistance) awardCloseShave(); }
  }
  for (const pickup of visibleCourseItems(game.course.pickups, game.camera, 90)) {
    const box = { x: pickup.x - game.camera - 20, y: VIEW.ground + pickup.y - 25, w: 40, h: 50 };
    if (intersects(current, box)) { collectPickup(pickup, game); audio.play(pickup.type); emitParticles(game.effects, 'spark', pickup.x, box.y + 20, 5); }
  }
}
export function updateGame(dt) {
  if (input.take('mute')) { const muted = audio.toggle(); announce(`Sound ${muted ? 'off' : 'on'}.`); }
  if (input.take('pause') && (game.mode === 'playing' || game.mode === 'paused')) {
    game.mode = game.mode === 'paused' ? 'playing' : 'paused'; audio.play('pause'); announce(game.mode === 'paused' ? 'Paused. P to resume.' : 'Run resumed.');
  }
  if (['title', 'escaped', 'caught'].includes(game.mode) && input.take('jump')) { startRun(); return; }
  if (game.shot || game.mode === 'paused') return;
  if (game.mode === 'title') {
    game.time += dt; game.turkey.y = -64 - Math.sin(game.time * 2.5) * 15;
    for (const hazard of game.course.hazards) if (hazard.type === 'knife') { hazard.x -= 100 * dt; if (hazard.x - game.camera < 490) hazard.x = game.camera + 1280; }
    return;
  }
  if (game.mode !== 'playing') { game.time += dt; return; }
  const step = dt * (game.effects.slow > 0 ? MOTION.nearSlowScale : 1);
  game.time += step; game.elapsed += dt;
  game.stagePlaque = Math.max(0, game.stagePlaque - dt); game.closeShave = Math.max(0, game.closeShave - dt);
  game.comboTime -= step; if (game.comboTime <= 0) game.combo = 0;
  const wasDashing = game.turkey.dash > 0;
  updateTurkey(game.turkey, input, step, isTurkeyInCover(game.course, game.camera + game.turkey.x), audio.play);
  if (!wasDashing && game.turkey.dash > 0) game.farmer.gap = Math.min(RUN.maximumGap, game.farmer.gap + RUN.dashGap);
  if (input.take('decoy') && throwCornDecoy(game)) { distractFarmer(game.farmer); audio.play('decoy'); announce('Corn decoy! The farmer is distracted for three seconds.'); }
  game.speed = speedAt(game.distance);
  const factor = game.turkey.dash > 0 ? MOTION.dashSpeed : game.turkey.stumble > 0 ? .53 : game.turkey.hidden ? .66 : game.turkey.state === 'slide' ? MOTION.slideSpeed : 1;
  const moved = game.speed * factor * step;
  game.camera += moved; game.distance = Math.min(RUN.length, game.camera / RUN.pixelsPerMetre); game.score += moved / RUN.pixelsPerMetre * 3;
  const nextStage = stageAt(game.distance);
  if (nextStage !== game.stage) { game.stage = nextStage; game.stagePlaque = RUN.stagePlaqueDuration; audio.play('stage'); announce(`Stage ${nextStage + 1}. ${STAGES[nextStage].name}. ${STAGES[nextStage].mood}`); }
  updateFarmer(game.farmer, game.turkey, step, game.stage, () => spawnPitchforkVolley(game.course, game.camera + game.turkey.x, game.speed));
  game.volleyClock -= step;
  if (game.stage === 2 && game.volleyClock <= 0) { spawnKnifeVolley(game.course, game.camera + game.turkey.x, game.time, game.speed); game.volleyClock = 8.5; audio.play('knife'); }
  updateHazards(game.course, step, game.camera); updateDecoys(game.decoys, step);
  checkCourseCollisions(moved, step); updateEffects(game.effects, dt, game.turkey, game.camera, game.speed);
  game.stepClock -= step;
  if (game.stepClock <= 0) {
    if (game.turkey.grounded) audio.play('step');
    emitParticles(game.effects, 'dust', game.camera + readFarmerX(game.farmer) - 30, VIEW.ground, 3);
    game.stepClock = .22;
  }
  if (game.distance >= RUN.length) finishRun(true);
  else if (game.feathers <= 0 || game.farmer.gap <= 0) finishRun(false);
  else if (game.distance - game.statusMetres >= 150) { game.statusMetres = game.distance; announce(`${Math.floor(game.distance)} metres. Score ${number(game.score)}. ${game.feathers} feathers. Farmer ${Math.ceil(game.farmer.gap)} metres behind.`); }
}
function drawCoverGrass() {
  for (const cover of game.course.covers) {
    const x = cover.x - game.camera; if (x < -250 || x > 1400) continue;
    for (let i = 0; i < 18; i++) { const xx = x + i * cover.w / 18, h = 40 + Math.sin(i * 11) * 20; inkLine(ctx, `M${xx} 597 q-12 -25 ${Math.sin(i) * 12} ${-h}`, '#8E8A4E', 3); }
  }
}
export function renderGame() {
  if (game.mode === 'escaped') { drawEscapedScreen(ctx, game, game.time); drawLighting(ctx, lighting); return; }
  const camera = game.sceneCamera ?? game.camera;
  ctx.save();
  if (game.effects.shake > 0 && !game.shot && !matchMedia('(prefers-reduced-motion: reduce)').matches) ctx.translate(Math.sin(game.time * 90) * EFFECTS.shake, Math.cos(game.time * 81) * EFFECTS.shake);
  drawScenery(ctx, scenery, game.stage, camera, game.time);
  if (game.mode === 'caught') { ctx.restore(); drawCaughtScreen(ctx, game, game.time); drawLighting(ctx, lighting); return; }
  drawEffects(ctx, game.effects, game.camera, 'back');
  drawFarmer(ctx, game.farmer, game.time, { x: game.farmerX, scale: game.farmerScale ?? .87 });
  for (const pickup of game.course.pickups) drawPickup(ctx, pickup, game.camera, game.time);
  for (const hazard of game.course.hazards) if (hazard.x - game.camera < game.turkey.x - 45) drawHazard(ctx, hazard, game.camera, game.time);
  drawTurkey(ctx, game.turkey, game.time, { scale: 1.02 });
  for (const hazard of game.course.hazards) if (hazard.x - game.camera >= game.turkey.x - 45) drawHazard(ctx, hazard, game.camera, game.time);
  drawDecoys(ctx, game.decoys, game.camera, game.time); drawCoverGrass(); drawEffects(ctx, game.effects, game.camera, 'front');
  if (game.turkey.dash > 0) for (let i = 0; i < 8; i++) { const y = 350 + i * 29; inkLine(ctx, `M${100 + i * 23} ${y} l${90 + i * 6} -3`, '#F9DB9A88', 2); }
  drawForeground(ctx, scenery, game.stage); ctx.restore();
  if (game.effects.flash > 0) { ctx.fillStyle = `rgba(255,228,183,${game.effects.flash * 2})`; ctx.fillRect(0, 0, 1280, 720); }
  drawHud(ctx, game, game.time, { title: game.mode === 'title' });
  if (game.mode === 'title') drawTitleScreen(ctx, game, game.time, audio.muted);
  else {
    drawStagePlaque(ctx, game.stage, game.stagePlaque);
    if (game.closeShave > 0) {
      roundRect(ctx, 447, 180, 386, 53, 6, '#544035E8', '#3D2D32E8', '#DAAF67', 1.5);
      drawText(ctx, 'CLOSE SHAVE +50', 640, 216, 27, '#FFE3A1', { serif: true, align: 'center', spacing: 1.5, outline: 2 });
    }
  }
  if (game.mode === 'paused') drawPauseScreen(ctx);
  drawLighting(ctx, lighting);
}
let previous = performance.now(), accumulator = 0;
function frame(now) {
  accumulator += Math.min(RUN.maxFrame, Math.max(0, (now - previous) / 1000)); previous = now;
  while (accumulator >= RUN.fixedStep) { updateGame(RUN.fixedStep); accumulator -= RUN.fixedStep; }
  audio.update(game.mode === 'playing'); renderGame(); requestAnimationFrame(frame);
}
window.addEventListener('blur', () => { if (game.mode === 'playing' && !game.shot) { game.mode = 'paused'; announce('Paused. P to resume.'); } });
if (shotName) announce(game.mode === 'escaped' ? 'Escaped! Score 12,840. Press space to run again.' : game.mode === 'caught' ? 'Caught! Score 11,250. Press space to try again.' : `Fowl Play. ${STAGES[game.stage].name}. Press space to run.`);
renderGame(); requestAnimationFrame(frame);
