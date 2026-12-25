import { multiply } from '../../../../scripts/utils/glb.js';
import { createArena, createBoardText } from './arena.js';
import { createControls } from './controles.js';
import { TEAMS, createAndroid, poseBody } from './cuerpos.js';
import { BALL_RADIUS, PITCH, createMatch } from './fisica.js';
import { rotateY, scaling, translation } from './formas.js';
import { SPRITE, createRenderer } from './motor.js';

const PLAYERS = 10;
const CROWD = 5;
const FIELD = 0.55;
const TRAIL_LIFE = 0.34;
const TIP_TIME = 9;
const WHITE = [0.8, 0.95, 1];
const PINK = [1, 0.06, 0.32];
const CYAN = [0.02, 0.75, 1];
const PALETTES = [
  TEAMS[0], TEAMS[0], TEAMS[0], TEAMS[0], TEAMS[0],
  { primary: [0.05, 0.045, 0.11], secondary: [0.13, 0.1, 0.16], glow: PINK },
  { primary: [0.05, 0.045, 0.11], secondary: [0.13, 0.1, 0.16], glow: CYAN },
];

const $ = (id) => document.getElementById(id);
const canvas = $('juego');
const notice = $('aviso');
const goalText = $('gol');
const tip = $('consejo');
const power = $('potencia');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const controls = createControls();
const match = createMatch();

const view = {
  time: 0, last: 0, fade: 1, focus: [0, 0], shake: 0, net: 0, cheer: 0, tip: TIP_TIME, trail: [], sparks: [],
  hits: Array.from({ length: 4 }, () => ({ point: [0, -50, 0], age: 9 })), spin: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  nextHit: 0,
};
let renderer = null;

const add = (a, b, amount = 1) => a.map((value, i) => value + b[i] * amount);
const sub = (a, b) => a.map((value, i) => value - b[i]);
const scale = (a, amount) => a.map((value) => value * amount);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (a) => scale(a, 1 / (Math.hypot(...a) || 1));
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const motion = () => (reducedMotion.matches ? 0 : 1);

function rotateAround([x, y, z], angle) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const t = 1 - c;

  return [
    t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0,
    t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1,
  ];
}

function addSparks(point, direction, count, color) {
  for (let i = 0; i < count; i += 1) {
    const random = [Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5];

    view.sparks.push({
      position: [...point],
      velocity: scale(normalize(add(direction, random, 2.4)), 2.5 + Math.random() * 6),
      life: 0.35 + Math.random() * 0.3,
      color,
    });
  }
}

const HANDLERS = {
  wall({ point, speed, normal }) {
    if (speed < 3) return;

    view.hits[view.nextHit] = { point: add(point, normal, BALL_RADIUS), age: 0 };
    view.nextHit = (view.nextHit + 1) % view.hits.length;
    addSparks(point, scale(normal, -1), Math.min(12, Math.round(speed / 2)), point[0] < 0 ? PINK : CYAN);
  },
  post({ point, speed, normal }) {
    addSparks(point, scale(normal, -1), 14, WHITE);
    view.shake = Math.max(view.shake, clamp(speed / 30, 0.2, 0.7));
  },
  net({ speed }) {
    view.net = Math.max(view.net, clamp(speed / 14, 0.25, 1));
  },
  kick({ point, power: force }) {
    addSparks(point, [0, 0.4, 0], Math.round(force * 9), WHITE);
    if (force > 0.8) view.shake = Math.max(view.shake, 0.22);
  },
  goal({ point, side }) {
    addSparks(point, [-side, 0.6, 0], 60, side < 0 ? PINK : CYAN);
    view.cheer = 1;
    view.shake = 0.8;
    goalText.textContent = '¡GOL!';
    goalText.classList.toggle('gol--rosa', side < 0);
    goalText.classList.add('visible');
  },
  kickoff() {
    view.fade = 0.55;
    view.trail = [];
    goalText.classList.remove('visible');
    goalText.textContent = '';
  },
  floor() {},
  touch() {},
};

function updateEffects(delta) {
  const { ball } = match;
  const speed = Math.hypot(...ball.velocity);
  const flat = Math.hypot(ball.velocity[0], ball.velocity[2]);

  if (flat > 0.05) {
    const axis = [ball.velocity[2] / flat, 0, -ball.velocity[0] / flat];

    view.spin = multiply(rotateAround(axis, (flat * delta) / BALL_RADIUS), view.spin);
  }

  view.trail.forEach((point) => { point.life -= delta; });
  view.trail = view.trail.filter(({ life }) => life > 0);
  view.trail.push({ position: [...ball.position], life: TRAIL_LIFE, power: clamp((speed - 9) / 16, 0, 1) });

  view.sparks.forEach((spark) => {
    spark.life -= delta;
    spark.velocity[1] -= 13 * delta;
    spark.position = add(spark.position, spark.velocity, delta);
    if (spark.position[1] < 0.03 && spark.velocity[1] < 0) {
      spark.position[1] = 0.03;
      spark.velocity[1] *= -0.4;
    }
  });
  view.sparks = view.sparks.filter(({ life }) => life > 0);
  view.hits.forEach((hit) => { hit.age += delta; });
  view.net *= Math.exp(-3.2 * delta);
  view.cheer = match.restart > 0 ? 1 : view.cheer * Math.exp(-1.6 * delta);
  view.shake *= Math.exp(-6 * delta);
  view.fade = Math.max(0, view.fade - delta * 1.8);

  if (view.tip > 0) {
    view.tip -= delta;
    if (view.tip <= 0) tip.classList.remove('visible');
  }
}

function camera(delta) {
  const { ball, player } = match;
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const blend = 1 - Math.exp(-3.4 * delta);
  const wanted = [
    ball.position[0] * 0.7 + player.position[0] * 0.3 + clamp(ball.velocity[0] * 0.16, -2.5, 2.5),
    ball.position[2] * 0.7 + player.position[1] * 0.3,
  ];
  const reach = clamp(PITCH.length + 2.8 - 13.5 * Math.min(1, aspect / 1.6), 5, 17);

  view.focus[0] += (clamp(wanted[0], -reach, reach) - view.focus[0]) * blend;
  view.focus[1] += (wanted[1] - view.focus[1]) * blend * 0.8;

  const shake = view.shake * 0.16 * motion();
  const [x, z] = view.focus;

  return {
    eye: [x * 0.92 + (Math.random() - 0.5) * shake, 13.2 + (Math.random() - 0.5) * shake, 24.5 + z * 0.22],
    target: [x, 0.4, -0.4 + z * 0.32],
    field: aspect < 1 ? 0.75 : FIELD,
  };
}

function drawBeam(addSprite, eye, from, to, width, color, alpha) {
  const center = scale(add(from, to), 0.5);
  const along = scale(sub(to, from), 0.5);

  addSprite(center, scale(normalize(cross(along, sub(center, eye))), width), along, SPRITE.beam, color, alpha);
}

function drawSprites(addSprite, { eye }) {
  const { player } = match;
  const [x, z] = player.position;
  const { glow } = TEAMS[0];
  const forward = [Math.sin(player.yaw), 0, Math.cos(player.yaw)];
  const side = [forward[2], 0, -forward[0]];

  addSprite([x, 0.03, z], [0, 0, 0.85], [0.85, 0, 0], SPRITE.ring, glow, 1.3);
  addSprite(add([x, 0.03, z], forward, 1.12), scale(forward, 0.17), scale(side, 0.2), SPRITE.arrow, glow, 1.6);

  for (let i = 1; i < view.trail.length; i += 1) {
    const [a, b] = [view.trail[i - 1], view.trail[i]];
    const part = b.life / TRAIL_LIFE;

    if (b.power > 0.02 && Math.hypot(...sub(b.position, a.position)) > 0.01) {
      drawBeam(addSprite, eye, a.position, b.position, BALL_RADIUS * (0.35 + part * 0.6), CYAN, part * part * b.power * 1.1);
    }
  }

  view.sparks.forEach(({ position, velocity, life, color }) => {
    drawBeam(addSprite, eye, position, add(position, velocity, 0.03), 0.035, color, Math.min(1, life * 4) * 2);
  });
}

function draw(delta) {
  const { ball, player } = match;

  renderer.clearInstances();
  renderer.addInstance('ball', multiply(translation(ball.position), view.spin));
  poseBody(player, view.time, (part, matrix) => renderer.addInstance(part, matrix, 0));
  renderer.render({
    camera: camera(delta),
    pitch: PITCH,
    time: view.time * motion(),
    fade: view.fade,
    ball: ball.position,
    net: view.net,
    cheer: view.cheer,
    hits: view.hits,
    lights: [
      { position: [-PITCH.length - 0.4, 1.6, 0], range: 8, color: scale(PINK, 1.6 + view.cheer) },
      { position: [PITCH.length + 0.4, 1.6, 0], range: 8, color: scale(CYAN, 1.3 + view.cheer) },
      { position: add(ball.position, [0, 0.35, 0]), range: 2.6, color: [0.2, 0.5, 0.65] },
      { position: [player.position[0], 0.7, player.position[1]], range: 2.8, color: scale(TEAMS[0].glow, 0.5) },
    ],
    drawSprites,
  });
}

function tick(now) {
  const delta = clamp((now - view.last) / 1000, 0.0001, 0.1);

  view.last = now;
  requestAnimationFrame(tick);
  view.time += delta;
  match.update(delta, controls.read()).forEach((event) => HANDLERS[event.type](event));
  updateEffects(delta);
  power.style.setProperty('--carga', match.player.charge.toFixed(3));
  power.classList.toggle('visible', match.player.charging && match.owner === match.player);
  draw(delta);
}

function addCrowd({ fan, wand, seats }) {
  const people = seats.map(({ x, y, z, yaw }) => {
    const size = 0.9 + Math.random() * 0.25;

    return [
      multiply(multiply(translation([x, y, z]), rotateY(yaw)), scaling([size, size, size])),
      CROWD + Number(Math.random() < 0.5 + x * 0.012), 0.6 + Math.random() * 0.8, Math.random() * 6.3, 0.22,
    ];
  });

  renderer.addModel('fan', fan, { fixed: true, reflects: false, instances: people });
  renderer.addModel('wand', wand, { fixed: true, reflects: false, instances: people.filter(() => Math.random() < 0.24) });
}

function fail(message) {
  notice.textContent = message;
  notice.classList.add('visible');
  tip.classList.remove('visible');
}

function start() {
  try {
    renderer = createRenderer(canvas, { palettes: PALETTES, text: createBoardText() });
  } catch (error) {
    console.error(error);
    fail('No se pudieron preparar los gráficos. Actualiza el navegador o el controlador de la tarjeta gráfica y recarga la página.');
    return;
  }

  if (!renderer) {
    fail('Este juego necesita WebGL 2 y tu navegador no lo ofrece.');
    return;
  }

  const arena = createArena();

  renderer.addModel('arena', arena.solid, { fixed: true });
  renderer.addModel('stands', arena.stands, { fixed: true, reflects: false });
  renderer.addModel('posts', arena.posts, { fixed: true, casts: true, hidden: true });
  addCrowd(arena);
  renderer.addModel('ball', arena.ball, { casts: true });
  Object.entries(createAndroid()).forEach(([part, shape]) => {
    renderer.addModel(part, shape, { capacity: PLAYERS * 2, casts: true });
  });
  renderer.addModel('glass', arena.glass, { fixed: true, additive: true });
  document.body.classList.add('jugando');
  view.last = performance.now();
  requestAnimationFrame(tick);
}

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

start();
