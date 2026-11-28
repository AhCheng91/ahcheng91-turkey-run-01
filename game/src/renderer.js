// Render the three-dimensional stages with sunset lighting and directed cameras.
import * as THREE from '../vendor/three.module.min.js';
import { clamp, smoothstep } from './random.js';

function makeHaloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 126);
  gradient.addColorStop(0, 'rgba(255,245,215,1)');
  gradient.addColorStop(0.2, 'rgba(255,224,172,.85)');
  gradient.addColorStop(0.56, 'rgba(255,183,112,.32)');
  gradient.addColorStop(1, 'rgba(255,180,110,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeCirrusTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 0, 128);
  gradient.addColorStop(0, 'rgba(255,231,196,0)');
  gradient.addColorStop(0.48, 'rgba(255,225,190,0.58)');
  gradient.addColorStop(0.56, 'rgba(255,240,220,0.82)');
  gradient.addColorStop(0.66, 'rgba(255,218,185,0.25)');
  gradient.addColorStop(1, 'rgba(255,231,196,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 128);
  context.globalCompositeOperation = 'destination-in';
  const fade = context.createLinearGradient(0, 0, 512, 0);
  fade.addColorStop(0, 'transparent'); fade.addColorStop(.22, '#fff'); fade.addColorStop(.78, '#fff'); fade.addColorStop(1, 'transparent');
  context.fillStyle = fade; context.fillRect(0, 0, 512, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildSky(scene) {
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      zenith: { value: new THREE.Color('#2a1a33') },
      rose: { value: new THREE.Color('#8e3f4a') },
      ember: { value: new THREE.Color('#e0662c') },
      gold: { value: new THREE.Color('#ffd9a0') },
    },
    vertexShader: `
      varying vec3 vSkyDirection;
      void main() {
        vSkyDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 zenith;
      uniform vec3 rose;
      uniform vec3 ember;
      uniform vec3 gold;
      varying vec3 vSkyDirection;
      void main() {
        float h = normalize(vSkyDirection).y;
        vec3 sky = mix(rose, zenith, smoothstep(0.28, 0.85, h));
        sky = mix(ember, sky, smoothstep(0.12, 0.38, h));
        sky = mix(gold, sky, smoothstep(0.0, 0.139, h));
        sky = mix(sky, gold * vec3(1.05, 1.08, 1.13), 0.46 * exp(-pow((h - 0.026) / 0.034, 2.0)));
        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(180, 48, 32), skyMaterial);
  dome.name = 'sunset sky dome';
  dome.frustumCulled = false;
  scene.add(dome);

  const sunPosition = new THREE.Vector3(-12, 17, -104);
  const skyDetails = new THREE.Group();
  const haloMap = makeHaloTexture();
  const halos = [];
  for (const [pixels, alpha] of [[1200, 0.05], [420, 0.12], [160, 0.3]]) {
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloMap, color: '#fff0c8', transparent: true, opacity: alpha,
      depthWrite: false, fog: false, toneMapped: false,
    }));
    halo.position.copy(sunPosition); halo.position.z += 0.3;
    halo.userData.pixels = pixels; halos.push(halo);
    halo.scale.setScalar(pixels * 0.139); skyDetails.add(halo);
  }
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(3.35, 32, 20),
    new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false, fog: false }),
  );
  sun.position.copy(sunPosition);
  sun.name = 'cream sunset sun';
  skyDetails.add(sun);

  const cirrusMap = makeCirrusTexture();
  const cloudMaterial = new THREE.MeshBasicMaterial({
    map: cirrusMap, color: '#ffe6bb', transparent: true, opacity: 0.28,
    depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false,
  });
  for (let index = 0; index < 8; index += 1) {
    const streak = new THREE.Mesh(new THREE.PlaneGeometry(32 + (index % 3) * 10, 4.2), cloudMaterial);
    streak.position.set(-48 + index * 13.2, 20 + (index % 3) * 3.2, -87 - (index % 4) * 13);
    streak.rotation.set(-0.12, (index % 2 ? 0.17 : -0.12), (index % 3 - 1) * 0.045);
    streak.renderOrder = 1;
    skyDetails.add(streak);
  }
  scene.add(skyDetails);
  const birdMaterial = new THREE.LineBasicMaterial({ color: '#483134', transparent: true, opacity: 0.85, fog: false });
  for (const [x, y, z, s] of [[18, 20, -91, 1], [26, 22, -96, 0.8], [35, 18, -99, 0.7]]) {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.1, 0.3, 0), new THREE.Vector3(-0.45, 0.24, 0), new THREE.Vector3(0, -0.12, 0),
      new THREE.Vector3(0.45, 0.24, 0), new THREE.Vector3(1.1, 0.3, 0),
    ]);
    const bird = new THREE.Line(geometry, birdMaterial); bird.position.set(x, y, z); bird.scale.setScalar(s); skyDetails.add(bird);
  }
  return { dome, uniforms: skyMaterial.uniforms, details: skyDetails, halos };
}

function addStageHaze(scene) {
  const haze = new THREE.Group();
  const puffMaterial = new THREE.MeshBasicMaterial({
    color: '#f5c38a', transparent: true, opacity: 0.045, depthWrite: false,
  });
  for (let index = 0; index < 5; index += 1) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), puffMaterial);
    puff.position.set(-26 + index * 13, 1.2, -36 - index * 17);
    puff.scale.set(9, 2.8, 7);
    haze.add(puff);
  }
  scene.add(haze);
  return haze;
}

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(1280, 720, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#d08055', 0.011);
  const sky = buildSky(scene);
  const haze = addStageHaze(scene);

  const sunLight = new THREE.DirectionalLight('#ffb27a', 2.4);
  sunLight.position.set(-24, 14, -28);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -13;
  sunLight.shadow.camera.right = 13;
  sunLight.shadow.camera.top = 13;
  sunLight.shadow.camera.bottom = -13;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 90;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.065;
  sunLight.shadow.radius = 3;
  sunLight.target.position.set(0, 0, -4);
  scene.add(sunLight, sunLight.target);

  const hemisphere = new THREE.HemisphereLight('#d4c5e1', '#94745f', 1.1);
  scene.add(hemisphere);
  const coolRim = new THREE.DirectionalLight('#c8c8e0', 0.85);
  coolRim.position.set(-6, 5, 8);
  scene.add(coolRim);
  const rim = new THREE.PointLight('#ffd39a', 16, 15, 1.7);
  rim.position.set(2.8, 3.2, 5.2);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 260);
  camera.position.set(1.05, 2.05, 6.6);
  camera.lookAt(0, 1.02, -6.5);
  scene.add(camera);

  const cameraState = { mode: 'title', elapsed: 0, shake: 0, playerX: 0, runStart: 0 };
  let stageId = 'farmyard';
  let stagedCamera = null;

  function resize() {
    renderer.setSize(1280, 720, false);
    camera.aspect = 1280 / 720;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  function setStage(stage) {
    if (stageId === stage.id) return;
    stageId = stage.id;
    scene.fog.color.set(stage.fog);
    scene.fog.density = stage.id === 'kitchen' ? 0.012 : stage.id === 'orchard' ? 0.013 : 0.009;
    sunLight.color.set(stage.light);
    sunLight.intensity = stage.id === 'kitchen' ? 0.9 : stage.id === 'orchard' ? 1.8 : 2.4;
    hemisphere.intensity = stage.id === 'kitchen' ? 1.3 : 1.1;
    hemisphere.color.set(stage.id === 'kitchen' ? '#c0c9df' : stage.id === 'orchard' ? '#c3a4c7' : '#c3b4d8');
    rim.color.set(stage.id === 'kitchen' ? '#ff7842' : '#ffd39a');
    rim.intensity = stage.id === 'kitchen' ? 3 : 16;
    haze.visible = stage.id !== 'kitchen';
    sky.details.visible = stage.id !== 'kitchen';
    sky.dome.visible = stage.id !== 'kitchen';
    scene.background = new THREE.Color(stage.id === 'kitchen' ? '#302b32' : '#d08055');
    sky.uniforms.zenith.value.set(stage.id === 'kitchen' ? '#181920' : stage.id === 'orchard' ? '#241b31' : '#2a1a33');
    sky.uniforms.rose.value.set(stage.id === 'kitchen' ? '#3b3036' : stage.id === 'orchard' ? '#713d58' : '#8e3f4a');
    sky.uniforms.ember.value.set(stage.id === 'kitchen' ? '#96523c' : stage.id === 'orchard' ? '#b95d54' : '#e0662c');
    sky.uniforms.gold.value.set(stage.id === 'kitchen' ? '#bf7146' : stage.id === 'orchard' ? '#e19a78' : '#ffd9a0');
  }

  function renderFrame(dt, state = {}) {
    cameraState.mode = state.mode || cameraState.mode;
    cameraState.elapsed += dt;
    cameraState.shake = Math.max(0, (state.shake || 0) - dt * 1.9);
    const time = cameraState.elapsed;
    if (stagedCamera) {
      camera.position.set(...stagedCamera.position); camera.lookAt(...stagedCamera.target);
    } else if (cameraState.mode === 'title') {
      camera.position.set(0.4 + Math.sin(time * 0.13) * 0.12, 4.1, 11.8);
      camera.lookAt(0.1, 1.85, -13.5);
    } else if (cameraState.mode === 'escaped' || cameraState.mode === 'caught') {
      camera.position.set(0, 3.1, 11.8);
      camera.lookAt(0, 2.3, -8);
    } else {
      const startDolly = smoothstep(clamp((time - cameraState.runStart) / 1.25, 0, 1));
      const z = 9.5 - startDolly * 0.5;
      const shake = cameraState.shake;
      camera.position.set(0.35 + (state.playerX || 0) * 0.12 + Math.sin(time * 42) * shake * 0.14,
        2.8 + Math.cos(time * 35) * shake * 0.11,
        z + Math.sin(time * 31) * shake * 0.1);
      camera.lookAt((state.playerX || 0) * 0.12, 1.02, -6.5);
      camera.rotation.z = Math.sin(time * 37) * shake * 0.006;
    }
    camera.updateMatrixWorld(true);
    for (const halo of sky.halos) {
      const depth = -halo.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
      halo.scale.setScalar(halo.userData.pixels / 720 * 2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    }
    renderer.render(scene, camera);
  }

  function beginRun() {
    cameraState.mode = 'play';
    cameraState.runStart = cameraState.elapsed;
    cameraState.shake = 0;
  }

  return {
    renderer,
    scene,
    camera,
    lights: { sun: sunLight, hemisphere, rim, coolRim },
    setShotCamera(config) {
      stagedCamera = config; camera.fov = config?.fov ?? 55; camera.aspect = 1280 / 720; camera.updateProjectionMatrix();
      sunLight.position.set(...(config?.sun || [-24, 14, -28]));
    },
    renderFrame,
    setStage,
    setEnding(result) {
      stageId = 'ending';
      sky.dome.visible = sky.details.visible = haze.visible = false;
      scene.background = new THREE.Color(result === 'escaped' ? '#343249' : '#3f2530');
      scene.fog.color.copy(scene.background); scene.fog.density = 0.005;
      sunLight.intensity = result === 'escaped' ? 0.3 : 0.4;
      hemisphere.color.set('#b8c9ee'); hemisphere.intensity = 1.15;
      rim.intensity = 0;
    },
    beginRun,
    setMode(mode) { cameraState.mode = mode; },
    getContextDescription() {
      const gl = renderer.getContext();
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    },
    resize,
  };
}
