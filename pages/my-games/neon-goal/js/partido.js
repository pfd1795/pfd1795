import {
  BALL_RADIUS, DIVE, GRAVITY, LUNGE, PITCH, PLAYER, angleTo, clamp, createBall, rollSpeed, separate, stepBall, stepPlayer,
  wallAt,
} from './fisica.js';
import { EVEN } from './equipos.js';
import { createBrains, laneTo } from './inteligencia.js';

export const HALF_TIME = 120;
export const LEVELS = {
  facil: { react: 0.42, pace: 0.915, tackle: 0.16, wild: 1.2, keeper: { react: 0.22, reach: 0.16, speed: 0.92 } },
  normal: { react: 0.32, pace: 0.94, tackle: 0.24, wild: 0.8, keeper: { react: 0.14, reach: 0.27, speed: 1 } },
  dificil: { react: 0.26, pace: 0.955, tackle: 0.29, wild: 0.6, keeper: { react: 0.11, reach: 0.31, speed: 1.05 } },
};

const MAX_STEP = 1 / 120;
const CHARGE_TIME = 0.75;
const KICK_COOLDOWN = 0.35;
const SHOT = { slow: 17, fast: 31, aim: 1.75, cone: 1.15, safe: 0.8 };
const WAIT = { kickoff: 1.3, goal: 2.8, half: 3.2 };
const FREE_KICK = 0.9;
const RESIST = { chance: 0.5, stun: 0.35 };
const START = [[-19.8, 0], [-11, 0], [-5.5, -6], [-5.5, 6], [-4.3, 0]];
const KICKER = [-0.75, 0];
const KEEPER_AREA = [6.5, 6];
const TRAP_SPEED = 15;
const LINE_SPEED = 1;
const STILL = { move: [0, 0], sprint: false };

const flat = ([x, , z]) => [x, z];
const onLine = ({ scored, velocity }) => !scored && Math.hypot(...velocity) < LINE_SPEED;
const between = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function createPlayer(team, role, traits) {
  return {
    ...(role ? traits : EVEN),
    team, role, keeper: role === 0, position: [0, 0], velocity: [0, 0], yaw: 0, phase: role * 1.3 + team, pace: 1,
    charge: 0, charging: false, kick: 0, kickPower: 0, cooldown: 0, celebrate: 0, stun: 0, tackle: 0, tackled: false,
    recover: 0, safe: 0, dive: 0, diveSide: 1, hold: 0, queued: 0,
  };
}

export function createMatch({
  random = Math.random, human = true, level = 'normal', mates = 'normal', half = HALF_TIME, traits = [EVEN, EVEN],
} = {}) {
  const levels = [LEVELS[mates], LEVELS[level]];
  const players = [0, 1].flatMap((team) => START.map((_, role) => createPlayer(team, role, traits[team])));
  const match = {
    ball: createBall(), players, levels, human, owner: null, passTarget: null, lastTouch: null, active: players[4],
    direction: [1, -1], score: [0, 0], half: 1, clock: half, phase: 'kickoff', wait: WAIT.kickoff, free: 0, shot: null,
    time: 0, events: [], passed: { time: -9, heading: 0 }, switched: -9,
    stats: { shots: [0, 0], saves: [0, 0], passes: [0, 0], completed: [0, 0], tackles: [0, 0], possession: [0, 0] },
  };
  const brains = createBrains(match, random);
  const emit = (event) => match.events.push(event);
  const goalOf = (team) => match.direction[team] * PITCH.length;

  players.forEach((player) => { player.pace = levels[player.team].pace * player.speed; });

  function kickOff(team) {
    match.ball = createBall();
    Object.assign(match, { owner: null, passTarget: null, lastTouch: null, shot: null, phase: 'kickoff', wait: WAIT.kickoff });
    players.forEach((player) => {
      const side = match.direction[player.team];
      const spot = player.team === team && player.role === 4 ? KICKER : START[player.role];

      Object.assign(player, {
        position: [spot[0] * side, spot[1] * side], velocity: [0, 0], yaw: (side * Math.PI) / 2, charge: 0, charging: false,
        cooldown: 0, celebrate: 0, stun: 0, tackle: 0, recover: 0, safe: 0, dive: 0, hold: 0, queued: 0, kick: 0,
      });
    });
    match.active = players[4];
    match.kicker = players[team * 5 + 4];
    brains.reset();
    emit({ type: 'kickoff', team });
  }

  function take(player) {
    const { ball } = match;

    if (match.passTarget && player.team === match.passTarget.team) match.stats.completed[player.team] += 1;
    Object.assign(match, { owner: player, lastTouch: player, passTarget: null, shot: null });
    player.safe = Math.max(player.safe, 0.45 * player.control);
    if (player.keeper) player.hold = 1 + random() * 0.4;
    else if (player.team === 0) match.active = player;
    emit({ type: 'touch', player, speed: Math.hypot(...ball.velocity), point: [...ball.position], normal: null });
  }

  function release(player, direction, speed, lift, power) {
    const { ball } = match;

    if (player.keeper) ball.position[1] = 0.6;
    ball.velocity[0] = direction[0] * speed;
    ball.velocity[1] = lift;
    ball.velocity[2] = direction[1] * speed;
    match.owner = null;
    match.lastTouch = player;
    Object.assign(player, { cooldown: KICK_COOLDOWN, kick: 1, kickPower: power, charge: 0, charging: false, queued: 0 });
    emit({ type: 'kick', player, speed, power, point: [...ball.position], normal: null });
  }

  const aim = (player, move) => (Math.hypot(...move) > 0.3 ? Math.atan2(move[0], move[1]) : player.yaw);

  function mateToward(player, heading) {
    let best = null;
    let low = 1.7;

    players.forEach((mate) => {
      if (mate.team !== player.team || mate === player) return;

      const away = [mate.position[0] - player.position[0], mate.position[1] - player.position[1]];
      const angle = Math.abs(angleTo(Math.atan2(...away), heading));

      if (angle > 0.95) return;

      const blocked = Math.max(0, 1 - laneTo(match, player, mate.position)) * 0.35;
      const cost = angle * 1.6 + Math.abs(Math.hypot(...away) - 9) * 0.03 + blocked + (mate.keeper ? 0.7 : 0);

      if (cost < low) [best, low] = [mate, cost];
    });

    return best;
  }

  function pass(player, { move, passTo = null }) {
    const heading = aim(player, move);
    const mate = passTo ?? mateToward(player, heading);
    const from = flat(match.ball.position);

    match.stats.passes[player.team] += 1;
    match.passed = { time: match.time, heading: Math.hypot(...move) > 0.3 ? heading : null };

    if (!mate) {
      release(player, [Math.sin(heading), Math.cos(heading)], 14.5, 0.6, 0.35);
      match.passTarget = null;
      return;
    }

    let spot = mate.position;
    let speed = 12;

    for (let i = 0; i < 3; i += 1) {
      const distance = between(from, spot);

      speed = clamp(rollSpeed(distance, 9), 11, 25);

      const time = distance / ((speed + 9) / 2);
      const ahead = [0, 1].map((axis) => mate.position[axis] + mate.velocity[axis] * time * 0.85);

      if (wallAt(...ahead).distance > -0.9) break;
      spot = ahead;
    }

    const wild = player.team === 0 && match.human ? 0 : ((random() - 0.5) * 0.09 * levels[player.team].wild) / player.control;
    const angle = Math.atan2(spot[0] - from[0], spot[1] - from[1]) + wild;

    release(player, [Math.sin(angle), Math.cos(angle)], speed, player.keeper ? 1.6 : 0.6, 0.35);
    match.passTarget = mate;
    if (player.team === 0 && !mate.keeper) match.active = mate;
  }

  function shoot(player, { move, aimAt = null }) {
    const { ball } = match;
    const { charge } = player;
    const heading = aim(player, move);
    const speed = (SHOT.slow + (SHOT.fast - SHOT.slow) * charge) * (1 + (player.shot - 1) * 0.5);
    const forced = Math.max(0, charge - SHOT.safe) / (1 - SHOT.safe);
    const wild = (aimAt === null ? 1 : 1 + levels[player.team].wild * 2.2) / player.shot;
    const across = (random() - 0.5) * (0.5 + forced * 0.9) * wild;
    const target = [goalOf(player.team), (aimAt ?? clamp(move[1] * 2, -1, 1) * SHOT.aim) + across];
    const toGoal = [target[0] - ball.position[0], target[1] - ball.position[2]];
    const aimed = aimAt !== null || Math.abs(angleTo(Math.atan2(...toGoal), heading)) < SHOT.cone;
    const direction = aimed ? Math.atan2(...toGoal) : heading;
    const time = (aimed ? Math.hypot(...toGoal) : 14) / speed;
    const height = 0.35 + charge ** 2 * 1.85 + (random() - 0.5) * (0.3 + forced * 0.9) * Math.min(wild, 2);
    const lift = clamp((height - ball.position[1]) / time + (GRAVITY * time) / 2, 0, 11);

    release(player, [Math.sin(direction), Math.cos(direction)], speed, lift, 0.5 + charge * 0.5);
    match.passTarget = null;
    if (aimed) {
      match.shot = { team: player.team, time: match.time };
      match.stats.shots[player.team] += 1;
    }
  }

  function carry(player, delta) {
    const { ball } = match;
    const facing = [Math.sin(player.yaw), Math.cos(player.yaw)];

    if (player.keeper) {
      ball.position = [player.position[0] + facing[0] * 0.5, 1.3, player.position[1] + facing[1] * 0.5];
      ball.velocity = [player.velocity[0], 0, player.velocity[1]];
      return;
    }

    const ratio = Math.min(1, Math.hypot(...player.velocity) / PLAYER.sprint);
    const ahead = 0.6 + ratio * 0.3 + Math.max(0, Math.sin(player.phase)) * 0.28 * ratio;
    const blend = Math.min(1, delta * 26);

    [0, 2].forEach((axis, i) => {
      const gap = player.position[i] + facing[i] * ahead - ball.position[axis];

      ball.velocity[axis] += (player.velocity[i] + clamp(gap * 12, -12, 12) - ball.velocity[axis]) * blend;
    });
  }

  function act(player, input, delta) {
    if (match.owner !== player) {
      if (input.tackle && !player.tackle && !player.recover && !player.stun && !player.cooldown) {
        const toBall = [match.ball.position[0] - player.position[0], match.ball.position[2] - player.position[1]];

        if (Math.hypot(...toBall) < 3.2) player.yaw = Math.atan2(...toBall);
        Object.assign(player, { tackle: LUNGE.time, tackled: false });
        emit({ type: 'lunge', player });
      }

      if (input.dive && !player.dive && !player.recover) Object.assign(player, { dive: DIVE.time, diveSide: input.dive });
      if (input.shootPressed) player.charging = true;
      if (player.charging && input.shoot) player.charge = Math.min(1, player.charge + delta / CHARGE_TIME);
      if (!input.shoot) Object.assign(player, { charge: 0, charging: false });
      if (input.queue) player.queued = 0.7;
      player.queued = Math.max(0, player.queued - delta);
      return;
    }

    if (input.shootPressed) player.charging = true;
    if (player.charging && input.shoot) player.charge = Math.min(1, player.charge + delta / CHARGE_TIME);
    player.hold = Math.max(0, player.hold - delta);

    if (player.charging && !input.shoot) shoot(player, input);
    else if (input.pass || input.passTo || player.queued > 0) pass(player, input);
    else carry(player, delta);
  }

  function keeperReach(player) {
    const { ball } = match;
    const [x, y, z] = ball.position;
    const { reach } = levels[player.team].keeper;
    const near = [Math.abs(player.position[0] + goalOf(player.team)), Math.abs(player.position[1])];

    if (near[0] > KEEPER_AREA[0] || near[1] > KEEPER_AREA[1] || y > 2.5) return false;

    const span = player.dive > 0 ? 1.5 : 0;
    const across = z - player.position[1];
    const inside = clamp(across * player.diveSide, 0, span) * player.diveSide;

    return Math.hypot(x - player.position[0], across - inside) < 0.82 + reach;
  }

  function save(player) {
    const { ball } = match;
    const speed = Math.hypot(...ball.velocity);
    const shot = match.shot && match.shot.team !== player.team;

    if (shot) {
      match.stats.saves[player.team] += 1;
      emit({ type: 'save', player, speed, point: [...ball.position], normal: null });
    }

    if (speed < 17 || random() < 0.35) {
      take(player);
      return;
    }

    const out = match.direction[player.team];
    const side = Math.sign(ball.position[2] - player.position[1]) || 1;

    ball.velocity = [out * speed * (0.12 + random() * 0.2), 2 + random() * 3.5, side * speed * (0.25 + random() * 0.2)];
    Object.assign(match, { lastTouch: player, passTarget: null, shot: null });
    player.cooldown = 0.3;
  }

  function contest() {
    const { ball } = match;
    const at = flat(ball.position);
    let best = null;
    let nearest = PLAYER.reach;

    for (const player of players) {
      if (player.cooldown || player.stun) continue;

      if (player.keeper && keeperReach(player)) {
        save(player);
        return;
      }

      const gap = between(player.position, at);

      if (ball.position[1] > PLAYER.touchHeight || gap > nearest) continue;

      const speed = Math.hypot(ball.velocity[0] - player.velocity[0], ball.velocity[2] - player.velocity[1]);

      if (speed < TRAP_SPEED * player.control || player === match.passTarget) {
        [best, nearest] = [player, gap];
      } else if (gap < PLAYER.radius + BALL_RADIUS * 0.7) {
        const normal = [(at[0] - player.position[0]) / (gap || 1), (at[1] - player.position[1]) / (gap || 1)];

        ball.velocity = [
          normal[0] * speed * 0.3 + (random() - 0.5) * 5, 1 + random() * 3, normal[1] * speed * 0.3 + (random() - 0.5) * 5,
        ];
        Object.assign(match, { lastTouch: player, passTarget: null, shot: null });
        player.cooldown = 0.25;
        emit({ type: 'block', player, speed, point: [...ball.position], normal: null });
        return;
      }
    }

    if (best) take(best);
  }

  function tackles() {
    const { owner, ball } = match;

    if (!owner || owner.keeper || owner.safe) return;

    const thief = players.find((player) => (
      player.team !== owner.team && player.tackle > 0 && !player.tackled
      && between(player.position, flat(ball.position)) < 1
    ));

    if (!thief) return;

    const edge = owner.strength - thief.strength;

    if (edge > 0 && random() < edge * RESIST.chance) {
      Object.assign(thief, { tackled: true, tackle: 0, stun: RESIST.stun });
      emit({ type: 'resist', player: owner, speed: 5, point: [...ball.position], normal: null });
      return;
    }

    Object.assign(owner, { stun: 0.45, charge: 0, charging: false, cooldown: 0.5 });
    Object.assign(thief, { tackled: true, safe: 0.5 });
    match.stats.tackles[thief.team] += 1;
    emit({ type: 'steal', player: thief, speed: 8, point: [...ball.position], normal: null });

    if (random() < 0.7) {
      thief.tackle = 0;
      take(thief);
      return;
    }

    const angle = thief.yaw + (random() - 0.5) * 1.4;

    ball.velocity = [Math.sin(angle) * 9, 1.5, Math.cos(angle) * 9];
    Object.assign(match, { owner: null, lastTouch: thief, passTarget: null });
  }

  function scored({ side, point }) {
    const team = match.direction[0] === side ? 0 : 1;
    const scorer = match.lastTouch;

    match.score[team] += 1;
    Object.assign(match, { owner: null, passTarget: null, shot: null, phase: 'goal', wait: WAIT.goal, conceded: 1 - team });
    players.forEach((player) => {
      if (player.team === team) player.celebrate = WAIT.goal;
    });
    emit({ type: 'goal', team, side, point, scorer, own: Boolean(scorer) && scorer.team !== team });
  }

  function switchPlayer() {
    const at = flat(match.ball.position);
    const home = -goalOf(0);
    const [next] = players
      .filter(({ team, keeper }) => team === 0 && !keeper)
      .filter((player) => player !== match.active)
      .map((player) => {
        const behind = Math.abs(player.position[0] - home) > Math.abs(at[0] - home) ? 2.5 : 0;

        return [player, between(player.position, at) + behind];
      })
      .sort((a, b) => a[1] - b[1])[0];

    match.active = next;
    match.switched = match.time;
    emit({ type: 'switch', player: next });
  }

  function humanInput(input) {
    const { active, passTarget, owner } = match;

    if (owner === active) return input;

    if (passTarget === active) {
      const turned = Math.hypot(...input.move) > 0.3
        && (match.time - match.passed.time > 0.7 || match.passed.heading === null
          || Math.abs(angleTo(aim(active, input.move), match.passed.heading)) > 0.4);
      const guide = turned ? input : { ...brains.chase(active), shoot: input.shoot, shootPressed: input.shootPressed };

      return { ...guide, pass: false, queue: input.pass };
    }

    if (input.pass) switchPlayer();

    const idle = Math.hypot(...input.move) < 0.1;
    const at = match.ball.position;

    return {
      move: input.move, sprint: input.sprint, tackle: input.shootPressed,
      face: idle ? Math.atan2(at[0] - active.position[0], at[2] - active.position[1]) : null,
    };
  }

  function finishHalf() {
    const last = match.half === 2;

    Object.assign(match, { phase: last ? 'end' : 'half', wait: WAIT.half, owner: null, passTarget: null, shot: null });
    if (last && match.score[0] !== match.score[1]) {
      const winner = match.score[0] > match.score[1] ? 0 : 1;

      players.forEach((player) => { if (player.team === winner) player.celebrate = 600; });
    }

    emit({ type: match.phase });
  }

  function advance(delta) {
    if (match.phase === 'play') {
      match.clock = Math.max(0, match.clock - delta);
      match.free = Math.max(0, match.free - delta);
      if (match.owner) match.stats.possession[match.owner.team] += delta;

      const flying = match.shot && match.time - match.shot.time < 1.3 && !match.owner;

      if (match.clock <= 0 && !flying) finishHalf();
      return;
    }

    if (match.phase === 'end') return;

    match.wait -= delta;
    if (match.wait > 0) return;

    if (match.phase === 'kickoff') {
      Object.assign(match, { phase: 'play', free: FREE_KICK });
      take(match.kicker);
      emit({ type: 'play' });
    } else if (match.phase === 'half') {
      match.direction = match.direction.map((side) => -side);
      Object.assign(match, { half: 2, clock: half });
      kickOff(1);
    } else if (match.clock <= 0) {
      finishHalf();
    } else {
      kickOff(match.conceded);
    }
  }

  function step(delta, inputs) {
    const playing = match.phase === 'play';

    match.time += delta;
    players.forEach((player) => stepPlayer(player, inputs.get(player) ?? STILL, delta, match.owner === player));
    separate(players);

    if (playing) {
      players.forEach((player) => act(player, inputs.get(player) ?? STILL, delta));

      const { owner, ball } = match;

      if (owner && !owner.keeper && between(owner.position, flat(ball.position)) > PLAYER.reach * 1.9) match.owner = null;
      tackles();
      if (!match.owner && (!ball.inGoal || onLine(ball))) contest();
    }

    if (!match.owner?.keeper) {
      stepBall(match.ball, delta, (event) => {
        if (event.type !== 'goal') emit(event);
        else if (match.phase === 'play') scored(event);
      });
    }

    advance(delta);
  }

  match.update = (delta, input = null) => {
    const steps = Math.max(1, Math.ceil(delta / MAX_STEP));
    const inputs = brains.think(delta);

    if (match.human && input && match.phase === 'play') {
      const { active } = match;
      const ready = humanInput(input);

      if (match.active === active) inputs.set(active, ready);
    }

    for (let i = 0; i < steps; i += 1) {
      step(delta / steps, inputs);
      if (!i) {
        inputs.forEach((value, player) => {
          inputs.set(player, { ...value, pass: false, passTo: null, shootPressed: false, tackle: false, dive: 0, queue: false });
        });
      }
    }

    return match.events.splice(0);
  };

  kickOff(0);

  return match;
}
