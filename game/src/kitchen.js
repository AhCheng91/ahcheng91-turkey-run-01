// Dress the kitchen corridor, its glowing ranges, utensils, and final escape door.
import * as THREE from '../vendor/three.module.min.js';
import { mesh, glowSprite, ovenDoor } from './hazards.js';
import { posePosterFarmer } from './screens.js';

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
const cube = new THREE.BoxGeometry(1, 1, 1);
function block(root, material, position, size) { return mesh(root, cube, material, position, size); }
function canvasTexture(paint, repeat) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  paint(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4;
  return t;
}
function tileTexture() {
  return canvasTexture((x) => {
    x.fillStyle = '#e6d4b5'; x.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      const g = x.createLinearGradient(col * 64, row * 64, col * 64 + 64, row * 64 + 64);
      g.addColorStop(0, '#f2e4ca'); g.addColorStop(0.6, '#e4d0ae'); g.addColorStop(1, '#c9ac8b');
      x.fillStyle = g; x.fillRect(col * 64 + 2, row * 64 + 2, 60, 60);
      x.strokeStyle = '#aa9482'; x.lineWidth = 1; x.strokeRect(col * 64, row * 64, 64, 64);
    }
  }, [2, 86]);
}
function clothTexture() {
  return canvasTexture((x) => {
    x.fillStyle = '#f3d8b5'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      x.fillStyle = (i + j) % 2 ? '#b65546' : i % 2 ? '#762f32' : '#ead4b6';
      x.fillRect(i * 32, j * 32, 32, 32);
    }
  }, [1, 180]);
}
function pot(root, copper, x, y, z, size = 1) {
  const group = new THREE.Group(); group.position.set(x, y, z); group.scale.setScalar(size); root.add(group);
  mesh(group, new THREE.CylinderGeometry(0.28, 0.22, 0.4, 28, 1, true), copper, [0, 0, 0]);
  mesh(group, new THREE.CylinderGeometry(0.22, 0.18, 0.055, 28), copper, [0, -0.2, 0]);
  mesh(group, new THREE.CircleGeometry(0.257, 28), mat('#30272b'), [0, 0.17, 0]).rotation.x = -Math.PI / 2;
  const rim = mesh(group, new THREE.TorusGeometry(0.28, 0.025, 8, 32), copper, [0, 0.2, 0]); rim.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    const handle = mesh(group, new THREE.TorusGeometry(0.1, 0.025, 5, 10), copper, [side * 0.29, 0.08, 0]); handle.rotation.y = Math.PI / 2;
  }
  return group;
}

export function createKitchen(scene) {
  const root = new THREE.Group(); root.name = 'enclosed five-metre kitchen corridor'; root.visible = false;
  const soot = mat('#70636a', { roughness: 0.95, emissive: '#4b3b37', emissiveIntensity: 0.25 });
  const cream = mat('#d7b98b');
  const wood = mat('#a77543');
  const iron = mat('#343039', { metalness: 0.6, roughness: 0.42 });
  const copper = mat('#cd8654', { metalness: 0.45, roughness: 0.28 });
  const ceramic = mat('#cdb998', { roughness: 0.35 });
  const floor = mesh(root, new THREE.PlaneGeometry(7.2, 324), mat('#fff0d4', {
    map: tileTexture(), metalness: 0.13, roughness: 0.32, emissive: '#6a4530', emissiveIntensity: 0.14,
  }), [0, -0.012, -150]); floor.rotation.x = -Math.PI / 2;
  const runner = mesh(root, new THREE.PlaneGeometry(1.18, 310), mat('#ffffff', { map: clothTexture(), roughness: 0.95 }), [0, 0.004, -145]);
  runner.rotation.x = -Math.PI / 2;
  for (const side of [-1, 1]) block(root, soot, [side * 3.5, 2.8, -150], [0.25, 5.6, 324]);
  block(root, soot, [0, 5.55, -150], [7.2, 0.2, 324]);
  const swinging = [];
  const sphere = new THREE.SphereGeometry(1, 9, 6);
  for (let d = 0; d < 300; d += 20) {
    const segment = new THREE.Group(); segment.position.z = -d; root.add(segment);
    block(segment, iron, [0, 4.7, -5], [6.8, 0.09, 0.12]);
    for (let i = 0; i < 4; i++) {
      const hanging = new THREE.Group(); hanging.position.set(-1.8 + i * 1.2, 4.65, -5); segment.add(hanging);
      block(hanging, iron, [0, -0.32, 0], [0.025, 0.65, 0.025]);
      const pan = pot(hanging, copper, 0, -0.92, 0, 1.15);
      pan.rotation.x = i % 2 ? -0.22 : 0.25;
      if (i === 1) swinging.push(hanging);
    }
    for (const side of [-1, 1]) {
      // Inner counter edge is 2.5 m from centre: a five-metre clear corridor.
      block(segment, cream, [side * 3, 0.92, -8], [0.95, 1.84, 16]);
      block(segment, wood, [side * 3, 1.9, -8], [1.04, 0.14, 16]);
      for (const z of [-2, -6, -10, -14]) {
        block(segment, wood, [side * 2.5, 0.95, z], [0.025, 1.42, 3.6]);
        block(segment, iron, [side * 2.46, 1.35, z], [0.045, 0.045, 0.32]);
      }
      const crock = mesh(segment, new THREE.CylinderGeometry(0.2, 0.16, 0.46, 12), ceramic, [side * 3, 2.2, -2.5]);
      const pin = mesh(segment, new THREE.CylinderGeometry(0.08, 0.08, 0.65, 10), wood, [side * 3, 2.06, -5]); pin.rotation.z = Math.PI / 2;
      const bowl = mesh(segment, new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ceramic, [side * 3, 2.23, -9]);
      for (let i = 0; i < 5; i++) mesh(segment, cube, cream, [side * 3 + Math.sin(i * 5) * 0.13, 2.25, -9 + Math.cos(i * 4) * 0.12], [0.12, 0.1, 0.1]);
      // Garlic braids and dried chillies against the soot-dark walls.
      block(segment, wood, [side * 3.28, 3.4, -17], [0.025, 1.4, 0.025]);
      for (let i = 0; i < 5; i++) {
        mesh(segment, sphere, ceramic, [side * (3.2 - i % 2 * 0.12), 3.9 - i * 0.21, -17], [0.12, 0.14, 0.11]);
        const chilli = mesh(segment, new THREE.ConeGeometry(0.06, 0.32, 6), mat('#a9372d'), [side * 3.2, 3.8 - i * 0.2, -18]); chilli.rotation.z = 2.8;
      }
      for (let i = 0; i < 3; i++) {
        block(segment, iron, [side * 2.33, 0.11, -3 - i * 1.2], [0.24, 0.18, 0.8]);
        const grate = mesh(segment, new THREE.TorusGeometry(0.1, 0.025, 5, 10), copper, [side * 2.33, 0.22, -3 - i * 1.2]); grate.rotation.x = Math.PI / 2;
      }
      crock.name = 'stoneware crock'; bowl.name = 'bowl of stuffing';
    }
    // A thick end-grain block and magnetic rack read from the approach.
    block(segment, wood, [-2.98, 2.06, -3.9], [0.83, 0.25, 1.35]);
    block(segment, iron, [-3.3, 2.95, -4.5], [0.07, 0.14, 2.7]);
    const knifeMetal = mat('#d4dfe0', { metalness: 0.5, roughness: 0.2 });
    for (let i = 0; i < 5; i++) {
      block(segment, knifeMetal, [-3.23, 2.78, -3.4 - i * 0.46], [0.025, 0.49, 0.17]);
      block(segment, wood, [-3.22, 3.12, -3.4 - i * 0.46], [0.065, 0.21, 0.08]);
    }
  }
  const ovens = [];
  for (let d = 10; d < 300; d += 80) {
    const oven = new THREE.Group(); oven.name = '3.2 metre cast iron range'; oven.position.set(0, 0, 2.2 - d); root.add(oven);
    block(oven, soot, [0, 2.75, -1], [6.8, 5.5, 0.16]);
    block(oven, iron, [0, 1, 0], [3.2, 1.9, 1.3]);
    block(oven, copper, [0, 0.14, 0.7], [3.3, 0.13, 0.14]);
    block(oven, iron, [0, 1.98, 0], [3.4, 0.16, 1.55]);
    const arch = new THREE.Shape(); arch.moveTo(-0.7, 0.33); arch.lineTo(-0.7, 1.04);
    arch.bezierCurveTo(-0.7, 1.86, 0.7, 1.86, 0.7, 1.04); arch.lineTo(0.7, 0.33); arch.closePath();
    const mouth = new THREE.MeshBasicMaterial({ color: '#ff9c32', toneMapped: false });
    const opening = mesh(oven, new THREE.ShapeGeometry(arch, 32), mouth, [0, 0, 0.667]);
    opening.name = 'range mouth';
    const archPoints = [];
    archPoints.push(new THREE.Vector3(-0.73, 0.3, 0.71), new THREE.Vector3(-0.73, 1.02, 0.71));
    for (let i = 0; i <= 24; i++) { const a = Math.PI - i / 24 * Math.PI; archPoints.push(new THREE.Vector3(Math.cos(a) * 0.73, 1.02 + Math.sin(a) * 0.66, 0.71)); }
    archPoints.push(new THREE.Vector3(0.73, 0.3, 0.71));
    const hot = mat('#ffab5b', { emissive: '#ff6c25', emissiveIntensity: 1.6, metalness: 0.3, roughness: 0.35 });
    mesh(oven, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPoints), 48, 0.055, 8, false), hot);
    for (let i = 0; i < 5; i++) {
      const fire = glowSprite(i % 2 ? '#fff2a2' : '#ff9a3d', 0.95);
      fire.position.set(-0.5 + i * 0.25, 0.72 + (i % 2) * 0.14, 0.73); fire.scale.set(0.49, 1.08, 1); oven.add(fire);
      const flame = new THREE.Shape(); flame.moveTo(-0.1, 0); flame.quadraticCurveTo(-0.23, 0.28, 0.04, 0.63 + i % 2 * 0.2);
      flame.quadraticCurveTo(-0.01, 0.34, 0.12, 0.21); flame.quadraticCurveTo(0.22, 0, -0.1, 0);
      mesh(oven, new THREE.ShapeGeometry(flame, 16), new THREE.MeshBasicMaterial({ color: '#fff2a4', toneMapped: false }), [-0.5 + i * 0.25, 0.37, 0.76]);
    }
    for (const x of [-1.13, 1.13]) {
      block(oven, copper, [x, 1.24, 0.69], [0.5, 0.045, 0.06]);
      mesh(oven, new THREE.CylinderGeometry(0.2, 0.2, 0.025, 24), iron, [x, 2.08, 0]);
      mesh(oven, new THREE.SphereGeometry(0.055, 12, 10), copper, [x, 1.68, 0.72]);
    }
    const light = new THREE.PointLight('#ff9e46', 85, 19, 1.4); light.position.set(0, 1.1, 1.3); oven.add(light);
    ovens.push({ light, d, oven });
    const emberHaze = glowSprite('#ef9a58', 0.13);
    emberHaze.position.set(0, 2.15, 0.8); emberHaze.scale.set(2.1, 1.4, 1); oven.add(emberHaze);
    for (let i = 0; i < 9; i++) {
      const ember = glowSprite('#ffd38a', 0.5);
      ember.position.set(Math.sin(i * 7.1) * 0.55, 1.7 + i * 0.11, 0.85); ember.scale.setScalar(0.035 + i % 3 * 0.015); oven.add(ember);
    }
    const pool = mesh(oven, new THREE.PlaneGeometry(6.5, 7), new THREE.MeshBasicMaterial({
      map: glowSprite().material.map, color: '#ffad50', transparent: true, opacity: 0.26, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    }), [0, 0.016, 2.5]); pool.rotation.x = -Math.PI / 2; pool.castShadow = false;
    block(oven, iron, [0, 3.85, -0.05], [3.7, 0.35, 1.6]);
    block(oven, iron, [0, 4.65, -0.35], [1.2, 1.4, 0.8]);
    const copperPot = pot(oven, copper, 0.75, 2.44, 0, 1.8); copperPot.name = 'steaming copper stockpot';
    for (let i = 0; i < 4; i++) {
      const steam = glowSprite('#e6e5d3', 0.16); steam.material.blending = THREE.NormalBlending;
      steam.position.set(0.75 + Math.sin(i * 3) * 0.16, 3.02 + i * 0.21, 0); steam.scale.set(0.55 + i * 0.17, 0.52, 1); oven.add(steam);
    }
    for (let i = 0; i < 3; i++) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.65 + i * 0.1, 2.88, 0), new THREE.Vector3(0.5 + i * 0.1, 3.14, 0), new THREE.Vector3(0.8 + i * 0.12, 3.4, 0), new THREE.Vector3(0.64 + i * 0.1, 3.7, 0)]);
      const steam = mesh(oven, new THREE.TubeGeometry(curve, 22, 0.013, 5, false), new THREE.MeshBasicMaterial({ color: '#eeece0', transparent: true, opacity: 0.3, depthWrite: false }));
      steam.castShadow = false;
    }
  }
  const workingLight = new THREE.PointLight('#ffdfaa', 24, 26, 1.5); workingLight.position.set(-1, 3.8, -165); root.add(workingLight);
  const farmerFill = new THREE.PointLight('#ffb85c', 5, 14, 1.5); farmerFill.position.set(-1.9, 0.6, -156); root.add(farmerFill);
  // A dusk window is dressing only at the entrance, never an open skybox.
  const dusk = new THREE.MeshBasicMaterial({ color: '#7d627b', toneMapped: false });
  block(root, wood, [3.34, 3.3, -7], [0.15, 1.7, 2.3]);
  block(root, dusk, [3.24, 3.3, -7], [0.02, 1.4, 2]);
  block(root, wood, [3.2, 3.3, -7], [0.06, 0.06, 2]);
  block(root, wood, [3.2, 3.3, -7], [0.06, 1.4, 0.06]);
  const gate = ovenDoor(); gate.position.z = -300; root.add(gate);
  block(root, soot, [-3.25, 2.6, -301], [1.5, 5.2, 0.3]);
  block(root, soot, [3.25, 2.6, -301], [1.5, 5.2, 0.3]);
  block(root, soot, [0, 5.05, -301], [7, 1, 0.3]);
  const closedDoor = block(root, wood, [0, 2.2, -301], [5, 4.4, 0.2]);
  const daylight = block(root, new THREE.MeshBasicMaterial({ color: '#fff3c7', toneMapped: false }), [0, 2.2, -301.2], [5, 4.4, 0.12]);
  const doorGlow = glowSprite('#ffdd9b', 0.7); doorGlow.position.set(0, 2, -299); doorGlow.scale.set(8, 8, 1); root.add(doorGlow);
  const doorLight = new THREE.PointLight('#ffe8b0', 0, 28, 1.4); doorLight.position.set(0, 2.5, -295); root.add(doorLight);
  // Batch repeated static props without changing their materials or silhouettes.
  // Swinging pots, lights, the closing door, and the late gate remain independent.
  root.updateMatrixWorld(true);
  const batches = new Map();
  root.traverse((object) => {
    if (!object.isMesh || object === closedDoor || object === daylight || object.geometry.type === 'PlaneGeometry') return;
    let parent = object;
    while (parent && parent !== root) {
      if (swinging.includes(parent) || parent === gate || ovens.some(({ oven }) => parent === oven)) return;
      parent = parent.parent;
    }
    const key = object.geometry.type + JSON.stringify(object.geometry.parameters) + object.material.uuid;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(object);
  });
  for (const objects of batches.values()) {
    if (objects.length < 3) continue;
    const instanced = new THREE.InstancedMesh(objects[0].geometry, objects[0].material, objects.length);
    instanced.castShadow = instanced.receiveShadow = true;
    objects.forEach((object, i) => { instanced.setMatrixAt(i, object.matrixWorld); object.parent.remove(object); });
    instanced.computeBoundingSphere(); root.add(instanced);
  }
  scene.add(root);
  return {
    root,
    stagePoster() {
      // A single fire-lit room for the frozen kitchen frame.
      root.children.forEach((object) => { object.visible = false; });
      scene.traverse((object) => { if (object.isLight) object.intensity = 0; });
      scene.background.set('#110b09'); scene.fog.color.set('#160e0b'); scene.fog.density = 0.032;
      const room = new THREE.Group(); room.name = 'kitchen poster room'; room.position.z = -160; root.add(room);
      const plaster = mat('#2a1c18', { roughness: 1, emissive: '#241713', emissiveIntensity: 0.7 });
      const blackIron = mat('#211e1c', { metalness: 0.65, roughness: 0.4, emissive: '#241713', emissiveIntensity: 0.22 });
      const ironEdge = mat('#655144', { metalness: 0.5, roughness: 0.35 });
      const oak = mat('#50301d', { roughness: 0.92 });
      const burnished = mat('#b76b38', { metalness: 0.6, roughness: 0.27 });
      const rimMetal = mat('#dd9c58', { metalness: 0.45, roughness: 0.25 });
      const ivory = mat('#c5ab81', { roughness: 0.9 });
      const hot = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
      const tiles = canvasTexture((x) => {
        x.fillStyle = '#211a16'; x.fillRect(0, 0, 256, 256);
        for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
          x.fillStyle = ['#87705a', '#786450', '#968069', '#6e5947'][(row * 3 + col) % 4];
          x.fillRect(col * 64 + 2, row * 64 + 2, 60, 60);
          x.strokeStyle = '#3e3027'; x.lineWidth = 1; x.strokeRect(col * 64 + 5, row * 64 + 5, 54, 54);
        }
        for (let i = 0; i < 700; i++) {
          x.fillStyle = i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,226,184,.05)';
          x.fillRect(i * 73 % 256, i * 139 % 256, 1, 2);
        }
      }, [3, 7]);
      const floor = mesh(room, new THREE.PlaneGeometry(9, 22), mat('#bba184', { map: tiles, roughness: 0.32, metalness: 0.12 }), [0, -0.015, -2]);
      floor.rotation.x = -Math.PI / 2;
      block(room, plaster, [0, 2.7, -5.5], [9, 5.4, 0.25]);
      for (const side of [-1, 1]) {
        block(room, plaster, [side * 4.5, 2.7, 0], [0.2, 5.4, 16]);
        block(room, oak, [side * 3.6, 0.85, -1.3], [1.1, 1.7, 7]);
        block(room, blackIron, [side * 3.6, 1.74, -1.3], [1.25, 0.13, 7.1]);
        for (const z of [-3.8, -1.8, 0.2, 2.2]) {
          block(room, ironEdge, [side * 3.03, 0.9, z], [0.025, 1.4, 1.7]);
          block(room, burnished, [side * 2.99, 1.25, z], [0.06, 0.055, 0.3]);
        }
        block(room, blackIron, [side * 3.65, 3.9, -0.8], [0.18, 0.22, 9]);
      }
      block(room, blackIron, [0, 4.45, -1.5], [8.9, 0.22, 0.24]);
      block(room, plaster, [0, 5.25, -0.5], [9, 0.2, 14]);

      const range = new THREE.Group(); range.name = '3.2 metre cast iron range'; range.position.set(1.15, 0, 0.25); room.add(range);
      const arch = new THREE.Shape(); arch.moveTo(-0.9, 0.28); arch.lineTo(-0.9, 1.05);
      arch.absellipse(0, 1.05, 0.9, 0.83, Math.PI, 0, true); arch.lineTo(0.9, 0.28); arch.closePath();
      const front = new THREE.Shape(); front.moveTo(-1.6, 0.2); front.lineTo(1.6, 0.2); front.lineTo(1.6, 2.3); front.lineTo(-1.6, 2.3); front.closePath();
      const hole = new THREE.Path(arch.getPoints(48)); front.holes.push(hole);
      block(range, blackIron, [0, 1.15, -0.62], [3.2, 2.3, 0.16]);
      for (const x of [-1.38, 1.38]) block(range, blackIron, [x, 1.15, 0], [0.44, 2.3, 1.3]);
      mesh(range, new THREE.ExtrudeGeometry(front, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1 }), blackIron, [0, 0, 0.62]);
      block(range, blackIron, [0, 2.32, 0], [3.2, 0.16, 1.55]);
      block(range, ironEdge, [0, 0.17, 0.72], [3.2, 0.12, 0.22]);
      for (const x of [-1.3, 1.3]) for (const z of [-0.42, 0.46]) block(range, blackIron, [x, 0.1, z], [0.26, 0.2, 0.25]);
      const archPoints = arch.getPoints(64).map((p) => new THREE.Vector3(p.x, p.y, 0.755));
      mesh(range, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPoints, true), 100, 0.055, 8, true), ironEdge);
      for (const x of [-1.46, 1.46]) for (const y of [0.4, 0.86, 1.32, 1.78, 2.17]) {
        mesh(range, new THREE.SphereGeometry(0.042, 10, 8), ironEdge, [x, y, 0.76], [1, 1, 0.5]);
      }
      for (const x of [-1.15, 1.15]) {
        block(range, burnished, [x, 1.77, 0.79], [0.36, 0.035, 0.055]);
        mesh(range, new THREE.SphereGeometry(0.055, 12, 8), blackIron, [x, 2.08, 0.78]);
        mesh(range, new THREE.TorusGeometry(0.3, 0.025, 8, 32), blackIron, [x, 2.42, 0]).rotation.x = Math.PI / 2;
      }
      mesh(range, new THREE.ShapeGeometry(arch, 48), hot('#7f230b'), [0, 0, 0.59]);
      const coal = mesh(range, new THREE.SphereGeometry(1, 24, 12), hot('#fff3c7'), [0, 0.42, 0.75], [0.78, 0.18, 0.18]);
      coal.name = 'white hot fire core';
      for (let i = 0; i < 8; i++) {
        const flame = new THREE.Shape(); const h = 0.65 + (i * 7 % 5) * 0.14;
        flame.moveTo(-0.14, 0); flame.bezierCurveTo(-0.28, h * 0.4, 0.18, h * 0.5, 0.04, h);
        flame.bezierCurveTo(0.42, h * 0.5, 0.23, h * 0.12, 0.14, 0); flame.closePath();
        mesh(range, new THREE.ShapeGeometry(flame, 20), hot(i % 2 ? '#ff7c20' : '#ffad39'), [-0.74 + i * 0.2, 0.39, 0.78]);
        mesh(range, new THREE.ShapeGeometry(flame, 20), hot('#fff2ba'), [-0.74 + i * 0.2, 0.38, 0.81], [0.48, 0.58, 1]);
      }
      for (let i = 0; i < 5; i++) {
        const flameGlow = glowSprite(i % 2 ? '#ffb23c' : '#ff5a18', 0.5);
        flameGlow.position.set(-0.6 + i * 0.3, 0.9, 0.85); flameGlow.scale.set(0.7, 1.45, 1); range.add(flameGlow);
      }
      for (let i = 0; i < 24; i++) {
        const ember = mesh(range, new THREE.OctahedronGeometry(0.013 + i % 3 * 0.006), hot(i % 3 ? '#ffc176' : '#fff0bb'),
          [Math.sin(i * 7.3) * 0.85, 1.25 + i * 0.064, 1.02 + Math.cos(i * 4.7) * 0.24], [0.7, 1.8, 0.7]);
        ember.castShadow = false;
      }
      const door = new THREE.Group(); door.name = 'heavy range door hanging open'; door.position.set(0.98, 0, 0.8); door.rotation.y = -1.22; range.add(door);
      mesh(door, new THREE.ExtrudeGeometry(arch, { depth: 0.16, bevelEnabled: true, bevelSize: 0.055, bevelThickness: 0.03, bevelSegments: 1 }), blackIron, [0.9, 0, 0]);
      mesh(door, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arch.getPoints(40).map((p) => new THREE.Vector3(p.x + 0.9, p.y, 0.19)), true), 80, 0.035, 6, true), ironEdge);
      for (const y of [0.5, 1.4]) block(door, ironEdge, [0, y, 0], [0.15, 0.22, 0.28]);
      block(door, burnished, [1.35, 1, 0.25], [0.08, 0.38, 0.1]);
      const stockpot = pot(range, burnished, -0.4, 2.76, -0.02, 1.6); stockpot.name = 'steaming copper stockpot';
      for (let i = 0; i < 5; i++) {
        const steam = glowSprite('#a6a19a', 0.13); steam.material.blending = THREE.NormalBlending;
        steam.position.set(-0.4 + Math.sin(i * 2.8) * 0.16, 3.15 + i * 0.16, 0); steam.scale.set(0.45 + i * 0.12, 0.55, 1); range.add(steam);
      }
      for (let i = 0; i < 3; i++) {
        const points = [[-0.55 + i * 0.12, 3.05, 0.05], [-0.65 + i * 0.12, 3.33, 0.05], [-0.3 + i * 0.1, 3.6, 0.05], [-0.45 + i * 0.1, 3.92, 0.05]].map((p) => new THREE.Vector3(...p));
        const steam = mesh(range, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, 0.012, 5, false), new THREE.MeshBasicMaterial({ color: '#d9cbb2', transparent: true, opacity: 0.24, depthWrite: false }));
        steam.castShadow = false;
      }
      block(room, blackIron, [1.15, 4.15, -0.15], [3.7, 0.28, 1.9]);
      block(room, blackIron, [1.15, 4.7, -0.6], [1.1, 0.9, 0.65]);

      const fireLight = new THREE.PointLight('#ff8f38', 115, 15, 2); fireLight.position.set(1.1, 1.05, 1.55); room.add(fireLight);
      const mouthBounce = new THREE.PointLight('#ff8a3c', 3, 9); mouthBounce.position.set(1.15, 1.05, 1.12); room.add(mouthBounce);
      const featherFill = new THREE.PointLight('#ffd1a0', 5, 8); featherFill.position.set(-0.1, 3.4, 4.2); room.add(featherFill);
      const reflectedFire = new THREE.PointLight('#ffb355', 12, 7, 2); reflectedFire.position.set(-1.3, 0.35, 2); room.add(reflectedFire);
      const rimFire = new THREE.PointLight('#ff9c40', 18, 7, 2); rimFire.position.set(0.7, 1.5, 1.3); room.add(rimFire);
      const floorBounce = new THREE.PointLight('#ffbd75', 17, 6, 2); floorBounce.position.set(0.6, 0.8, 4.8); room.add(floorBounce);
      const coolDoor = new THREE.PointLight('#7c9eb5', 2.2, 11, 2); coolDoor.position.set(-1.2, 2.6, 7); room.add(coolDoor);
      const pool = mesh(room, new THREE.PlaneGeometry(6, 6.5), new THREE.MeshBasicMaterial({
        map: glowSprite().material.map, color: '#ff8c35', transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
      }), [1.15, 0.001, 2.1]); pool.rotation.x = -Math.PI / 2; pool.castShadow = false;

      // Suspended silhouettes, copper lips, and the sharp tools along the left wall.
      block(room, blackIron, [-0.6, 4, -1.5], [6.2, 0.065, 0.09]);
      for (let i = 0; i < 5; i++) {
        const x = -2.65 + i * 1.05;
        block(room, blackIron, [x, 3.7, -1.5], [0.025, 0.6, 0.025]);
        const hanging = pot(room, burnished, x, 3.2 + i % 2 * 0.13, -1.5, 0.9 + i % 3 * 0.15);
        hanging.rotation.z = (i % 2 ? 1 : -1) * 0.13;
        mesh(hanging, new THREE.TorusGeometry(0.28, 0.012, 6, 32), rimMetal, [0, 0.2, 0]).rotation.x = Math.PI / 2;
      }
      for (const x of [-2.2, 0.1, 1.2]) {
        block(room, burnished, [x, 3.45, -1.4], [0.026, 0.95, 0.026]);
        mesh(room, new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), burnished, [x, 2.98, -1.4]).rotation.x = Math.PI;
        mesh(room, new THREE.TorusGeometry(0.13, 0.014, 6, 24), rimMetal, [x, 2.98, -1.4]).rotation.x = Math.PI / 2;
      }
      const rack = new THREE.Group(); rack.position.set(-2.75, 2.65, -2.8); rack.rotation.y = 0.22; room.add(rack);
      block(rack, oak, [0, 0, 0], [2.25, 0.18, 0.12]);
      for (let i = 0; i < 6; i++) {
        block(rack, ironEdge, [-0.9 + i * 0.36, -0.32, 0.1], [0.13 + i % 2 * 0.04, 0.62, 0.025]);
        block(rack, oak, [-0.9 + i * 0.36, 0.13, 0.1], [0.09, 0.28, 0.07]);
        block(rack, rimMetal, [-0.96 + i * 0.36, -0.33, 0.12], [0.009, 0.59, 0.008]);
      }
      for (const x of [-3.85, -2.7, 3.9]) {
        block(room, oak, [x, 2.9, -2.9], [0.025, 1.45, 0.025]);
        for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
          mesh(room, new THREE.SphereGeometry(1, 10, 8), ivory, [x + (j - 1) * 0.07 + Math.sin(i * 3) * 0.06, 3.45 - i * 0.18, -2.85 + j % 2 * 0.05], [0.07, 0.09, 0.07]);
        }
      }
      const chopping = new THREE.Group(); chopping.position.set(-3.55, 0, 0.6); room.add(chopping);
      mesh(chopping, new THREE.CylinderGeometry(0.65, 0.58, 0.36, 18), oak, [0, 1.87, 0]);
      for (const x of [-0.4, 0.4]) for (const z of [-0.35, 0.35]) block(chopping, oak, [x, 0.85, z], [0.12, 1.7, 0.12]);
      const stuck = new THREE.Group(); stuck.position.set(0, 2.18, 0.1); stuck.rotation.z = -0.3; chopping.add(stuck);
      block(stuck, ironEdge, [0, 0, 0], [0.6, 0.34, 0.045]); block(stuck, oak, [-0.18, 0.37, 0], [0.12, 0.45, 0.09]);

      // The near knife has a 1.4 m blade, broad steel face, and a hot lower bevel.
      const knife = new THREE.Group(); knife.name = 'near carving knife'; knife.position.set(-0.43, 2.3, 6); knife.rotation.set(1.14, 0, -0.43); room.add(knife);
      const blade = new THREE.Shape(); blade.moveTo(0, 0.12); blade.lineTo(1.4, 0.055);
      blade.bezierCurveTo(1.31, -0.075, 1.0, -0.12, 0, -0.12); blade.closePath();
      const steelMap = canvasTexture((x) => {
        const sheen = x.createLinearGradient(0, 0, 32, 256);
        for (const [stop, color] of [[0, '#aebdc3'], [0.18, '#697b86'], [0.48, '#35434d'], [0.7, '#71838c'], [1, '#c0cdd1']]) sheen.addColorStop(stop, color);
        x.fillStyle = sheen; x.fillRect(0, 0, 256, 256);
      }, [1, 1]);
      const steelFace = mat('#9aa9af', { map: steelMap, metalness: 0.65, roughness: 0.25, emissive: '#79898e', emissiveMap: steelMap, emissiveIntensity: 0.4 });
      const bladeGeometry = new THREE.ExtrudeGeometry(blade, { depth: 0.027, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.008, bevelSegments: 1 });
      const bladePositions = bladeGeometry.attributes.position, bladeUVs = bladeGeometry.attributes.uv;
      for (let i = 0; i < bladePositions.count; i++) bladeUVs.setXY(i, bladePositions.getX(i) / 1.4, (bladePositions.getY(i) + 0.12) / 0.24);
      mesh(knife, bladeGeometry, steelFace);
      const bevel = new THREE.Shape(); bevel.moveTo(0, -0.12); bevel.lineTo(0, -0.108); bevel.bezierCurveTo(0.9, -0.105, 1.29, -0.055, 1.4, 0.055); bevel.bezierCurveTo(1.31, -0.075, 1.0, -0.12, 0, -0.12);
      mesh(knife, new THREE.ShapeGeometry(bevel, 32), hot('#e3edf0'), [0, 0, 0.045]);
      block(knife, mat('#754327', { roughness: 0.65, emissive: '#63351c', emissiveIntensity: 0.45 }), [-0.25, 0, 0.02], [0.46, 0.16, 0.105]);
      for (const y of [-0.045, 0.035]) block(knife, mat('#ae7441', { emissive: '#6a3d22', emissiveIntensity: 0.4 }), [-0.25, y, 0.074], [0.37, 0.006, 0.002]);
      block(knife, burnished, [-0.025, 0, 0.02], [0.055, 0.27, 0.12]);
      block(knife, blackIron, [-0.48, 0, 0.02], [0.045, 0.18, 0.12]);
      const brass = mat('#d6aa58', { metalness: 0.7, roughness: 0.24, emissive: '#b88a3d', emissiveIntensity: 0.4 });
      for (const x of [-0.12, -0.3, -0.43]) mesh(knife, new THREE.SphereGeometry(0.016, 8, 6), brass, [x, 0, 0.078], [1, 1, 0.4]);
      for (let i = 0; i < 2; i++) {
        const ghost = knife.clone(true); ghost.name = `knife speed ghost ${i + 1}`;
        ghost.position.add(new THREE.Vector3(-0.08 - i * 0.07, 0.11 + i * 0.12, -0.2 - i * 0.12)); ghost.rotation.z += 0.055 + i * 0.04;
        ghost.traverse((object) => { if (object.isMesh) { object.material = new THREE.MeshBasicMaterial({ color: '#bfb5a6', transparent: true, opacity: i ? 0.045 : 0.09, depthWrite: false }); object.castShadow = false; } });
        room.add(ghost);
      }
      const glint = glowSprite('#fff2cf', 0.85); glint.position.set(1.4, 0.055, 0.06); glint.scale.set(0.18, 0.18, 1); knife.add(glint);
      block(knife, hot('#fff6d8'), [1.4, 0.055, 0.065], [0.09, 0.006, 0.006]);
      block(knife, hot('#fff6d8'), [1.4, 0.055, 0.065], [0.006, 0.13, 0.006]);
      for (let i = 0; i < 13; i++) {
        const dust = glowSprite('#e6b574', 0.18 - i * 0.009); dust.material.blending = THREE.NormalBlending;
        dust.position.set(0.05 - i * 0.13, 0.07 + i % 3 * 0.05, 3.4 + i * 0.025); dust.scale.set(0.42 + i * 0.035, 0.16 + i % 3 * 0.05, 1); room.add(dust);
      }
      scene.onBeforeRender = (_renderer, _scene, camera) => {
        if (document.documentElement.dataset.shot !== '3-kitchen') return;
        posePosterFarmer(scene, camera, false);
        const bird = scene.getObjectByName('Pip the turkey');
        const head = bird.children[0].children.find((object) => object.isGroup && object.children.some((part) => part.geometry?.type === 'ConeGeometry'));
        head.rotation.y = -1.5; head.rotation.z = -0.12;
        scene.updateMatrixWorld(true);
      };
    },
    update(distance, time) {
      root.position.z = distance - 600;
      root.visible = distance >= 600;
      for (const p of swinging) p.rotation.z = Math.sin(time * 1.6 + p.position.x) * 0.13;
      for (const { light, d } of ovens) light.intensity = 85 + Math.sin(time * 17 + d) * 5 + Math.sin(time * 29) * 3;
      gate.visible = distance >= 840;
      closedDoor.visible = distance < 880;
      daylight.visible = doorGlow.visible = distance >= 880;
      doorLight.intensity = distance >= 880 ? 45 : 0;
    },
  };
}
