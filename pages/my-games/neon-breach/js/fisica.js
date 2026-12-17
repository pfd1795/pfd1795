const RADIUS = 0.28;
const HEIGHT = 1.72;
const EYE_HEIGHT = 1.6;
const STEP_HEIGHT = 0.32;
const WALK_SPEED = 3.1;
const RUN_SPEED = 5.4;
const GROUND_GRIP = 12;
const AIR_GRIP = 2.5;
const GRAVITY = 15;
const JUMP_SPEED = 5.4;
const JUMP_MARGIN = 0.12;
const MAX_STEP = 1 / 120;
const EPSILON = 0.001;

export function createPlayer(data) {
  const { colisiones: boxes, caida, inicio } = data;
  const player = {
    position: [...inicio.posicion],
    velocity: [0, 0, 0],
    yaw: inicio.giro,
    pitch: 0,
    grounded: false,
    climb: 0,
    stride: 0,
    landing: 0,
  };
  let sinceGround = 1;
  let sinceJump = 1;

  function hits([x, y, z]) {
    return boxes.find((box) => x + RADIUS > box[0] && x - RADIUS < box[3]
      && y + HEIGHT > box[1] && y < box[4]
      && z + RADIUS > box[2] && z - RADIUS < box[5]);
  }

  function moveSideways(axis, amount) {
    const { position } = player;
    const next = [...position];

    next[axis] += amount;

    const box = hits(next);

    if (!box) {
      position[axis] = next[axis];
      return;
    }

    const rise = box[4] - position[1];

    if (player.grounded && rise > 0 && rise <= STEP_HEIGHT) {
      next[1] = box[4] + EPSILON;

      if (!hits(next)) {
        player.climb += next[1] - position[1];
        position[axis] = next[axis];
        position[1] = next[1];
        return;
      }
    }

    position[axis] = amount > 0 ? box[axis] - RADIUS - EPSILON : box[axis + 3] + RADIUS + EPSILON;
    player.velocity[axis] = 0;

    if (hits(position)) position[axis] = next[axis] - amount;
  }

  function moveVertically(amount) {
    const { position, velocity } = player;
    const next = [position[0], position[1] + amount, position[2]];
    const box = hits(next);

    if (!box) {
      position[1] = next[1];
      player.grounded = false;
      return;
    }

    if (amount <= 0) {
      if (!player.grounded && velocity[1] < -2) player.landing = Math.min(1, -velocity[1] / 8);
      position[1] = box[4] + EPSILON;
      player.grounded = true;
    } else {
      position[1] = box[1] - HEIGHT - EPSILON;
    }

    velocity[1] = 0;
  }

  function snapToGround(height) {
    const { position } = player;
    const [x, y, z] = position;
    const floor = boxes.reduce((top, box) => (
      x + RADIUS > box[0] && x - RADIUS < box[3] && z + RADIUS > box[2] && z - RADIUS < box[5]
      && box[4] <= y && box[4] >= y - STEP_HEIGHT ? Math.max(top, box[4]) : top
    ), -Infinity);
    const next = [x, floor + EPSILON, z];

    if (floor === -Infinity || hits(next)) return;

    player.climb += next[1] - height;
    position[1] = next[1];
    player.velocity[1] = 0;
    player.grounded = true;
  }

  function step(delta, input) {
    const { velocity } = player;
    const speed = input.run ? RUN_SPEED : WALK_SPEED;
    const length = Math.max(1, Math.hypot(input.x, input.y));
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);
    const wanted = [
      ((input.x * cos - input.y * sin) / length) * speed,
      ((-input.x * sin - input.y * cos) / length) * speed,
    ];
    const grip = 1 - Math.exp(-(player.grounded ? GROUND_GRIP : AIR_GRIP) * delta);

    velocity[0] += (wanted[0] - velocity[0]) * grip;
    velocity[2] += (wanted[1] - velocity[2]) * grip;
    sinceGround = player.grounded ? 0 : sinceGround + delta;
    sinceJump += delta;

    if (sinceJump < JUMP_MARGIN && sinceGround < JUMP_MARGIN) {
      velocity[1] = JUMP_SPEED;
      player.grounded = false;
      player.jumped = true;
      sinceGround = 1;
      sinceJump = 1;
    }

    const wasGrounded = player.grounded;

    velocity[1] -= GRAVITY * delta;
    moveSideways(0, velocity[0] * delta);
    moveSideways(2, velocity[2] * delta);

    const height = player.position[1];

    moveVertically(velocity[1] * delta);

    if (wasGrounded && !player.grounded && velocity[1] <= 0) snapToGround(height);

    if (player.grounded) player.stride += Math.hypot(velocity[0], velocity[2]) * delta;

    if (player.position[1] < caida) {
      player.position = [...inicio.posicion];
      player.velocity = [0, 0, 0];
      player.yaw = inicio.giro;
      player.pitch = 0;
    }
  }

  return {
    state: player,
    update(delta, input) {
      player.landing = 0;
      player.jumped = false;
      if (input.jump) sinceJump = 0;

      const count = Math.max(1, Math.ceil(delta / MAX_STEP));

      for (let i = 0; i < count; i += 1) step(delta / count, input);

      player.climb *= Math.exp(-14 * delta);
    },
    eye() {
      const [x, y, z] = player.position;

      return [x, y + EYE_HEIGHT - player.climb, z];
    },
  };
}

export function createTarget(primitives) {
  const count = primitives.reduce((sum, { indices }) => sum + indices.length / 3, 0);
  const triangles = new Float32Array(count * 9);
  let offset = 0;

  primitives.forEach(({ matrix: m, positions: p, indices }) => {
    for (let i = 0; i < indices.length; i += 3) {
      const corners = [0, 1, 2].map((corner) => {
        const v = indices[i + corner] * 3;

        return [0, 1, 2].map((axis) => m[axis] * p[v] + m[4 + axis] * p[v + 1] + m[8 + axis] * p[v + 2] + m[12 + axis]);
      });

      for (let axis = 0; axis < 3; axis += 1) {
        triangles[offset + axis] = corners[0][axis];
        triangles[offset + 3 + axis] = corners[1][axis] - corners[0][axis];
        triangles[offset + 6 + axis] = corners[2][axis] - corners[0][axis];
      }

      offset += 9;
    }
  });

  return function raycast([ox, oy, oz], [dx, dy, dz], limit) {
    const t = triangles;
    let nearest = limit;
    let found = -1;

    for (let i = 0; i < t.length; i += 9) {
      const px = dy * t[i + 8] - dz * t[i + 7];
      const py = dz * t[i + 6] - dx * t[i + 8];
      const pz = dx * t[i + 7] - dy * t[i + 6];
      const det = t[i + 3] * px + t[i + 4] * py + t[i + 5] * pz;

      if (det > -1e-9 && det < 1e-9) continue;

      const sx = ox - t[i];
      const sy = oy - t[i + 1];
      const sz = oz - t[i + 2];
      const u = (sx * px + sy * py + sz * pz) / det;

      if (u < 0 || u > 1) continue;

      const qx = sy * t[i + 5] - sz * t[i + 4];
      const qy = sz * t[i + 3] - sx * t[i + 5];
      const qz = sx * t[i + 4] - sy * t[i + 3];
      const v = (dx * qx + dy * qy + dz * qz) / det;

      if (v < 0 || u + v > 1) continue;

      const distance = (t[i + 6] * qx + t[i + 7] * qy + t[i + 8] * qz) / det;

      if (distance > 0.01 && distance < nearest) {
        nearest = distance;
        found = i;
      }
    }

    if (found < 0) return null;

    const i = found;
    const normal = [
      t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7],
      t[i + 5] * t[i + 6] - t[i + 3] * t[i + 8],
      t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6],
    ];
    const facing = normal[0] * dx + normal[1] * dy + normal[2] * dz > 0 ? -1 : 1;
    const length = Math.hypot(...normal) * facing;

    return {
      distance: nearest,
      point: [ox + dx * nearest, oy + dy * nearest, oz + dz * nearest],
      normal: normal.map((value) => value / length),
    };
  };
}
