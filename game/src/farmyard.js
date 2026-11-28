// Build and scroll the farm's barn, fences, straw bales, pumpkins, and orchard.
import * as THREE from '../vendor/three.module.min.js';
import { range } from './random.js';
import { hayBale } from './hazards.js';

function solid(color, roughness = 0.88, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
}

function makeCheckedCloth() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  context.fillStyle = '#a64338';
  context.fillRect(0, 0, 128, 128);
  context.strokeStyle = 'rgba(245,205,158,0.7)';
  context.lineWidth = 5;
  for (let offset = 0; offset <= 128; offset += 22) {
    context.beginPath();
    context.moveTo(offset, 0);
    context.lineTo(offset, 128);
    context.moveTo(0, offset);
    context.lineTo(128, offset);
    context.stroke();
  }
  context.strokeStyle = 'rgba(72,35,32,0.52)';
  context.lineWidth = 2;
  for (let offset = 11; offset <= 128; offset += 22) {
    context.beginPath();
    context.moveTo(offset, 0);
    context.lineTo(offset, 128);
    context.moveTo(0, offset);
    context.lineTo(128, offset);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function addMesh(group, geometry, material, position, scale = null, rotation = null, shadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function buildBarn(group) {
  const barn = new THREE.Group();
  barn.name = 'gable barn';
  barn.userData.farmOnly = true;
  barn.position.set(-11.5, 0, -38);
  group.add(barn);
  const red = solid('#934638');
  const darkRed = solid('#68352f');
  const trim = solid('#f4e6cf');
  const roof = solid('#40323a');
  addMesh(barn, new THREE.BoxGeometry(10, 6.2, 5.4), red, [0, 3.1, 0]);
  const gable = new THREE.Shape();
  gable.moveTo(-5.1, 6.1);
  gable.lineTo(0, 9.15);
  gable.lineTo(5.1, 6.1);
  gable.closePath();
  const frontGable = new THREE.Mesh(new THREE.ShapeGeometry(gable), red);
  frontGable.position.z = 2.72;
  frontGable.castShadow = true;
  barn.add(frontGable);
  const backGable = new THREE.Mesh(new THREE.ShapeGeometry(gable), red);
  backGable.position.z = -2.72;
  backGable.rotation.y = Math.PI;
  barn.add(backGable);
  addMesh(barn, new THREE.BoxGeometry(6.2, 0.25, 6.1), roof, [-2.55, 7.63, 0], null, [0, 0, 0.54]);
  addMesh(barn, new THREE.BoxGeometry(6.2, 0.25, 6.1), roof, [2.55, 7.63, 0], null, [0, 0, -0.54]);
  addMesh(barn, new THREE.BoxGeometry(2.5, 3.8, 0.18), darkRed, [0, 1.9, 2.82]);
  addMesh(barn, new THREE.BoxGeometry(0.17, 4.05, 0.2), trim, [-1.34, 2.0, 2.93]);
  addMesh(barn, new THREE.BoxGeometry(0.17, 4.05, 0.2), trim, [1.34, 2.0, 2.93]);
  addMesh(barn, new THREE.BoxGeometry(2.9, 0.16, 0.2), trim, [0, 3.98, 2.93]);
  addMesh(barn, new THREE.BoxGeometry(0.15, 6.4, 0.22), trim, [-4.7, 3.1, 2.82]);
  addMesh(barn, new THREE.BoxGeometry(0.15, 6.4, 0.22), trim, [4.7, 3.1, 2.82]);
  for (let side = -1; side <= 1; side += 2) {
    for (let row = 0; row < 3; row += 1) {
      addMesh(barn, new THREE.BoxGeometry(2.0, 0.1, 0.15), trim, [side * 3.55, 1.2 + row * 1.9, 2.88]);
    }
  }
  addMesh(barn, new THREE.BoxGeometry(1.7, 1.85, 0.16), darkRed, [0, 6.72, 2.85]);
  for (const x of [-0.9, 0.9]) addMesh(barn, new THREE.BoxGeometry(0.12, 2, 0.15), trim, [x, 6.72, 2.98]);
  for (const y of [5.75, 7.7]) addMesh(barn, new THREE.BoxGeometry(1.92, 0.12, 0.15), trim, [0, y, 2.98]);
  addMesh(barn, new THREE.BoxGeometry(0.11, 2.45, 0.15), trim, [0, 6.72, 3], null, [0, 0, -0.72]);
  for (const side of [-1, 1]) {
    addMesh(barn, new THREE.BoxGeometry(6.2, 0.17, 0.18), trim, [side * 2.55, 7.63, 3.09], null, [0, 0, side * -0.54]);
    addMesh(barn, new THREE.BoxGeometry(0.14, 0.15, 6.2), trim, [side * 5.24, 6.02, 0]);
  }
  addMesh(barn, new THREE.BoxGeometry(1.25, 1.25, 1.25), trim, [0, 9.63, 0]);
  for (const z of [-0.64, 0.64]) for (let i = 0; i < 3; i++) {
    addMesh(barn, new THREE.BoxGeometry(0.92, 0.09, 0.04), roof, [0, 9.43 + i * 0.23, z]);
  }
  addMesh(barn, new THREE.ConeGeometry(1.15, 0.8, 4), roof, [0, 10.65, 0], null, [0, Math.PI / 4, 0]);
  addMesh(barn, new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), roof, [0, 11.6, 0]);
  addMesh(barn, new THREE.BoxGeometry(1.5, 0.055, 0.06), roof, [0, 11.92, 0]);
  addMesh(barn, new THREE.ConeGeometry(0.17, 0.32, 3), roof, [-0.8, 11.92, 0], null, [0, 0, Math.PI / 2]);
  addMesh(barn, new THREE.BoxGeometry(0.3, 0.4, 0.05), roof, [0.55, 12.02, 0]);
}

function buildSilo(group) {
  const silo = new THREE.Group();
  silo.userData.farmOnly = true;
  silo.position.set(10.5, 0, -55);
  group.add(silo);
  addMesh(silo, new THREE.CylinderGeometry(2.05, 2.2, 10.5, 20), solid('#9a8774'), [0, 5.25, 0]);
  addMesh(silo, new THREE.ConeGeometry(2.45, 2.3, 20), solid('#59454a'), [0, 11.65, 0]);
  for (let y = 1.1; y < 10; y += 1.2) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.055, 6, 24), solid('#c3ae96'));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    silo.add(ring);
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 0.12), solid('#4e403c'));
  door.position.set(0, 1.1, 2.1);
  silo.add(door);
}

function buildFences(group) {
  const wood = solid('#76533b');
  const paleWood = solid('#9a7450');
  for (const side of [-1, 1]) {
    for (let index = 0; index <= 14; index += 1) {
      const z = 5 - index * 9;
      const post = addMesh(group, new THREE.BoxGeometry(0.2, 1.28, 0.2), paleWood, [side * 6.35, 0.64, z]);
      post.userData.fenceSide = side;
    }
    for (const y of [0.48, 1.05]) {
      const rail = addMesh(group, new THREE.BoxGeometry(0.17, 0.17, 126), wood, [side * 6.35, y, -57]);
      rail.userData.fenceSide = side;
    }
  }
}

function buildHayAndPumpkins(group) {
  const pumpkinMat = solid('#cd6e32', 0.67);
  const stemMat = solid('#5b6231');
  for (let index = 1; index < 11; index += 1) {
    const side = index % 2 ? 1 : -1;
    const z = index === 10 ? 1.1 : 3 - index * 12;
    const bale = hayBale('farmyard');
    bale.scale.z = 1 / 1.75;
    bale.position.set(index === 10 ? 4.3 : side * (5.2 + (index % 3) * 0.4), 0, z);
    bale.rotation.y = index === 10 ? -0.35 : (index % 2) * 0.14; group.add(bale);
    bale.userData.farmOnly = true;
  }
  for (let index = 0; index < 12; index += 1) {
    const side = index % 2 ? 1 : -1;
    const pumpkin = new THREE.Group();
    pumpkin.userData.farmOnly = true;
    pumpkin.position.set(index > 9 ? 4.15 + (index - 10) * 0.75 : side * rangeForIndex(index, 4.5, 5.4), 0.33,
      index > 9 ? 2.5 - (index - 10) * 0.5 : 8 - index * 13.5);
    group.add(pumpkin);
    for (let lobe = 0; lobe < 9; lobe++) {
      const angle = lobe / 9 * Math.PI * 2;
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), pumpkinMat);
      body.position.set(Math.cos(angle) * 0.13, 0, Math.sin(angle) * 0.13);
      body.scale.set(0.87, 1.07, 0.87); body.castShadow = body.receiveShadow = true; pumpkin.add(body);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.2, 7), stemMat);
    stem.position.y = 0.31;
    stem.rotation.z = 0.18;
    pumpkin.add(stem);
  }
}

function rangeForIndex(index, min, max) {
  return min + ((index * 37) % 11) / 11 * (max - min);
}

function buildOrchard(group, random) {
  const orchard = new THREE.Group();
  orchard.name = 'orchard trees';
  group.add(orchard);
  const trunk = solid('#594034');
  const appleMats = [solid('#b94339'), solid('#dfad54'), solid('#8f4137')];
  for (let index = 0; index < 17; index += 1) {
    const side = index % 2 ? 1 : -1;
    const tree = new THREE.Group();
    const z = 5 - index * 8.3;
    const x = side * range(random, 7.8, 12.4);
    tree.position.set(x, 0, z);
    orchard.add(tree);
    const height = range(random, 3.1, 4.6);
    const lean = range(random, -0.14, 0.14);
    addMesh(tree, new THREE.CylinderGeometry(0.17, 0.32, height, 8), trunk, [0, height / 2, 0], null, [0, 0, lean]);
    const tones = ['#9f713f', '#ba8848', '#886040'];
    for (let puff = 0; puff < 3; puff += 1) {
      const crownMaterial = solid(tones[(index + puff) % 3]);
      crownMaterial.onBeforeCompile = (shader) => {
        shader.vertexShader = 'varying float crownHeight;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncrownHeight = position.y;');
        shader.fragmentShader = 'varying float crownHeight;\n' + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.62, 1.0, smoothstep(-1.2, 0.8, crownHeight));');
      };
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + random() * 0.35, 2), crownMaterial);
      crown.position.set((puff - 1) * 0.9 - lean * height, height + (puff === 1 ? 0.9 : 0.15), (puff % 2) * 0.35);
      crown.scale.set(1.05, puff === 1 ? 1 : 0.78, 0.9);
      crown.castShadow = true;
      crown.receiveShadow = true;
      tree.add(crown);
      const rim = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), solid('#d3a05b', 0.85, { emissive: '#9a6028', emissiveIntensity: 0.14 }));
      rim.position.copy(crown.position).add(new THREE.Vector3(-0.55, 0.48, -0.18));
      rim.scale.set(0.9, 0.16, 0.83);
      tree.add(rim);
    }
    for (let apple = 0; apple < 4; apple += 1) {
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), appleMats[(index + apple) % appleMats.length]);
      fruit.position.set(range(random, -1.05, 1.05), range(random, 3.35, 4.55), range(random, -0.75, 0.75));
      fruit.castShadow = true;
      tree.add(fruit);
    }
  }
  return orchard;
}

function buildHills(group) {
  const hills = [
    { x: -38, y: -4, z: -132, s: [34, 7, 20], color: '#b17b6c' },
    { x: 38, y: -4, z: -145, s: [38, 8, 24], color: '#b98473' },
    { x: -5, y: -5, z: -165, s: [60, 8, 25], color: '#c28f79' },
  ];
  for (const hill of hills) {
    addMesh(group, new THREE.SphereGeometry(1, 20, 12), solid(hill.color), [hill.x, hill.y, hill.z], hill.s, null, false);
  }
}

export function createFarmyard(scene, random) {
  const group = new THREE.Group();
  group.name = 'farmyard and orchard set';
  buildHills(group);
  buildBarn(group);
  buildSilo(group);
  buildFences(group);
  buildHayAndPumpkins(group);
  const orchard = buildOrchard(group, random);
  orchard.visible = true;
  const moving = [...orchard.children, ...group.children.filter((m) => m !== orchard && m.geometry?.parameters.depth !== 126 && (m.position.z > -110 && m.position.z < 12))];
  for (const object of moving) object.userData.originZ = object.position.z;
  scene.add(group);
  return {
    group,
    stagePoster(cover) {
      orchard.children.forEach((tree, i) => { tree.visible = i > 6; });
      for (const object of group.children) {
        if (object.userData.farmOnly && object.position.x < 0 && object.position.z > -8) object.visible = false;
      }
      if (cover) {
        group.children.find(object => object.name === 'gable barn').position.x = 13;
        orchard.children.forEach(tree => { if (tree.position.x < 0) tree.visible = false; });
        for (const object of group.children) if (object.userData.fenceSide === -1) object.visible = false;
        const bale = group.children.find((object) => object.userData.type === 'hay' && object.userData.originZ > 0);
        if (bale) { bale.position.set(4.3, 0, 0.5); bale.userData.originZ = 0.5; }
        const pumpkins = group.children.filter((object) => object.userData.farmOnly && object.position.z > 1 && object.children.length === 10);
        pumpkins.forEach((object, i) => { object.position.set(2.95 + i * 0.65, 0.23, 2.6 - i * 0.4); object.scale.setScalar(0.75); object.userData.originZ = object.position.z; });
      }
    },
    update(distance) {
      for (const object of moving) object.position.z = 12 - ((12 - object.userData.originZ - distance) % 140 + 140) % 140;
    },
    setStage(stage) {
      group.visible = stage.id !== 'kitchen';
      for (const object of group.children) if (object.userData.farmOnly) object.visible = stage.id === 'farmyard';
      orchard.visible = true;
      orchard.scale.setScalar(stage.id === 'orchard' ? 1.12 : 1);
    },
  };
}
