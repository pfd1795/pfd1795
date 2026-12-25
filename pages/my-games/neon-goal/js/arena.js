import { BALL_RADIUS, PITCH } from './fisica.js';
import { KIND, build, cylinder, move, paint, patch, rotate, rotateX, rounded, sphere, taper } from './formas.js';

const { length: L, width: W, corner: R, goalWidth, goalHeight, goalDepth, post, wall } = PITCH;
const BOARD = { height: 0.95, repeats: 5 };
const PINK = [1, 0.06, 0.32];
const CYAN = [0.02, 0.75, 1];
const VIOLET = [0.45, 0.12, 1];
const STAND = [0.028, 0.024, 0.06];

const sideColor = (x) => (x < 0 ? PINK : CYAN);

function perimeter() {
  const points = [];
  const line = (from, to, normal) => {
    const size = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const cuts = new Set([0, 1]);

    if (normal[0]) [-goalWidth, goalWidth].forEach((z) => cuts.add((z - from[1]) / (to[1] - from[1])));
    for (let i = 1; i < Math.ceil(size); i += 1) cuts.add(i / Math.ceil(size));
    [...cuts].sort((a, b) => a - b).forEach((part) => {
      points.push({ x: from[0] + (to[0] - from[0]) * part, z: from[1] + (to[1] - from[1]) * part, normal });
    });
  };
  const arc = (x, z, start) => {
    for (let i = 1; i < 14; i += 1) {
      const angle = start + (i / 14) * (Math.PI / 2);
      const normal = [Math.cos(angle), Math.sin(angle)];

      points.push({ x: x + normal[0] * R, z: z + normal[1] * R, normal });
    }
  };

  line([-(L - R), -W], [L - R, -W], [0, -1]);
  arc(L - R, -(W - R), -Math.PI / 2);
  line([L, -(W - R)], [L, W - R], [1, 0]);
  arc(L - R, W - R, 0);
  line([L - R, W], [-(L - R), W], [0, 1]);
  arc(-(L - R), W - R, Math.PI / 2);
  line([-L, W - R], [-L, -(W - R)], [-1, 0]);
  arc(-(L - R), -(W - R), Math.PI);
  points.push({ ...points[0] });

  let along = 0;

  return points.map((point, i) => {
    if (i) along += Math.hypot(point.x - points[i - 1].x, point.z - points[i - 1].z);

    return { ...point, along };
  });
}

function strip(from, to, low, high, out = 0) {
  const place = ({ x, z, normal }, y) => [x + normal[0] * out, y, z + normal[1] * out];

  return {
    positions: [...place(from, low), ...place(to, low), ...place(from, high), ...place(to, high)],
    normals: [from, to, from, to].flatMap(({ normal }) => [-normal[0], 0, -normal[1]]),
    indices: [0, 1, 2, 1, 3, 2],
  };
}

function walls() {
  const points = perimeter();
  const { along: around } = points.at(-1);
  const solid = [];
  const glass = [];

  for (let i = 1; i < points.length; i += 1) {
    const [from, to] = [points[i - 1], points[i]];
    const middle = [(from.x + to.x) / 2, (from.z + to.z) / 2];
    const mouth = Math.abs(middle[0]) > L - 0.01 && Math.abs(middle[1]) < goalWidth;
    const near = middle[1] > W - R;
    const color = sideColor(middle[0]);
    const low = mouth ? goalHeight + post : 0;

    glass.push(paint(strip(from, to, Math.max(low, near ? 0.1 : BOARD.height), wall), KIND.glass, color, 1));
    glass.push(paint(strip(from, to, wall, wall + 0.05), KIND.plain, color, 1.1));

    if (mouth) continue;

    if (near) {
      solid.push(paint(strip(from, to, 0, 0.1), KIND.plain, color, 1.3));
      continue;
    }

    const u = [from, to].map(({ along }) => (along / around) * BOARD.repeats);

    solid.push({
      ...strip(from, to, 0.06, BOARD.height),
      kind: KIND.board,
      colors: [u[0], 0, middle[0], 1, u[1], 0, middle[0], 1, u[0], 1, middle[0], 1, u[1], 1, middle[0], 1],
    });
    solid.push(paint(strip(from, to, BOARD.height, BOARD.height + 0.06, -0.02), KIND.plain, color, 2));
    solid.push(paint(strip(from, to, 0, 0.06, -0.01), KIND.plain, color, 1.4));
  }

  return { solid, glass };
}

function goal(side) {
  const color = sideColor(side);
  const x = side * L;
  const bar = (shape) => paint(shape, KIND.plain, color, 2.4);
  const thin = (shape) => paint(shape, KIND.plain, color, 0.7);
  const back = x + side * goalDepth;
  const depth = [side * goalDepth, 0, 0];
  const tall = [0, goalHeight, 0];
  const wide = [0, 0, goalWidth * 2];
  const along = (size, radius) => rotate(cylinder(radius, radius, size, 8), rotateX(Math.PI / 2));

  return {
    posts: [
      ...[-1, 1].map((end) => bar(move(cylinder(post, post, goalHeight + post, 12), [x, 0, end * goalWidth]))),
      bar(move(along(goalWidth * 2, post), [x, goalHeight, -goalWidth])),
      ...[-1, 1].map((end) => thin(move(cylinder(0.04, 0.04, goalHeight, 6), [back, 0, end * goalWidth]))),
      thin(move(along(goalWidth * 2, 0.04), [back, goalHeight, -goalWidth])),
      thin(move(along(goalWidth * 2, 0.04), [back, 0.04, -goalWidth])),
    ],
    net: [
      patch([back, 0, -goalWidth], wide, tall, 14, 8),
      patch([x, 0, -goalWidth], depth, tall, 6, 8),
      patch([x, 0, goalWidth], depth, tall, 6, 8),
      patch([x, goalHeight, -goalWidth], wide, depth, 14, 6),
    ].map((shape) => paint(shape, KIND.net, color.map((value) => 0.35 + value * 0.65), 1)),
  };
}

function box(size, center) {
  return move(rounded(...size, 0.02, 1), center);
}

const ROWS = { far: 9, end: 7, rise: 0.66, depth: 1.15 };

function stands() {
  const shapes = [];
  const seats = [];
  const seat = (x, y, z, yaw) => seats.push({ x: x + (Math.random() - 0.5) * 0.2, y, z, yaw });

  for (let row = 0; row < ROWS.far; row += 1) {
    const y = 1 + row * ROWS.rise;
    const z = -(W + 1.6 + row * ROWS.depth);
    const width = (L + 4) * 2;

    shapes.push(paint(box([width, y, ROWS.depth], [0, y / 2, z - ROWS.depth / 2]), KIND.plain, STAND));
    shapes.push(paint(box([width, 0.05, 0.05], [0, y, z + 0.02]), KIND.plain, row % 2 ? VIOLET : [0.2, 0.05, 0.5], 0.55));
    for (let x = -L - 3.4; x < L + 3.5; x += 0.8) {
      if (Math.abs(Math.abs(x) - 8) > 0.6 && Math.random() < 0.86) seat(x, y, z - ROWS.depth * 0.55, 0);
    }
  }

  [-1, 1].forEach((side) => {
    for (let row = 0; row < ROWS.end; row += 1) {
      const y = 1 + row * ROWS.rise;
      const x = side * (L + 2.6 + row * ROWS.depth);
      const depth = W * 2 - 3;

      shapes.push(paint(box([ROWS.depth, y, depth], [x + (side * ROWS.depth) / 2, y / 2, -1.5]), KIND.plain, STAND));
      shapes.push(paint(box([0.05, 0.05, depth], [x - side * 0.02, y, -1.5]), KIND.plain, sideColor(side), 0.4));
      for (let z = -W; z < W - 3; z += 0.8) {
        if (Math.random() < 0.82) seat(x + side * ROWS.depth * 0.55, y, z, (-side * Math.PI) / 2);
      }
    }
  });

  return { shapes, seats };
}

function towers() {
  return [-1, 1].flatMap((side) => {
    const [x, z] = [side * (L + 6), -(W + 9)];

    return [
      paint(move(cylinder(0.35, 0.22, 15, 8), [x, 0, z]), KIND.plain, [0.05, 0.05, 0.08]),
      paint(box([4.6, 2.6, 0.4], [x, 15.6, z]), KIND.plain, [0.05, 0.05, 0.08]),
      ...[-1.5, -0.5, 0.5, 1.5].flatMap((across) => [-0.6, 0.6].map((up) => (
        paint(box([0.8, 0.9, 0.12], [x + across * 1.08, 15.6 + up, z + 0.24]), KIND.plain, [0.8, 0.9, 1], 3)
      ))),
    ];
  });
}

export function createBoardText() {
  const canvas = document.createElement('canvas');

  canvas.width = 2048;
  canvas.height = 80;

  const context = canvas.getContext('2d');

  context.fillStyle = '#fff';
  context.font = '700 62px "Courier New", ui-monospace, monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  ['NEON GOAL', '/////', 'VOLTIO COLA', '<<<>>>', 'NOCTURNA FM', '/////'].forEach((text, i) => {
    context.fillText(text, [200, 490, 830, 1180, 1530, 1870][i], 43);
  });

  return canvas;
}

export function createArena() {
  const { solid, glass } = walls();
  const goals = [goal(-1), goal(1)];
  const { shapes, seats } = stands();
  const floor = paint(patch([-60, 0, 60], [120, 0, 0], [0, 0, -100]), KIND.floor);

  return {
    solid: build([floor, ...solid, ...goals.flatMap(({ posts }) => posts)]),
    stands: build([...shapes, ...towers()]),
    posts: build(goals.flatMap(({ posts }) => posts)),
    glass: build([...glass, ...goals.flatMap(({ net }) => net)]),
    ball: build([paint(sphere(BALL_RADIUS, 16, 24), KIND.ball)]),
    fan: build([
      paint(move(taper(rounded(0.46, 0.62, 0.3, 0.12, 1), 0.8, 1), [0, 0.42, 0]), KIND.primary),
      paint(move(sphere(0.15, 5, 7), [0, 0.88, 0]), KIND.secondary),
      paint(move(rounded(0.2, 0.05, 0.1, 0.02, 1), [0, 0.9, 0.1]), KIND.glow, [1, 1, 1], 0.9),
    ]),
    wand: build([paint(move(cylinder(0.035, 0.035, 0.5, 5), [0.28, 0.75, 0.1]), KIND.glow, [1, 1, 1], 2)]),
    seats,
  };
}
