// Animate the scene, frozen shot poses, dust, feathers, and on-screen effects.
import * as THREE from '../vendor/three.module.min.js';
import { clamp } from './random.js';
import { animateTurkey } from './turkey.js';
import { animateFarmer } from './farmer.js';
import { animateHazard } from './hazards.js';
import { animatePickup } from './pickups.js';

export function createPresentation({ view, ground, farmyard, kitchen, turkey, farmer, endings, hud, spawner, state, getShot }) {
  const { scene } = view, dynamic = spawner.group;
  let visualTime = 0, featherLife = 0;
  const pickupLight = new THREE.PointLight('#ffc86c', 0, 1.8, 2); scene.add(pickupLight);
  const hitVignette = document.querySelector('#hit-vignette');
  const transitionWash = document.querySelector('#transition-wash');
  const dustGroup = new THREE.Group(); scene.add(dustGroup);
  const dustPuffs = Array.from({ length: 5 }, (_, i) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({
      color: '#d7a070', transparent: true, opacity: 0.18, depthWrite: false,
    }));
    puff.position.set((i - 2) * 0.15, 0.06, 0.2 + i * 0.23); dustGroup.add(puff); return puff;
  });
  const feathers = new THREE.Group(); scene.add(feathers);
  const featherParticles = Array.from({ length: 16 }, (_, i) => {
    const feather = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshStandardMaterial({ color: i % 2 ? '#e9b773' : '#b97848' }));
    feather.scale.set(0.55, 2.4, 0.3); feather.visible = false; feathers.add(feather); return feather;
  });
  const speedLines = new THREE.Group(); view.camera.add(speedLines);
  for (const [x, y, angle, length] of [[-1.65, 0.9, -0.2, 1.5], [1.65, 0.5, 0.18, 1.15], [-1.25, -0.75, 0.13, 1.1], [1.38, -0.9, -0.12, 1.45]]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.013, length, 0.01), new THREE.MeshBasicMaterial({ color: '#ffe0a1', transparent: true, opacity: 0.45, depthWrite: false }));
    line.position.set(x, y, -3.3); line.rotation.z = angle; speedLines.add(line);
  }

  function render(dt) {
    const stagedShot = getShot();
    const active = state.mode === 'play', paused = state.mode === 'paused', title = state.mode === 'title';
    const ending = state.mode === 'caught' || state.mode === 'escaped';
    if (!paused && !state.pausedShot) visualTime += dt;
    const poseTime = stagedShot ? stagedShot.phase : title ? visualTime : state.time;
    turkey.root.visible = farmer.root.visible = !ending;
    ground.root.visible = farmyard.group.visible = !ending && state.stage.id !== 'kitchen';
    dynamic.visible = !ending;
    const nearestCob = dynamic.children.filter((o) => o.userData.type === 'corn' && !o.userData.checked)
      .reduce((best, o) => !best || Math.abs(o.position.z) < Math.abs(best.position.z) ? o : best, null);
    pickupLight.intensity = nearestCob && !ending ? 0.55 : 0;
    if (nearestCob) pickupLight.position.copy(nearestCob.position).add(new THREE.Vector3(0, 0.8, 0));
    animateTurkey(turkey, {
      mode: active && !state.pausedShot ? 'play' : state.mode, titlePose: title, titleScale: title ? 1.38 : 1,
      x: title ? -1.55 : state.x, jumpY: title ? 0 : state.jumpY, sliding: state.slidingTimer > 0,
      dash: state.dashTimer > 0, hit: state.hitTimer > 0,
    }, poseTime);
    animateFarmer(farmer, {
      titlePose: title, x: title ? 2.7 : -2.0,
      z: title ? -4.8 : clamp(4.6 + (9 - state.gap) * 0.12, 3.5, 5.55),
      scale: title ? 1.15 : clamp(0.78 + (9 - state.gap) * 0.025, 0.59, 1.0),
      speed: state.speed, stalled: state.farmerStall > 0, dash: state.dashTimer > 0,
    }, poseTime);
    if (stagedShot?.turkey) {
      const pose = stagedShot.turkey;
      turkey.root.position.set(...pose.position); turkey.root.rotation.y = pose.yaw;
      turkey.root.scale.setScalar(pose.scale); turkey.bodyMotion.position.y = 0;
      if (pose.pose === 'cover') {
        turkey.tail.rotation.set(0.08, 0, 0); turkey.wings[0].rotation.z = THREE.MathUtils.degToRad(60); turkey.wings[1].rotation.z = THREE.MathUtils.degToRad(-60);
        turkey.feet.forEach((foot) => { foot.rotation.x = 0; });
      } else if (pose.pose === 'jump') {
        turkey.wings[0].rotation.z = THREE.MathUtils.degToRad(-25); turkey.wings[1].rotation.z = THREE.MathUtils.degToRad(25);
        turkey.feet[0].rotation.x = -0.5; turkey.feet[1].rotation.x = 0.65;
      } else {
        turkey.root.scale.y *= 0.75; turkey.tail.rotation.x = 1.02;
        turkey.wings[0].rotation.z = THREE.MathUtils.degToRad(60); turkey.wings[1].rotation.z = THREE.MathUtils.degToRad(-60);
        turkey.feet[0].rotation.x = 0.7; turkey.feet[1].rotation.x = 0.6;
      }
    }
    if (stagedShot?.farmer) {
      const pose = stagedShot.farmer;
      farmer.root.position.set(...pose.position); farmer.root.scale.setScalar(pose.scale); farmer.root.rotation.y = pose.yaw;
      farmer.root.rotation.x = -0.1; farmer.head.rotation.y = pose.headYaw ?? -0.12;
      farmer.cleaver.rotation.set(0, pose.cleaverYaw ?? 0, pose.cleaverRoll ?? 0);
      farmer.arms[1].rotation.set(-2.9, 0, -0.32); farmer.arms[0].rotation.set(-0.28, 0, -0.18);
      farmer.legs[0].rotation.x = 0.42; farmer.legs[1].rotation.x = -0.45;
    }
    ground.update(title ? 0 : state.distance);
    farmyard.update(title || state.pausedShot ? 0 : state.distance);
    kitchen.update(state.distance, poseTime); kitchen.root.visible = !ending && state.stage.id === 'kitchen';
    if (ending) endings.update(stagedShot ? stagedShot.phase : visualTime);
    if (state.pausedShot && !ending) for (const object of dynamic.children) {
      if (object.userData.pickup) animatePickup(object, poseTime); else animateHazard(object, object.userData.type === 'flame' ? 0.1 : poseTime);
      if (Number.isFinite(object.userData.shotX)) object.position.x = object.userData.shotX;
      if (object.userData.shotScale) object.scale.setScalar(object.userData.shotScale);
      if (object.userData.type === 'knife') {
        object.rotation.z = object.userData.shotAngle || 0;
        object.position.y = object.userData.shotY ?? 0.55;
        const spin = object.children.find((child) => child.isGroup); if (spin) spin.rotation.y = 0;
      }
    }
    dustGroup.position.set(state.x, 0, 0);
    dustGroup.visible = active && (['2-farmyard', '3-kitchen'].includes(stagedShot?.name) || state.jumpY < 0.1 && !state.pausedShot);
    dustPuffs.forEach((p, i) => { const pulse = Math.max(0, Math.sin((poseTime + i * 0.22) * 8)); p.scale.set(1.1 + pulse * 0.6, 0.2, 0.75 + pulse * 0.28); });
    if (stagedShot?.name === '2-farmyard') dustPuffs.forEach((p, i) => {
      p.position.set(Math.sin(i * 2.3) * 0.65, 0.17 + i * 0.045, 0.3 + i * 0.24);
      p.scale.set(2.3, 1.15 + i * 0.1, 1.7); p.material.opacity = 0.14 - i * 0.018;
    });
    if (stagedShot?.name === '3-kitchen') {
      dustGroup.position.copy(turkey.root.position);
      dustPuffs.forEach((p, i) => {
        p.position.set(-0.12 - i * 0.08, 0.025, 0.06 + i * 0.035);
        p.scale.set(0.36 + i * 0.06, 0.16, 0.2); p.material.opacity = 0.13 - i * 0.018;
      });
    }
    if (!paused) featherLife = Math.max(0, featherLife - dt);
    featherParticles.forEach((p, i) => {
      const t = 0.85 - featherLife; p.visible = featherLife > 0 && !ending;
      p.position.set(Math.sin(i * 7.3) * t * 2.2, Math.cos(i * 4) * t + 1.5 * t - t * t * 3, Math.cos(i * 5) * t * 2);
      p.rotation.set(t * (i + 2), i, t * 6);
    });
    speedLines.visible = active && state.dashTimer > 0;
    hitVignette.style.opacity = String(ending ? 0 : Math.min(1, state.hitTimer * 1.8));
    transitionWash.style.opacity = String(Math.sin(state.transition / 1.2 * Math.PI) * 0.6);
    if (active || paused) { state.dt = paused || state.pausedShot ? 0 : dt; hud.update(state); }
    view.renderFrame(paused ? 0 : dt, { mode: title ? 'title' : ending ? state.mode : 'play', playerX: state.x, shake: state.shake });
  }
  return {
    render,
    hit() { featherLife = 0.85; feathers.position.set(state.x, 0.8 + state.jumpY, 0); },
    reset() {
      featherLife = 0; farmer.cleaver.rotation.set(0, 0, 0);
      dustPuffs.forEach((p, i) => { p.position.set((i - 2) * 0.15, 0.06, 0.2 + i * 0.23); p.material.opacity = 0.18; });
    },
  };
}
