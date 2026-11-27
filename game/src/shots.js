import { FIELD } from './config.js';
import { HAZARD, makeHazard } from './hazards.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './screens.js';

function controls() {
  return { jumpBuffer: 0, dashBuffer: 0, duckBuffer: 0, jumpHeld: false };
}

function addCorn(course, x, y, count, spacing = 40, arc = 0) {
  for (let index = 0; index < count; index += 1) {
    const t = count === 1 ? 0 : index / (count - 1);
    course.corns.push({
      x: x + index * spacing,
      y: y - Math.sin(t * Math.PI) * arc,
      w: 26,
      h: 28,
      active: true,
      phase: index * 0.7,
      kind: 'corn',
    });
  }
}

function clearNear(course, x, radius) {
  course.hazards = course.hazards.filter((hazard) => Math.abs(hazard.baseX - x) > radius);
  course.corns = course.corns.filter((corn) => Math.abs(corn.x - x) > radius);
}

function freezeHud(world, options = {}) {
  const state = world.state;
  if (options.lives !== undefined) state.lives = options.lives;
  if (options.farmerDistance !== undefined) state.farmer.distance = options.farmerDistance;
  if (options.combo !== undefined) state.combo = options.combo;
  if (options.cornPoints !== undefined) state.cornPoints = options.cornPoints;
  if (options.cornCount !== undefined) state.cornCount = options.cornCount;
  if (options.score !== undefined) state.score = options.score;
  else state.score = Math.floor(state.distanceM) * 10 + state.cornPoints;
  state.bannerTime = 0;
  state.bannerText = '';
  state.shake = 0;
  state.flash = 0;
  state.hitStop = 0;
  state.cameraX = Math.max(0, state.turkey.x - 380);
}

function farmShot(world) {
  world.placeAt(0, 212, { farmerDistance: 9, lives: 2, time: 4.2, cornPoints: 840, combo: 3, cornCount: 12 });
  const state = world.state;
  const cameraX = 12400;
  state.turkey.x = cameraX + 430;
  state.distanceM = 212;
  const course = state.stages[0];
  clearNear(course, state.turkey.x, 1100);

  const turkeyX = state.turkey.x;
  const bale = makeHazard(HAZARD.HAYBALE, turkeyX - 98, { variant: 1 });
  course.hazards.push(bale);
  course.hazards.push(makeHazard(HAZARD.GOOSE, turkeyX + 306, { phase: 1.2 }));
  course.hazards.push(makeHazard(HAZARD.PUMPKIN, turkeyX + 442, { phase: 0.4, variant: 1 }));
  course.hazards.push(makeHazard(HAZARD.FENCE, turkeyX + 680, { variant: 2 }));
  addCorn(course, turkeyX + 177, FIELD.groundY - 68, 2, 60, 0);

  const turkey = state.turkey;
  turkey.onGround = false;
  turkey.y = FIELD.groundY - 110;
  turkey.vy = 0;
  turkey.duckTime = 0;
  turkey.stumbleTime = 0;
  turkey.dashTime = 0;
  turkey.dashGraceTime = 0;
  turkey.legPhase = 2.4;

  freezeHud(world, { lives: 2, farmerDistance: 9, combo: 3, cornPoints: 840, cornCount: 12, score: 3840 });
  state.farmer.lunge = 0.25;
  state.farmer.screenX = 250;
  const featherColours = ['#e8a13a', '#c8552b', '#f0cc7d'];
  for (let index = 0; index < 3; index += 1) {
    state.particles.push({
      kind: 'feather',
      x: turkeyX - 110 - index * 25,
      y: turkey.y - 170 + index * 20,
      life: 1.1 + index * 0.1,
      maxLife: 1.5,
      size: 8 + index,
      rot: 0.6 + index * 1.1,
      colour: featherColours[index],
    });
  }
  state.cameraX = cameraX;
  state.gobbleTime = 0.6;
  state.gobbleWarned = true;
  return { screen: SCREEN_PLAY, best: 4820, time: state.time };
}

function kitchenShot(world) {
  world.placeAt(2, 168, { farmerDistance: 7, lives: 1, time: 5.0, cornPoints: 1460, combo: 4, cornCount: 23 });
  const state = world.state;
  const course = state.stages[2];
  clearNear(course, state.turkey.x, 1150);

  const turkeyX = state.turkey.x;
  const flame = makeHazard(HAZARD.FLAME, turkeyX - 40, { phase: 0 });
  flame.h = 240;
  flame.y = FIELD.groundY - 240;
  flame.baseY = flame.y;
  flame.active = true;
  flame.warn = false;
  flame.intensity = 1;
  flame.oven = false;
  course.hazards.push(flame);

  const oven = makeHazard(HAZARD.FLAME, turkeyX - 209, { phase: 0 });
  oven.h = 124;
  oven.y = FIELD.groundY - 124;
  oven.baseY = oven.y;
  oven.active = false;
  oven.warn = false;
  oven.intensity = 0;
  course.hazards.push(oven);

  const knifeA = makeHazard(HAZARD.KNIFE, turkeyX + 185, { phase: 0.6 });
  const knifeB = makeHazard(HAZARD.KNIFE, turkeyX + 385, { phase: 2.1 });
  for (const knife of [knifeA, knifeB]) {
    knife.y = FIELD.groundY - 337;
    knife.baseY = knife.y;
    course.hazards.push(knife);
  }

  const pot = makeHazard(HAZARD.POT, turkeyX + 491, { phase: 0.8, variant: 1 });
  course.hazards.push(pot);
  const steam = makeHazard(HAZARD.STEAM, turkeyX + 593, { phase: 0.2 });
  steam.active = true;
  steam.intensity = 1;
  steam.warn = false;
  course.hazards.push(steam);

  const turkey = state.turkey;
  turkey.onGround = false;
  turkey.y = FIELD.groundY - 150;
  turkey.vy = 0;
  turkey.duckTime = 0;
  turkey.stumbleTime = 0;
  turkey.dashTime = 0;
  turkey.dashGraceTime = 0;
  turkey.legPhase = 3.1;

  freezeHud(world, { lives: 1, farmerDistance: 7, combo: 4, cornPoints: 1460, cornCount: 23, score: 11250 });
  state.farmer.lunge = 0.2;
  state.farmer.screenX = 220;
  state.distanceM = 968;
  state.cameraX = Math.max(0, state.turkey.x - 560);
  return { screen: SCREEN_PLAY, best: 12640, time: state.time };
}

export function stageShot(name, world, seed = 1) {
  world.reset(seed);
  const state = world.state;

  if (name === 'farm') return farmShot(world);
  if (name === 'kitchen') return kitchenShot(world);

  if (name === 'caught') {
    state.stageIndex = 2;
    state.time = 3.4;
    state.distanceM = 1187;
    state.lives = 0;
    state.farmer.distance = 0;
    state.cornPoints = 1840;
    state.score = 11870 + 1840;
    state.combo = 0;
    return { screen: SCREEN_CAUGHT, best: 13710, time: state.time };
  }

  if (name === 'escaped') {
    state.stageIndex = 1;
    state.time = 2.8;
    state.distanceM = 1200;
    state.lives = 3;
    state.farmer.distance = 26;
    state.cornPoints = 2750;
    state.score = 12000 + 2750 + 500;
    return { screen: SCREEN_ESCAPED, best: 15250, time: state.time };
  }

  state.time = 2.2;
  state.distanceM = 0;
  state.lives = 3;
  state.farmer.distance = 78;
  state.score = 0;
  return { screen: SCREEN_TITLE, best: 0, time: state.time };
}
