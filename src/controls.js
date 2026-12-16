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
  stick,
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
  let dragId = -1;
  let lastX = 0;
  let lastY = 0;
  const push = { x: 0, y: 0, active: false, sprint: false };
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

    let fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    let strafe = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    if (push.active) {
      fwd = -push.y;
      strafe = push.x;
    }
    const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || push.sprint;
    const speed = sprint ? SPRINT_SPEED : WALK_SPEED;

    let targetX = 0;
    let targetZ = 0;
    if (fwd !== 0 || strafe !== 0) {
      const sin = Math.sin(state.yaw);
      const cos = Math.cos(state.yaw);
      const mx = -sin * fwd + cos * strafe;
      const mz = -cos * fwd - sin * strafe;
      const len = Math.hypot(mx, mz) || 1;
      // keys keep their full speed, the thumbstick stays analog
      const ease = len > 1 ? 1 / len : len;
      targetX = mx * ease * speed;
      targetZ = mz * ease * speed;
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
    dragId = -1;
    keys.clear();
    requestLock();
  }

  function stop() {
    active = false;
    dragging = false;
    dragId = -1;
    keys.clear();
    vel.x = 0;
    vel.z = 0;
    push.active = false;
    push.x = 0;
    push.y = 0;
    push.sprint = false;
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
    dragId = -1;
  }

  function onPointerDown(e) {
    if (!active || locked || dragId >= 0 || e.button !== 0) return;
    dragging = true;
    dragId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!active) return;
    let dx = 0;
    let dy = 0;
    let sens = 0.00205;
    if (locked) {
      dx = e.movementX || 0;
      dy = e.movementY || 0;
    } else if (dragging && e.pointerId === dragId) {
      dx = e.clientX - lastX;
      dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      sens = 0.003;
    } else {
      return;
    }
    if (!dx && !dy) return;
    state.yaw -= dx * sens;
    state.pitch = clampPitch(state.pitch - dy * sens);
  }

  function onPointerUp(e) {
    if (e.pointerId !== dragId) return;
    dragging = false;
    dragId = -1;
  }

  function bindStick(el) {
    if (!el) return;
    let id = -1;
    let cx = 0;
    let cy = 0;
    let reach = 1;

    const move = (e) => {
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const len = Math.hypot(dx, dy);
      const clamp = len > reach ? reach / len : 1;
      push.x = (dx * clamp) / reach;
      push.y = (dy * clamp) / reach;
      push.sprint = len > reach * 0.86;
      el.style.setProperty('--stick-x', `${Math.round(dx * clamp)}px`);
      el.style.setProperty('--stick-y', `${Math.round(dy * clamp)}px`);
    };

    const release = (e) => {
      if (e.pointerId !== id) return;
      id = -1;
      push.active = false;
      push.x = 0;
      push.y = 0;
      push.sprint = false;
      el.classList.remove('on');
      el.style.setProperty('--stick-x', '0px');
      el.style.setProperty('--stick-y', '0px');
    };

    el.addEventListener('pointerdown', (e) => {
      if (!active || id >= 0) return;
      const box = el.getBoundingClientRect();
      cx = box.left + box.width / 2;
      cy = box.top + box.height / 2;
      reach = box.width * 0.3;
      id = e.pointerId;
      try {
        el.setPointerCapture(id);
      } catch {
        // touch pointers are captured to their target already
      }
      el.classList.add('on');
      push.active = true;
      move(e);
      e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) move(e);
    });
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
  }

  bindStick(stick);

  function onContextMenu(e) {
    if (active) e.preventDefault();
  }

  document.addEventListener('pointerlockchange', onPointerLockChange);
  document.addEventListener('pointerlockerror', onPointerLockChange);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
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
      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      domElement.removeEventListener('contextmenu', onContextMenu);
    },
  };
}
