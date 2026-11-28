import * as THREE from '../vendor/three.module.min.js';

function checkShirtTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 120;
  canvas.height = 120;
  const context = canvas.getContext('2d');
  context.fillStyle = '#b23a2c';
  context.fillRect(0, 0, 120, 120);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
    context.fillStyle = (x + y) % 2 ? '#f0e3d0' : '#b23a2c';
    context.fillRect(x * 12, y * 12, 12, 12);
    context.fillStyle = 'rgba(88,25,20,.18)';
    context.fillRect(x * 12, y * 12, 1, 12);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

function add(group, geometry, material, position, scale = null, rotation = null) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...position);
  if (scale) object.scale.set(...scale);
  if (rotation) object.rotation.set(...rotation);
  object.castShadow = true;
  object.receiveShadow = true;
  group.add(object);
  return object;
}

function makeTray(material) {
  const tray = new THREE.Group();
  add(tray, new THREE.BoxGeometry(0.5, 0.05, 0.35), material, [0, 0, 0]);
  for (const side of [-1, 1]) {
    add(tray, new THREE.BoxGeometry(0.025, 0.075, 0.36), material, [side * 0.24, 0.045, 0]);
  }
  add(tray, new THREE.BoxGeometry(0.5, 0.075, 0.025), material, [0, 0.045, -0.17]);
  add(tray, new THREE.BoxGeometry(0.5, 0.075, 0.025), material, [0, 0.045, 0.17]);
  const edge = new THREE.MeshBasicMaterial({ color: '#f1e8cd' });
  add(tray, new THREE.BoxGeometry(0.5, 0.012, 0.016), edge, [0, 0.088, -0.17]);
  return tray;
}

export function createFarmer(scene) {
  const root = new THREE.Group();
  root.name = 'the farmer';
  const shirtMaterial = new THREE.MeshStandardMaterial({ map: checkShirtTexture(), roughness: 0.88 });
  const denim = new THREE.MeshStandardMaterial({ color: '#3f6296', roughness: 0.86 });
  const skin = new THREE.MeshStandardMaterial({ color: '#d38a63', roughness: 0.8 });
  const hatMaterial = new THREE.MeshStandardMaterial({ color: '#d4aa61', roughness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: '#49332d', roughness: 0.95 });
  const metal = new THREE.MeshStandardMaterial({ color: '#c1cdd2', metalness: 0.55, roughness: 0.23 });
  const wood = new THREE.MeshStandardMaterial({ color: '#81502e', roughness: 0.85 });
  const boot = new THREE.MeshStandardMaterial({ color: '#49342f', roughness: 0.94 });

  add(root, new THREE.SphereGeometry(1, 28, 22), shirtMaterial, [0, 1.03, 0], [0.39, 0.4, 0.27]);
  add(root, new THREE.SphereGeometry(1, 24, 18), denim, [0, 0.7, 0], [0.34, 0.22, 0.25]);
  add(root, new THREE.BoxGeometry(0.47, 0.35, 0.045), denim, [0, 0.94, -0.264]);
  add(root, new THREE.BoxGeometry(0.47, 0.35, 0.045), denim, [0, 0.94, 0.264]);
  const gold = new THREE.MeshStandardMaterial({ color: '#edbd57', metalness: 0.6, roughness: 0.35 });
  for (const side of [-1, 1]) {
    add(root, new THREE.BoxGeometry(0.075, 0.34, 0.05), denim, [side * 0.2, 1.24, -0.218], null, [0.3, 0, side * -0.12]);
    add(root, new THREE.BoxGeometry(0.075, 0.34, 0.05), denim, [side * 0.2, 1.24, 0.218], null, [-0.3, 0, side * -0.12]);
    add(root, new THREE.TorusGeometry(0.035, 0.008, 6, 4), gold, [side * 0.2, 1.095, -0.296], [0.8, 1, 1], [0, 0, Math.PI / 4]);
  }
  add(root, new THREE.BoxGeometry(0.2, 0.12, 0.025), denim, [0, 0.98, -0.294]);
  add(root, new THREE.BoxGeometry(0.17, 0.008, 0.008), gold, [0, 1.035, -0.311]);

  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.18, 0.66, 0);
    root.add(leg);
    add(leg, new THREE.CylinderGeometry(0.145, 0.12, 0.46, 18), denim, [0, -0.22, 0]);
    add(leg, new THREE.CylinderGeometry(0.13, 0.14, 0.2, 16), boot, [0, -0.47, 0]);
    add(leg, new THREE.SphereGeometry(1, 20, 14), boot, [0, -0.545, -0.075], [0.15, 0.095, 0.23]);
    add(leg, new THREE.BoxGeometry(0.3, 0.045, 0.39), dark, [0, -0.615, -0.055]);
    legs.push(leg);
  }

  add(root, new THREE.CylinderGeometry(0.12, 0.14, 0.15, 18), skin, [0, 1.37, 0]);
  const head = new THREE.Group();
  head.position.set(0, 1.51, -0.015);
  root.add(head);
  add(head, new THREE.SphereGeometry(0.24, 28, 22), skin, [0, 0, 0], [1, 1, 0.96]);
  add(head, new THREE.SphereGeometry(0.225, 24, 16), new THREE.MeshStandardMaterial({ color: '#885f4c', roughness: 0.96 }), [0, -0.088, 0.008], [0.94, 0.57, 0.98]);
  const whites = new THREE.MeshStandardMaterial({ color: '#f2e9da', roughness: 0.4 });
  const pupils = new THREE.MeshStandardMaterial({ color: '#211b1a', roughness: 0.3 });
  for (const side of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.043, 14, 12), whites, [side * 0.096, 0.035, -0.208], [1, 0.8, 0.55]);
    add(head, new THREE.SphereGeometry(0.022, 12, 10), pupils, [side * 0.096, 0.03, -0.23], [1, 1, 0.6]);
    add(head, new THREE.SphereGeometry(1, 16, 12), dark, [side * 0.098, 0.095, -0.199], [0.079, 0.025, 0.035], [0, 0, side * 0.19]);
    add(head, new THREE.SphereGeometry(0.075, 16, 12), skin, [side * 0.16, -0.06, -0.145], [1, 0.72, 0.65]);
    add(head, new THREE.SphereGeometry(0.055, 14, 10), skin, [side * 0.233, -0.005, 0.015], [0.55, 1, 0.7]);
  }
  add(head, new THREE.SphereGeometry(0.09, 20, 16), skin, [0, -0.025, -0.248], [1, 0.9, 1.1]);
  add(head, new THREE.SphereGeometry(0.1, 20, 12), dark, [-0.08, -0.1, -0.229], [1.2, 0.47, 0.5], [0, 0, -0.16]);
  add(head, new THREE.SphereGeometry(0.1, 20, 12), dark, [0.08, -0.1, -0.229], [1.2, 0.47, 0.5], [0, 0, 0.16]);
  const hat = new THREE.Group(); hat.position.y = 0.18; hat.rotation.z = THREE.MathUtils.degToRad(8); head.add(hat);
  hat.name = 'farmer hat';
  add(hat, new THREE.CylinderGeometry(0.42, 0.42, 0.035, 48), hatMaterial, [0, 0, 0], [1, 1, 0.87]);
  add(hat, new THREE.CylinderGeometry(0.2, 0.22, 0.2, 36), hatMaterial, [0, 0.105, 0]);
  add(hat, new THREE.CylinderGeometry(0.214, 0.22, 0.045, 36), new THREE.MeshStandardMaterial({ color: '#805431' }), [0, 0.038, 0]);
  for (const r of [0.27, 0.32, 0.37, 0.408]) add(hat, new THREE.TorusGeometry(r, 0.003, 4, 48), wood, [0, 0.02, 0], [1, 0.87, 1], [Math.PI / 2, 0, 0]);

  const arms = [];
  const cleaver = new THREE.Group();
  const tray = makeTray(metal);
  cleaver.name = 'farmer cleaver'; tray.name = 'farmer tray';
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.36, 1.27, 0);
    root.add(arm);
    add(arm, new THREE.SphereGeometry(0.15, 22, 16), shirtMaterial, [side * 0.025, -0.13, 0], [1, 1.35, 1]);
    add(arm, new THREE.CylinderGeometry(0.154, 0.154, 0.065, 20), shirtMaterial, [side * 0.025, -0.28, 0]);
    add(arm, new THREE.CylinderGeometry(0.12, 0.105, 0.28, 20), skin, [side * 0.03, -0.43, -0.015], null, [0, 0, side * 0.1]);
    add(arm, new THREE.SphereGeometry(0.125, 20, 16), skin, [side * 0.04, -0.62, -0.04], [1, 1.05, 0.88]);
    for (let finger = 0; finger < 3; finger++) add(arm, new THREE.SphereGeometry(0.027, 10, 8), skin, [side * 0.04 - 0.06 + finger * 0.05, -0.655, -0.12], [0.8, 1.5, 0.7]);
    if (side === 1) {
      add(cleaver, new THREE.CylinderGeometry(0.033, 0.03, 0.18, 14), wood, [0.04, -0.72, -0.04]);
      add(cleaver, new THREE.BoxGeometry(0.46, 0.3, 0.035), metal, [0.17, -0.94, -0.04]);
      const bevel = new THREE.MeshBasicMaterial({ color: '#edf4ef', toneMapped: false });
      add(cleaver, new THREE.BoxGeometry(0.46, 0.016, 0.037), bevel, [0.17, -1.082, -0.04]);
      add(cleaver, new THREE.BoxGeometry(0.018, 0.23, 0.038), bevel, [0.21, -0.94, -0.04], null, [0, 0, -0.28]);
      for (const y of [-0.68, -0.75]) add(cleaver, new THREE.SphereGeometry(0.009, 8, 6), gold, [0.04, y, -0.074]);
      arm.add(cleaver);
    } else {
      tray.position.set(-0.15, -0.68, -0.16);
      tray.rotation.x = -0.32;
      arm.add(tray);
    }
    arms.push(arm);
  }

  scene.add(root);
  return { root, arms, legs, head, cleaver, tray };
}

export function animateFarmer(farmer, state, time) {
  const title = state.titlePose;
  farmer.root.position.set(state.x ?? -2.3, 0, state.z ?? 4.2);
  farmer.root.rotation.y = title ? Math.PI : 0;
  farmer.root.rotation.x = title ? 0.12 : -0.18 - (state.dash ? 0.12 : 0);
  farmer.root.scale.setScalar(state.scale ?? 1);
  const pace = state.stalled ? 0.35 : title ? 1.1 : 1 + (state.speed || 0) * 0.045;
  const phase = time * 8.4 * pace;
  farmer.legs[0].rotation.x = Math.sin(phase) * (title ? 0.12 : 0.56);
  farmer.legs[1].rotation.x = Math.sin(phase + Math.PI) * (title ? 0.12 : 0.56);
  farmer.arms[0].rotation.x = Math.sin(phase + Math.PI) * (title ? 0.12 : 0.38);
  farmer.arms[1].rotation.x = -2.55 + Math.sin(phase) * 0.14;
  farmer.arms[1].rotation.z = -0.3;
  farmer.head.rotation.y = title ? -0.1 : Math.sin(time * 2.8) * 0.12 + 1.95;
}
