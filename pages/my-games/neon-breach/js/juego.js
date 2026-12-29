import { multiply, parseGlb } from '../../../../scripts/utils/glb.js';
import { createControls } from './controles.js';
import { createPlayer, createTarget } from './fisica.js';
import { SPRITE, createRenderer } from './motor.js';
import { createSound } from './sonido.js';

const WORLDS_URL = new URL('../mundos/', import.meta.url);
const FIRST_WORLD = 'cuarto';
const FIELD_OF_VIEW = 1.2;
const WEAPON_TANGENT = Math.tan(0.95 / 2);
const MAX_PITCH = 1.5;
const FIRE_INTERVAL = 0.17;
const SHOT_RANGE = 200;
const MAX_MARKS = 40;
const MARK_LIFE = 5;
const SPARK_LIFE = 0.45;
const TRACER_LIFE = 0.13;
const WEAPON_REST = [0.17, -0.2, -0.46];
const MUZZLE = [0, 0.085, -0.44];
const CYAN = [0.05, 0.85, 1];
const PINK = [1, 0.16, 0.45];
const TRAVEL_OUT = 0.75;
const TRAVEL_IN = 0.9;
const END_DELAY = 3.5;

const canvas = document.getElementById('juego');
const menu = document.getElementById('menu');
const endMenu = document.getElementById('final');
const playButton = document.getElementById('jugar');
const notice = document.getElementById('aviso');
const loading = document.getElementById('carga');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const sound = createSound();

const game = {
  playing: false,
  ready: false,
  captureMouse: true,
  time: 0,
  last: 0,
  frame: 0,
  fade: 1,
  player: null,
  data: null,
  raycast: null,
  focus: null,
  travel: null,
  endTimer: 0,
  pressed: null,
};
const weapon = { cooldown: 0, recoil: 0, sway: [0, 0], muzzle: 0, steps: 0, bob: 0 };
const flash = { position: [0, 0, 0], color: CYAN, strength: 0 };
const effects = { marks: [], sparks: [], tracers: [] };

const controls = createControls(canvas, {
  stick: document.getElementById('palanca'),
  buttons: {
    fire: document.getElementById('boton-disparo'),
    jump: document.getElementById('boton-salto'),
    action: document.getElementById('boton-accion'),
  },
  isPlaying: () => game.playing,
  onPause: pause,
  onResume: () => menu.close(),
});

const add = (a, b, amount = 1) => a.map((value, i) => value + b[i] * amount);
const scale = (a, amount) => a.map((value) => value * amount);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (a) => scale(a, 1 / (Math.hypot(...a) || 1));
const mix = (a, b, amount) => a + (b - a) * amount;

function aim() {
  const { yaw, pitch } = game.player.state;

  return {
    forward: [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)],
    right: [Math.cos(yaw), 0, -Math.sin(yaw)],
    up: [Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch)],
  };
}

function weaponOffset() {
  const { state } = game.player;
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const moving = reducedMotion.matches ? 0 : weapon.bob;
  const phase = state.stride * 2.1;

  return [
    WEAPON_REST[0] * Math.min(1, Math.max(0.62, aspect)) + Math.sin(phase) * 0.011 * moving + weapon.sway[0] * 0.25,
    WEAPON_REST[1] - Math.abs(Math.cos(phase)) * 0.013 * moving + weapon.sway[1] * 0.2
      + (reducedMotion.matches ? 0 : Math.sin(game.time * 1.6) * 0.002),
    WEAPON_REST[2] - Math.max(0, 1 - aspect) * 0.42 + weapon.recoil * 0.07,
  ];
}

function weaponMatrix() {
  const tilt = weapon.recoil * 0.16 + weapon.sway[1];
  const turn = weapon.sway[0] + 0.02;
  const [ct, st, cy, sy] = [Math.cos(tilt), Math.sin(tilt), Math.cos(turn), Math.sin(turn)];

  return multiply(
    [1, 0, 0, 0, 0, ct, st, 0, 0, -st, ct, 0, ...weaponOffset(), 1],
    [cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]
  );
}

function muzzlePoint(matrix) {
  return [0, 1, 2].map((axis) => matrix[axis] * MUZZLE[0] + matrix[4 + axis] * MUZZLE[1]
    + matrix[8 + axis] * MUZZLE[2] + matrix[12 + axis]);
}

function shoot() {
  const { forward, right, up } = aim();
  const eye = game.player.eye();
  const hit = game.raycast(eye, forward, SHOT_RANGE);
  const end = hit?.point ?? add(eye, forward, SHOT_RANGE);
  const [x, y, z] = muzzlePoint(weaponMatrix());
  const spread = Math.tan(FIELD_OF_VIEW / 2) / WEAPON_TANGENT;
  const start = add(add(add(eye, right, x * spread), up, y * spread), forward, -z);

  weapon.cooldown = FIRE_INTERVAL;
  weapon.recoil = 1;
  weapon.muzzle = 1;
  effects.tracers.push({ start, end, life: TRACER_LIFE });
  Object.assign(flash, { position: start, color: CYAN, strength: 0.9 });
  sound.shot();

  if (!hit) return;

  if (hit.distance < 30) Object.assign(flash, { position: add(hit.point, hit.normal, 0.25), strength: 1.3 });

  effects.marks.push({ ...hit, life: MARK_LIFE });
  if (effects.marks.length > MAX_MARKS) effects.marks.shift();

  for (let i = 0; i < 9; i += 1) {
    const random = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5];

    effects.sparks.push({
      position: add(hit.point, hit.normal, 0.02),
      velocity: scale(normalize(add(hit.normal, random, 1.7)), 1.5 + Math.random() * 3.2),
      color: i % 3 ? CYAN : PINK,
      life: SPARK_LIFE * (0.5 + Math.random() * 0.5),
    });
  }

  sound.impact(hit.distance);
}

function findFocus() {
  const eye = game.player.eye();
  const { forward } = aim();

  return game.data.acciones.find(({ centro, radio, distancia }) => {
    const toCenter = add(centro, eye, -1);
    const along = dot(toCenter, forward);

    return along > 0 && Math.hypot(...toCenter) < distancia
      && Math.hypot(...add(toCenter, forward, -along)) < radio;
  }) ?? null;
}

function act() {
  if (!game.focus || game.travel) return;

  const { forward } = aim();

  Object.assign(flash, { position: add(game.focus.centro, forward, -0.3), color: CYAN, strength: 2.2 });

  if (game.focus.destino) {
    travel(game.focus.destino, game.focus.color);
    return;
  }

  if (game.focus.id === 'fin') showEnd();
}

function travel(name, color = CYAN) {
  if (game.travel) return;

  game.travel = { name, color, phase: 'out', time: 0 };
  game.endTimer = 0;
  notice.classList.remove('visible');
  sound.teleport();
}

function updateTravel(delta) {
  const { travel: trip } = game;

  if (!trip) return;

  trip.time += delta;

  if (trip.phase === 'out' && trip.time >= TRAVEL_OUT) {
    trip.phase = 'load';
    loadWorld(trip.name, false).then(() => {
      Object.assign(trip, { phase: 'in', time: 0 });
      sound.arrive();
      if (game.data.final) game.endTimer = END_DELAY;
    }).catch((error) => {
      console.error(error);
      game.travel = null;
      fail('No se pudo cargar el nivel.');
    });
  }

  if (trip.phase === 'in' && trip.time >= TRAVEL_IN) game.travel = null;
}

function glitchStrength() {
  const { travel: trip } = game;

  if (!trip) return 0;
  if (trip.phase === 'out') return Math.min(1, trip.time / TRAVEL_OUT);
  if (trip.phase === 'load') return 1;

  return Math.max(0, 1 - trip.time / TRAVEL_IN);
}

function showEnd() {
  if (!game.playing) return;

  game.playing = false;
  game.endTimer = 0;
  game.focus = null;
  document.body.classList.remove('jugando', 'con-accion');
  controls.release();
  controls.unlock();
  sound.stop();
  endMenu.showModal();
}

function updateEffects(delta) {
  effects.marks.forEach((mark) => { mark.life -= delta; });
  effects.tracers.forEach((tracer) => { tracer.life -= delta; });
  effects.sparks.forEach((spark) => {
    spark.life -= delta;
    spark.velocity[1] -= 9 * delta;
    spark.position = add(spark.position, spark.velocity, delta);
  });
  Object.keys(effects).forEach((kind) => {
    effects[kind] = effects[kind].filter(({ life }) => life > 0);
  });
  flash.strength *= Math.exp(-13 * delta);
  weapon.recoil *= Math.exp(-13 * delta);
  weapon.muzzle = Math.max(0, weapon.muzzle - delta * 16);
  game.fade = Math.max(0, game.fade - delta * 1.8);
}

function update(delta) {
  const input = controls.read(delta);
  const { state } = game.player;

  updateTravel(delta);

  if (game.travel) Object.assign(input, { x: 0, y: 0, run: false, jump: false, fire: false, action: false });

  if (game.endTimer > 0) {
    game.endTimer -= delta;
    if (game.endTimer <= 0) {
      showEnd();
      return;
    }
  }

  state.yaw += input.yaw;
  state.pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, state.pitch + input.pitch));
  weapon.sway[0] = mix(weapon.sway[0] - input.yaw * 0.35, 0, 1 - Math.exp(-9 * delta));
  weapon.sway[1] = mix(weapon.sway[1] - input.pitch * 0.35, 0, 1 - Math.exp(-9 * delta));
  weapon.sway = weapon.sway.map((value) => Math.min(0.12, Math.max(-0.12, value)));
  game.player.update(delta, input);

  const walking = state.grounded ? Math.hypot(state.velocity[0], state.velocity[2]) / 5.4 : 0;

  weapon.bob = mix(weapon.bob, walking, 1 - Math.exp(-10 * delta));

  const steps = Math.floor((state.stride * 2.1) / Math.PI);

  if (steps !== weapon.steps) {
    weapon.steps = steps;
    sound.step(input.run);
  }

  if (state.jumped) sound.jump();
  if (state.landing) sound.land(state.landing);

  weapon.cooldown -= delta;
  if (input.fire && weapon.cooldown <= 0) shoot();

  const focus = game.travel ? null : findFocus();

  if (focus !== game.focus) {
    game.focus = focus;
    document.body.classList.toggle('con-accion', focus !== null);
  }

  if (input.action && game.focus) act();
}

function drawWorldSprites(addSprite, view) {
  effects.marks.forEach(({ point, normal, life }) => {
    const side = normalize(cross(normal, Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const heat = life / MARK_LIFE;
    const size = 0.055 + (1 - heat) * 0.015;
    const color = CYAN.map((value, i) => mix(PINK[i], value, heat));

    addSprite(add(point, normal, 0.006), scale(cross(normal, side), size), scale(side, size), SPRITE.ring, color, heat);
  });
  effects.tracers.forEach(({ start, end, life }) => {
    const center = scale(add(start, end), 0.5);
    const along = scale(add(end, start, -1), 0.5);
    const across = scale(normalize(cross(along, add(center, view.eye, -1))), 0.02);

    addSprite(center, across, along, SPRITE.beam, CYAN, life / TRACER_LIFE);
  });
  effects.sparks.forEach(({ position, velocity, color, life }) => {
    const along = scale(velocity, 0.014);
    const across = scale(normalize(cross(velocity, add(position, view.eye, -1))), 0.006);

    addSprite(position, across, along, SPRITE.dot, color, Math.min(1, life / SPARK_LIFE) * 1.6);
  });
}

function drawWeaponSprites(addSprite, view) {
  if (weapon.muzzle <= 0) return;

  const [x, y, z] = muzzlePoint(weaponMatrix());
  const center = add(add(add(view.eye, view.right, x), view.up, y), view.forward, -z);
  const size = 0.1 + weapon.muzzle * 0.05;

  addSprite(center, scale(view.up, size), scale(view.right, size), SPRITE.star, CYAN, weapon.muzzle);
}

function draw(delta) {
  const { state } = game.player;
  const bob = reducedMotion.matches ? 0 : weapon.bob;
  const eye = game.player.eye();
  const glitch = glitchStrength();

  eye[1] += Math.abs(Math.cos(state.stride * 2.1)) * 0.035 * bob;

  renderer.render({
    camera: {
      eye,
      yaw: state.yaw,
      pitch: state.pitch + weapon.recoil * 0.008,
      roll: Math.sin(state.stride * 2.1) * 0.0035 * bob,
      field: FIELD_OF_VIEW,
    },
    time: game.time,
    motion: reducedMotion.matches ? 0 : 1,
    fade: Math.max(game.fade, reducedMotion.matches ? glitch : 0),
    glitch: { strength: reducedMotion.matches ? 0 : glitch, color: game.travel?.color ?? CYAN },
    flash,
    weapon: weaponMatrix(),
    drawWorldSprites,
    drawWeaponSprites,
  }, delta);
}

function tick(now) {
  const delta = Math.min(0.1, Math.max(0.0001, (now - game.last) / 1000));

  game.last = now;
  game.time += delta;
  if (game.playing) update(delta);
  updateEffects(delta);
  draw(game.playing ? delta : 0);
  game.frame = game.playing || game.fade > 0 ? requestAnimationFrame(tick) : 0;
}

function run() {
  if (game.frame || !game.ready) return;

  game.last = performance.now();
  game.frame = requestAnimationFrame(tick);
}

function wakeSound() {
  if (game.playing && navigator.userActivation?.hasBeenActive !== false) sound.start();
}

function play() {
  if (!game.ready || game.playing) return;

  game.playing = true;
  playButton.textContent = 'Reanudar';
  document.body.classList.add('jugando');
  wakeSound();
  if (game.captureMouse) controls.lock();
  game.captureMouse = true;
  run();
}

function pause() {
  if (!game.playing) return;

  game.playing = false;
  document.body.classList.remove('jugando');
  controls.release();
  controls.unlock();
  sound.stop();
  menu.showModal();
}

async function fetchFile(name) {
  const response = await fetch(new URL(name, WORLDS_URL));

  if (!response.ok) throw new Error(`${response.status} al cargar ${name}`);

  return response;
}

async function loadModel(name) {
  return parseGlb(await (await fetchFile(name)).arrayBuffer());
}

async function loadWorld(name, fade = true) {
  const data = await (await fetchFile(`${name}.json`)).json();
  const primitives = await loadModel(data.modelo);

  renderer.setWorld(primitives, data);
  game.data = data;
  game.raycast = createTarget(primitives);
  game.player = createPlayer(data);
  weapon.steps = 0;
  game.focus = null;
  if (fade) game.fade = 1;
  Object.keys(effects).forEach((kind) => { effects[kind] = []; });
  document.body.classList.remove('con-accion');
  sound.rain(Boolean(data.lluvia));
}

function fail(message) {
  loading.hidden = true;
  notice.textContent = message;
  notice.classList.add('visible');
}

let renderer = null;

async function start() {
  try {
    renderer = createRenderer(canvas);
  } catch (error) {
    console.error(error);
    fail('No se pudieron preparar los gráficos. Actualiza el navegador o el controlador de la tarjeta gráfica y recarga la página.');
    return;
  }

  if (!renderer) {
    fail('Este juego necesita WebGL 2 y tu navegador no lo ofrece.');
    return;
  }

  try {
    const [model] = await Promise.all([loadModel('arma.glb'), loadWorld(FIRST_WORLD)]);

    renderer.setWeapon(model);
  } catch (error) {
    console.error(error);
    fail('No se pudo cargar el juego. Revisa la conexión y recarga la página.');
    return;
  }

  game.ready = true;
  loading.hidden = true;
  menu.showModal();
  run();
}

[menu, endMenu].forEach((dialog) => {
  dialog.addEventListener('cancel', () => { game.captureMouse = false; });
});
menu.addEventListener('close', play);
endMenu.addEventListener('close', () => {
  const again = endMenu.returnValue === 'otra';

  endMenu.returnValue = '';
  play();
  if (again) travel(FIRST_WORLD, CYAN);
});
menu.addEventListener('pointerdown', (event) => { game.pressed = event.target; });
menu.addEventListener('click', (event) => {
  if (event.target === menu && game.pressed === menu && game.time > 1) menu.close();
});
playButton.addEventListener('click', () => menu.close());
document.getElementById('boton-pausa').addEventListener('click', pause);
['pointerdown', 'pointerup', 'keydown'].forEach((type) => document.addEventListener(type, wakeSound, true));
window.addEventListener('blur', pause);
window.addEventListener('resize', run);
canvas.addEventListener('webglcontextrestored', run);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

start();
