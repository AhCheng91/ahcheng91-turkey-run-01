import * as THREE from '../vendor/three.module.min.js';
import { mesh, glowSprite } from './hazards.js';

const material = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...extra });
const gold = material('#f8c74e', { emissive: '#8e5014', emissiveIntensity: 0.25 });
const leaf = material('#9aab4b');
const bone = material('#fff1d8');
const stem = material('#67412b');
const sphere = new THREE.SphereGeometry(1, 12, 8);
function base(type, score = 50) {
  const root = new THREE.Group();
  root.name = `${type} pickup`;
  root.userData = { type, pickup: true, score, gap: type === 'wishbone' ? 0 : 0.4 };
  const glow = glowSprite(type === 'wishbone' ? '#f0e6ff' : '#ffcc65', 0.4);
  glow.position.y = 0.7; glow.scale.set(0.9, 1.25, 1); root.add(glow);
  return root;
}
export function cornCob() {
  const root = base('corn');
  const cob = mesh(root, sphere, gold, [0, 0.8, 0], [0.15, 0.34, 0.15]); cob.rotation.z = -0.22;
  const kernels = new THREE.InstancedMesh(sphere, gold, 30);
  const dummy = new THREE.Object3D();
  let index = 0;
  for (let row = 0; row < 5; row++) for (let col = 0; col < 6; col++) {
    const a = col / 6 * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 0.145, 0.56 + row * 0.1, Math.cos(a) * 0.145);
    dummy.scale.set(0.047, 0.046, 0.036); dummy.updateMatrix(); kernels.setMatrixAt(index++, dummy.matrix);
  }
  kernels.castShadow = true; root.add(kernels);
  for (const side of [-1, 1]) {
    const husk = mesh(root, new THREE.ConeGeometry(0.1, 0.55, 5), leaf, [side * 0.13, 0.46, 0]); husk.rotation.z = side * 0.6;
  }
  const light = new THREE.PointLight('#ffc86c', 0.55, 1.8, 2); light.position.y = 0.8; root.add(light); root.userData.light = light;
  return root;
}
export function wishbone() {
  const root = base('wishbone', 150);
  for (const side of [-1, 1]) {
    const rod = mesh(root, new THREE.CylinderGeometry(0.034, 0.045, 0.58, 7), bone, [side * 0.15, 0.83, 0]); rod.rotation.z = side * -0.55;
    mesh(root, sphere, bone, [side * 0.3, 1.07, 0], [0.065, 0.065, 0.065]);
  }
  mesh(root, new THREE.CylinderGeometry(0.04, 0.05, 0.2, 7), bone, [0, 0.5, 0]);
  const pedestal = glowSprite('#e8d4ff', 0.5); pedestal.position.y = 0.3; pedestal.scale.set(0.8, 1.4, 1); root.add(pedestal);
  return root;
}
export function apple() {
  const root = base('apple');
  const red = material('#d44b36', { roughness: 0.3, emissive: '#5e241b', emissiveIntensity: 0.18 });
  for (const x of [-0.075, 0.075]) mesh(root, sphere, red, [x, 0.77, 0], [0.2, 0.23, 0.22]);
  mesh(root, new THREE.CylinderGeometry(0.025, 0.03, 0.16, 6), stem, [0, 1.02, 0]);
  const l = mesh(root, sphere, leaf, [0.13, 1.06, 0], [0.15, 0.035, 0.07]); l.rotation.z = 0.3;
  return root;
}
export function pie() {
  const root = base('pie');
  const crust = material('#e6aa5d');
  const filling = material('#b44b35');
  mesh(root, new THREE.CylinderGeometry(0.28, 0.22, 0.12, 14), crust, [0, 0.72, 0]);
  mesh(root, new THREE.CylinderGeometry(0.24, 0.24, 0.025, 14), filling, [0, 0.79, 0]);
  for (const a of [-0.7, 0.7]) for (const z of [-0.12, 0, 0.12]) {
    const strip = mesh(root, new THREE.BoxGeometry(0.4, 0.025, 0.035), crust, [0, 0.81, z]); strip.rotation.y = a;
  }
  return root;
}
export const PICKUPS = Object.freeze({ corn: cornCob, wishbone, apple, pie });
export function animatePickup(root, time) { root.rotation.y = time * 1.1; root.position.y = Math.sin(time * 2.5) * 0.07; }
