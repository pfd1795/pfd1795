export const PITCH = {
  length: 21, width: 12.5, corner: 5, goalWidth: 2.3, goalHeight: 2.3, goalDepth: 1.7, post: 0.1, wall: 3.4, roof: 9,
};
export const BALL_RADIUS = 0.24;
export const PLAYER = { radius: 0.45, run: 6.4, sprint: 8.9, reach: 0.95, touchHeight: 1.3 };

const GRAVITY = 15;
const MAX_STEP = 1 / 120;
const BOUNCE = { floor: 0.6, wall: 0.72, post: 0.7, net: 0.12 };
const CHARGE_TIME = 0.75;
const KICK_TIME = 0.34;
const KICK_COOLDOWN = 0.35;
const CELEBRATION = 2.6;
const SHOT = { slow: 17, fast: 31, aim: 1.75, cone: 1.15, safe: 0.8 };
const PASS_SPEED = 14.5;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const angleTo = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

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

function createBall() {
  return { position: [0, BALL_RADIUS, 0], velocity: [0, 0, 0], inGoal: false, scored: false };
}

function createPlayer() {
  return {
    position: [-2, 0], velocity: [0, 0], yaw: Math.PI / 2, phase: 0, charge: 0, charging: false, kick: 0, kickPower: 0,
    cooldown: 0, celebrate: 0,
  };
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
    const slower = speed > 0 ? Math.max(0, speed - (1.6 + speed * 0.32) * delta) / speed : 0;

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

export function stepPlayer(player, { move, sprint }, delta, hasBall) {
  const { position: p, velocity: v } = player;
  const size = Math.min(1, Math.hypot(...move));
  const top = (sprint ? PLAYER.sprint : PLAYER.run) * (hasBall ? 0.92 : 1) * (player.charging ? 0.72 : 1);
  const heading = size > 0.1 ? Math.atan2(move[0], move[1]) : player.yaw;
  const wanted = size > 0.1 ? [Math.sin(heading) * top * size, Math.cos(heading) * top * size] : [0, 0];
  const change = [wanted[0] - v[0], wanted[1] - v[1]];
  const gap = Math.hypot(...change);
  const allowed = (size > 0.1 ? 34 : 26) * delta;
  const part = gap > allowed ? allowed / gap : 1;

  v[0] += change[0] * part;
  v[1] += change[1] * part;
  p[0] += v[0] * delta;
  p[1] += v[1] * delta;
  player.yaw += clamp(angleTo(heading, player.yaw), -13 * delta, 13 * delta);

  const { distance, normal } = wallAt(...p);
  const depth = distance + PLAYER.radius;

  if (depth > 0) {
    const along = v[0] * normal[0] + v[1] * normal[1];

    p[0] -= normal[0] * depth;
    p[1] -= normal[1] * depth;
    if (along > 0) {
      v[0] -= normal[0] * along;
      v[1] -= normal[1] * along;
    }
  }

  player.phase += (Math.hypot(...v) * delta * Math.PI * 2) / 2.9;
  player.cooldown = Math.max(0, player.cooldown - delta);
  player.kick = Math.max(0, player.kick - delta / KICK_TIME);
  player.celebrate = Math.max(0, player.celebrate - delta);
}

export function createMatch({ random = Math.random } = {}) {
  const match = { ball: createBall(), player: createPlayer(), owner: null, restart: 0, events: [] };
  const emit = (event) => match.events.push(event);

  function kickOff() {
    match.ball = createBall();
    match.player = createPlayer();
    match.owner = null;
    match.restart = 0;
    emit({ type: 'kickoff' });
  }

  function carry(player, delta) {
    const { ball } = match;
    const ratio = Math.min(1, Math.hypot(...player.velocity) / PLAYER.sprint);
    const ahead = 0.6 + ratio * 0.3 + Math.max(0, Math.sin(player.phase)) * 0.28 * ratio;
    const target = [player.position[0] + Math.sin(player.yaw) * ahead, player.position[1] + Math.cos(player.yaw) * ahead];
    const blend = Math.min(1, delta * 26);

    [0, 2].forEach((axis, i) => {
      const wanted = player.velocity[i] + clamp((target[i] - ball.position[axis]) * 12, -12, 12);

      ball.velocity[axis] += (wanted - ball.velocity[axis]) * blend;
    });
  }

  function release(player, direction, speed, lift, power) {
    const { ball } = match;

    ball.velocity[0] = direction[0] * speed;
    ball.velocity[1] = lift;
    ball.velocity[2] = direction[1] * speed;
    match.owner = null;
    player.cooldown = KICK_COOLDOWN;
    player.kick = 1;
    player.kickPower = power;
    emit({ type: 'kick', speed, power, point: [...ball.position], normal: null });
  }

  function aim(player, move) {
    return Math.hypot(...move) > 0.3 ? Math.atan2(move[0], move[1]) : player.yaw;
  }

  function pass(player, move) {
    const heading = aim(player, move);

    release(player, [Math.sin(heading), Math.cos(heading)], PASS_SPEED, 0.6, 0.35);
  }

  function shoot(player, move) {
    const { ball } = match;
    const heading = aim(player, move);
    const { charge } = player;
    const speed = SHOT.slow + (SHOT.fast - SHOT.slow) * charge;
    const side = Math.sin(heading) < 0 ? -1 : 1;
    const forced = Math.max(0, charge - SHOT.safe) / (1 - SHOT.safe);
    const wide = (random() - 0.5) * (0.5 + forced * 0.9);
    const target = [side * PITCH.length, clamp(move[1] * 2, -1, 1) * SHOT.aim + wide];
    const toGoal = [target[0] - ball.position[0], target[1] - ball.position[2]];
    const aimed = Math.abs(angleTo(Math.atan2(...toGoal), heading)) < SHOT.cone;
    const direction = aimed ? Math.atan2(...toGoal) : heading;
    const time = (aimed ? Math.hypot(...toGoal) : 14) / speed;
    const height = 0.35 + charge ** 2 * 1.85 + (random() - 0.5) * (0.3 + forced * 0.9);
    const lift = clamp((height - ball.position[1]) / time + (GRAVITY * time) / 2, 0, 11);

    release(player, [Math.sin(direction), Math.cos(direction)], speed, lift, 0.5 + charge * 0.5);
  }

  function control(player, input, delta) {
    const { ball } = match;
    const gap = Math.hypot(ball.position[0] - player.position[0], ball.position[2] - player.position[1]);

    if (match.owner === player && gap > PLAYER.reach * 1.9) match.owner = null;

    if (!match.owner && !player.cooldown && !ball.inGoal && !match.restart
      && gap < PLAYER.reach && ball.position[1] < PLAYER.touchHeight) {
      match.owner = player;
      emit({ type: 'touch', speed: Math.hypot(...ball.velocity), point: [...ball.position], normal: null });
    }

    if (input.shootPressed) player.charging = true;
    if (player.charging && input.shoot) player.charge = Math.min(1, player.charge + delta / CHARGE_TIME);

    if (match.owner !== player) {
      if (!input.shoot) Object.assign(player, { charge: 0, charging: false });
      return;
    }

    if (player.charging && !input.shoot) {
      shoot(player, input.move);
      Object.assign(player, { charge: 0, charging: false });
      return;
    }

    if (input.pass) {
      pass(player, input.move);
      Object.assign(player, { charge: 0, charging: false });
      return;
    }

    carry(player, delta);
  }

  function step(delta, input) {
    const { player } = match;

    stepPlayer(player, input, delta, match.owner === player);
    control(player, input, delta);
    stepBall(match.ball, delta, (event) => {
      emit(event);
      if (event.type !== 'goal') return;
      match.owner = null;
      match.restart = CELEBRATION;
      player.celebrate = CELEBRATION;
    });

    if (match.restart > 0) {
      match.restart -= delta;
      if (match.restart <= 0) kickOff();
    }
  }

  match.update = (delta, input) => {
    const steps = Math.max(1, Math.ceil(delta / MAX_STEP));

    for (let i = 0; i < steps; i += 1) {
      step(delta / steps, i ? { ...input, pass: false, shootPressed: false } : input);
    }

    return match.events.splice(0);
  };

  return match;
}
