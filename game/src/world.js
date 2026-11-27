import {
  FARMER,
  FIELD,
  HUD,
  LIVES,
  PX_PER_M,
  SCORE,
  STAGES,
  STAGE_LENGTH_M,
  START_X,
  TOTAL_DISTANCE_M,
  TURKEY,
} from './config.js';
import { buildStageCourse } from './course.js';
import { createRandom, mixSeed, range } from './random.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { hazardBox, updateHazard } from './hazards.js';
import {
  createTurkey,
  TURKEY_EVENT_DASH,
  TURKEY_EVENT_DUCK,
  TURKEY_EVENT_JUMP,
  TURKEY_EVENT_LAND,
  TURKEY_EVENT_LAND_BIG,
  turkeyBox,
  turkeyInvulnerable,
  updateTurkey,
} from './turkey.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_WISHBONE = 4;
export const EVENT_STAGE = 8;
export const EVENT_OVER = 16;
export const EVENT_JUMP = 32;
export const EVENT_DASH = 64;
export const EVENT_LAND = 128;
export const EVENT_DUCK = 256;
export const EVENT_ESCAPE = 512;
export const EVENT_GOBBLE = 1024;

const FEATHER_COLOURS = ['#f7ecd0', '#f0cc7d', '#e8a13a', '#c8552b', '#fff6e2'];

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(seed) {
  const state = {
    seed: seed >>> 0,
    time: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    stages: [],
    stageIndex: 0,
    distanceM: 0,
    score: 0,
    cornPoints: 0,
    cornCount: 0,
    combo: 0,
    bestCombo: 0,
    wishbones: 0,
    lives: LIVES,
    particles: [],
    shake: 0,
    flash: 0,
    hitStop: 0,
    gobbleTime: 0,
    gobbleWarned: false,
    turkeyFlash: 0,
    bannerTime: 0,
    bannerText: '',
    cameraX: 0,
    dustTimer: 0,
    over: null,
  };

  let particleRandom = createRandom(state.seed ^ 0x51ed270b);

  function pushParticle(particle) {
    if (state.particles.length > 160) state.particles.shift();
    state.particles.push(particle);
  }

  function spawnFeathers(x, y, count) {
    for (let index = 0; index < count; index += 1) {
      pushParticle({
        kind: 'feather',
        x: x + range(particleRandom, -26, 26),
        y: y + range(particleRandom, -46, 18),
        vx: range(particleRandom, -180, 80),
        vy: range(particleRandom, -260, -40),
        gravity: 460,
        life: range(particleRandom, 0.8, 1.5),
        maxLife: 1.5,
        size: range(particleRandom, 5, 11),
        rot: range(particleRandom, 0, Math.PI * 2),
        vr: range(particleRandom, -7, 7),
        colour: FEATHER_COLOURS[Math.floor(particleRandom() * FEATHER_COLOURS.length)],
      });
    }
  }

  function spawnDust(x, y, count, power = 1) {
    for (let index = 0; index < count; index += 1) {
      pushParticle({
        kind: 'dust',
        x: x + range(particleRandom, -22, 22),
        y: y + range(particleRandom, -8, 2),
        vx: range(particleRandom, -90, -20) * power,
        vy: range(particleRandom, -55, -8) * power,
        gravity: -18,
        life: range(particleRandom, 0.35, 0.8),
        maxLife: 0.8,
        size: range(particleRandom, 4, 11) * power,
        rot: 0,
        vr: 0,
        colour: '#f0cc7d',
      });
    }
  }

  function spawnSparkles(x, y, count) {
    for (let index = 0; index < count; index += 1) {
      pushParticle({
        kind: 'spark',
        x: x + range(particleRandom, -12, 12),
        y: y + range(particleRandom, -12, 12),
        vx: range(particleRandom, -110, 110),
        vy: range(particleRandom, -130, 20),
        gravity: 240,
        life: range(particleRandom, 0.35, 0.8),
        maxLife: 0.8,
        size: range(particleRandom, 2, 4.6),
        rot: range(particleRandom, 0, Math.PI * 2),
        vr: range(particleRandom, -5, 5),
        colour: index % 3 === 0 ? '#fff6e2' : '#ffcf5c',
      });
    }
  }

  function spawnWishboneBurst(x, y) {
    for (let index = 0; index < 22; index += 1) {
      const angle = (index / 22) * Math.PI * 2;
      pushParticle({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * range(particleRandom, 80, 220),
        vy: Math.sin(angle) * range(particleRandom, 80, 220) - 40,
        gravity: 260,
        life: range(particleRandom, 0.6, 1.1),
        maxLife: 1.1,
        size: range(particleRandom, 2.5, 5),
        rot: angle,
        vr: range(particleRandom, -6, 6),
        colour: index % 2 === 0 ? '#f0cc7d' : '#fff6e2',
      });
    }
  }

  function updateParticles(dt) {
    const particles = state.particles;
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= dt;
      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }
      particle.vy += particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.rot += particle.vr * dt;
      if (particle.kind === 'dust') {
        particle.vx *= 1 - 2.2 * dt;
        particle.vy *= 1 - 1.4 * dt;
      }
    }
  }

  function reset(seedValue) {
    if (seedValue !== undefined) state.seed = seedValue >>> 0;
    particleRandom = createRandom(state.seed ^ 0x51ed270b);
    state.stages = STAGES.map((stage, index) =>
      buildStageCourse(createRandom(mixSeed(state.seed, index + 1)), stage, index),
    );
    state.time = 0;
    state.turkey = createTurkey();
    state.turkey.x = START_X;
    state.turkey.y = FIELD.groundY;
    state.farmer = createFarmer();
    state.stageIndex = 0;
    state.distanceM = 0;
    state.score = 0;
    state.cornPoints = 0;
    state.cornCount = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.wishbones = 0;
    state.lives = LIVES;
    state.particles.length = 0;
    state.shake = 0;
    state.flash = 0;
    state.hitStop = 0;
    state.gobbleTime = 0;
    state.gobbleWarned = false;
    state.turkeyFlash = 0;
    state.bannerTime = HUD.bannerTime;
    state.bannerText = `STAGE 1 · ${STAGES[0].title}`;
    state.cameraX = 0;
    state.dustTimer = 0;
    state.over = null;
  }

  function currentStage() {
    return STAGES[state.stageIndex];
  }

  function currentCourse() {
    return state.stages[state.stageIndex];
  }

  function updateScore() {
    const metres = Math.min(TOTAL_DISTANCE_M, Math.floor(state.distanceM));
    const bonus = state.over === 'escaped' ? SCORE.escapeBonus : 0;
    state.score = metres * SCORE.distancePerMetre + state.cornPoints + bonus;
  }

  function stumble(events) {
    state.lives -= 1;
    state.combo = 0;
    state.turkey.stumbleTime = TURKEY.stumbleDuration;
    state.turkey.graceTime = TURKEY.graceDuration;
    state.turkey.dashTime = 0;
    state.turkey.duckTime = 0;
    state.turkey.vy = TURKEY.stumbleHop;
    state.turkey.onGround = false;
    state.farmer.distance = Math.max(0, state.farmer.distance - FARMER.stumbleClose);
    state.farmer.lunge = 0.6;
    state.shake = 16;
    state.flash = 1;
    state.hitStop = 0.06;
    state.turkeyFlash = 4 / 60;
    spawnFeathers(state.turkey.x, state.turkey.y - 60, 3);
    spawnDust(state.turkey.x, FIELD.groundY, 8, 1.2);
    if (state.lives <= 0 || state.farmer.distance <= 0) {
      state.lives = Math.max(0, state.lives);
      state.over = 'caught';
      events |= EVENT_OVER;
    }
    return events | EVENT_HIT;
  }

  function finishEscaped(events) {
    state.over = 'escaped';
    state.farmer.distance = Math.max(0, state.farmer.distance);
    updateScore();
    return events | EVENT_OVER | EVENT_ESCAPE;
  }

  function step(dt, controls, options = {}) {
    const ctl = controls ?? {};
    if (ctl.jumpBuffer === undefined) ctl.jumpBuffer = 0;
    if (ctl.dashBuffer === undefined) ctl.dashBuffer = 0;
    if (ctl.duckBuffer === undefined) ctl.duckBuffer = 0;
    if (ctl.jumpHeld === undefined) ctl.jumpHeld = false;

    if (state.over !== null) {
      updateParticles(dt);
      return 0;
    }

    state.time += dt;

    if (state.hitStop > 0) {
      state.hitStop -= dt;
      state.shake = Math.max(0, state.shake - dt * 30);
      state.flash = Math.max(0, state.flash - dt * 1.6);
      state.gobbleTime = Math.max(0, state.gobbleTime - dt);
      state.turkeyFlash = Math.max(0, state.turkeyFlash - dt);
      updateParticles(dt * 0.25);
      return 0;
    }

    let events = 0;
    const turkey = state.turkey;
    const previousX = turkey.x;
    const stage = currentStage();
    const turkeyEvents = updateTurkey(turkey, dt, ctl, stage.speed);
    if (turkeyEvents & TURKEY_EVENT_JUMP) events |= EVENT_JUMP;
    if (turkeyEvents & TURKEY_EVENT_DASH) {
      events |= EVENT_DASH;
      spawnDust(turkey.x - 22, FIELD.groundY, 5, 0.9);
    }
    if (turkeyEvents & TURKEY_EVENT_DUCK) events |= EVENT_DUCK;
    if (turkeyEvents & TURKEY_EVENT_LAND) {
      events |= EVENT_LAND;
      spawnDust(turkey.x, FIELD.groundY, 4, 0.8);
    }
    if (turkeyEvents & TURKEY_EVENT_LAND_BIG) {
      state.shake = Math.max(state.shake, 7);
      spawnDust(turkey.x, FIELD.groundY, 10, 1.2);
      spawnFeathers(turkey.x, FIELD.groundY - 14, 2);
    }

    state.distanceM = Math.max(0, (turkey.x - START_X) / PX_PER_M);
    const nextStageIndex = Math.min(STAGES.length - 1, Math.floor(state.distanceM / STAGE_LENGTH_M));
    if (nextStageIndex !== state.stageIndex) {
      state.stageIndex = nextStageIndex;
      state.bannerTime = HUD.bannerTime;
      state.bannerText = `STAGE ${nextStageIndex + 1} · ${STAGES[nextStageIndex].title}`;
      events |= EVENT_STAGE;
      state.shake = Math.max(state.shake, 4);
      spawnSparkles(turkey.x + 60, turkey.y - 100, 8);
    }

    const course = currentCourse();
    const near = 2400;
    for (let index = 0; index < course.hazards.length; index += 1) {
      const hazard = course.hazards[index];
      if (Math.abs(hazard.baseX - turkey.x) < near) updateHazard(hazard, state.time, dt);
    }

    const box = turkeyBox(turkey);
    const invulnerable = turkeyInvulnerable(turkey);

    for (let index = 0; index < course.corns.length; index += 1) {
      const corn = course.corns[index];
      if (!corn.active) continue;
      if (Math.abs(corn.x - turkey.x) > 180) continue;
      const cornBox = { x: corn.x, y: corn.y, width: corn.w, height: corn.h };
      if (!overlaps(box, cornBox)) continue;
      corn.active = false;
      state.cornCount += 1;
      state.combo += 1;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      state.cornPoints += SCORE.corn;
      if (state.combo % SCORE.cornRowLength === 0) state.cornPoints += SCORE.cornRowBonus;
      spawnSparkles(corn.x + corn.w / 2, corn.y + corn.h / 2, 9);
      events |= EVENT_CORN;
    }

    for (let index = 0; index < course.wishbones.length; index += 1) {
      const wishbone = course.wishbones[index];
      if (!wishbone.active) continue;
      const wishBox = { x: wishbone.x, y: wishbone.y, width: wishbone.w, height: wishbone.h };
      if (!overlaps(box, wishBox)) continue;
      wishbone.active = false;
      state.wishbones += 1;
      state.lives = Math.min(LIVES, state.lives + 1);
      state.farmer.distance += FARMER.wishbonePush;
      spawnWishboneBurst(wishbone.x + wishbone.w / 2, wishbone.y + wishbone.h / 2);
      events |= EVENT_WISHBONE;
    }

    if (!options.harmless && !invulnerable && turkey.stumbleTime <= 0) {
      for (let index = 0; index < course.hazards.length; index += 1) {
        const hazard = course.hazards[index];
        if (Math.abs(hazard.baseX - turkey.x) > 260) continue;
        const hBox = hazardBox(hazard);
        if (hBox === null) continue;
        if (!overlaps(box, hBox)) continue;
        events = stumble(events);
        break;
      }
    }

    if (!options.harmless) {
      const metresAdvanced = Math.max(0, (turkey.x - previousX) / PX_PER_M);
      updateFarmer(state.farmer, dt, metresAdvanced);
      const farmerClose = state.farmer.distance < FARMER.gobbleDistance;
      if (farmerClose && !state.gobbleWarned) {
        state.gobbleWarned = true;
        state.gobbleTime = 0.6;
        events |= EVENT_GOBBLE;
      } else if (!farmerClose) {
        state.gobbleWarned = false;
      }
      if (state.farmer.distance <= 0 && state.over === null) {
        state.farmer.distance = 0;
        state.over = 'caught';
        state.lives = Math.max(0, state.lives - 1);
        events |= EVENT_OVER;
      }
    }

    if (turkey.onGround && turkey.stumbleTime <= 0) {
      state.dustTimer -= dt;
      if (state.dustTimer <= 0) {
        spawnDust(turkey.x - 16, FIELD.groundY, 1, 0.65);
        state.dustTimer = 0.085;
      }
    }

    state.cameraX = Math.max(0, turkey.x - 380);
    state.bannerTime = Math.max(0, state.bannerTime - dt);
    state.shake = Math.max(0, state.shake - dt * 42);
    state.flash = Math.max(0, state.flash - dt * 2.2);
    state.gobbleTime = Math.max(0, state.gobbleTime - dt);
    state.turkeyFlash = Math.max(0, state.turkeyFlash - dt);
    updateParticles(dt);
    updateScore();

    if (state.distanceM >= TOTAL_DISTANCE_M && state.over === null) {
      events = finishEscaped(events);
    }

    return events;
  }

  function placeAt(stageIndex, localMetres, options = {}) {
    const index = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
    state.stageIndex = index;
    state.distanceM = index * STAGE_LENGTH_M + localMetres;
    state.turkey = createTurkey();
    state.turkey.x = START_X + state.distanceM * PX_PER_M;
    state.turkey.y = FIELD.groundY;
    state.turkey.onGround = true;
    state.turkey.animTime = options.animTime ?? 3.1;
    state.turkey.legPhase = options.legPhase ?? 2.2;
    state.farmer = createFarmer();
    state.farmer.distance = options.farmerDistance ?? FARMER.startDistance;
    state.lives = options.lives ?? LIVES;
    state.time = options.time ?? 3.5;
    state.bannerTime = 0;
    state.bannerText = '';
    state.over = null;
    state.particles.length = 0;
    state.shake = 0;
    state.flash = 0;
    state.hitStop = 0;
    state.gobbleTime = 0;
    state.gobbleWarned = false;
    state.turkeyFlash = 0;
    state.cameraX = Math.max(0, state.turkey.x - 380);
    state.cornPoints = options.cornPoints ?? 0;
    state.cornCount = options.cornCount ?? 0;
    state.combo = options.combo ?? 0;
    state.bestCombo = Math.max(state.combo, options.bestCombo ?? 0);
    updateScore();
  }

  reset();
  return { state, reset, step, placeAt };
}
