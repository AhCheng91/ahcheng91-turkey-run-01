// Own the run's movement, collisions, scoring, pursuit gap, lives, and stage rules.
import * as THREE from '../vendor/three.module.min.js';
import { GAME, STAGES, stageAt, speedAt } from './config.js';
import { clamp } from './random.js';

function readBestScore() {
  try { const n = Number(localStorage.getItem('fowl-play-best') || 0); return Number.isFinite(n) ? Math.max(0, n) : 0; }
  catch { return 0; }
}

export function createRunState() {
  return {
    mode: 'title', distance: 0, score: 0, bestScore: readBestScore(), newBest: false,
    time: 0, corn: 0, combo: 1, bestCombo: 1, lives: GAME.startLives, gap: GAME.startGap,
    charges: GAME.decoyCharges, lane: 1, x: 0, previousX: 0, targetX: 0, laneFrom: 0, laneTimer: 1,
    jumpTimer: 0, jumpDuration: GAME.jumpDuration, jumpY: 0, flapUsed: false, flapLift: 0,
    slidingTimer: 0, dashTimer: 0, dashCooldown: 0, decoyTimer: 0, invulnerable: 0,
    hitTimer: 0, slowTimer: 0, shake: 0, puddleTimer: 0, footstepTimer: 0, farmerStall: 0,
    speed: GAME.baseSpeed, stage: STAGES[0], stageIndex: 0, accumulator: 0, transition: 0,
    pausedShot: false, dt: GAME.fixedStep, hits: 0, closeShaves: 0,
  };
}

export function createRun(state, { input, audio, hud, screens, spawner, params, demo, shot, onStage, onFinish, onReset, onHit }) {
  const demoEvents = [];
  let demoIndex = 0;
  let demoAt30 = null;

  function setStage(stage, announce = false) {
    const changed = state.stage.id !== stage.id;
    state.stage = stage; state.stageIndex = STAGES.indexOf(stage); onStage(stage);
    if (changed && announce) {
      state.transition = 1.2; hud.announce(stage); audio.play('transition'); spawner.trim(stage);
    }
  }
  function registerNearMiss() {
    state.combo = Math.min(5, state.combo + 1); state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.score += 50; state.closeShaves += 1;
    hud.showCombo(state.combo, state.x); audio.play('near', state.combo);
  }
  function collectPickup(object) {
    const data = object.userData;
    state.score += data.score;
    if (data.type === 'wishbone') { state.lives = Math.min(GAME.maxLives, state.lives + 1); audio.play('wishbone'); }
    else { state.corn += 1; state.gap = Math.min(16, state.gap + data.gap); audio.play('corn'); }
    data.checked = true; object.visible = false;
  }
  function hitFarmer() {
    if (state.invulnerable > 0 || state.mode !== 'play') return;
    state.hits += 1; state.lives = Math.max(0, state.lives - 1);
    state.gap = Math.max(0, state.gap - 4); state.combo = 1;
    state.invulnerable = 0.12; state.hitTimer = 0.65; state.slowTimer = 0.4; state.shake = 1;
    onHit(); audio.play('hit');
    if (state.lives <= 0 || state.gap <= 0) finish('caught');
  }
  function updateActions(dt) {
    const left = input.take('left'), right = input.take('right');
    if (left || right) {
      state.lane = clamp(state.lane + (right ? 1 : -1), 0, 2);
      state.laneFrom = state.x; state.targetX = GAME.laneX[state.lane]; state.laneTimer = 0;
    }
    if (input.take('jump')) {
      if (state.jumpTimer <= 0) {
        state.jumpTimer = 0.001; state.jumpDuration = GAME.jumpDuration; state.flapLift = 0; state.flapUsed = false;
        state.slidingTimer = 0; audio.play('jump');
      } else if (!state.flapUsed && state.jumpTimer > 0.2) {
        state.flapUsed = true; state.flapLift = 0.42; state.jumpDuration += 0.18; audio.play('flap');
      }
    }
    if (input.take('slide') && state.jumpTimer <= 0) { state.slidingTimer = GAME.slideDuration; audio.play('slide'); }
    if (input.take('dash') && state.dashCooldown <= 0) {
      state.dashTimer = GAME.dashDuration; state.dashCooldown = GAME.dashCooldown; audio.play('dash');
    }
    if (input.take('decoy') && state.charges > 0) {
      state.charges--; state.decoyTimer = GAME.decoyDuration; state.farmerStall = GAME.decoyDuration;
      state.gap = Math.min(16, state.gap + 1.1); audio.play('decoy');
    }
    state.laneTimer = Math.min(1, state.laneTimer + dt / 0.12);
    const p = state.laneTimer; state.x = THREE.MathUtils.lerp(state.laneFrom, state.targetX, p * p * (3 - 2 * p));
    if (state.jumpTimer > 0) {
      state.jumpTimer += dt;
      const phase = clamp(state.jumpTimer / state.jumpDuration, 0, 1);
      state.jumpY = Math.sin(phase * Math.PI) * (1.48 + state.flapLift);
      if (phase >= 1) { state.jumpTimer = 0; state.jumpY = 0; state.flapUsed = false; state.flapLift = 0; }
    }
    for (const key of ['slidingTimer', 'dashTimer', 'dashCooldown', 'decoyTimer', 'farmerStall', 'puddleTimer']) state[key] = Math.max(0, state[key] - dt);
  }
  function updateObjects(dt) {
    const feet = state.jumpY + 0.04;
    const head = state.jumpY + (state.slidingTimer > 0 ? 0.66 : 1.58);
    spawner.update(dt, (object) => {
      const d = object.userData, z = object.position.z;
      const dx = Math.abs(state.x - GAME.laneX[d.lane]);
      if (d.pickup) {
        if (!d.checked && Math.abs(z) < 0.7 && dx < 0.65 && feet < 1.35) collectPickup(object);
      } else {
        const c = d.collider;
        if (!d.checked && Math.abs(z) <= c.halfDepth + 0.28) {
          const sideClearance = dx - c.halfWidth - 0.28;
          if (c.noHit) {
            if (d.type === 'mud' && sideClearance < 0 && feet < 0.16) {
              state.puddleTimer = 0.24; state.gap = Math.max(0, state.gap - GAME.puddleGapLossPerSecond * dt);
            }
          } else if (d.active) {
            const verticalClearance = Math.max(feet - c.top, c.bottom - head);
            const clearance = Math.max(sideClearance, verticalClearance);
            d.clearance = Math.min(d.clearance, clearance);
            if (clearance < 0 && state.dashTimer <= 0 && !d.wasHit) { d.wasHit = true; hitFarmer(); }
          }
        }
        if (!d.checked && z > c.halfDepth + 0.28) {
          d.checked = true;
          if (!d.wasHit && !c.noHit && d.clearance >= 0 && d.clearance <= 0.4) registerNearMiss();
        }
      }
    });
  }
  function driveDemo() {
    const script = [{ at: 40, action: 'jump' }, { at: 55, action: 'slide' }, { at: 70, action: 'right' }];
    while (demoIndex < script.length && state.distance >= script[demoIndex].at) {
      const event = script[demoIndex++]; input.inject(event.action);
      demoEvents.push({ action: event.action, distance: Number(state.distance.toFixed(2)), time: Number(state.time.toFixed(2)) });
    }
    if (demoIndex < 3 || state.distance < 82) return;
    const wave = spawner.waves.find((w) => w.at > state.distance + 3 && w.at < state.distance + 13);
    if (wave && state.lane !== wave.freeLane && state.laneTimer >= 1) input.inject(wave.freeLane > state.lane ? 'right' : 'left');
  }
  function update(realDt) {
    if (state.mode !== 'play') return;
    state.time += realDt;
    const dt = realDt * (state.slowTimer > 0 ? 0.35 : 1);
    for (const key of ['invulnerable', 'hitTimer', 'slowTimer', 'transition']) state[key] = Math.max(0, state[key] - realDt);
    state.shake = Math.max(0, state.shake - realDt * 2.4);
    if (demo) driveDemo();
    state.previousX = state.x; updateActions(dt);
    state.speed = speedAt(state.distance) * (state.dashTimer > 0 ? GAME.dashMultiplier : 1) * (state.puddleTimer > 0 ? 0.62 : 1);
    state.footstepTimer -= dt;
    if (state.footstepTimer <= 0 && state.jumpY < 0.1) { audio.play('step'); state.footstepTimer = 0.34 * GAME.baseSpeed / state.speed; }
    const before = state.distance;
    state.distance = Math.min(900, state.distance + state.speed * dt);
    state.score += (state.distance - before) * 10;
    state.gap = clamp(state.gap + dt * (state.farmerStall > 0 ? 0.7 : state.dashTimer > 0 ? 0.12 : -0.035), 0, 16);
    if (Math.floor(state.distance / 100) > Math.floor(before / 100)) state.charges++;
    if (stageAt(state.distance).id !== state.stage.id) setStage(stageAt(state.distance), true);
    spawner.advance(state.distance); updateObjects(dt);
    if (demo && !demoAt30 && state.time >= 30 - 1e-8) demoAt30 = {
      time: Number(state.time.toFixed(3)), distance: Number(state.distance.toFixed(3)), score: Math.floor(state.score),
      lives: state.lives, hits: state.hits, finite: Number.isFinite(state.score), freeLaneViolations: spawner.waves.filter((w) => w.hazards.includes(w.freeLane)).length,
    };
    if (state.gap <= 0) finish('caught');
    if (state.distance >= 900 && state.mode === 'play') finish('escaped');
  }
  function finish(result, save = true) {
    if (state.mode !== 'play') return;
    state.score = Math.round(state.score);
    state.mode = result; state.newBest = Math.floor(state.score) > state.bestScore;
    if (save) {
      state.bestScore = Math.max(state.bestScore, Math.floor(state.score));
      try { localStorage.setItem('fowl-play-best', String(state.bestScore)); } catch { /* storage optional */ }
      screens.setBest(state.bestScore);
    }
    audio.setPlaying(false); hud.setVisible(false); screens.showEnding(result, state);
    onFinish(result); audio.play(result === 'escaped' ? 'escape' : 'catch');
  }
  function reset() {
    onReset(); spawner.clear();
    Object.assign(state, {
      mode: 'play', distance: 0, score: 0, time: 0, corn: 0, combo: 1, bestCombo: 1, lives: GAME.startLives,
      gap: GAME.startGap, charges: GAME.decoyCharges, lane: 1, x: 0, previousX: 0, targetX: 0, laneFrom: 0, laneTimer: 1,
      jumpTimer: 0, jumpY: 0, flapUsed: false, flapLift: 0, slidingTimer: 0, dashTimer: 0, dashCooldown: 0,
      decoyTimer: 0, invulnerable: 0, hitTimer: 0, slowTimer: 0, shake: 0, puddleTimer: 0, footstepTimer: 0,
      farmerStall: 0, speed: GAME.baseSpeed, accumulator: 0, transition: 0, pausedShot: false, hits: 0, closeShaves: 0, newBest: false,
    });
    spawner.reset(Number(params.get('seed')) || 0x71a9c3); demoIndex = 0; demoAt30 = null; demoEvents.length = 0;
    setStage(STAGES[0]); screens.showPlay(); hud.setVisible(true);
    input.clearEdges(); audio.setPlaying(!shot); audio.play('start'); spawner.advance(0);
  }
  function pause() {
    if (state.mode === 'play') { state.mode = 'paused'; audio.setPlaying(false); screens.setPaused(true); }
    else if (state.mode === 'paused') { state.mode = 'play'; audio.setPlaying(true); screens.setPaused(false); }
    state.accumulator = 0; input.clearEdges();
  }
  function getDiagnostics() {
    return { mode: state.mode, time: state.time, distance: state.distance, score: state.score, lives: state.lives,
      hits: state.hits, closeShaves: state.closeShaves, stage: state.stage.id, finite: [state.score, state.distance, state.gap].every(Number.isFinite),
      waves: spawner.waves.length, freeLaneViolations: spawner.waves.filter((w) => w.hazards.includes(w.freeLane)),
      firstObstacle: spawner.waves[0]?.at, demoEvents: [...demoEvents], demoAt30, audio: audio.status(), objects: spawner.group.children.length };
  }
  return { update, reset, pause, finish, setStage, getDiagnostics };
}
