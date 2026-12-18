const CELL = 24;
const MAX_STEP = 1 / 120;
const GRAVITY = 24;
const STEP_UP = 0.6;
const SNAP_DOWN = 0.4;
const SAFE_INTERVAL = 0.5;
const ELEVATED = 5;
const WALL_TURN = 0.5;
const CLEAR = 15;

const key = (ix, iz) => `${ix},${iz}`;

function index(items, bounds) {
  const cells = new Map();

  items.forEach((item, id) => {
    const [x0, z0, x1, z1] = bounds(item);

    for (let ix = Math.floor(x0 / CELL); ix <= Math.floor(x1 / CELL); ix += 1) {
      for (let iz = Math.floor(z0 / CELL); iz <= Math.floor(z1 / CELL); iz += 1) {
        const k = key(ix, iz);

        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(id);
      }
    }
  });

  return cells;
}

export function createTrack({ suelos, muros }) {
  const floors = suelos.map((q) => {
    const points = [0, 1, 2, 3].map((i) => q.slice(i * 3, i * 3 + 3));
    const [a, b, c] = points;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...normal) * (normal[1] < 0 ? -1 : 1);

    normal = normal.map((value) => value / length);

    return { points, origin: a, normal };
  });
  const walls = muros.map(([x, z, hx, hz, angle, y0, y1]) => ({
    x, z, hx, hz, y0, y1, ux: [Math.cos(angle), -Math.sin(angle)], uz: [Math.sin(angle), Math.cos(angle)],
  }));
  const floorCells = index(floors, ({ points }) => [
    Math.min(...points.map((p) => p[0])), Math.min(...points.map((p) => p[2])),
    Math.max(...points.map((p) => p[0])), Math.max(...points.map((p) => p[2])),
  ]);
  const wallCells = index(walls, ({ x, z, hx, hz, ux }) => {
    const ex = Math.abs(ux[0]) * hx + Math.abs(ux[1]) * hz;
    const ez = Math.abs(ux[1]) * hx + Math.abs(ux[0]) * hz;

    return [x - ex, z - ez, x + ex, z + ez];
  });

  function inside({ points }, x, z) {
    let sign = 0;

    for (let i = 0; i < 4; i += 1) {
      const [ax, , az] = points[i];
      const [bx, , bz] = points[(i + 1) % 4];
      const cross = (bx - ax) * (z - az) - (bz - az) * (x - ax);

      if (Math.abs(cross) < 1e-6) continue;
      if (sign === 0) sign = Math.sign(cross);
      else if (Math.sign(cross) !== sign) return false;
    }

    return true;
  }

  function heightOf({ origin, normal }, x, z) {
    return origin[1] - (normal[0] * (x - origin[0]) + normal[2] * (z - origin[2])) / normal[1];
  }

  return {
    ground(x, z, top) {
      const ids = floorCells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
      let best = null;

      ids?.forEach((id) => {
        const floor = floors[id];

        if (!inside(floor, x, z)) return;

        const height = heightOf(floor, x, z);

        if (height <= top && (!best || height > best.height)) best = { height, normal: floor.normal };
      });

      return best;
    },

    push(x, z, radius, y0, y1) {
      const ids = new Set();
      let hit = null;

      for (let ix = Math.floor((x - radius) / CELL); ix <= Math.floor((x + radius) / CELL); ix += 1) {
        for (let iz = Math.floor((z - radius) / CELL); iz <= Math.floor((z + radius) / CELL); iz += 1) {
          wallCells.get(key(ix, iz))?.forEach((id) => ids.add(id));
        }
      }

      ids.forEach((id) => {
        const wall = walls[id];

        if (y1 < wall.y0 || y0 > wall.y1) return;

        const dx = x - wall.x;
        const dz = z - wall.z;
        const lx = dx * wall.ux[0] + dz * wall.ux[1];
        const lz = dx * wall.uz[0] + dz * wall.uz[1];
        const cx = Math.max(-wall.hx, Math.min(wall.hx, lx));
        const cz = Math.max(-wall.hz, Math.min(wall.hz, lz));
        const ox = (lx - cx) * wall.ux[0] + (lz - cz) * wall.uz[0];
        const oz = (lx - cx) * wall.ux[1] + (lz - cz) * wall.uz[1];
        const distance = Math.hypot(ox, oz);
        let normal;
        let depth;

        if (distance >= radius) return;

        if (distance > 1e-6) {
          normal = [ox / distance, oz / distance];
          depth = radius - distance;
        } else if (wall.hx - Math.abs(lx) < wall.hz - Math.abs(lz)) {
          const s = Math.sign(lx) || 1;

          normal = [wall.ux[0] * s, wall.ux[1] * s];
          depth = wall.hx - Math.abs(lx) + radius;
        } else {
          const s = Math.sign(lz) || 1;

          normal = [wall.uz[0] * s, wall.uz[1] * s];
          depth = wall.hz - Math.abs(lz) + radius;
        }

        x += normal[0] * depth;
        z += normal[1] * depth;
        hit = { x, z, normal: hit ? [hit.normal[0] + normal[0], hit.normal[1] + normal[1]] : normal };
      });

      if (hit) {
        const length = Math.hypot(...hit.normal) || 1;

        hit.normal = hit.normal.map((value) => value / length);
      }

      return hit;
    },

    raycast(origin, direction, length) {
      const ids = new Set();

      for (let t = 0; t <= length + CELL / 2; t += CELL / 2) {
        const s = Math.min(t, length);

        wallCells.get(key(Math.floor((origin[0] + direction[0] * s) / CELL), Math.floor((origin[2] + direction[2] * s) / CELL)))
          ?.forEach((id) => ids.add(id));
      }

      let nearest = length;

      ids.forEach((id) => {
        const wall = walls[id];
        const dx = origin[0] - wall.x;
        const dz = origin[2] - wall.z;
        const o = [dx * wall.ux[0] + dz * wall.ux[1], origin[1], dx * wall.uz[0] + dz * wall.uz[1]];
        const d = [
          direction[0] * wall.ux[0] + direction[2] * wall.ux[1], direction[1],
          direction[0] * wall.uz[0] + direction[2] * wall.uz[1],
        ];
        const low = [-wall.hx, wall.y0, -wall.hz];
        const high = [wall.hx, wall.y1, wall.hz];
        let near = 0;
        let far = nearest;

        for (let axis = 0; axis < 3; axis += 1) {
          if (Math.abs(d[axis]) < 1e-9) {
            if (o[axis] < low[axis] || o[axis] > high[axis]) return;
          } else {
            const a = (low[axis] - o[axis]) / d[axis];
            const b = (high[axis] - o[axis]) / d[axis];

            near = Math.max(near, Math.min(a, b));
            far = Math.min(far, Math.max(a, b));
            if (near > far) return;
          }
        }

        nearest = Math.min(nearest, near);
      });

      return nearest;
    },
  };
}

export function createCar(spec, shape, track, start) {
  const radius = (shape.ancho / 2) * 0.92;
  const reach = shape.largo / 2 - radius;
  const car = {
    position: [...start.posicion],
    yaw: start.giro,
    velocity: [0, 0],
    vertical: 0,
    forward: 0,
    lateral: 0,
    steer: 0,
    spin: 0,
    grip: spec.grip,
    grounded: true,
    normal: [0, 1, 0],
    drifting: false,
    impact: 0,
    landing: 0,
    braking: 0,
    pitch: 0,
    roll: 0,
    wheel: 0,
  };
  let safe = { position: [...start.posicion], yaw: start.giro };
  let safeTimer = 0;
  let quiet = 0;
  let lastForward = 0;

  function room(yaw) {
    const [x, y, z] = car.position;

    return track.raycast([x, y + 0.6, z], [-Math.sin(yaw), 0, -Math.cos(yaw)], 60) - shape.largo / 2;
  }

  function aim(yaw, step) {
    let best = { yaw, room: room(yaw) };

    if (best.room >= CLEAR) return yaw;

    const count = Math.round((Math.PI * 2) / step);

    for (let k = 1; k < count; k += 1) {
      const option = yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * step;
      const free = room(option);

      if (free > best.room) best = { yaw: option, room: free };
    }

    return best.yaw;
  }

  function collide() {
    const fx = -Math.sin(car.yaw);
    const fz = -Math.cos(car.yaw);
    const bottom = car.position[1] + 0.25;
    const top = car.position[1] + 1.25;

    for (let pass = 0; pass < 2; pass += 1) {
      [reach, 0, -reach].forEach((offset) => {
        const cx = car.position[0] + fx * offset;
        const cz = car.position[2] + fz * offset;
        const hit = track.push(cx, cz, radius, bottom, top);

        if (!hit) return;

        const end = Math.sign(offset);
        const dx = hit.x - cx;
        const dz = hit.z - cz;
        const [nx, nz] = hit.normal;

        car.position[0] += dx;
        car.position[2] += dz;
        car.yaw += end * (fz * dx - fx * dz) * (WALL_TURN / reach);

        const into = car.velocity[0] * nx + car.velocity[1] * nz;

        if (into >= 0) return;

        car.velocity[0] -= nx * into * 1.25;
        car.velocity[1] -= nz * into * 1.25;
        car.velocity = car.velocity.map((value) => value * (1 - Math.min(0.5, -into * 0.02)));
        car.impact = Math.max(car.impact, -into);
        car.yaw += end * (fz * nx - fx * nz) * Math.min(0.08, -into * 0.004);
        quiet = 0;
      });
    }
  }

  function settle(delta) {
    const [x, y, z] = car.position;
    const floor = track.ground(x, z, y + STEP_UP);
    const height = floor ? floor.height : -Infinity;

    if (car.grounded && height >= y - SNAP_DOWN) {
      car.position[1] = height;
      car.vertical = 0;
      car.normal = floor.normal;
      return;
    }

    car.grounded = false;
    car.vertical -= GRAVITY * delta;
    car.position[1] += car.vertical * delta;

    if (car.position[1] <= height) {
      car.landing = Math.max(car.landing, Math.min(1, -car.vertical / 10));
      car.position[1] = height;
      car.vertical = 0;
      car.grounded = true;
      car.normal = floor.normal;
    }
  }

  function step(delta, input) {
    const fx = -Math.sin(car.yaw);
    const fz = -Math.cos(car.yaw);
    const rx = Math.cos(car.yaw);
    const rz = -Math.sin(car.yaw);
    let forward = car.velocity[0] * fx + car.velocity[1] * fz;
    let lateral = car.velocity[0] * rx + car.velocity[1] * rz;
    const speed = Math.abs(forward);

    car.steer += (input.steer - car.steer) * (1 - Math.exp(-spec.steerSpeed * delta));

    if (car.grounded) {
      if (input.throttle > 0) {
        if (forward < -0.5) forward += spec.brake * input.throttle * delta;
        else forward += spec.accel * input.throttle * Math.max(0, 1 - (forward / spec.maxSpeed) ** 2) * delta;
      }

      if (input.brake > 0) {
        if (forward > 0.5) forward = Math.max(0, forward - spec.brake * input.brake * delta);
        else forward -= spec.reverseAccel * input.brake * Math.max(0, 1 + forward / spec.maxReverse) * delta;
      }

      const coasting = !input.throttle && !input.brake;

      forward -= forward * spec.drag * delta;
      forward -= Math.sign(forward) * Math.min(Math.abs(forward), (coasting ? 2.6 : 0.5) * delta);
      if (input.handbrake) forward -= Math.sign(forward) * Math.min(Math.abs(forward), 4.5 * delta);

      const sliding = Math.abs(lateral) > 3.5;
      const target = input.handbrake && speed > 7 ? spec.driftGrip : sliding ? spec.slideGrip : spec.grip;

      car.grip += (target - car.grip) * (1 - Math.exp(-(target < car.grip ? 12 : 2.5) * delta));
      lateral *= Math.exp(-car.grip * delta);

      const turning = Math.max(spec.pivot ?? 0, Math.min(1, speed / 4))
        * (1 - spec.steerFalloff * Math.min(1, speed / spec.maxSpeed));
      const drift = car.grip < spec.grip * 0.7 ? spec.driftTurn : 1;
      const yawRate = -car.steer * spec.turn * turning * drift * (forward < -0.3 ? -1 : 1);

      car.wheel += (yawRate - car.wheel) * (1 - Math.exp(-spec.yawResponse * delta));
    } else {
      car.wheel *= Math.exp(-1.5 * delta);
    }

    car.yaw += car.wheel * delta;
    car.velocity = [fx * forward + rx * lateral, fz * forward + rz * lateral];
    car.position[0] += car.velocity[0] * delta;
    car.position[2] += car.velocity[1] * delta;
    collide();
    settle(delta);

    car.forward = forward;
    car.lateral = lateral;
    car.drifting = car.grounded && speed > 8 && Math.abs(lateral) > 2.6;
  }

  function lean(delta) {
    const [nx, ny, nz] = car.normal;
    const fx = -Math.sin(car.yaw);
    const fz = -Math.cos(car.yaw);
    const slope = Math.atan(-(nx * fx + nz * fz) / ny);
    const side = Math.atan((nx * Math.cos(car.yaw) - nz * Math.sin(car.yaw)) / ny);
    const accel = (car.forward - lastForward) / Math.max(delta, 1e-3);
    const pitch = slope + Math.max(-0.05, Math.min(0.05, accel * 0.0035)) * spec.lean;
    const roll = -side - Math.max(-0.07, Math.min(0.07, car.forward * car.wheel * 0.0045)) * spec.lean;
    const ease = 1 - Math.exp(-10 * delta);

    car.pitch += (pitch - car.pitch) * ease;
    car.roll += (roll - car.roll) * ease;
    lastForward = car.forward;
  }

  return {
    state: car,
    update(delta, input) {
      car.impact = 0;
      car.landing = 0;
      car.braking = input.brake > 0 && car.forward > 0.5 ? 1 : input.handbrake ? 0.7 : 0;

      const count = Math.max(1, Math.ceil(delta / MAX_STEP));

      for (let i = 0; i < count; i += 1) step(delta / count, input);

      car.spin += (car.forward / Math.max(0.2, shape.rueda?.radio ?? 0.35)) * delta;
      lean(delta);

      quiet += delta;
      safeTimer += delta;
      const onRoad = car.position[1] < 0.05 || car.position[1] > ELEVATED;

      if (safeTimer > SAFE_INTERVAL && car.grounded && car.normal[1] > 0.995 && quiet > 1 && onRoad
        && Math.abs(car.forward) > 2) {
        safeTimer = 0;
        const step = car.position[1] > ELEVATED ? Math.PI / 4 : Math.PI / 2;

        safe = { position: [...car.position], yaw: aim(Math.round(car.yaw / step) * step, step) };
      }

      if (car.position[1] < start.caida) this.reset();
    },
    reset() {
      Object.assign(car, {
        position: [...safe.position], yaw: safe.yaw, velocity: [0, 0], vertical: 0, forward: 0, lateral: 0,
        wheel: 0, steer: 0, grounded: true, grip: spec.grip,
      });
      quiet = 0;
    },
  };
}
