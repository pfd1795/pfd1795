export const PITCH = {
  length: 21, width: 12.5, corner: 5, goalWidth: 2.3, goalHeight: 2.3, goalDepth: 1.7, post: 0.1, wall: 3.4, roof: 9,
};
export const BALL_RADIUS = 0.24;
export const PLAYER = { radius: 0.45, run: 6.4, sprint: 8.9, reach: 0.95, touchHeight: 1.3 };
export const GRAVITY = 15;
export const KICK_TIME = 0.34;
export const LUNGE = { time: 0.3, speed: 10.5, recover: 0.8 };
export const DIVE = { time: 0.62, speed: 8.2, recover: 0.35 };

const CARRY = { base: 0.92, control: 0.1 };
const ROLL = { stop: 1.6, drag: 0.32 };
const BOUNCE = { floor: 0.6, wall: 0.72, post: 0.7, net: 0.12 };

export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const angleTo = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function wallAt(x, z) {
  const { length, width, corner } = PITCH;
  const sides = [x < 0 ? -1 : 1, z < 0 ? -1 : 1];
  const over = [Math.abs(x) - (length - corner), Math.abs(z) - (width - corner)];

  if (over[0] > 0 && over[1] > 0) {
    const size = Math.hypot(...over);

    return { distance: size - corner, normal: [(over[0] / size) * sides[0], (over[1] / size) * sides[1]] };
  }

  return over[0] > over[1]
    ? { distance: over[0] - corner, normal: [sides[0], 0] }
    : { distance: over[1] - corner, normal: [0, sides[1]] };
}

export function createBall() {
  return { position: [0, BALL_RADIUS, 0], velocity: [0, 0, 0], inGoal: false, scored: false };
}

export function rollSpeed(distance, arrival) {
  const { stop, drag } = ROLL;
  const reach = (speed) => (speed - arrival) / drag
    - (stop / drag ** 2) * Math.log((stop + drag * speed) / (stop + drag * arrival));
  let [low, high] = [arrival, 40];

  for (let i = 0; i < 16; i += 1) {
    const middle = (low + high) / 2;

    if (reach(middle) < distance) low = middle;
    else high = middle;
  }

  return high;
}

function reflect(velocity, normal, bounce) {
  const along = velocity[0] * normal[0] + velocity[1] * normal[1] + velocity[2] * normal[2];

  if (along <= 0) return 0;

  for (let i = 0; i < 3; i += 1) velocity[i] -= normal[i] * along * (1 + bounce);

  return along;
}

export function stepBall(ball, delta, emit = () => {}) {
  const { position: p, velocity: v } = ball;
  const { length, goalWidth, goalHeight, goalDepth, post, roof } = PITCH;
  const report = (type, speed, normal = null) => {
    if (speed > 1) emit({ type, speed, normal, point: [...p] });
  };
  const resting = p[1] <= BALL_RADIUS + 0.005 && Math.abs(v[1]) < 0.6;

  if (resting) {
    const speed = Math.hypot(v[0], v[2]);
    const slower = speed > 0 ? Math.max(0, speed - (ROLL.stop + speed * ROLL.drag) * delta) / speed : 0;

    v[0] *= slower;
    v[1] = 0;
    v[2] *= slower;
  } else {
    const drag = Math.exp(-0.14 * delta);

    v[0] *= drag;
    v[1] = v[1] * drag - GRAVITY * delta;
    v[2] *= drag;
  }

  for (let i = 0; i < 3; i += 1) p[i] += v[i] * delta;

  if (p[1] < BALL_RADIUS) {
    p[1] = BALL_RADIUS;
    if (v[1] < -1.2) {
      report('floor', -v[1]);
      v[0] *= 0.94;
      v[1] *= -BOUNCE.floor;
      v[2] *= 0.94;
    } else {
      v[1] = 0;
    }
  }

  if (p[1] > roof - BALL_RADIUS) {
    p[1] = roof - BALL_RADIUS;
    report('wall', reflect(v, [0, 1, 0], BOUNCE.wall), [0, 1, 0]);
  }

  const side = p[0] < 0 ? -1 : 1;
  const beside = clamp(p[2], -goalWidth, goalWidth);
  const nearPost = p[2] < 0 ? -goalWidth : goalWidth;

  [[side * length, clamp(p[1], 0, goalHeight), nearPost], [side * length, goalHeight, beside]].forEach((point) => {
    const away = p.map((value, i) => value - point[i]);
    const distance = Math.hypot(...away);

    if (distance >= BALL_RADIUS + post || distance === 0) return;

    const inward = away.map((value) => -value / distance);
    const speed = reflect(v, inward, BOUNCE.post);

    for (let i = 0; i < 3; i += 1) p[i] = point[i] - inward[i] * (BALL_RADIUS + post);
    report('post', speed, inward);
  });

  const open = Math.abs(p[2]) < goalWidth && p[1] < goalHeight;

  if (!ball.inGoal && open && Math.abs(p[0]) > length) ball.inGoal = true;

  if (ball.inGoal) {
    if (Math.abs(p[0]) <= length) {
      ball.inGoal = false;
      return;
    }

    [
      [Math.abs(p[0]) - (length + goalDepth - BALL_RADIUS), [side, 0, 0]],
      [Math.abs(p[2]) - (goalWidth - BALL_RADIUS), [0, 0, Math.sign(p[2])]],
      [p[1] - (goalHeight - BALL_RADIUS), [0, 1, 0]],
    ].forEach(([depth, normal]) => {
      if (depth <= 0) return;

      const speed = reflect(v, normal, BOUNCE.net);

      for (let i = 0; i < 3; i += 1) {
        p[i] -= normal[i] * depth;
        if (speed > 1) v[i] *= 0.55;
      }

      report('net', speed, normal);
    });

    if (!ball.scored && Math.abs(p[0]) > length + BALL_RADIUS) {
      ball.scored = true;
      emit({ type: 'goal', side, speed: Math.hypot(...v), normal: null, point: [...p] });
    }

    return;
  }

  const { distance, normal } = wallAt(p[0], p[2]);
  const depth = distance + BALL_RADIUS;

  if (depth <= 0 || open) return;

  p[0] -= normal[0] * depth;
  p[2] -= normal[1] * depth;
  report('wall', reflect(v, [normal[0], 0, normal[1]], BOUNCE.wall), [normal[0], 0, normal[1]]);
}

function push(player, wanted, allowed) {
  const { velocity: v } = player;
  const change = [wanted[0] - v[0], wanted[1] - v[1]];
  const gap = Math.hypot(...change);
  const part = gap > allowed ? allowed / gap : 1;

  v[0] += change[0] * part;
  v[1] += change[1] * part;
}

export function stepPlayer(player, { move, sprint, face = null }, delta, hasBall) {
  const { position: p, velocity: v } = player;
  const size = player.stun > 0 ? 0 : Math.min(1, Math.hypot(...move));
  const heading = size > 0.1 ? Math.atan2(move[0], move[1]) : player.yaw;

  if (player.tackle > 0) {
    v[0] = Math.sin(player.yaw) * LUNGE.speed;
    v[1] = Math.cos(player.yaw) * LUNGE.speed;
  } else if (player.dive > 0) {
    const speed = DIVE.speed * Math.min(1, (player.dive / DIVE.time) * 1.6);

    v[0] = 0;
    v[1] = player.diveSide * speed;
  } else {
    const carry = hasBall ? CARRY.base + (player.control - 1) * CARRY.control : 1;
    const top = (sprint ? PLAYER.sprint : PLAYER.run) * player.pace
      * carry * (player.charging ? 0.72 : 1) * (player.recover > 0 ? 0.4 : 1);

    push(player, size > 0.1 ? [Math.sin(heading) * top * size, Math.cos(heading) * top * size] : [0, 0],
      (size > 0.1 ? 34 : 26) * delta);
    player.yaw += clamp(angleTo(player.stun > 0 ? player.yaw : face ?? heading, player.yaw), -13 * delta, 13 * delta);
  }

  p[0] += v[0] * delta;
  p[1] += v[1] * delta;
  keepInside(player);
  player.phase += (Math.hypot(...v) * delta * Math.PI * 2) / 2.9;
  if (player.tackle > 0 && player.tackle <= delta) player.recover = LUNGE.recover;
  if (player.dive > 0 && player.dive <= delta) player.recover = DIVE.recover;
  ['cooldown', 'celebrate', 'stun', 'tackle', 'dive', 'recover', 'safe'].forEach((timer) => {
    player[timer] = Math.max(0, player[timer] - delta);
  });
  player.kick = Math.max(0, player.kick - delta / KICK_TIME);
}

export function keepInside({ position: p, velocity: v }) {
  const { distance, normal } = wallAt(...p);
  const depth = distance + PLAYER.radius;

  if (depth <= 0) return;

  const along = v[0] * normal[0] + v[1] * normal[1];

  p[0] -= normal[0] * depth;
  p[1] -= normal[1] * depth;
  if (along > 0) {
    v[0] -= normal[0] * along;
    v[1] -= normal[1] * along;
  }
}

export function separate(players) {
  for (let i = 0; i < players.length; i += 1) {
    for (let j = i + 1; j < players.length; j += 1) {
      const [a, b] = [players[i], players[j]];
      const away = [b.position[0] - a.position[0], b.position[1] - a.position[1]];
      const distance = Math.hypot(...away);
      const depth = PLAYER.radius * 2 - distance;

      if (depth > 0) {
        const share = b.strength / (a.strength + b.strength);
        const normal = distance > 0.001 ? away.map((value) => value / distance) : [0, 1];

        [[a, -share], [b, 1 - share]].forEach(([player, part]) => {
          player.position[0] += normal[0] * depth * part;
          player.position[1] += normal[1] * depth * part;
          keepInside(player);
        });
      }
    }
  }
}
