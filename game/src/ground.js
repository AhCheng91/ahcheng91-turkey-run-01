// Shape and dress the warm dirt road, its wheel ruts, and the darker verges.
import * as THREE from '../vendor/three.module.min.js';
import { range } from './random.js';

export function makeDirtTexture(random) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  context.fillStyle = '#78543b';
  context.fillRect(0, 0, 512, 512);

  for (let index = 0; index < 18000; index += 1) {
    const shade = random();
    context.fillStyle = shade > 0.72 ? 'rgba(24,17,15,0.15)' : shade < 0.17 ? 'rgba(206,151,98,0.22)' : 'rgba(44,31,25,0.12)';
    const size = 1 + random() * 3.5;
    context.beginPath();
    context.ellipse(random() * 512, random() * 512, size * 1.7, size, random() * Math.PI, 0, Math.PI * 2);
    context.fill();
  }
  for (const rutX of [134, 378]) {
    const rut = context.createLinearGradient(rutX - 19, 0, rutX + 17, 0);
    rut.addColorStop(0, 'rgba(25,18,16,0)');
    rut.addColorStop(0.48, 'rgba(31,22,18,0.38)');
    rut.addColorStop(0.72, 'rgba(35,24,19,0.28)');
    rut.addColorStop(1, 'rgba(25,18,16,0)');
    context.fillStyle = rut;
    context.fillRect(rutX - 19, 0, 38, 512);
  }
  for (let index = 0; index < 52; index += 1) {
    const x = range(random, 40, 472);
    const y = range(random, 0, 512);
    context.save();
    context.translate(x, y);
    context.rotate(range(random, -1.2, 1.2));
    context.fillStyle = index % 3 ? 'rgba(180,104,53,0.75)' : 'rgba(206,150,77,0.68)';
    context.beginPath();
    context.ellipse(0, 0, range(random, 3, 7), range(random, 1.3, 2.5), 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 22);
  texture.anisotropy = 4;
  return texture;
}

function makeLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.18, 0.15, 0.38, 0.02);
  shape.quadraticCurveTo(0.18, -0.04, 0, 0);
  return new THREE.ShapeGeometry(shape);
}

function pathHeight(x) {
  const crown = 0.055 * Math.max(0, 1 - (x / 4) ** 2);
  const ruts = 0.04 * (Math.exp(-(((x - 1.85) / 0.3) ** 2)) + Math.exp(-(((x + 1.85) / 0.3) ** 2)));
  return -0.025 + crown - ruts;
}

export function createGround(scene, random) {
  const root = new THREE.Group();
  root.name = 'dirt track and verges';
  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 230),
    new THREE.MeshStandardMaterial({ color: '#624631', roughness: 1 }),
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.set(0, -0.09, -78);
  meadow.receiveShadow = true;
  root.add(meadow);

  const shoulderMaterial = new THREE.MeshStandardMaterial({ color: '#725039', roughness: 1 });
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(2, 190), shoulderMaterial);
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.set(side * 5, -0.045, -80);
    shoulder.receiveShadow = true;
    root.add(shoulder);
  }

  const roadMaterial = new THREE.MeshStandardMaterial({ map: makeDirtTexture(random), color: '#f2cda7', roughness: 1 });
  // A warm reflected-light floor keeps the long shadows brown.
  for (const mat of [meadow.material, shoulderMaterial, roadMaterial]) {
    mat.emissive = new THREE.Color('#68452c');
    mat.emissiveIntensity = 0.22;
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight = max(outgoingLight, vec3(0.065, 0.032, 0.018));\n#include <opaque_fragment>');
    };
  }
  const roadGeometry = new THREE.PlaneGeometry(8, 190, 96, 1);
  const vertices = roadGeometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) vertices.setZ(i, pathHeight(vertices.getX(i)) + 0.025);
  roadGeometry.computeVertexNormals();
  const road = new THREE.Mesh(roadGeometry, roadMaterial);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.025, -80);
  road.receiveShadow = true;
  road.name = 'wheel-rutted dirt road';
  root.add(road);

  const grassVertices = [];
  for (const angle of [0, 1.1, 2.3]) {
    const points = [[-0.025, 0, 0], [0.025, 0, 0], [0.065, 0.23, 0], [0.14, 0.47, 0.02]];
    for (const index of [0, 1, 2, 1, 3, 2]) {
      const [x, y, z] = points[index]; grassVertices.push(x * Math.cos(angle) - z * Math.sin(angle), y, x * Math.sin(angle) + z * Math.cos(angle));
    }
  }
  const grassGeometry = new THREE.BufferGeometry();
  grassGeometry.setAttribute('position', new THREE.Float32BufferAttribute(grassVertices, 3)); grassGeometry.computeVertexNormals();
  const grassMaterial = new THREE.MeshStandardMaterial({ color: '#d3aa6c', roughness: 1, vertexColors: true,
    side: THREE.DoubleSide, emissive: '#9c7341', emissiveIntensity: 0.25 });
  const tufts = new THREE.InstancedMesh(grassGeometry, grassMaterial, 220);
  tufts.name = 'dry grass tufts';
  tufts.castShadow = true;
  tufts.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const bladeColors = ['#c99a59', '#dfb66f', '#9b7844', '#d3a45f'];
  for (let index = 0; index < 220; index += 1) {
    const side = random() < 0.5 ? -1 : 1;
    dummy.position.set(side * range(random, 4.25, 16), 0, range(random, -171, 12));
    dummy.rotation.set(0, random() * Math.PI, range(random, -0.35, 0.35));
    const scale = range(random, 0.55, 1.45);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    tufts.setMatrixAt(index, dummy.matrix);
    tufts.setColorAt(index, new THREE.Color(bladeColors[Math.floor(random() * bladeColors.length)]));
  }
  root.add(tufts);

  const leafGeometry = makeLeafGeometry();
  const leafMaterials = ['#bd7243', '#d79a4f', '#9a4f39', '#d9b16d'].map((color) => new THREE.MeshStandardMaterial({
    color, side: THREE.DoubleSide, roughness: 0.85,
  }));
  for (let index = 0; index < 36; index += 1) {
    const leaf = new THREE.Mesh(leafGeometry, leafMaterials[index % leafMaterials.length]);
    const roadLeaf = index < 14;
    leaf.position.set(roadLeaf ? range(random, -3.4, 3.4) : (random() < 0.5 ? -1 : 1) * range(random, 4.3, 7.5),
      0.012 + index * 0.0001, range(random, -150, 8));
    leaf.position.y += pathHeight(leaf.position.x);
    leaf.rotation.set(-Math.PI / 2, 0, range(random, -Math.PI, Math.PI));
    leaf.scale.setScalar(range(random, 0.45, 1.1));
    leaf.castShadow = true;
    root.add(leaf);
  }

  const pebbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: '#ac8761', roughness: 1 }), 84);
  pebbles.name = 'scattered road pebbles'; pebbles.castShadow = pebbles.receiveShadow = true;
  for (let i = 0; i < 84; i++) {
    const x = Math.sin(i * 17.13) * 3.6, z = 8 - (i * 7.73 % 174), s = 0.025 + i % 5 * 0.009;
    dummy.position.set(x, pathHeight(x) + s * 0.35, z);
    dummy.rotation.set(i, i * 0.7, i * 1.3); dummy.scale.set(s * 1.5, s * 0.55, s);
    dummy.updateMatrix(); pebbles.setMatrixAt(i, dummy.matrix);
  }
  root.add(pebbles);

  scene.add(root);
  return {
    root,
    update(distance) { roadMaterial.map.offset.y = -distance / 8.65; },
    setStage(stage) {
      root.visible = stage.id !== 'kitchen';
      meadow.material.color.set(stage.id === 'kitchen' ? '#393336' : stage.id === 'orchard' ? '#51404a' : '#624631');
      shoulderMaterial.color.set(stage.id === 'kitchen' ? '#40343a' : stage.id === 'orchard' ? '#5a4148' : '#725039');
    },
  };
}
