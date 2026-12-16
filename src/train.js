import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// U6 small-profile railcar: 4 cars, third-rail powered, so no pantograph.
const CARS = 4;
const CAR_LEN = 17.4;
const CAR_GAP = 0.9;
const TRAIN_LEN = CARS * CAR_LEN + (CARS - 1) * CAR_GAP;
const HALF = TRAIN_LEN / 2;
const PASS_SECONDS = 11.5;

// Rail centres in the troughs: platform edge +/- (2.28 + 0.72) from build_side().
const TRACK_X = { R: 7.7, L: -7.7 };
// Beyond the tunnel caps at z 44.25 and -58.25, so a parked train is out of sight.
const RUN = { R: [82, -96], L: [-96, 82] };

function matSet() {
  const std = (color, roughness, metalness = 0, emissive = null, emissiveIntensity = 0) => {
    const m = new THREE.MeshStandardMaterial({ name: `Train_${color}`, color, roughness, metalness });
    if (emissive !== null) {
      m.emissive = new THREE.Color(emissive);
      m.emissiveIntensity = emissiveIntensity;
    }
    return m;
  };
  return {
    body: std(0xc9a417, 0.44, 0.08),
    door: std(0xb2901a, 0.5, 0.06),
    window: std(0x20262a, 0.22, 0.1, 0xfff0d2, 0.62),
    dark: std(0x1a1d20, 0.8, 0.2),
    roof: std(0x7d8082, 0.62, 0.3),
    front: std(0x24282c, 0.3, 0.15, 0xffe7c0, 0.28),
    head: std(0xfff6e2, 0.3, 0, 0xfff2d8, 9),
    tail: std(0xff4a38, 0.35, 0, 0xff2a18, 4.5),
  };
}

function buildTrain(mats) {
  const parts = new Map();
  const push = (key, cx, cy, cz, sx, sy, sz) => {
    const geo = new THREE.BoxGeometry(sx, sy, sz);
    geo.translate(cx, cy, cz);
    if (!parts.has(key)) parts.set(key, []);
    parts.get(key).push(geo);
  };

  for (let c = 0; c < CARS; c++) {
    const cz = -HALF + CAR_LEN / 2 + c * (CAR_LEN + CAR_GAP);
    const frontCar = c === CARS - 1;
    const backCar = c === 0;

    push('body', 0, 1.0, cz, 2.72, 2.78, CAR_LEN - 0.4);
    push('roof', 0, 2.46, cz, 2.32, 0.24, CAR_LEN - 0.6);
    push('dark', 0, -0.68, cz, 2.44, 0.56, CAR_LEN - 0.7);
    push('window', 0, 1.5, cz, 2.78, 1.06, CAR_LEN - 1.9);

    for (const dz of [-6.2, -2.6, 2.6, 6.2]) {
      for (const sx of [-1.37, 1.37]) {
        push('door', sx, 0.72, cz + dz, 0.05, 2.14, 1.3);
        push('window', sx, 1.42, cz + dz, 0.06, 0.9, 1.06);
      }
    }
    for (const bz of [-6.4, 6.4]) {
      push('dark', 0, -0.95, cz + bz, 2.28, 0.34, 2.5);
      for (const sx of [-1.16, 1.16]) push('dark', sx, -0.92, cz + bz - 0.75, 0.26, 0.62, 0.9);
      for (const sx of [-1.16, 1.16]) push('dark', sx, -0.92, cz + bz + 0.75, 0.26, 0.62, 0.9);
    }

    // Gangway bellows between cars.
    if (!frontCar) push('dark', 0, 0.9, cz + CAR_LEN / 2 + CAR_GAP / 2, 1.9, 2.0, CAR_GAP + 0.2);

    if (frontCar) {
      push('front', 0, 1.1, cz + CAR_LEN / 2 - 0.14, 2.6, 2.5, 0.26);
      for (const sx of [-0.98, 0.98]) push('head', sx, 0.78, cz + CAR_LEN / 2 + 0.02, 0.42, 0.34, 0.14);
    }
    if (backCar) {
      push('front', 0, 1.1, cz - CAR_LEN / 2 + 0.14, 2.6, 2.5, 0.26);
      for (const sx of [-0.98, 0.98]) push('tail', sx, 0.78, cz - CAR_LEN / 2 - 0.02, 0.42, 0.34, 0.14);
    }
  }

  const train = new THREE.Group();
  for (const [key, geos] of parts) {
    const mesh = new THREE.Mesh(mergeGeometries(geos, false), mats[key]);
    mesh.name = `Train_${key}`;
    mesh.castShadow = key === 'body' || key === 'roof';
    mesh.receiveShadow = true;
    train.add(mesh);
  }

  const headlight = new THREE.PointLight(0xfff0d0, 14, 26, 2);
  headlight.position.set(0, 1.5, HALF);
  headlight.name = 'Train_Headlight';
  train.add(headlight);
  const cabin = new THREE.PointLight(0xffe6c2, 6, 14, 2);
  cabin.position.set(0, 2.0, 0);
  cabin.name = 'Train_Cabin';
  train.add(cabin);

  train.visible = false;
  return train;
}

const smooth = (p) => p * p * (3 - 2 * p);

export function createTrains(scene) {
  const mats = matSet();
  const group = new THREE.Group();
  group.name = 'Trains';
  scene.add(group);

  const trains = ['R', 'L'].map((side, i) => ({
    side,
    dir: side === 'R' ? -1 : 1,
    root: buildTrain(mats),
    next: i === 0 ? 16 : 46,
    t: 0,
    active: false,
  }));
  trains.forEach((tr) => {
    tr.root.position.x = TRACK_X[tr.side];
    tr.root.rotation.y = tr.dir < 0 ? Math.PI : 0;
    group.add(tr.root);
  });

  function update(dt, cameraPosition) {
    let level = 0;
    let pan = 0;
    let nearest = Infinity;

    for (const tr of trains) {
      if (!tr.active) {
        tr.root.visible = false;
        tr.next -= dt;
        if (tr.next > 0) continue;
        tr.active = true;
        tr.t = 0;
        tr.next = 65 + Math.random() * 45;
      }

      tr.t += dt;
      const p = Math.min(1, tr.t / PASS_SECONDS);
      const [z0, z1] = RUN[tr.side];
      const z = z0 + (z1 - z0) * smooth(p);
      tr.root.position.z = z;
      tr.root.visible = true;

      const onTrain = Math.max(z - HALF, Math.min(cameraPosition.z, z + HALF));
      const d = Math.hypot(cameraPosition.x - TRACK_X[tr.side], cameraPosition.z - onTrain);
      if (d < nearest) {
        nearest = d;
        pan = Math.sign(TRACK_X[tr.side]);
      }
      level = Math.max(level, Math.pow(Math.max(0, 1 - d / 34), 1.7));

      if (p >= 1) tr.active = false;
    }

    return { level, pan };
  }

  return { group, update };
}
