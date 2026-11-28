// Schedule distance-based obstacle and pickup waves and manage their active pools.
import * as THREE from '../vendor/three.module.min.js';
import { GAME, stageAt } from './config.js';
import { createRandom } from './random.js';

export function createDirector(seed = 0x71a9c3) {
  const random = createRandom(seed);
  let next = 22;
  let bone = 250;
  const waves = [];
  function advance(distance, emit) {
    while (next < distance + 100 && next < 866) {
      const at = next;
      const stage = at >= 600 ? 'kitchen' : at >= 300 ? 'orchard' : 'farmyard';
      const tutorial = waves.length < 4;
      const tutorialIndex = waves.length;
      const freeLane = tutorial ? [1, 2, 0, 2][tutorialIndex] : Math.floor(random() * 3);
      const lanes = [0, 1, 2].filter((lane) => lane !== freeLane);
      const count = random() < 0.22 + at / 1800 ? 2 : 1;
      const pool = stage === 'kitchen' ? ['knife', 'flame', 'knife', 'flame'] : ['hay', 'fence', 'mud', 'hay', 'fence'];
      const hazards = tutorial
        ? [{ type: ['hay', 'hay', 'fence', 'mud'][tutorialIndex], lane: tutorialIndex === 0 ? 0 : 1, at, stage }]
        : lanes.slice(0, count).map((lane) => ({ type: pool[Math.floor(random() * pool.length)], lane, at, stage }));
      waves.push({ at, freeLane, hazards: hazards.map((h) => h.lane) });
      for (const hazard of hazards) emit({ ...hazard, freeLane, waveAt: at });
      const type = stage === 'kitchen' ? 'pie' : stage === 'orchard' ? 'apple' : 'corn';
      const countPickups = random() < 0.5 ? 3 : 5;
      for (let i = 0; i < countPickups; i++) emit({ type, lane: freeLane, at: at + i * 1.8, stage });
      next += tutorialIndex < 3 ? [22, 14, 18][tutorialIndex] : 14 + random() * (8 - Math.min(at / 900, 1) * 3);
    }
    while (bone <= distance + 100 && bone < 900) {
      emit({ type: 'wishbone', lane: Math.floor(random() * 3), at: bone, stage: bone >= 600 ? 'kitchen' : 'orchard' });
      bone += 250;
    }
  }
  return { advance, waves };
}

export function createSpawner(scene, state, { obstacles, pickups, animateHazard, animatePickup }) {
  const group = new THREE.Group(); group.name = 'distance-directed hazards and pickups'; scene.add(group);
  let director = createDirector();

  function spawn({ type, lane, at, stage = stageAt(at).id, ...extra }) {
    const builder = pickups[type] || obstacles[type];
    if (!builder) throw new Error(`Unknown track object: ${type}`);
    const root = type === 'flame' ? builder((at % 7) * 0.19) : builder(stage);
    Object.assign(root.userData, { lane, at, checked: false, age: 0, clearance: Infinity, ...extra });
    if (root.userData.light) root.userData.light.visible = false;
    root.position.set(GAME.laneX[lane], 0, state.distance - at);
    group.add(root); return root;
  }
  function remove(object) {
    group.remove(object);
    // Shared geometry/materials stay cached; stage tint copies belong to this instance.
    object.traverse((m) => { if (m.userData.ownedMaterial) m.material.dispose(); });
  }
  function clear() { for (const object of [...group.children]) remove(object); }
  function update(dt, checkObject) {
    for (const object of [...group.children]) {
      const d = object.userData;
      d.age += dt; object.position.z = state.distance - d.at;
      if (d.pickup) animatePickup(object, d.age); else animateHazard(object, state.time);
      checkObject(object);
      if (object.position.z > 13 || (d.pickup && d.checked)) remove(object);
    }
  }
  return {
    group, spawn, clear, update,
    get waves() { return director.waves; },
    advance(distance) { director.advance(distance, spawn); },
    reset(seed) { director = createDirector(seed); },
    trim(stage) { for (const object of [...group.children]) if (object.userData.at < stage.start - 1) remove(object); },
  };
}
