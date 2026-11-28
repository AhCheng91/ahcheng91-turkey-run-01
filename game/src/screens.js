// Present title, pause, run statistics, and the escape and caught tableaux.
function format(value) {
  return Math.max(0, Math.floor(Number.isFinite(value) ? value : 0)).toLocaleString('en-US');
}

export function createScreens() {
  const title = document.querySelector('#title-screen');
  const ending = document.querySelector('#end-card');
  const runButton = document.querySelector('#run-button');
  const restartButton = document.querySelector('#end-restart');
  const soundButton = document.querySelector('#sound-toggle');
  const pause = document.querySelector('#pause-screen');
  const titleBest = document.querySelector('#title-best');
  let startHandler = () => {};
  let soundHandler = () => {};

  function hideScreens() {
    title.classList.remove('is-active');
    ending.classList.remove('is-active');
    pause.classList.remove('is-active');
  }

  runButton.addEventListener('click', () => startHandler());
  restartButton.addEventListener('click', () => startHandler());
  soundButton.addEventListener('click', () => soundHandler());

  return {
    onStart(handler) { startHandler = handler; },
    onSound(handler) { soundHandler = handler; },
    showTitle() {
      hideScreens();
      title.classList.add('is-active');
      if (document.documentElement.dataset.shot === '1-cover') {
        const logo = title.querySelector('.title-logo');
        logo.style.background = 'none'; logo.style.webkitTextFillColor = 'currentColor';
        logo.style.color = '#ffe7be'; logo.style.textShadow = '0 2px 2px rgba(57,25,24,.28)';
        stageCoverArt(window.__FOWL_GAME__.scene);
      }
    },
    showPlay() {
      hideScreens();
    },
    showEnding(result, stats) {
      const screen = ending, escaped = result === 'escaped';
      screen.classList.toggle('is-escaped', escaped); screen.classList.toggle('is-caught', !escaped);
      screen.querySelector('#end-title').textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
      screen.querySelector('.ending-kicker').textContent = escaped ? 'THE LAST FEATHER FLIES FREE' : 'THE FARMER CAUGHT UP';
      screen.querySelector('.ending-subtitle').textContent = escaped ? 'FREEDOM AT LAST' : 'THANKSGIVING CLAIMS ANOTHER';
      screen.querySelector('.ending-footer').hidden = !escaped;
      screen.querySelector('[data-stat="distance"]').textContent = `${format(stats.distance)} m`;
      screen.querySelector('[data-stat="time"]').textContent = `${Math.floor(stats.time / 60)}:${String(Math.floor(stats.time % 60)).padStart(2, '0')}`;
      screen.querySelector('[data-stat="corn"]').textContent = format(stats.corn);
      screen.querySelector('[data-stat="combo"]').textContent = `×${format(stats.bestCombo)}`;
      screen.querySelector('[data-stat="lives"]').textContent = format(stats.lives);
      screen.querySelector('[data-stat="score"]').textContent = format(stats.score);
      screen.querySelector('.new-best').hidden = !stats.newBest;
      hideScreens();
      screen.classList.add('is-active');
    },
    setBest(value) { titleBest.textContent = value > 0 ? `BEST ${format(value)}` : ''; },
    setPaused(value) { pause.classList.toggle('is-active', value); },
    setSound(enabled) {
      soundButton.textContent = `SOUND ${enabled ? 'ON' : 'OFF'}  [M]`;
      soundButton.setAttribute('aria-pressed', String(enabled));
    },
  };
}

// Art direction for the frozen cover; all changes are scoped to its scene.
function stageCoverArt(scene) {
  const dome = scene.getObjectByName('sunset sky dome');
  dome.material.fragmentShader = dome.material.fragmentShader.replace('gl_FragColor = vec4(sky, 1.0);', `
    float sunWash = exp(-dot((gl_FragCoord.xy - vec2(340.0, 420.0)) / vec2(510.0, 330.0), (gl_FragCoord.xy - vec2(340.0, 420.0)) / vec2(510.0, 330.0)));
    float horizonGold = exp(-pow((gl_FragCoord.y - 350.0) / 38.0, 2.0));
    sky = mix(sky, gold, 0.61 * sunWash + 0.22 * horizonGold);
    gl_FragColor = vec4(sky, 1.0);
  `);
  dome.material.needsUpdate = true;
  const lights = scene.children.filter((object) => object.isLight);
  for (const light of lights) {
    if (light.isHemisphereLight) light.intensity = 0.85;
    else if (light.isDirectionalLight && !light.castShadow) light.intensity = 0.35;
    else if (light.isPointLight) light.intensity = 7;
  }
  const bounce = new THREE.PointLight('#ffd49a', 11, 13, 2); bounce.position.set(-2.8, 3, 5); scene.add(bounce);
  let dressed = false;
  scene.onBeforeRender = (_renderer, _scene, camera) => {
    if (document.documentElement.dataset.shot !== '1-cover') return;
    const sun = scene.getObjectByName('cream sunset sun');
    const sunPoint = new THREE.Vector3(340 / 640 - 1, 1 - 300 / 360, 0.5).unproject(camera);
    const direction = sunPoint.sub(camera.position).normalize();
    const forward = new THREE.Vector3(); camera.getWorldDirection(forward);
    sun.position.copy(camera.position).addScaledVector(direction, 90 / direction.dot(forward)); sun.scale.setScalar(1.5);
    sun.parent.children.filter((object) => object.isSprite).forEach((halo, i) => {
      halo.position.copy(sun.position).addScaledVector(forward, 0.2);
      halo.material.opacity = [0.18, 0.24, 0.32][i];
      halo.userData.pixels = [1200, 540, 230][i];
      halo.scale.setScalar(halo.userData.pixels / 720 * 180 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    });
    posePosterFarmer(scene, camera, true);
    const bird = scene.getObjectByName('Pip the turkey');
    if (!dressed) {
      const farm = scene.getObjectByName('farmyard and orchard set');
      const barn = farm.getObjectByName('gable barn'); barn.position.set(-20.5, 0, -43); barn.scale.setScalar(0.8); barn.userData.originZ = -43;
      barn.children.filter((object) => object.geometry?.parameters.width === 6.2 && object.geometry.parameters.height === 0.17).forEach((edge) => {
        edge.material = edge.material.clone(); edge.material.emissive.set('#e6a65a'); edge.material.emissiveIntensity = 0.35;
      });
      for (const object of farm.children) {
        if (object.userData.type === 'hay' && object.position.z > -8) {
          object.position.set(5.8, 0, -11); object.userData.originZ = -11; object.scale.setScalar(1);
        } else if (object.userData.farmOnly && object.children.length === 10 && object.position.z > -8) {
          object.position.set(5.3 + (object.id % 3) * 0.7, 0.28, -8.5 - object.id % 3); object.userData.originZ = object.position.z;
          object.scale.setScalar(0.8);
        }
      }
      const ground = scene.getObjectByName('dirt track and verges');
      ground.getObjectByName('scattered road pebbles').visible = false;
      for (const object of ground.children) if (object.geometry?.type === 'ShapeGeometry' && object.position.z > 4) object.visible = false;
      const grass = ground.getObjectByName('dry grass tufts'), matrix = new THREE.Matrix4(), point = new THREE.Vector3();
      for (let i = 0; i < grass.count; i++) {
        grass.getMatrixAt(i, matrix); point.setFromMatrixPosition(matrix);
        if (point.z > 4) { matrix.scale(new THREE.Vector3(0, 0, 0)); grass.setMatrixAt(i, matrix); }
      }
      grass.instanceMatrix.needsUpdate = true;
      // A low sun leaves a long, feathered shadow to the right of the hero.
      const shadow = new THREE.Group(); shadow.name = 'turkey long sunset shadow'; scene.add(shadow);
      const shadowMat = new THREE.MeshBasicMaterial({ color: '#281c1a', transparent: true, opacity: 0.24, depthWrite: false });
      const bodyShadow = mesh(shadow, new THREE.CircleGeometry(1, 40), shadowMat, [2.5, 0.04, 3.25], [3.1, 0.65, 1]); bodyShadow.rotation.x = -Math.PI / 2;
      for (let i = 0; i < 9; i++) {
        const feather = mesh(shadow, new THREE.CircleGeometry(1, 24), shadowMat, [3.1 + Math.sin(i * 0.22) * 0.7, 0.041, 2.8 + i * 0.13], [2.5, 0.09, 1]);
        feather.rotation.set(-Math.PI / 2, 0, (i - 4) * 0.07);
      }
      bird.userData.coverArt = true; dressed = true;
    }
    scene.updateMatrixWorld(true);
  };
}

export function posePosterFarmer(scene, camera, cover) {
  const farmer = scene.getObjectByName('the farmer'), cleaver = farmer.getObjectByName('farmer cleaver');
  if (cover) farmer.scale.set(farmer.scale.y * 0.95, farmer.scale.y, farmer.scale.y * 0.95);
  const arm = cleaver.parent; arm.rotation.set(cover ? -2.9 : -2.6, 0, cover ? -0.4 : -0.55);
  arm.updateWorldMatrix(true, false);
  const parentRotation = arm.getWorldQuaternion(new THREE.Quaternion());
  const bladeRotation = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (cover ? 1 : -1) * Math.PI * 0.75));
  cleaver.quaternion.copy(parentRotation.invert().multiply(bladeRotation));
  const handle = new THREE.Vector3(0.04, -0.68, -0.04).applyQuaternion(cleaver.quaternion);
  cleaver.position.set(0.04, -0.65, -0.04).sub(handle);
}

// Dedicated ending tableaux keep the farmer completely out of the escape scene.
export function createEndScenes(scene) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const night = new THREE.Group(); root.add(night);
  const caught = new THREE.Group(); root.add(caught);
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const dark = mat('#241c32');
  const wood = mat('#493345');
  const bird = createTurkey(night);
  const softCanvas = document.createElement('canvas'); softCanvas.width = softCanvas.height = 128;
  const softPaint = softCanvas.getContext('2d'), softGradient = softPaint.createRadialGradient(64, 64, 0, 64, 64, 64);
  softGradient.addColorStop(0, 'rgba(255,255,255,1)'); softGradient.addColorStop(0.4, 'rgba(255,255,255,.45)'); softGradient.addColorStop(1, 'rgba(255,255,255,0)');
  softPaint.fillStyle = softGradient; softPaint.fillRect(0, 0, 128, 128);
  const softMap = new THREE.CanvasTexture(softCanvas); softMap.colorSpace = THREE.SRGBColorSpace;
  const moonCanvas = document.createElement('canvas'); moonCanvas.width = moonCanvas.height = 256;
  const moonPaint = moonCanvas.getContext('2d');
  const moonGradient = moonPaint.createRadialGradient(96, 84, 0, 128, 128, 170);
  moonGradient.addColorStop(0, '#fff1d5'); moonGradient.addColorStop(1, '#c8c6bf');
  moonPaint.fillStyle = moonGradient; moonPaint.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) {
    const x = 128 + Math.sin(i * 7.7) * (30 + i * 4), y = 128 + Math.cos(i * 4.9) * (26 + i * 4);
    const r = 7 + (i * 11 % 20), crater = moonPaint.createRadialGradient(x, y, 1, x, y, r);
    crater.addColorStop(0, 'rgba(106,111,127,.12)'); crater.addColorStop(.72, 'rgba(106,111,127,.075)'); crater.addColorStop(1, 'rgba(106,111,127,0)');
    moonPaint.fillStyle = crater; moonPaint.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const moonMap = new THREE.CanvasTexture(moonCanvas); moonMap.colorSpace = THREE.SRGBColorSpace;
  const moon = mesh(night, new THREE.CircleGeometry(4.7, 64), new THREE.MeshBasicMaterial({ map: moonMap, toneMapped: false, fog: false }), [13.25, 8.4, -19]);
  moon.name = 'escape moon';
  moon.castShadow = false;
  const halo = glowSprite('#c4d7ff', 0.25); halo.material.map = softMap;
  halo.position.copy(moon.position); halo.position.z -= 0.6; halo.scale.set(16, 16, 1); night.add(halo);
  for (const [x, y, z] of [[4.7, 17.4, -32], [15, 20.5, -32], [25.7, 10.5, -28]]) {
    const star = glowSprite('#e6efff', 0.9); star.material.map = softMap;
    star.position.set(x, y, z); star.scale.set(0.28, 0.28, 1); night.add(star);
    mesh(night, new THREE.CircleGeometry(0.027, 12), new THREE.MeshBasicMaterial({ color: '#f4f5ee', fog: false, toneMapped: false }), [x, y, z + 0.02]);
  }
  const landscape = (color) => new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false });
  const floor = mesh(night, new THREE.PlaneGeometry(150, 26), landscape('#171e2c'), [0, -0.05, -2]); floor.rotation.x = -Math.PI / 2;
  const pathGeometry = new THREE.PlaneGeometry(7, 26, 32, 1), pathVertices = pathGeometry.attributes.position;
  for (let i = 0; i < pathVertices.count; i++) {
    const x = pathVertices.getX(i);
    pathVertices.setZ(i, 0.025 * (1 - (x / 3.5) ** 2) - 0.018 * Math.exp(-((Math.abs(x) - 1.3) ** 2) / 0.05));
  }
  pathGeometry.computeVertexNormals();
  const path = mesh(night, pathGeometry, mat('#414957', { map: makeDirtTexture(createRandom(91)) }), [3.65, -0.015, -2]); path.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 18; i++) {
    const x = 3.65 + Math.sin(i * 7.4) * 2.3, z = Math.cos(i * 4.1) * 3.5;
    mesh(night, new THREE.DodecahedronGeometry(0.035 + i % 3 * 0.01), mat('#b18c66'), [x, 0.01, z], [1.5, 0.5, 1]);
  }
  mesh(night, new THREE.CylinderGeometry(0.98, 1.15, 0.58, 11), wood, [3.65, 0.28, 0]);
  mesh(night, new THREE.CylinderGeometry(1.03, 1.03, 0.07, 24), mat('#9a776d'), [3.65, 0.6, 0]);
  for (let i = 0; i < 11; i++) {
    const bark = mesh(night, new THREE.BoxGeometry(0.035, 0.5, 0.035), dark, [3.65 + Math.sin(i / 11 * Math.PI * 2), 0.3, Math.cos(i / 11 * Math.PI * 2)]);
    bark.rotation.z = Math.sin(i) * 0.08;
  }
  const pine = landscape('#435571');
  const ridge = new THREE.Group(); ridge.position.y = -0.3; night.add(ridge);
  for (let i = 0; i < 3; i++) {
    const hill = mesh(ridge, new THREE.SphereGeometry(1, 40, 20), landscape(['#455573', '#3b4c68', '#31425e'][i]),
      [-19 + i * 20, -2.4, -55 + i * 9], [30, 3.2 - i * 0.4, 10]); hill.castShadow = false;
  }
  for (let i = 0; i < 30; i++) {
    const height = 3 + Math.sin(i * 7) * 1.4;
    for (let tier = 0; tier < 3; tier++) mesh(ridge, new THREE.ConeGeometry(height * (0.27 - tier * 0.055), height * .64, 7), pine,
      [-36 + i * 2.5, height * (0.34 + tier * 0.2), -27 - i % 3 * 3]);
  }
  const midHill = mesh(night, new THREE.SphereGeometry(1, 48, 24), landscape('#293a53'), [9, -2.1, -17], [35, 3.2, 7]); midHill.castShadow = false;
  const bank = new THREE.Shape(); bank.moveTo(-35, -12); bank.lineTo(-35, 0);
  const bankHeight = (x) => 0.12 + Math.sin(x * 0.22) * 0.18 + Math.sin(x * 0.53) * 0.07;
  for (let x = -35; x <= 35; x += 0.5) bank.lineTo(x, bankHeight(x));
  bank.lineTo(35, -12); bank.closePath();
  mesh(night, new THREE.ShapeGeometry(bank), landscape('#141d2a'), [0, 0, -3.5]).castShadow = false;
  const grass = new THREE.Shape(); grass.moveTo(-0.08, 0); grass.lineTo(-0.13, 0.22); grass.lineTo(-0.01, 0.07); grass.lineTo(0.025, 0.32); grass.lineTo(0.065, 0.05); grass.lineTo(0.17, 0.18); grass.lineTo(0.12, 0); grass.closePath();
  const grassGeometry = new THREE.ShapeGeometry(grass), grassMaterial = landscape('#202d3d');
  for (let i = 0; i < 52; i++) {
    const x = -16 + i * 0.63, size = 0.65 + i % 4 * 0.18;
    mesh(night, grassGeometry, grassMaterial, [x, bankHeight(x) - 0.025, -3.46], [size, size, 1]).castShadow = false;
  }
  for (const [x, y, z] of [[-4.8, 0.55, -3], [1.4, 0.8, -4], [7.8, 1.15, -3], [10.8, 1.9, -8]]) {
    const fly = glowSprite('#ffd18a', 0.7); fly.material.map = softMap;
    fly.position.set(x, y, z); fly.scale.set(0.11, 0.11, 1); night.add(fly);
    mesh(night, new THREE.CircleGeometry(0.014, 8), landscape('#ffdda1'), [x, y, z + 0.01]).castShadow = false;
  }
  const mist = glowSprite('#a8bed7', 0.17); mist.material.blending = THREE.NormalBlending;
  mist.material.map = softMap;
  mist.name = 'escape mist'; mist.position.set(3, 0.7, -18); mist.scale.set(64, 1.4, 1); night.add(mist);
  const rim = new THREE.DirectionalLight('#e0eaff', 0.8); rim.position.set(6, 6, 2); night.add(rim);
  const sideRim = new THREE.PointLight('#ffca84', 22, 12, 1.4); sideRim.position.set(3.4, 3.5, -2); night.add(sideRim);
  const fill = new THREE.PointLight('#b9d8ff', 9, 15, 1.4); fill.position.set(6.8, 4, 5.5); night.add(fill);
  const doorGlow = glowSprite('#ffda99', 0.16); doorGlow.position.set(3.3, 1.2, -3); doorGlow.scale.set(6, 7, 1); night.add(doorGlow);
  const iron = mat('#332d35', { metalness: 0.65, roughness: 0.4 });
  mesh(caught, new THREE.BoxGeometry(8, 6, 2), iron, [3.5, 2.4, -4]);
  const fire = new THREE.MeshBasicMaterial({ color: '#ff893b', toneMapped: false });
  mesh(caught, new THREE.BoxGeometry(4.9, 3.4, 0.1), fire, [3.5, 2, -2.9]);
  for (let i = 0; i < 7; i++) {
    const f = glowSprite(i % 2 ? '#ffdb7b' : '#ff632b', 0.9);
    f.position.set(1.4 + i * 0.7, 1.2 + (i % 3) * 0.4, -2.7); f.scale.set(2, 4, 1); caught.add(f);
    mesh(caught, new THREE.BoxGeometry(0.09, 3.7, 0.12), iron, [1.3 + i * 0.73, 2, -2.4]);
  }
  const ovenRim = mesh(caught, new THREE.TorusGeometry(1, 0.1, 6, 24), mat('#9a7153'), [3.5, 2.2, -2.5], [2.7, 2.1, 1]); ovenRim.name = 'oven mouth';
  const cleaver = new THREE.Group(); cleaver.position.set(3, 1.3, 5); cleaver.rotation.z = -0.48; caught.add(cleaver);
  const steel = mat('#d4d5cc', { metalness: 0.25, roughness: 0.32 });
  mesh(cleaver, new THREE.BoxGeometry(1.6, 1.05, 0.1), steel, [0, 1, 0]);
  mesh(cleaver, new THREE.BoxGeometry(1.62, 0.055, 0.11), new THREE.MeshBasicMaterial({ color: '#fff5dc' }), [0, 0.49, 0.02]);
  mesh(cleaver, new THREE.CylinderGeometry(0.12, 0.1, 1.2, 10), mat('#6f4132'), [-0.54, 0, 0]);
  const fireLight = new THREE.PointLight('#ffad5d', 50, 20, 1.4); fireLight.position.set(3, 2.5, 0); caught.add(fireLight);
  return {
    root,
    bird,
    show(result) { root.visible = true; night.visible = result === 'escaped'; caught.visible = result === 'caught'; },
    hide() { root.visible = false; },
    update(time) {
      if (night.visible) {
        animateTurkey(bird, { mode: 'escaped', titlePose: true, titleScale: 3.15, x: 3.65, jumpY: 0.63 }, time);
        bird.root.position.z = 0; bird.bodyMotion.position.y = 0;
        bird.root.rotation.y = 2.85; bird.tail.rotation.y = 0.95;
        bird.wings[0].rotation.set(0, 0, 1.5); bird.wings[1].rotation.set(0, 0, -1.5);
      }
      fireLight.intensity = 48 + Math.sin(time * 14) * 5;
    },
  };
}
import * as THREE from '../vendor/three.module.min.js';
import { createTurkey, animateTurkey } from './turkey.js';
import { mesh, glowSprite } from './hazards.js';
import { makeDirtTexture } from './ground.js';
import { createRandom } from './random.js';
