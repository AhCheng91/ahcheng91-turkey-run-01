import * as THREE from '../vendor/three.module.min.js';

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...extra });
function strawTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = '#d9aa57'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 950; i++) {
    const a = (i * 73.27) % 256, b = (i * 41.63) % 256;
    x.strokeStyle = i % 3 ? 'rgba(255,224,141,.3)' : 'rgba(113,73,30,.18)'; x.lineWidth = i % 3 ? 1 : 0.6;
    x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.sin(i) * 2, b + 8 + i % 25); x.stroke();
  }
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(2, 1); return texture;
}
const straw = mat('#ffffff', { map: strawTexture() });
const twine = mat('#88613c');
const wood = mat('#b38a58');
const iron = mat('#39343d', { metalness: 0.68, roughness: 0.38 });
const steel = mat('#c3d3da', { metalness: 0.35, roughness: 0.23, emissive: '#86a3b0', emissiveIntensity: 0.18 });
const ember = new THREE.MeshBasicMaterial({ color: '#ffc56d', toneMapped: false });
const box = new THREE.BoxGeometry(1, 1, 1);
const moteGeo = new THREE.OctahedronGeometry(0.035);

export function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,250,209,1)');
  g.addColorStop(0.2, 'rgba(255,193,89,.7)');
  g.addColorStop(1, 'rgba(255,124,30,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
let glow;
export function glowSprite(color = '#ffd69b', opacity = 0.6) {
  glow ||= glowTexture();
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, transparent: true,
    opacity, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
}
export function mesh(parent, geometry, material, position = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...position);
  m.scale.set(...scale);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function block(parent, material, position, scale) { return mesh(parent, box, material, position, scale); }

function accent(root, color, count = 5) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.65 });
  const particles = new THREE.InstancedMesh(moteGeo, material, count);
  particles.name = 'hazard motes';
  const dummy = new THREE.Object3D();
  root.add(particles);
  root.userData.animateAccent = (time) => {
    for (let i = 0; i < count; i++) {
      const p = (time * 0.35 + i / count) % 1;
      dummy.position.set(Math.sin(i * 7.3 + time) * 0.68, 0.1 + p * 1.15, Math.cos(i * 3.1) * 0.45);
      dummy.rotation.set(p * 5, p * 3, i);
      dummy.scale.setScalar((1 - p) * 0.8);
      dummy.updateMatrix();
      particles.setMatrixAt(i, dummy.matrix);
    }
    particles.instanceMatrix.needsUpdate = true;
  };
  root.userData.animateAccent(0);
}
function hazard(type, collider, beats, color) {
  const root = new THREE.Group();
  root.name = type;
  root.userData = { type, collider, beats, active: true };
  accent(root, color);
  return root;
}

export function tint(root, stage = 'farmyard') {
  const kitchen = stage === 'kitchen';
  root.traverse((m) => {
    if (!m.isMesh || !m.material.isMeshStandardMaterial) return;
    if (m.material === steel || m.material === iron) return;
    m.material = m.material.clone();
    m.material.color.lerp(new THREE.Color(kitchen ? '#44373c' : '#e2ad5b'), kitchen ? 0.65 : 0.08);
    if (kitchen) m.material.metalness = Math.max(m.material.metalness, 0.35);
    m.userData.ownedMaterial = true;
  });
  return root;
}

export function hayBale(stage) {
  const root = hazard('hay', { halfWidth: 0.7, halfDepth: 0.42, bottom: 0, top: 0.9 }, ['jump'], '#edc67d');
  const bale = mesh(root, new THREE.CylinderGeometry(0.45, 0.45, 1.4, 16), straw, [0, 0.45, 0]);
  bale.rotation.z = Math.PI / 2;
  bale.scale.z = 1.75;
  for (const x of [-0.43, 0.43]) {
    const band = mesh(root, new THREE.TorusGeometry(0.455, 0.022, 5, 18), twine, [x, 0.45, 0]);
    band.rotation.y = Math.PI / 2;
    band.scale.x = 1.75;
  }
  for (let i = 0; i < 9; i++) block(root, twine, [-0.6 + i * 0.15, 0.46 + Math.sin(i) * 0.28, 0.72], [0.009, 0.22, 0.009]);
  for (const side of [-1, 1]) {
    const points = [];
    for (let i = 0; i < 160; i++) {
      const t = i / 159, angle = t * Math.PI * 8, r = 0.035 + t * 0.39;
      points.push(new THREE.Vector3(side * 0.707, 0.45 + Math.cos(angle) * r, Math.sin(angle) * r * 1.75));
    }
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: '#9c743c', transparent: true, opacity: 0.55 })));
  }
  return tint(root, stage);
}

export function fenceBeam(stage) {
  const root = hazard('fence', { halfWidth: 0.73, halfDepth: 0.15, bottom: 0.94, top: 1.17 }, ['slide'], '#d7ae74');
  for (const x of [-0.68, 0.68]) block(root, wood, [x, 0.61, 0], [0.12, 1.22, 0.17]);
  block(root, wood, [0, 1.05, 0], [1.48, 0.22, 0.19]);
  for (const x of [-0.65, 0.65]) mesh(root, new THREE.SphereGeometry(0.025, 6, 4), iron, [x, 1.05, 0.11]);
  return tint(root, stage);
}

export function mudPuddle() {
  const root = hazard('mud', { halfWidth: 0.72, halfDepth: 0.8, bottom: 0, top: 0.08, noHit: true }, ['dodge', 'wade'], '#94705d');
  const mud = mat('#403039', { roughness: 0.12, metalness: 0.22, transparent: true, opacity: 0.9 });
  mesh(root, new THREE.SphereGeometry(1, 20, 8), mud, [0, 0.025, 0], [0.72, 0.025, 0.8]);
  const rim = mesh(root, new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({
    color: '#78594e', map: glowTexture(), transparent: true, opacity: 0.4, depthWrite: false,
  }), [0, 0.005, 0]);
  rim.rotation.x = -Math.PI / 2;
  return root;
}

export function carvingKnife() {
  const root = hazard('knife', { halfWidth: 0.8, halfDepth: 0.8, bottom: 1.01, top: 1.3 }, ['slide'], '#edf4ff');
  const spin = new THREE.Group();
  spin.position.y = 1.15;
  root.add(spin);
  const shape = new THREE.Shape();
  shape.moveTo(-0.55, 0.12); shape.lineTo(0.8, 0.12);
  shape.quadraticCurveTo(0.7, -0.14, -0.55, -0.14); shape.closePath();
  mesh(spin, new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false }), steel);
  const highlight = new THREE.MeshBasicMaterial({ color: '#f1f4e8', toneMapped: false });
  const bevel = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.51, -0.125, 0.041), new THREE.Vector3(0.3, -0.09, 0.041), new THREE.Vector3(0.75, 0.07, 0.041)]);
  spin.add(new THREE.Line(bevel, new THREE.LineBasicMaterial({ color: '#fff2d5' })));
  const streak = block(spin, highlight, [0.15, 0, 0.04], [0.035, 0.18, 0.006]); streak.rotation.z = -0.45;
  block(spin, wood, [-0.72, 0, 0.02], [0.34, 0.15, 0.09]);
  block(spin, iron, [-0.55, 0, 0.02], [0.045, 0.24, 0.1]);
  const glint = glowSprite('#e9f6ff', 0.9);
  glint.position.set(0.77, 0.08, 0.08); glint.scale.set(0.48, 0.48, 1); spin.add(glint);
  block(spin, highlight, [0.77, 0.08, 0.09], [0.2, 0.012, 0.008]);
  block(spin, highlight, [0.77, 0.08, 0.09], [0.012, 0.2, 0.008]);
  root.userData.animate = (t) => { spin.rotation.y = t * 0.55; glint.material.opacity = 0.4 + Math.sin(t * 3) * 0.35; };
  return root;
}

export function flameJet(phase = 0) {
  const root = hazard('flame', { halfWidth: 0.58, halfDepth: 0.48, bottom: 0, top: 0.99 }, ['jump', 'time'], '#ffad44');
  block(root, iron, [0, 0.07, 0], [1.2, 0.14, 0.94]);
  for (let i = 0; i < 6; i++) block(root, steel, [-0.49 + i * 0.2, 0.15, 0], [0.035, 0.035, 0.8]);
  const flames = new THREE.Group(); root.add(flames);
  const outer = new THREE.MeshBasicMaterial({ color: '#ff6b23', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false });
  const core = new THREE.MeshBasicMaterial({ color: '#ffdf78', transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false });
  // The 2.2 m jet leans forward along the track; its low grate can be jumped.
  for (const x of [-0.27, 0, 0.27]) {
    const cone = mesh(flames, new THREE.ConeGeometry(0.24, 2.2, 7), outer, [x, 0.55, -0.9]);
    cone.rotation.x = -1.16;
    const inner = mesh(flames, new THREE.ConeGeometry(0.12, 1.6, 7), core, [x, 0.4, -0.65]);
    inner.rotation.x = -1.16;
  }
  const glow = glowSprite('#ff7428', 0.65); glow.position.y = 0.5; glow.scale.set(2.1, 2.1, 1); flames.add(glow);
  root.userData.animate = (t) => {
    const cycle = ((t + phase) % 1.6 + 1.6) % 1.6;
    root.userData.active = cycle < 0.6;
    flames.visible = root.userData.active;
    flames.scale.y = 0.9 + Math.sin(t * 35) * 0.12;
  };
  root.userData.animate(0);
  return root;
}

export function ovenDoor() {
  const root = hazard('oven', { halfWidth: 2.5, halfDepth: 0.3, bottom: 0, top: 4.7, noHit: true }, ['escape'], '#ff9a43');
  block(root, iron, [-2.65, 2.4, 0], [0.6, 4.8, 0.65]);
  block(root, iron, [2.65, 2.4, 0], [0.6, 4.8, 0.65]);
  block(root, iron, [0, 4.55, 0], [5.9, 0.55, 0.65]);
  for (const x of [-2.33, 2.33]) block(root, ember, [x, 2.2, 0.36], [0.035, 4.3, 0.035]);
  return root;
}

export const OBSTACLES = Object.freeze({ hay: hayBale, fence: fenceBeam, mud: mudPuddle, knife: carvingKnife, flame: flameJet, oven: ovenDoor });
export function animateHazard(root, time) {
  root.userData.animate?.(time);
  root.userData.animateAccent?.(time);
}
