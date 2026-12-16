import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './style.css';
import { applyStationMaterials } from './materials.js';
import { createSigns } from './signs.js';
import { createControls } from './controls.js';
import { createStationAudio } from './audio.js';
import { createTrains } from './train.js';
import { createPeople } from './people.js';
import { QUALITY } from './quality.js';

const $ = (id) => document.getElementById(id);

const app = $('app');
const overlay = $('overlay');
const hud = $('hud');
const startButton = $('startButton');
const startLabel = $('startLabel');
const kickerStatus = $('kickerStatus');
const loadRow = $('loadRow');
const loadFill = $('loadFill');
const loadText = $('loadText');
const soundChip = $('soundChip');
const pauseButton = $('pauseButton');
const toastEl = $('toast');
const hint = $('hint');

const SPAWN = { x: -0.55, z: 13.2, yaw: 0.03, pitch: 0.06 };
const BOUNDS = { minX: -4.36, maxX: 4.36, minZ: -39.2, maxZ: 26.4 };
const COLLIDERS = {
  boxes: [
    { minX: -4.7, maxX: -2.45, minZ: -7.6, maxZ: 5.6 },
    { minX: -4.7, maxX: -3.5, minZ: 6.95, maxZ: 8.05 },
    { minX: -4.7, maxX: -3.8, minZ: -13.95, maxZ: -13.05 },
    { minX: -4.7, maxX: -3.8, minZ: -27.95, maxZ: -27.05 },
    { minX: -4.7, maxX: -4.12, minZ: -19.52, maxZ: -17.28 },
    { minX: -4.7, maxX: -4.12, minZ: -24.52, maxZ: -22.28 },
    { minX: -4.55, maxX: -3.95, minZ: -11.15, maxZ: -10.45 },
  ],
  circles: [
    { x: -1.75, z: 8.85, r: 0.33 },
    { x: -0.95, z: 9.15, r: 0.34 },
    { x: 0.35, z: 6.8, r: 0.31 },
    { x: -0.95, z: -1.9, r: 0.33 },
    { x: 0.3, z: -4.9, r: 0.32 },
    { x: 1.8, z: -10.8, r: 0.32 },
    { x: -1.2, z: -20.2, r: 0.32 },
  ],
};
const FIXTURE_Z = [24.5, 18, 11, 4, -3, -10, -17, -24, -31, -38];

let state = 'loading';
let renderer = null;
let scene = null;
let camera = null;
let composer = null;
let bloom = null;
let controls = null;
let signs = null;
let dust = null;
let trains = null;
let people = null;
let trainLevel = 0;
let trainAudioTimer = 0;
let elapsed = 0;
let hintTimer = 0;
let toastTimer = 0;

const audio = createStationAudio();

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1500);
}

function updateSoundUI() {
  const on = audio.enabled;
  soundChip.classList.toggle('off', !on);
  soundChip.innerHTML = `${on ? 'Sound on' : 'Sound off'} <kbd>M</kbd>`;
}

function toggleSound() {
  if (state !== 'playing') return;
  const on = audio.toggle();
  updateSoundUI();
  showToast(on ? 'Sound on' : 'Sound off');
}

// called once, when the watchdog decides this device cannot hold 30 fps
function applyQuality() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
  renderer.shadowMap.enabled = false;
  if (bloom) bloom.enabled = false;
  if (dust) dust.setCount(80);
}

function showError(message) {
  kickerStatus.textContent = 'Error';
  kickerStatus.classList.remove('ready', 'paused');
  kickerStatus.style.color = '#ff9b86';
  loadRow.classList.add('error');
  loadRow.style.display = '';
  loadText.textContent = message;
  loadFill.style.width = '0%';
  startLabel.textContent = 'Station unavailable';
  startButton.disabled = true;
  console.error(message);
}

function buildLights() {
  const hemi = new THREE.HemisphereLight(0xa9c2d5, 0x2b231b, 0.5);
  scene.add(hemi);

  FIXTURE_Z.forEach((z, i) => {
    if (z === 11) {
      const spot = new THREE.SpotLight(0xffefd8, 46, 16, 1.02, 0.7, 2);
      spot.position.set(0, 4.14, z);
      spot.target.position.set(0, 0, z - 0.6);
      spot.castShadow = true;
      spot.shadow.mapSize.set(QUALITY.shadowMap, QUALITY.shadowMap);
      spot.shadow.camera.near = 0.5;
      spot.shadow.camera.far = 14;
      spot.shadow.bias = -0.0006;
      spot.shadow.normalBias = 0.03;
      spot.shadow.radius = 2.5;
      scene.add(spot);
      scene.add(spot.target);
      return;
    }
    const fill = new THREE.PointLight(0xfff0da, 26, 16, 2);
    fill.position.set(0, 3.68, z);
    scene.add(fill);
    void i;
  });

  // warm kiosk interior and counter spill
  const warm1 = new THREE.PointLight(0xffb468, 4.0, 6, 2);
  warm1.position.set(-3.35, 2.15, 3.4);
  scene.add(warm1);
  const warm2 = new THREE.PointLight(0xffb468, 4.0, 6, 2);
  warm2.position.set(-3.35, 2.15, -3.3);
  scene.add(warm2);
  const spill = new THREE.PointLight(0xffbf7a, 2.0, 5.5, 2);
  spill.position.set(-2.05, 2.2, 2.95);
  scene.add(spill);

  // cool fridge glow
  const cold = new THREE.PointLight(0xbfe6ff, 5, 4.5, 2);
  cold.position.set(-2.15, 1.7, -3.3);
  scene.add(cold);

  // per track: red signal deep in the tunnel, a cool wash at the mouth, trough lighting
  for (const side of [1, -1]) {
    const x = 7.7 * side;
    const signal = new THREE.PointLight(0xff2a1a, 7, 10, 2);
    signal.position.set(x, 1.35, -52);
    scene.add(signal);
    const tunnelFill = new THREE.PointLight(0x8fa7bf, 5, 14, 2);
    tunnelFill.position.set(x, 2.6, -44);
    scene.add(tunnelFill);
    for (const z of QUALITY.low ? [12] : [12, -22]) {
      const trough = new THREE.PointLight(0xcfe0ee, 6, 15, 2);
      trough.position.set(x, 3.05, z);
      scene.add(trough);
    }
  }
}

function createDust() {
  const COUNT = QUALITY.dust;
  const base = new Float32Array(COUNT * 3);
  const phase = new Float32Array(COUNT);
  const positions = new Float32Array(COUNT * 3);
  let seed = 9173;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < COUNT; i++) {
    base[i * 3] = -4.4 + rnd() * 6.9;
    base[i * 3 + 1] = 0.3 + rnd() * 3.4;
    base[i * 3 + 2] = -24 + rnd() * 40;
    phase[i] = rnd() * Math.PI * 2;
    positions[i * 3] = base[i * 3];
    positions[i * 3 + 1] = base[i * 3 + 1];
    positions[i * 3 + 2] = base[i * 3 + 2];
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.4)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.PointsMaterial({
    map,
    color: 0xfff1dc,
    size: 0.05,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.name = 'DustMotes';
  points.frustumCulled = false;
  scene.add(points);

  return {
    points,
    setCount(n) {
      geometry.setDrawRange(0, Math.min(n, COUNT));
    },
    update(t) {
      const pos = geometry.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        const ph = phase[i];
        pos[i * 3] = base[i * 3] + Math.sin(t * 0.11 + ph) * 0.35;
        pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.07 + ph * 1.7) * 0.25;
        pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.09 + ph * 0.6) * 0.3;
      }
      geometry.attributes.position.needsUpdate = true;
    },
  };
}

function play() {
  if (state === 'loading' || state === 'error') return;
  state = 'playing';
  overlay.classList.add('hidden');
  document.body.classList.add('playing');
  hud.setAttribute('aria-hidden', 'false');
  controls.start();
  hint.classList.remove('dim');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hint.classList.add('dim'), 9000);
}

function pause() {
  if (state !== 'playing') return;
  state = 'paused';
  controls.stop();
  clearTimeout(hintTimer);
  document.body.classList.remove('playing', 'locked');
  hud.setAttribute('aria-hidden', 'true');
  kickerStatus.textContent = 'Paused';
  kickerStatus.classList.remove('ready');
  kickerStatus.classList.add('paused');
  loadRow.style.display = 'none';
  startLabel.textContent = 'Continue exploring';
  overlay.classList.remove('hidden');
  try {
    startButton.focus({ preventScroll: true });
  } catch {
    startButton.focus();
  }
}

function onModelLoaded(gltf) {
  const model = gltf.scene;
  model.name = 'SubwayStation';

  model.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.receiveShadow = true;
    const n = obj.name;
    const noCast =
      /Glass|AdPanel|WallPlate|Fluorescent|Ceiling_Slab|Ceiling_Beams|CeilingLight|Tunnel_|Rail_|ThirdRail|Track_|Platform_|Left_Wall|Right_Wall|WallTile_Pilasters/.test(
        n,
      );
    obj.castShadow = !noCast && !(obj.material && /Glass/.test(obj.material.name || ''));
  });

  scene.add(model);

  const matResult = applyStationMaterials(model);
  console.info('[station] materials', matResult.stats);
  signs = createSigns(scene, {
    onAnnounce: () => {
      audio.chime();
      showToast('Durchsage · Störung im Betriebsablauf');
    },
  });
  trains = createTrains(scene);
  people = createPeople(model, { trainLevel: () => trainLevel });
  dust = createDust();
  buildLights();

  window.__stationDebug = { scene, camera, renderer, controls, audio, signs, trains, people, sceneState: () => state, composer, quality: QUALITY };

  loadRow.classList.add('done');
  loadFill.style.width = '100%';
  loadText.textContent = 'Station ready · Platform 2';
  kickerStatus.textContent = 'Ready';
  kickerStatus.classList.add('ready');
  startButton.disabled = false;
  startLabel.textContent = 'Enter the station';
  state = 'intro';
}

function init() {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' });
  } catch (err) {
    console.error(err);
    showError('WebGL is not available in this browser.');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY.pixelCap));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute('aria-label', 'Walkable 3D subway station platform');
  app.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040607);
  scene.fog = new THREE.FogExp2(0x06090b, 0.015);

  camera = new THREE.PerspectiveCamera(67, window.innerWidth / window.innerHeight, 0.08, 160);
  camera.position.set(SPAWN.x, 1.68, SPAWN.z);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.48;
  if (room.dispose) room.dispose();
  pmrem.dispose();

  if (QUALITY.composer) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(window.innerWidth, window.innerHeight);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.24, 0.42, 0.86);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  controls = createControls({
    camera,
    domElement: renderer.domElement,
    colliders: COLLIDERS,
    bounds: BOUNDS,
    spawn: SPAWN,
    onLockLost: () => {
      if (state === 'playing') pause();
    },
    onLockGained: () => {
      document.body.classList.add('locked');
    },
    onPauseRequest: () => {
      if (state === 'playing') pause();
    },
    onStep: (intensity, sprint) => audio.footstep(intensity, sprint),
    onRespawn: () => showToast('Back at the entrance'),
    stick: $('stick'),
  });

  if (QUALITY.touch) document.body.classList.add('touch');

  startButton.addEventListener('click', () => {
    if (state === 'intro') {
      audio.setEnabled(true);
      updateSoundUI();
    }
    play();
  });

  soundChip.addEventListener('click', toggleSound);
  pauseButton.addEventListener('click', () => pause());

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM' && !e.repeat) toggleSound();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') pause();
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY.pixelCap));
    renderer.setSize(w, h);
    if (composer) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
    }
  });

  updateSoundUI();

  const glbUrl = `${import.meta.env.BASE_URL}models/subway-station.glb`;
  const loader = new GLTFLoader();
  loader.load(
    glbUrl,
    (gltf) => {
      try {
        onModelLoaded(gltf);
      } catch (err) {
        console.error(err);
        showError('The station model could not be prepared.');
      }
    },
    (xhr) => {
      if (state !== 'loading') return;
      if (xhr.total) {
        const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
        loadFill.style.width = `${Math.max(6, pct)}%`;
        loadText.textContent = pct >= 100 ? 'Fitting out platform…' : `Loading station… ${pct}%`;
      } else {
        loadFill.style.width = '55%';
        loadText.textContent = `Loading station… ${Math.round(xhr.loaded / 1024)} KB`;
      }
    },
    (err) => {
      console.error(err);
      showError('Could not load models/subway-station.glb.');
    },
  );

  let lastFrame = performance.now();
  let slowFrames = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(Math.max((now - lastFrame) / 1000, 0), 0.05);
    lastFrame = now;
    elapsed += dt;
    if (controls) controls.update(dt);
    if (signs) signs.update(dt);
    if (dust) dust.update(elapsed);

    if (state === 'paused') {
      if (trainLevel !== 0) {
        trainLevel = 0;
        audio.setTrain(0, 0);
      }
    } else {
      if (trains) {
        const t = trains.update(dt, camera.position);
        trainLevel = t.level;
        trainAudioTimer += dt;
        if (trainAudioTimer >= 0.1) {
          trainAudioTimer = 0;
          audio.setTrain(t.level, t.pan);
        }
      }
      if (people) people.update(dt);
    }

    if (composer && !QUALITY.low) composer.render();
    else renderer.render(scene, camera);

    if (state === 'playing') {
      if (dt > 0.033) slowFrames++;
      else if (slowFrames) slowFrames--;
      if (!QUALITY.low && slowFrames > 90) {
        QUALITY.low = true;
        applyQuality();
        showToast('Detail reduced for this device');
      }
    }
  };
  requestAnimationFrame(frame);
}

init();
