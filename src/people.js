// The commuters are single merged meshes, so they are animated as whole bodies:
// idle breathing and weight shift, plus a bob-and-turn walk for the ones that pace.
const WALK = {
  C: { minZ: 4.0, maxZ: 12.6, speed: 0.62 },
  E: { minZ: -12.5, maxZ: -1.5, speed: 0.52 },
  F: { minZ: -19.0, maxZ: -5.0, speed: 0.72 },
  G: { minZ: -26.5, maxZ: -14.5, speed: 0.45 },
};

export function createPeople(model, { trainLevel = () => 0 } = {}) {
  const people = [];
  let seed = 4471;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed / 4294967296;
  };

  for (const obj of model.children) {
    const m = /^Commuter_([A-G])$/.exec(obj.name);
    if (!m) continue;
    const dir0 = rnd() < 0.5 ? 1 : -1;
    people.push({
      obj,
      key: m[1],
      base: { x: obj.position.x, z: obj.position.z, rotY: obj.rotation.y, scale: obj.scale.x },
      phase: rnd() * Math.PI * 2,
      nod: rnd() < 0.5 ? 0.03 : 0.012,
      walk: WALK[m[1]]
        ? {
            ...WALK[m[1]],
            z: obj.position.z,
            dir: dir0,
            target: dir0 > 0 ? Math.PI : 0,
            step: rnd() * 6,
            rest: rnd() * 3,
          }
        : null,
    });
  }

  function update(dt) {
    const busy = trainLevel() > 0.42;

    for (const p of people) {
      const o = p.obj;
      p.phase += dt;
      const ph = p.phase;
      o.position.x = p.base.x + Math.sin(ph * 3.1) * 0.03;
      o.scale.setScalar(p.base.scale * (1 + Math.sin(ph * 0.7) * 0.005));
      o.rotation.x = Math.sin(ph * 1.4) * p.nod;
      o.rotation.z = Math.sin(ph * 0.55) * 0.018;
      if (!p.walk) o.rotation.y = p.base.rotY + Math.sin(ph * 0.31) * 0.05;

      if (!p.walk) continue;
      const w = p.walk;
      if (w.rest > 0) {
        w.rest -= dt;
      } else if (!busy) {
        w.z += w.dir * w.speed * dt;
        if (w.z > w.maxZ || w.z < w.minZ) {
          w.dir *= -1;
          w.rest = 2.2 + rnd() * 3.4;
          w.target = w.dir > 0 ? Math.PI : 0;
        }
      }

      const step = w.dir * (w.rest > 0 || busy ? 0 : 1);
      w.step += dt * 6.4 * (step === 0 ? 0 : 1);
      const bob = Math.abs(Math.sin(w.step)) * 0.032;
      o.position.z = w.z;
      o.position.y = bob;
      o.rotation.z += Math.sin(w.step) * 0.024;
      o.rotation.x += Math.sin(w.step * 2) * 0.012;

      const diff = w.target - o.rotation.y;
      o.rotation.y += Math.max(-1.7 * dt, Math.min(1.7 * dt, diff)) + Math.sin(ph * 0.31) * 0.02;
    }
  }

  return { people, update };
}
