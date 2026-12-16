const MOVE_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
]);

export function createControls({
  camera,
  domElement,
  colliders = { boxes: [], circles: [] },
  bounds,
  spawn,
  onLockLost,
  onLockGained,
  onPauseRequest,
  onStep,
  onRespawn,
}) {
  const EYE = 1.68;
  const RADIUS = 0.27;
  const WALK_SPEED = 2.65;
  const SPRINT_SPEED = 4.25;
  const boxes = colliders.boxes || [];
  const circles = colliders.circles || [];

  camera.rotation.order = 'YXZ';
  camera.near = 0.08;
  camera.far = 160;

  const keys = new Set();
  const vel = { x: 0, z: 0 };
  const state = {
    x: spawn.x,
    z: spawn.z,
    yaw: spawn.yaw,
    pitch: spawn.pitch,
  };

  let active = false;
  let locked = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let stepAcc = 0;
  let bobPhase = 0;
  let bobBlend = 0;
  let idleTime = 0;

  const clampPitch = (p) => Math.max(-1.2, Math.min(1.2, p));

  function syncCamera(bobY = 0, roll = 0) {
    camera.position.set(state.x, EYE + bobY, state.z);
    camera.rotation.set(state.pitch, state.yaw, roll);
  }

  function reset() {
    state.x = spawn.x;
    state.z = spawn.z;
    state.yaw = spawn.yaw;
    state.pitch = spawn.pitch;
    vel.x = 0;
    vel.z = 0;
    stepAcc = 0;
    bobPhase = 0;
    bobBlend = 0;
    syncCamera();
  }

  function resolveCollisions() {
    state.x = Math.max(bounds.minX, Math.min(bounds.maxX, state.x));
    state.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, state.z));

    for (let iter = 0; iter < 3; iter++) {
      let hit = false;

      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        const minX = b.minX - RADIUS;
        const maxX = b.maxX + RADIUS;
        const minZ = b.minZ - RADIUS;
        const maxZ = b.maxZ + RADIUS;
        if (state.x > minX && state.x < maxX && state.z > minZ && state.z < maxZ) {
          const dl = state.x - minX;
          const dr = maxX - state.x;
          const dn = state.z - minZ;
          const df = maxZ - state.z;
          const m = Math.min(dl, dr, dn, df);
          if (m === dl) {
            state.x = minX;
            if (vel.x > 0) vel.x = 0;
          } else if (m === dr) {
            state.x = maxX;
            if (vel.x < 0) vel.x = 0;
          } else if (m === dn) {
            state.z = minZ;
            if (vel.z > 0) vel.z = 0;
          } else {
            state.z = maxZ;
            if (vel.z < 0) vel.z = 0;
          }
          hit = true;
        }
      }

      for (let i = 0; i < circles.length; i++) {
        const c = circles[i];
        const dx = state.x - c.x;
        const dz = state.z - c.z;
        const minD = c.r + RADIUS;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD) {
          const d = Math.sqrt(d2) || 0.0001;
          const nx = dx / d;
          const nz = dz / d;
          state.x = c.x + nx * minD;
          state.z = c.z + nz * minD;
          const vn = vel.x * nx + vel.z * nz;
          if (vn < 0) {
            vel.x -= vn * nx;
            vel.z -= vn * nz;
          }
          hit = true;
        }
      }

      if (!hit) break;
    }

    state.x = Math.max(bounds.minX, Math.min(bounds.maxX, state.x));
    state.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, state.z));
  }

  function update(dt) {
    if (!active) {
      syncCamera();
      return;
    }

    const fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const strafe = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = sprint ? SPRINT_SPEED : WALK_SPEED;

    let targetX = 0;
    let targetZ = 0;
    if (fwd !== 0 || strafe !== 0) {
      const sin = Math.sin(state.yaw);
      const cos = Math.cos(state.yaw);
      targetX = -sin * fwd + cos * strafe;
      targetZ = -cos * fwd - sin * strafe;
      const len = Math.hypot(targetX, targetZ) || 1;
      targetX = (targetX / len) * speed;
      targetZ = (targetZ / len) * speed;
    }

    const accel = 1 - Math.exp(-dt * 9);
    vel.x += (targetX - vel.x) * accel;
    vel.z += (targetZ - vel.z) * accel;

    state.x += vel.x * dt;
    state.z += vel.z * dt;
    resolveCollisions();

    const spd = Math.hypot(vel.x, vel.z);
    const moving = spd > 0.25;
    const stride = sprint ? 1.12 : 0.78;

    bobBlend += ((moving ? 1 : 0) - bobBlend) * (1 - Math.exp(-dt * 8));
    idleTime += dt;

    if (moving) {
      const phase = (spd * dt) / stride;
      bobPhase += phase * Math.PI;
      stepAcc += spd * dt;
      if (stepAcc >= stride) {
        stepAcc -= stride;
        if (onStep) onStep(sprint ? 0.95 : 0.55, sprint);
      }
    } else {
      stepAcc = 0;
    }

    const amp = (sprint ? 0.036 : 0.024) * bobBlend;
    const bobY = Math.sin(bobPhase * 2) * amp + Math.sin(idleTime * 1.35) * 0.0035 * (1 - bobBlend);
    const roll = Math.sin(bobPhase) * 0.0022 * bobBlend;
    syncCamera(bobY, roll);
  }

  function requestLock() {
    if (locked || typeof domElement.requestPointerLock !== 'function') return;
    try {
      const res = domElement.requestPointerLock();
      if (res && typeof res.catch === 'function') res.catch(() => {});
    } catch {
      // pointer lock unavailable: drag-to-look stays active
    }
  }

  function start() {
    active = true;
    dragging = false;
    keys.clear();
    requestLock();
  }

  function stop() {
    active = false;
    dragging = false;
    keys.clear();
    vel.x = 0;
    vel.z = 0;
    if (document.pointerLockElement === domElement) document.exitPointerLock();
  }

  function onPointerLockChange() {
    const isLocked = document.pointerLockElement === domElement;
    if (isLocked === locked) return;
    locked = isLocked;
    if (locked) {
      dragging = false;
      if (onLockGained) onLockGained();
    } else if (active) {
      if (onLockLost) onLockLost();
    }
  }

  function onKeyDown(e) {
    if (e.code === 'Escape') {
      if (active && !locked) {
        if (onPauseRequest) onPauseRequest();
      }
      return;
    }
    if (!active) return;
    if (MOVE_KEYS.has(e.code)) {
      keys.add(e.code);
      e.preventDefault();
    } else if (e.code === 'KeyR' && !e.repeat) {
      reset();
      if (onRespawn) onRespawn();
    }
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onBlur() {
    keys.clear();
    dragging = false;
  }

  function onMouseDown(e) {
    if (!active || locked || e.button !== 0) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    e.preventDefault();
  }

  function onMouseMove(e) {
    if (!active) return;
    let dx = 0;
    let dy = 0;
    let sens = 0.00205;
    if (locked) {
      dx = e.movementX || 0;
      dy = e.movementY || 0;
    } else if (dragging) {
      dx = e.clientX - lastX;
      dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      sens = 0.0028;
    } else {
      return;
    }
    if (!dx && !dy) return;
    state.yaw -= dx * sens;
    state.pitch = clampPitch(state.pitch - dy * sens);
  }

  function onMouseUp() {
    dragging = false;
  }

  function onContextMenu(e) {
    if (active) e.preventDefault();
  }

  document.addEventListener('pointerlockchange', onPointerLockChange);
  document.addEventListener('pointerlockerror', onPointerLockChange);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  domElement.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  domElement.addEventListener('contextmenu', onContextMenu);

  syncCamera();

  return {
    state,
    start,
    stop,
    reset,
    update,
    requestLock,
    get active() {
      return active;
    },
    get locked() {
      return locked;
    },
    get dragging() {
      return dragging;
    },
    eyeHeight: EYE,
    radius: RADIUS,
    dispose() {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('pointerlockerror', onPointerLockChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domElement.removeEventListener('contextmenu', onContextMenu);
    },
  };
}
