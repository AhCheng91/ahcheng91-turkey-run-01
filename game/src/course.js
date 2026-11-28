/* Seeded, readable obstacle phrases: room to react, corn arcs, cover, and recovery wishes. */
import { RUN, STAGES, VIEW, HAZARD } from './config.js';
import { createRandom, between, choose } from './random.js';
export function createHazard(type, x, phase = 0) {
  return { type, x, phase, hit: false, passed: false, nearest: 999, vx: type === 'knife' ? -105 : type === 'pitchfork' ? -80 : 0, initialX: x };
}
export function buildCourse(seed) {
  const rng = createRandom(seed), hazards = [], pickups = [], covers = [];
  for (const stage of STAGES) {
    const start = stage.id * RUN.stageLength * RUN.pixelsPerMetre;
    const end = start + RUN.stageLength * RUN.pixelsPerMetre;
    let x = start + 1250;
    let last = '';
    while (x < end - 650) {
      let type = choose(rng, stage.hazards);
      if (type === last) type = stage.hazards[(stage.hazards.indexOf(type) + 1) % stage.hazards.length];
      hazards.push(createHazard(type, x, between(rng, 0, Math.PI * 2)));
      const overhead = HAZARD[type].y !== undefined;
      for (let n = 0; n < 3; n++) pickups.push({ type: 'corn', x: x - 125 + n * 115, y: overhead ? -65 : -155 - Math.sin(n * Math.PI / 2) * 95, collected: false, phase: rng() * 6 });
      if (type === 'hay' || (stage.id === 1 && rng() < 0.3)) covers.push({ x: x + 220, w: 220 });
      last = type;
      x += between(rng, ...stage.spacing);
    }
    for (let n = 0; n < 3; n++) pickups.push({ type: 'wishbone', x: start + 4600 + n * 5600, y: -170, collected: false, phase: n });
  }
  return { hazards: hazards.sort((a, b) => a.x - b.x), pickups: pickups.sort((a, b) => a.x - b.x), covers };
}
export function isTurkeyInCover(course, worldX) {
  return course.covers.some(cover => worldX >= cover.x - 40 && worldX <= cover.x + cover.w + 40);
}
export function visibleCourseItems(items, camera, margin = 250) {
  return items.filter(item => !item.collected && item.x - camera > -margin && item.x - camera < VIEW.width + margin);
}
