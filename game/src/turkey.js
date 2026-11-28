import * as THREE from '../vendor/three.module.min.js';

function featheredTexture(breast = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  context.fillStyle = breast ? '#c98a52' : '#b4703c';
  context.fillRect(0, 0, 256, 256);
  if (breast) {
    const shine = context.createLinearGradient(0, 0, 256, 0);
    shine.addColorStop(0, 'rgba(255,227,178,0)');
    shine.addColorStop(0.48, 'rgba(255,227,178,.24)');
    shine.addColorStop(1, 'rgba(255,227,178,0)');
    context.fillStyle = shine; context.fillRect(0, 0, 256, 256);
  }
  for (let row = -1; row < 17; row += 1) {
    for (let column = -1; column < 14; column += 1) {
      const x = column * 22 + (row % 2) * 11;
      const y = row * 16;
      context.strokeStyle = 'rgba(44,23,13,.08)';
      context.lineWidth = 1.8;
      context.beginPath();
      context.moveTo(x - 12, y - 3);
      context.bezierCurveTo(x - 12, y + 13, x + 12, y + 13, x + 12, y - 3);
      context.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeFeatherShape() {
  const positions = [], uvs = [], indices = [];
  for (let row = 0; row <= 28; row++) {
    const t = row / 28;
    const width = t <= 0.88
      ? 0.026 + 0.092 * Math.sin(t / 0.88 * Math.PI / 2)
      : 0.118 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.88) / 0.12, 2)));
    for (let side = 0; side < 3; side++) {
      const u = side / 2;
      positions.push((u * 2 - 1) * width, t * 0.95, Math.sin(t * Math.PI / 2) * 0.033 + Math.sin(u * Math.PI) * 0.012);
      uvs.push(u, t);
    }
    if (row < 28) for (let col = 0; col < 2; col++) {
      const i = row * 3 + col; indices.push(i, i + 1, i + 3, i + 1, i + 4, i + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

function tailTexture(color) {
  const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 512;
  const c = canvas.getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, 128, 512);
  c.fillStyle = '#f4dba3'; c.fillRect(0, 0, 128, 54);
  c.fillStyle = '#503322'; c.fillRect(0, 54, 128, 10);
  for (let y = 8; y < 512; y += 7) {
    c.strokeStyle = 'rgba(255,236,194,.14)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(64, y + 16); c.lineTo(0, y - 8); c.moveTo(64, y + 16); c.lineTo(128, y - 8); c.stroke();
  }
  c.strokeStyle = 'rgba(255,227,175,.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(64, 500); c.lineTo(64, 16); c.stroke();
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function mesh(geometry, material, position, scale = null, rotation = null) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...position);
  if (scale) object.scale.set(...scale);
  if (rotation) object.rotation.set(...rotation);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}

function makeTube(points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius, 6, false), material);
  tube.castShadow = true;
  return tube;
}

export function createTurkey(scene) {
  const root = new THREE.Group();
  root.name = 'Pip the turkey';
  const bodyMotion = new THREE.Group();
  root.add(bodyMotion);

  const bronze = new THREE.MeshStandardMaterial({ map: featheredTexture(), roughness: 0.8 });
  const warmBrown = new THREE.MeshStandardMaterial({ color: '#8f5a2e', roughness: 0.86 });
  const breastMat = new THREE.MeshStandardMaterial({ map: featheredTexture(true), roughness: 0.78 });
  const wingMat = new THREE.MeshStandardMaterial({ map: featheredTexture(), roughness: 0.82 });
  const featherGeo = makeFeatherShape();
  const tail = new THREE.Group();
  tail.position.set(0, 0.68, 0.32);
  bodyMotion.add(tail);
  const tailMats = ['#c98a4b', '#8f5a2e'].map((color) => new THREE.MeshStandardMaterial({
    map: tailTexture(color), side: THREE.DoubleSide, roughness: 0.82,
  }));
  for (let index = 0; index < 13; index += 1) {
    const featherGroup = new THREE.Group();
    featherGroup.rotation.z = THREE.MathUtils.degToRad(-75 + index * 12.5);
    featherGroup.position.z = Math.abs(index - 6) * -0.007;
    featherGroup.add(mesh(featherGeo, tailMats[index % 2], [0, 0, 0]));
    tail.add(featherGroup);
  }

  bodyMotion.add(mesh(new THREE.SphereGeometry(0.42, 32, 24), bronze, [0, 0.62, -0.1]));
  bodyMotion.add(mesh(new THREE.SphereGeometry(0.4, 32, 24), bronze, [0, 0.52, 0]));
  bodyMotion.add(mesh(new THREE.SphereGeometry(0.34, 28, 22), bronze, [0, 0.66, 0.18]));
  bodyMotion.add(mesh(new THREE.SphereGeometry(1, 32, 24), breastMat, [0, 0.6, -0.32], [0.335, 0.37, 0.22]));

  const neckMat = new THREE.MeshStandardMaterial({ color: '#d8a96c', roughness: 0.88 });
  const neck = mesh(new THREE.CylinderGeometry(0.075, 0.13, 0.42, 24), neckMat,
    [0, 1.01, -0.35], null, [-THREE.MathUtils.degToRad(40), 0, 0]);
  bodyMotion.add(neck);
  bodyMotion.add(mesh(new THREE.TorusGeometry(0.121, 0.021, 8, 28), neckMat,
    [0, 0.88, -0.24], [1, 0.82, 1], [Math.PI / 2 - 0.7, 0, 0]));
  const head = new THREE.Group();
  head.position.set(0, 1.23, -0.5);
  bodyMotion.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.17, 28, 22), new THREE.MeshStandardMaterial({ color: '#c07a44', roughness: 0.8 }), [0, 0, 0]));
  const eyeWhite = new THREE.MeshStandardMaterial({ color: '#fff5df', roughness: 0.24 });
  const black = new THREE.MeshStandardMaterial({ color: '#171519', roughness: 0.2 });
  const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const side of [-1, 1]) {
    head.add(mesh(new THREE.SphereGeometry(0.045, 18, 14), eyeWhite, [side * 0.125, 0.035, -0.108]));
    head.add(mesh(new THREE.SphereGeometry(0.028, 16, 12), black, [side * 0.136, 0.034, -0.139], [1, 1, 0.7]));
    head.add(mesh(new THREE.SphereGeometry(0.006, 8, 6), glint, [side * 0.136 - 0.008, 0.045, -0.159]));
  }

  const beak = mesh(new THREE.ConeGeometry(0.065, 0.16, 12), new THREE.MeshStandardMaterial({ color: '#d9a13c', roughness: 0.64 }),
    [0, -0.032, -0.216], [1, 1, 0.78], [-Math.PI / 2 - 0.16, 0, 0]);
  head.add(beak);
  const red = new THREE.MeshStandardMaterial({ color: '#cb352d', roughness: 0.66 });
  head.add(mesh(new THREE.ConeGeometry(0.028, 0.14, 12), red, [0.017, 0.01, -0.185], [1, 1, 0.6], [-2.55, 0, -0.2]));
  head.add(mesh(new THREE.SphereGeometry(0.09, 20, 16), red, [0.012, -0.154, -0.144], [0.68, 1.5, 0.5]));
  head.add(makeTube([[0, -0.07, -0.15], [0.025, -0.15, -0.18], [0.012, -0.22, -0.15]], 0.025, red));

  const wings = [];
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(side * 0.34, 0.71, 0.005);
    bodyMotion.add(wing);
    wing.add(mesh(new THREE.SphereGeometry(1, 28, 20), wingMat, [side * 0.12, -0.08, 0.04], [0.34, 0.12, 0.42], [0.1, 0, side * 0.15]));
    for (let feather = 0; feather < 3; feather += 1) {
      wing.add(mesh(new THREE.SphereGeometry(1, 12, 8), warmBrown,
        [side * (0.22 + feather * 0.08), -0.1, 0.32 + feather * 0.03], [0.07, 0.065, 0.23], [0.25, side * 0.15, side * -0.22]));
    }
    wings.push(wing);
  }

  const legMat = new THREE.MeshStandardMaterial({ color: '#d9a13c', roughness: 0.76 });
  const clawMat = new THREE.MeshStandardMaterial({ color: '#f5d69a', roughness: 0.65 });
  const feet = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.21, 0.32, -0.015);
    bodyMotion.add(leg);
    leg.add(mesh(new THREE.CylinderGeometry(0.033, 0.028, 0.16, 12), legMat, [0, -0.07, 0.015], null, [-0.22, 0, 0]));
    leg.add(mesh(new THREE.SphereGeometry(0.042, 12, 10), legMat, [0, -0.14, 0.032]));
    leg.add(mesh(new THREE.CylinderGeometry(0.027, 0.024, 0.15, 12), legMat, [0, -0.215, 0.015], null, [0.25, 0, 0]));
    for (let toe = -1; toe <= 1; toe += 1) {
      leg.add(makeTube([[0, -0.28, -0.01], [toe * 0.065, -0.292, -0.1], [toe * 0.09, -0.29, -0.19]], 0.018, legMat));
      leg.add(mesh(new THREE.ConeGeometry(0.019, 0.065, 8), clawMat, [toe * 0.096, -0.29, -0.21], null, [-Math.PI / 2, 0, -toe * 0.1]));
    }
    leg.add(makeTube([[0, -0.28, 0], [0, -0.29, 0.08]], 0.017, legMat));
    feet.push(leg);
  }

  scene.add(root);
  return { root, bodyMotion, tail, wings, feet, head };
}

export function animateTurkey(turkey, state, time) {
  const running = state.mode === 'play' && !state.caught;
  const jump = state.jumpY || 0;
  const sliding = !!state.sliding;
  turkey.root.position.set(state.x || 0, jump, state.titlePose ? 1.2 : 0);
  turkey.root.scale.setScalar(state.titleScale || 1);
  turkey.root.scale.y *= sliding ? 0.42 : 1;
  turkey.root.rotation.y = state.titlePose ? Math.PI - Math.PI * 25 / 180 : -0.24;
  turkey.bodyMotion.position.y = running ? Math.sin(time * 18) * 0.035 : Math.sin(time * 1.7) * 0.018;
  turkey.bodyMotion.rotation.z = state.hit ? Math.sin(time * 32) * 0.08 : (state.dash ? Math.sin(time * 22) * 0.03 : 0);
  turkey.tail.rotation.set(0.08 + Math.sin(time * (running ? 6.8 : 1.2)) * 0.1, Math.sin(time * 2.4) * 0.035, Math.sin(time * 1.7) * 0.025);
  const foldedAngle = THREE.MathUtils.degToRad(60);
  const liftedAngle = THREE.MathUtils.degToRad(25);
  for (const [index, side] of [-1, 1].entries()) {
    const folded = -side * foldedAngle;
    const angle = jump > 0 ? side * liftedAngle : folded + (running ? -side * Math.sin(time * 9) * 0.12 : 0);
    turkey.wings[index].rotation.set(0, sliding ? -side * 0.78 : 0, angle);
  }
  turkey.feet[0].rotation.x = running ? Math.sin(time * 18) * 0.6 : 0;
  turkey.feet[1].rotation.x = running ? Math.sin(time * 18 + Math.PI) * 0.6 : 0;
  turkey.head.rotation.z = state.hit ? Math.sin(time * 30) * 0.12 : Math.sin(time * 2) * 0.025;
}
