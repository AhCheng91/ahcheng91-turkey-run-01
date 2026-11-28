// Boot the scene, connect controls and screens, and drive the fixed-step render loop.
import { GAME, stageAt, speedAt } from './config.js';
import { createRandom } from './random.js';
import { createInput } from './input.js';
import { createRenderer } from './renderer.js';
import { createGround } from './ground.js';
import { createFarmyard } from './farmyard.js';
import { createKitchen } from './kitchen.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createHUD } from './hud.js';
import { createScreens, createEndScenes } from './screens.js';
import { createAudio } from './audio.js';
import { OBSTACLES, animateHazard } from './hazards.js';
import { PICKUPS, animatePickup } from './pickups.js';
import { createRunState, createRun } from './run.js';
import { createSpawner } from './spawner.js';
import { createPresentation } from './presentation.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot'), demo = params.get('demo') === '1';
const random = createRandom(0x71a9c3);
const canvas = document.querySelector('#stage');
const view = createRenderer(canvas), { scene } = view;
const ground = createGround(scene, random);
const farmyard = createFarmyard(scene, random);
const kitchen = createKitchen(scene);
const turkey = createTurkey(scene), farmer = createFarmer(scene);
const endings = createEndScenes(scene);
const hud = createHUD(), screens = createScreens(), audio = createAudio();
const input = createInput({ onMute: toggleSound });
const state = createRunState();
const spawner = createSpawner(scene, state, { obstacles: OBSTACLES, pickups: PICKUPS, animateHazard, animatePickup });
let stagedShot = null;
const presentation = createPresentation({ view, ground, farmyard, kitchen, turkey, farmer, endings, hud, spawner, state, getShot: () => stagedShot });
const run = createRun(state, {
  input, audio, hud, screens, spawner, params, demo, shot,
  onStage(stage) {
    view.setStage(stage); ground.setStage(stage); farmyard.setStage(stage); kitchen.root.visible = stage.id === 'kitchen';
  },
  onFinish(result) { endings.show(result); view.setEnding(result); },
  onReset() {
    stagedShot = null; view.setShotCamera(null); delete document.documentElement.dataset.shot;
    presentation.reset(); endings.hide(); view.beginRun();
  },
  onHit: presentation.hit,
});
function toggleSound() { audio.toggleMute(); screens.setSound(!audio.isMuted()); }

function setupScreenshotMode() {
  const layout = stageShot(shot);
  if (!layout) return;
  if (layout.name !== '1-cover') run.reset();
  spawner.clear(); stagedShot = layout; document.documentElement.dataset.shot = layout.name;
  Object.assign(state, layout.state); state.speed = speedAt(state.distance); run.setStage(stageAt(state.distance));
  if (layout.name === '1-cover') { screens.showTitle(); screens.setBest(0); hud.setVisible(false); }
  if (layout.name === '2-farmyard') hud.showCombo(2, state.x);
  if (layout.name === '4-escaped') run.finish('escaped', false);
  for (const object of layout.objects) spawner.spawn(object);
  if (layout.name === '1-cover' || layout.name === '2-farmyard') farmyard.stagePoster(layout.name === '1-cover');
  if (layout.name === '3-kitchen') kitchen.stagePoster();
  view.setShotCamera(layout.camera);
}

screens.onStart(run.reset); screens.onSound(toggleSound); screens.setSound(!audio.isMuted()); screens.setBest(state.bestScore);
document.querySelector('#resume-button').addEventListener('click', run.pause);
window.addEventListener('keydown', () => audio.unlock(), { once: true });
window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('blur', () => { if (state.mode === 'play' && !shot && !demo) run.pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state.mode === 'play' && !shot && !demo) run.pause(); });
canvas.addEventListener('pointerdown', () => { if (state.mode === 'title') run.reset(); });

window.__FOWL_GAME__ = {
  renderer: view.renderer, camera: view.camera, scene, state, input,
  getRendererString: () => view.getContextDescription(),
  getDiagnostics: () => ({ ...run.getDiagnostics(), drawCalls: view.renderer.info.render.calls, triangles: view.renderer.info.render.triangles }),
  // Advance the actual fixed-step simulation for reproducible verification.
  advance(seconds, draw = true) {
    for (let i = 0; i < Math.round(seconds / GAME.fixedStep); i++) run.update(GAME.fixedStep);
    if (draw) presentation.render(0); return this.getDiagnostics();
  },
  reset: run.reset,
};
setupScreenshotMode();
if (demo && !shot) run.reset();
if (stagedShot) presentation.render(0);

let previousTime = performance.now();
function frame(now) {
  const elapsed = Math.max(0, (now - previousTime) / 1000); previousTime = now;
  if (input.take('pause') && (state.mode === 'play' || state.mode === 'paused')) run.pause();
  if (state.mode === 'title' && input.takeStart()) run.reset();
  else if ((state.mode === 'escaped' || state.mode === 'caught') && (input.takeStart() || input.take('restart'))) run.reset();
  else if (state.mode === 'play' && !state.pausedShot) {
    state.accumulator += elapsed;
    while (state.accumulator >= GAME.fixedStep && state.mode === 'play') { run.update(GAME.fixedStep); state.accumulator -= GAME.fixedStep; }
  }
  if (!state.pausedShot) presentation.render(Math.min(elapsed, 0.1));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
