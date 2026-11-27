import { BEST_KEY, LIVES, STEP } from './config.js';
import { createAudio } from './audio.js';
import { drawHud, drawPauseVeil } from './hud.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import * as screens from './screens.js';
import { stageShot } from './shots.js';
import {
  EVENT_CORN,
  EVENT_DASH,
  EVENT_DUCK,
  EVENT_ESCAPE,
  EVENT_GOBBLE,
  EVENT_HIT,
  EVENT_JUMP,
  EVENT_LAND,
  EVENT_OVER,
  EVENT_STAGE,
  EVENT_WISHBONE,
  createWorld,
} from './world.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam)
  ? seedParam >>> 0
  : shot
    ? 1
    : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();
const context = renderer.context;

let screen = screens.SCREEN_TITLE;
let best = 0;
let accumulator = 0;
let last = performance.now();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // A private window keeps the best score for this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

function paint() {
  renderer.begin();
  if (screen === screens.SCREEN_TITLE) {
    screens.drawTitle(context, world.state.time, best);
  } else if (screen === screens.SCREEN_CAUGHT) {
    screens.drawCaught(context, world.state, best, world.state.time);
  } else if (screen === screens.SCREEN_ESCAPED) {
    screens.drawEscaped(context, world.state, best, world.state.time);
  } else {
    renderer.drawWorld(world.state);
    drawHud(context, world.state, world.state.time);
    if (screen === screens.SCREEN_PAUSED) drawPauseVeil(context, world.state.time);
  }
}

function startGame() {
  world.reset(seed);
  input.clear();
  accumulator = 0;
  screen = screens.SCREEN_PLAY;
  audio.unlock();
  audio.startMusic();
  announce(`Run! ${LIVES} lives. Reach 1,200 metres.`);
}

function finishGame() {
  audio.stopMusic();
  if (world.state.over === 'escaped') {
    screen = screens.SCREEN_ESCAPED;
    audio.fanfare();
    announce(`Escaped! Score ${world.state.score}.`);
  } else {
    screen = screens.SCREEN_CAUGHT;
    audio.sadTrombone();
    announce(`Caught! Score ${world.state.score}.`);
  }
  if (world.state.score > best) {
    best = world.state.score;
    saveBest(best);
  }
}

function processEvents(events) {
  if (events & EVENT_JUMP) audio.jump();
  if (events & EVENT_DASH) audio.dash();
  if (events & EVENT_DUCK) audio.duck();
  if (events & EVENT_LAND) audio.land();
  if (events & EVENT_CORN) audio.corn(world.state.combo);
  if (events & EVENT_WISHBONE) {
    audio.wishbone();
    announce(`Wishbone! ${world.state.lives} lives, farmer pushed back.`);
  }
  if (events & EVENT_STAGE) {
    audio.stage();
    announce(world.state.bannerText);
  }
  if (events & EVENT_OVER) {
    finishGame();
    return;
  }
  if (events & EVENT_HIT) {
    audio.stumble();
    audio.gobble();
    announce(`Stumble. ${world.state.lives} lives left.`);
  }
  if (events & EVENT_ESCAPE) {
    audio.fanfare();
  }
  if (events & EVENT_GOBBLE) {
    audio.gobble();
  }
}

function handleActions() {
  if (input.takeMute()) {
    const muted = audio.toggleMute();
    announce(muted ? 'Sound muted.' : 'Sound on.');
  }
  const confirm = input.takeConfirm();
  const pause = input.takePause();
  const restart = input.takeRestart();

  if (screen === screens.SCREEN_TITLE) {
    if (confirm) startGame();
    return;
  }
  if (screen === screens.SCREEN_PLAY) {
    if (pause) {
      screen = screens.SCREEN_PAUSED;
      announce('Paused.');
    }
    return;
  }
  if (screen === screens.SCREEN_PAUSED) {
    if (pause || confirm) {
      screen = screens.SCREEN_PLAY;
      announce('Playing.');
    } else if (restart) {
      startGame();
    }
    return;
  }
  if (restart || confirm) startGame();
}

function frame(now) {
  requestAnimationFrame(frame);
  const delta = Math.min((now - last) / 1000, MAX_FRAME);
  last = now;
  handleActions();

  if (screen === screens.SCREEN_PLAY) {
    accumulator += delta;
    let steps = 0;
    while (accumulator >= STEP && steps < 8 && screen === screens.SCREEN_PLAY) {
      input.tick(STEP);
      const events = world.step(STEP, input, {});
      processEvents(events);
      accumulator -= STEP;
      steps += 1;
    }
  } else {
    accumulator = 0;
    if (screen === screens.SCREEN_TITLE || screen === screens.SCREEN_CAUGHT || screen === screens.SCREEN_ESCAPED) {
      world.state.time += delta;
    }
  }

  paint();
}

function runShot(name) {
  const scene = stageShot(name, world, seed);
  function paintShot() {
    renderer.resize();
    renderer.begin();
    if (scene.screen === screens.SCREEN_TITLE) {
      screens.drawTitle(context, scene.time, scene.best);
    } else if (scene.screen === screens.SCREEN_CAUGHT) {
      screens.drawCaught(context, world.state, scene.best, scene.time);
    } else if (scene.screen === screens.SCREEN_ESCAPED) {
      screens.drawEscaped(context, world.state, scene.best, scene.time);
    } else {
      renderer.drawWorld(world.state);
      drawHud(context, world.state, scene.time);
    }
  }
  try {
    paintShot();
    window.__shotReady = true;
    const loop = () => {
      paintShot();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  } catch (error) {
    status.textContent = `shot error: ${error && error.message ? error.message : error}`;
    window.__shotReady = true;
  }
}

window.addEventListener(
  'pointerdown',
  () => {
    audio.unlock();
    if (screen === screens.SCREEN_PLAY) audio.startMusic();
  },
  { once: true },
);
window.addEventListener(
  'keydown',
  () => {
    audio.unlock();
    if (screen === screens.SCREEN_PLAY) audio.startMusic();
  },
  { once: true },
);

document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === screens.SCREEN_PLAY) {
    screen = screens.SCREEN_PAUSED;
    announce('Paused.');
  }
});

if (shot) {
  runShot(shot);
} else {
  best = readBest();
  world.reset(seed);
  world.state.time = 0;
  announce('Fowl Play. Press Space or click to run.');
  requestAnimationFrame(frame);
}
