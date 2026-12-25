import { PITCH, PLAYER, clamp, stepBall, wallAt } from './fisica.js';

const PATH = { steps: 54, delta: 1 / 30 };
const BASE = [[-19.5, 0], [-8.5, 0], [0, -7], [0, 7], [8, 0]];
const HEADINGS = 14;
const STILL = { move: [0, 0], sprint: false };

const between = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const facing = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const toward = (from, to, amount) => {
  const size = between(from, to) || 1;

  return [from[0] + ((to[0] - from[0]) / size) * amount, from[1] + ((to[1] - from[1]) / size) * amount];
};

function gapToLine(point, from, to) {
  const along = [to[0] - from[0], to[1] - from[1]];
  const size = along[0] ** 2 + along[1] ** 2 || 1;
  const part = clamp(((point[0] - from[0]) * along[0] + (point[1] - from[1]) * along[1]) / size, 0, 1);

  return between(point, [from[0] + along[0] * part, from[1] + along[1] * part]);
}

export function laneTo(match, player, spot, keepers = false) {
  return match.players.reduce((least, other) => {
    if (other.team === player.team || (other.keeper && !keepers)) return least;

    return Math.min(least, gapToLine(other.position, player.position, spot));
  }, 9);
}

function inside(spot, margin) {
  const { distance, normal } = wallAt(...spot);
  const depth = distance + margin;

  return depth > 0 ? [spot[0] - normal[0] * depth, spot[1] - normal[1] * depth] : spot;
}

export function createBrains(match, random) {
  const minds = new Map(match.players.map((player) => [player, {}]));
  let path = [];
  let chasers = [null, null];
  let marks = new Map();

  const field = (team) => match.players.filter((player) => player.team === team && !player.keeper);
  const goalOf = (team) => [match.direction[team] * PITCH.length, 0];
  const homeOf = (team) => [-match.direction[team] * PITCH.length, 0];
  const ballAt = () => [match.ball.position[0], match.ball.position[2]];
  const nearest = (spot, list) => list.reduce((least, { position }) => Math.min(least, between(position, spot)), 99);

  function reset() {
    minds.forEach((_, player) => minds.set(player, { timer: 0.2 + random() * 0.3, look: 0 }));
  }

  function predict() {
    const { position, velocity, inGoal } = match.ball;
    const ball = { position: [...position], velocity: [...velocity], inGoal, scored: true };

    path = [[...ball.position]];
    if (match.owner) return;

    for (let i = 0; i < PATH.steps; i += 1) {
      stepBall(ball, PATH.delta / 2);
      stepBall(ball, PATH.delta / 2);
      path.push([...ball.position]);
    }
  }

  function meeting(player) {
    const speed = PLAYER.sprint * player.pace * 0.94;
    const late = player.stun + player.recover * 0.6 + player.cooldown * 0.5;

    for (let i = 0; i < path.length; i += 1) {
      const [x, y, z] = path[i];
      const time = i * PATH.delta;

      if (y < PLAYER.touchHeight && Math.max(0, between(player.position, [x, z]) - 0.6) / speed + late <= time) {
        return { time, spot: [x, z] };
      }
    }

    const [x, , z] = path.at(-1);

    return { time: (path.length - 1) * PATH.delta + between(player.position, [x, z]) / speed, spot: [x, z] };
  }

  function seek(player, spot, { sprint = null, face = null } = {}) {
    const goal = inside(spot, 0.7);
    const gap = between(player.position, goal);

    if (gap < 0.2) return { ...STILL, face };

    const size = Math.min(1, gap / 1.1);

    return {
      move: [((goal[0] - player.position[0]) / gap) * size, ((goal[1] - player.position[1]) / gap) * size],
      sprint: sprint ?? gap > 3.5, face: gap < 2.5 ? face : null,
    };
  }

  function chase(player) {
    const { spot } = meeting(player);
    const gap = between(player.position, spot);
    const input = seek(player, spot, { sprint: true, face: facing(player.position, ballAt()) });

    return gap > 0.35 && gap < 1.4 ? { ...input, move: input.move.map((value) => value / Math.hypot(...input.move)) } : input;
  }

  function post(player, attacking) {
    const side = match.direction[player.team];
    const [x, z] = ballAt();
    const base = BASE[player.role];
    const forward = clamp(base[0] * 0.8 + x * side * 0.6 + (attacking ? 2.5 : -3), -17, 16.5);

    return [forward * side, clamp(base[1] * side * (attacking ? 1 : 0.7) + z * 0.28, -10.5, 10.5)];
  }

  function dribble(player) {
    const goal = goalOf(player.team);
    const rivals = field(1 - player.team);
    const mind = minds.get(player);
    let best = -99;
    let heading = player.yaw;

    for (let i = 0; i < HEADINGS; i += 1) {
      const angle = (i / HEADINGS) * Math.PI * 2;
      const way = [Math.sin(angle), Math.cos(angle)];
      const spot = [player.position[0] + way[0] * 3, player.position[1] + way[1] * 3];
      const progress = (between(player.position, goal) - between(spot, goal)) / 3;
      const threat = rivals.reduce((sum, rival) => (
        sum + Math.max(0, 3 - gapToLine(rival.position, player.position, spot)) ** 2 * 0.16
      ), 0);
      const wall = Math.max(0, wallAt(...spot).distance + 1.6) * 0.7;
      const keep = Math.cos(angle - (mind.heading ?? angle)) * 0.25;
      const score = progress - threat - wall + keep;

      if (score > best) [best, heading] = [score, angle];
    }

    mind.heading = heading;

    return heading;
  }

  function bestPass(player, desperate = false) {
    const goal = goalOf(player.team);
    const rivals = field(1 - player.team);
    let best = null;
    let high = desperate ? -9 : 0;

    field(player.team).forEach((mate) => {
      const distance = between(player.position, mate.position);

      if (mate === player || distance < 3) return;

      const lane = laneTo(match, player, mate.position);
      const space = nearest(mate.position, rivals);
      const progress = between(player.position, goal) - between(mate.position, goal);
      const score = (lane < 1.25 ? -1.2 : 0) + Math.min(lane, 2.5) * 0.18 + Math.min(space, 5) * 0.13
        + progress * 0.045 - Math.max(0, distance - 15) * 0.06;

      if (score > high) [best, high] = [mate, score];
    });

    return { mate: best, score: high };
  }

  function shotPlan(player) {
    const goal = goalOf(player.team);
    const distance = between(player.position, goal);
    const ahead = Math.abs(goal[0] - player.position[0]);

    if (distance > 14 || ahead < 0.5) return null;

    const width = ahead / distance;
    const options = [-1.55, -0.8, 0.8, 1.55].map((z) => {
      const lane = laneTo(match, player, [goal[0], z], true);

      return { z, lane: lane + random() * 0.3 };
    }).sort((a, b) => b.lane - a.lane);
    const [{ z, lane }] = options;
    const value = (1 - distance / 19) * (0.35 + width * 0.65) * (lane > 0.55 ? 1 : 0.45);

    return { z, value, charge: clamp(0.25 + distance / 28 + (random() - 0.4) * 0.3, 0.15, 0.92) };
  }

  function withBall(player, delta) {
    const mind = minds.get(player);
    const level = match.levels[player.team];
    const goal = goalOf(player.team);

    if (mind.shot) {
      mind.shot.hold -= delta;

      const input = { ...seek(player, [goal[0], mind.shot.z]), sprint: false, aimAt: mind.shot.z };

      if (mind.shot.hold > 0) {
        const first = !mind.shot.begun;

        mind.shot.begun = true;

        return { ...input, shoot: true, shootPressed: first };
      }

      mind.shot = null;

      return { ...input, shoot: false, shootPressed: true };
    }

    mind.timer -= delta;

    if (mind.timer <= 0) {
      mind.timer = level.react * (0.7 + random() * 0.6);

      const pressure = nearest(player.position, field(1 - player.team));
      const plan = shotPlan(player);

      if (plan && plan.value > 0.44 + random() * 0.28) {
        mind.shot = { hold: plan.charge * 0.75, z: plan.z };

        return { ...seek(player, goal), sprint: false };
      }

      const { mate, score } = bestPass(player);
      const wish = pressure < 2 ? 0.8 : pressure < 3.5 ? 0.4 : 0.12;

      if (mate && random() < wish * clamp(score * 1.4, 0.2, 1.3)) {
        return { move: [0, 0], sprint: false, passTo: mate };
      }

      mind.way = dribble(player);
      mind.sprint = pressure > 2.4 || random() < 0.4;
    }

    const way = mind.way ?? facing(player.position, goal);

    return { move: [Math.sin(way), Math.cos(way)], sprint: Boolean(mind.sprint) };
  }

  function support(player, delta) {
    const mind = minds.get(player);
    const base = post(player, true);

    mind.look -= delta;

    if (mind.look <= 0 || !mind.spot) {
      const rivals = field(1 - player.team);
      const mates = field(player.team).filter((mate) => mate !== player);
      const from = match.owner ?? player;
      const options = [base, mind.spot ?? base];
      let high = -99;

      mind.look = 0.35 + random() * 0.35;
      for (let i = 0; i < 6; i += 1) options.push([base[0] + (random() - 0.5) * 8, base[1] + (random() - 0.5) * 8]);
      options.forEach((option) => {
        const spot = inside(option, 1.2);
        const score = Math.min(nearest(spot, rivals), 5) * 0.2 + Math.min(laneTo(match, from, spot), 2.2) * 0.35
          + Math.min(nearest(spot, mates), 5) * 0.14 - between(spot, base) * 0.1 - between(spot, player.position) * 0.03;

        if (score > high) {
          high = score;
          mind.spot = spot;
        }
      });
    }

    return seek(player, mind.spot, { face: facing(player.position, ballAt()) });
  }

  function press(player, delta) {
    const mind = minds.get(player);
    const level = match.levels[player.team];
    const { owner } = match;
    const at = ballAt();
    const home = homeOf(player.team);
    const gap = between(player.position, at);
    const lead = Math.min(0.45, gap / 14);
    const coming = [at[0] + owner.velocity[0] * lead, at[1] + owner.velocity[1] * lead];
    const look = facing(player.position, at);

    mind.timer -= delta;

    if (gap < 1.75 && mind.timer <= 0 && !owner.safe) {
      mind.timer = level.react * (0.8 + random() * 0.8);
      if (random() < level.tackle) return { move: [0, 0], sprint: false, face: look, tackle: true };
    }

    return seek(player, toward(coming, home, gap < 2.4 ? 0.75 : 1.3), { sprint: gap > 2.2, face: look });
  }

  function defend(player) {
    const base = post(player, false);
    const rival = marks.get(player);
    const look = facing(player.position, ballAt());

    if (!rival) return seek(player, base, { face: look });

    const spot = toward(toward(rival.position, homeOf(player.team), 1.5), ballAt(), 0.6);

    return seek(player, [spot[0] * 0.7 + base[0] * 0.3, spot[1] * 0.7 + base[1] * 0.3], { face: look });
  }

  function keeper(player, delta) {
    const mind = minds.get(player);
    const { keeper: skill } = match.levels[player.team];
    const home = homeOf(player.team);
    const out = match.direction[player.team];
    const at = ballAt();
    const look = facing(player.position, at);

    if (match.owner === player) {
      if (player.hold > 0) return seek(player, [home[0] + out * 2.6, player.position[1]], { sprint: false, face: (out * Math.PI) / 2 });

      const { mate } = bestPass(player, true);

      return { move: [0, 0], sprint: false, face: (out * Math.PI) / 2, passTo: mate };
    }

    const threat = !match.owner && match.lastTouch !== player && match.ball.velocity[0] * out < -7
      ? path.findIndex(([x]) => (x - player.position[0]) * out <= 0.1) : -1;

    if (threat > 0) {
      const [, height, z] = path[threat];

      mind.seen = (mind.seen ?? 0) + delta;
      if (mind.seen < skill.react) return { ...STILL, face: look };

      if (Math.abs(z) < PITCH.goalWidth + 0.5 && height < PITCH.goalHeight + 0.5) {
        const across = z - player.position[1];
        const time = threat * PATH.delta;

        if (Math.abs(across) > 0.75 && time < 0.5) {
          return { ...STILL, face: (out * Math.PI) / 2, dive: Math.sign(across) };
        }

        return {
          move: [0, clamp(across * 2.2, -1, 1) * Math.min(1, skill.speed)], sprint: skill.speed > 1, face: (out * Math.PI) / 2,
        };
      }
    } else {
      mind.seen = 0;
    }

    if (!match.owner && between(at, home) < 6) {
      const mine = meeting(player);
      const theirs = Math.min(...field(1 - player.team).map((rival) => meeting(rival).time));
      const mates = Math.min(...field(player.team).map((mate) => meeting(mate).time));

      if (mine.time < theirs + 0.1 && mine.time < mates + 0.3 && between(mine.spot, home) < 5.5) {
        return seek(player, mine.spot, { sprint: true });
      }
    }

    const distance = between(at, home);
    const depth = clamp(distance * 0.16, 0.7, 2.6);
    const spot = toward(home, at, depth);

    return seek(player, [home[0] + out * Math.max(0.6, Math.abs(spot[0] - home[0])), clamp(spot[1], -1.9, 1.9)],
      { sprint: false, face: look });
  }

  function plan() {
    marks = new Map();
    chasers = [0, 1].map((team) => {
      const mates = field(team);

      if (match.owner?.team === team) return null;

      const ranked = mates.map((player) => (
        [player, match.owner
          ? between(player.position, toward(ballAt(), homeOf(team), 1)) / player.pace + player.stun * 6 + player.recover * 3
          : meeting(player).time]
      )).sort((a, b) => a[1] - b[1]);

      return ranked[0][0];
    });

    [0, 1].forEach((team) => {
      if (match.owner?.team === team) return;

      const home = homeOf(team);
      const free = field(team).filter((player) => player !== chasers[team] && !(match.human && player === match.active));

      field(1 - team)
        .filter((rival) => rival !== match.owner)
        .sort((a, b) => between(a.position, home) - between(b.position, home))
        .forEach((rival) => {
          if (!free.length) return;

          free.sort((a, b) => between(a.position, rival.position) - between(b.position, rival.position));
          marks.set(free.shift(), rival);
        });
    });
  }

  function handOver() {
    const { active, owner, passTarget } = match;
    const best = chasers[0];

    if (!match.human || owner?.team === 0 || passTarget?.team === 0 || !best || best === active) return;
    if (match.time - match.switched < 1.6 || active.tackle > 0) return;

    const late = owner
      ? between(active.position, ballAt()) - between(best.position, ballAt()) > 7
      : meeting(active).time - meeting(best).time > 0.7;

    if (late) {
      match.active = best;
      match.switched = match.time;
    }
  }

  function playing(player, delta) {
    const { owner, passTarget } = match;

    if (player.keeper) return keeper(player, delta);
    if (owner === player) return withBall(player, delta);
    if (match.free > 0 && owner && owner.team !== player.team) return { ...STILL, face: facing(player.position, ballAt()) };
    if (passTarget === player) return chase(player);
    if (owner?.team === player.team || (passTarget?.team === player.team && chasers[player.team] !== player)) {
      return support(player, delta);
    }
    if (chasers[player.team] !== player) return defend(player);
    if (!owner) return chase(player);

    return owner.keeper ? defend(player) : press(player, delta);
  }

  return {
    reset,
    chase,
    think(delta) {
      const { players, phase, active } = match;

      if (phase === 'goal') {
        const corner = [match.ball.position[0] * 0.72, 8.5];

        return new Map(players.map((player) => [player, player === match.lastTouch && player.celebrate > 0
          ? seek(player, corner) : { ...STILL, face: player.celebrate > 0 ? 0 : player.yaw }]));
      }

      if (phase !== 'play') return new Map(players.map((player) => [player, { ...STILL, face: phase === 'end' ? 0 : null }]));

      predict();
      plan();
      handOver();

      return new Map(players.map((player) => [
        player, match.human && player === active && player === match.active ? STILL : playing(player, delta),
      ]));
    },
  };
}
