// Frozen poses of the game's own scene, camera, characters, hazards and HUD.
const aliases = { title: '1-cover', cover: '1-cover', start: '1-cover', farmyard: '2-farmyard', play: '2-farmyard', kitchen: '3-kitchen', escaped: '4-escaped', end: '4-escaped' };
const camera = (position, target, fov = 48) => ({ position, target, fov });

export function stageShot(name) {
  name = aliases[name] || name;
  if (!['1-cover', '2-farmyard', '3-kitchen', '4-escaped'].includes(name)) return null;
  document.documentElement.dataset.shot = name;
  const shot = { name, phase: 0.32, state: { pausedShot: true, time: 18, gap: 9, dt: 0, newBest: false, bestScore: 0 }, objects: [] };
  if (name === '1-cover') {
    shot.camera = camera([1.7, 2.2, 9], [0.3, 2.3, -5]);
    shot.camera.sun = [-16, 6, -12];
    shot.turkey = { position: [0.95, 0, 3.25], scale: 1.67, yaw: Math.PI + 0.4, pose: 'cover' };
    shot.farmer = { position: [3.62, 0, 3.25], scale: 1.34, yaw: Math.PI + 0.65, headYaw: -0.5, cleaverYaw: 0, cleaverRoll: 0 };
  } else if (name === '2-farmyard') {
    Object.assign(shot.state, { distance: 120, score: 3840, lives: 3, jumpY: 1.08, jumpTimer: 0.34, x: 0.55, corn: 12 });
    shot.camera = camera([0.15, 2.05, 10.4], [0.05, 3.9, -6]);
    shot.turkey = { position: [0.1, 2.3, 0.35], scale: 2.25, yaw: Math.PI - 0.4, pose: 'jump' };
    shot.farmer = { position: [-3.4, 0, 3.5], scale: 1.6, yaw: Math.PI - 0.25 };
    shot.objects = [
      { type: 'hay', lane: 1, at: 120.1, shotX: 0.55 }, { type: 'fence', lane: 1, at: 138 },
      ...[119.5, 126.5, 136].map((at) => ({ type: 'corn', lane: 2, at, shotX: 2.1 })),
    ];
  } else if (name === '3-kitchen') {
    Object.assign(shot.state, { distance: 760, score: 21460, lives: 2, gap: 7, time: 38, slidingTimer: 0.4, x: 0.35, lane: 1 });
    shot.camera = camera([0.4, 2.25, 8.5], [0, 1.9, -6], 46);
    shot.turkey = { position: [0.44, 0.02, 3.14], scale: 1.08, yaw: -0.8, pose: 'slide' };
    shot.farmer = { position: [-2.58, 0, 3.05], scale: 1.13, yaw: Math.PI + 0.3, headYaw: -0.3 };
    shot.objects = [];
  } else {
    Object.assign(shot.state, { distance: 900, score: 26120, time: 118, corn: 34, lives: 2, bestCombo: 5, newBest: true });
    shot.camera = camera([0, 2.9, 10.2], [0, 5.1, -8]);
  }
  return shot;
}
