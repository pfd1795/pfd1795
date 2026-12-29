import { multiply, parseGlb } from '../../../../scripts/utils/glb.js';
import { CARS } from './autos.js';
import { createControls } from './controles.js';
import { createCar, createTrack } from './fisica.js';
import { SPRITE, createRenderer } from './motor.js';
import { createSound } from './sonido.js';

const MODELS_URL = new URL('../modelos/', import.meta.url);
const FIELD = 1.05;
const GARAGE_FIELD = 0.9;
const HEAD_COLOR = [2.4, 2.25, 2];
const TAIL = [1, 0.08, 0.22];
const WHITE = [0.85, 0.92, 1];
const SPARK = [1, 0.55, 0.2];
const TRAIL_LIFE = 1.3;
const TRAIL_STEP = 0.45;
const SPARK_LIFE = 0.5;
const TIP_TIME = 7;
const STORE = [15, 25];
const STORE_TOP = 9.15;

const $ = (id) => document.getElementById(id);
const canvas = $('juego');
const loading = $('carga');
const notice = $('aviso');
const garagePanel = $('garaje');
const menu = $('menu');
const speedText = $('kmh');
const hud = $('hud');
const tip = $('consejo');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const sound = createSound();

const game = {
  mode: 'loading',
  time: 0,
  last: 0,
  frame: 0,
  fade: 1,
  data: null,
  track: null,
  shapes: {},
  selected: 0,
  driver: null,
  camera: { ready: false, yaw: 0, focusY: 0, shake: 0 },
  garage: { angle: 0.45, drag: null, rev: 0, offset: [0, 0] },
  trails: [[], []],
  sparks: [],
  tip: 0,
  shownSpeed: -1,
  redraw: false,
  pressed: null,
};

const add = (a, b, amount = 1) => a.map((value, i) => value + b[i] * amount);
const sub = (a, b) => a.map((value, i) => value - b[i]);
const scale = (a, amount) => a.map((value) => value * amount);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (a) => scale(a, 1 / (Math.hypot(...a) || 1));
const mix = (a, b, amount) => a + (b - a) * amount;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const angleTo = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const motion = () => (reducedMotion.matches ? 0 : 1);

const translation = ([x, y, z]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const scaling = (s) => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1];
const chain = (...matrices) => matrices.reduce((a, b) => multiply(a, b));
const transform = (m, p) => [0, 1, 2].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);
const turn = (m, d) => [0, 1, 2].map((i) => m[i] * d[0] + m[4 + i] * d[1] + m[8 + i] * d[2]);

function rotateY(a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];

  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
}

function rotateX(a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];

  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
}

function rotateZ(a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];

  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

const controls = createControls({
  buttons: {
    left: $('boton-izquierda'),
    right: $('boton-derecha'),
    throttle: $('boton-acelerar'),
    brake: $('boton-frenar'),
    handbrake: $('boton-derrape'),
    reset: $('boton-reiniciar'),
  },
  isActive: () => game.mode === 'driving' || game.mode === 'garage',
  onPause: pause,
  onPad: startSound,
});

const currentCar = () => CARS[game.selected];
const currentShape = () => game.shapes[currentCar().id];

function measureGarage() {
  if (garagePanel.hidden) return;

  const rect = garagePanel.getBoundingClientRect();
  const width = window.innerWidth;
  const height = window.innerHeight;

  game.garage.offset = rect.left > width / 4
    ? [(rect.left / 2 - width / 2) / (width / 2), 0]
    : [0, (height / 2 - rect.top / 2) / (height / 2)];
}

function showCar(index, announce = true) {
  game.selected = (index + CARS.length) % CARS.length;

  const car = currentCar();

  $('auto-indice').textContent = `${game.selected + 1} / ${CARS.length}`;
  $('auto-nombre').textContent = car.name;
  $('auto-tipo').textContent = car.kind;
  $('auto-texto').textContent = car.description;
  $('auto-precio').textContent = car.price;
  [['velocidad', car.stats.speed], ['aceleracion', car.stats.accel], ['agarre', car.stats.grip]].forEach(([id, value]) => {
    const bar = $(`barra-${id}`);

    bar.style.setProperty('--valor', value);
    bar.setAttribute('aria-label', `${value} de 10`);
  });
  sound.car(car.engine);
  if (announce) {
    sound.select();
    game.garage.rev = 1;
  }
}

function enterGarage() {
  game.mode = 'garage';
  game.fade = 1;
  garagePanel.hidden = false;
  document.body.classList.remove('conduciendo');
  document.body.classList.add('en-garaje');
  controls.release();
  measureGarage();
  $('elegir').focus({ preventScroll: true });
}

function updateGarage(delta) {
  const choice = controls.menu();

  if (choice.previous) showCar(game.selected - 1);
  if (choice.next) showCar(game.selected + 1);
  if (choice.choose) {
    drive();
    return;
  }

  game.garage.rev = Math.max(0, game.garage.rev - delta * 1.4);
  sound.update({ ratio: 0, throttle: game.garage.rev ** 2 });
}

function garageCamera() {
  const { centro, camara } = game.data.garaje;
  const { angle, offset } = game.garage;
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const vertical = aspect < 1 ? Math.min(GARAGE_FIELD * 1.25, 1.7) : GARAGE_FIELD;
  const tangent = Math.tan(vertical / 2);
  const radius = Math.max(
    camara.radio,
    2.6 / (tangent * aspect * (1 + Math.min(0, offset[0])) * 0.85),
    1.6 / (tangent * (1 - Math.max(0, offset[1])) * 0.85),
  );
  const eye = [
    centro[0] + Math.cos(angle) * radius,
    centro[1] + camara.alto + (radius - camara.radio) * 0.12,
    centro[2] + Math.sin(angle) * radius,
  ];
  const car = [centro[0], centro[1] + 0.55, centro[2]];
  const toCar = sub(car, eye);
  const distance = Math.hypot(...toCar);
  const yaw = Math.atan2(-toCar[0], -toCar[2]);
  const look = add(car, [Math.cos(yaw), 0, -Math.sin(yaw)], -offset[0] * tangent * aspect * distance);

  look[1] -= offset[1] * tangent * distance;

  const direction = normalize(sub(look, eye));

  return { eye, yaw: Math.atan2(-direction[0], -direction[2]), pitch: Math.asin(direction[1]), field: GARAGE_FIELD };
}

function drive() {
  const car = currentCar();

  game.driver = createCar(car.physics, currentShape(), game.track, { ...game.data.inicio, caida: game.data.caida });
  game.camera.ready = false;
  game.trails = [[], []];
  game.sparks = [];
  game.tip = TIP_TIME;
  game.fade = 1;
  game.mode = 'driving';
  garagePanel.hidden = true;
  document.body.classList.remove('en-garaje');
  document.body.classList.add('conduciendo');
  tip.classList.add('visible');
  controls.release();
  sound.choose();
  startSound();
  document.activeElement?.blur();
}

function startSound() {
  if (navigator.userActivation?.hasBeenActive === false) return;
  if (game.mode === 'garage' || game.mode === 'driving') sound.start(game.mode === 'driving');
}

function pause() {
  if (game.mode !== 'driving') return;

  game.mode = 'paused';
  controls.release();
  sound.stop();
  document.body.classList.remove('conduciendo');
  menu.showModal();
}

function resume() {
  game.mode = 'driving';
  game.last = performance.now();
  document.body.classList.add('conduciendo');
  sound.start(true);
}

function addSparks(position, direction) {
  for (let i = 0; i < 14; i += 1) {
    const random = [Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5];

    game.sparks.push({
      position: [...position],
      velocity: scale(normalize(add(direction, random, 2.2)), 3 + Math.random() * 6),
      life: SPARK_LIFE * (0.5 + Math.random() * 0.5),
    });
  }
}

function updateTrails(pose, body) {
  const shape = currentShape();
  const { drifting } = game.driver.state;

  shape.pilotos.forEach((light, side) => {
    const points = game.trails[side];
    const position = transform(body, light);
    const last = points[points.length - 1];

    if (!drifting) {
      if (last) last.end = true;
      return;
    }

    if (last && !last.end && Math.hypot(...sub(position, last.position)) < TRAIL_STEP) return;

    points.push({ position, life: TRAIL_LIFE, link: Boolean(last && !last.end) });
  });
}

function updateDriving(delta) {
  const input = controls.read();
  const { driver } = game;
  const { state } = driver;
  const car = currentCar();

  if (input.reset) {
    driver.reset();
    game.camera.ready = false;
    game.trails = [[], []];
    game.fade = 0.7;
    sound.reset();
  }

  driver.update(delta, input);

  if (state.impact > 3) {
    const nose = state.forward >= 0 ? 1 : -1;
    const forward = [-Math.sin(state.yaw) * nose, 0, -Math.cos(state.yaw) * nose];

    sound.impact(state.impact);
    addSparks(add(add(state.position, forward, currentShape().largo / 2), [0, 0.45, 0]), scale(forward, -1));
    game.camera.shake = Math.min(1, game.camera.shake + state.impact / 25);
  }

  if (state.landing > 0.15) sound.land(state.landing);

  sound.update({
    ratio: state.forward / car.physics.maxSpeed,
    throttle: input.throttle,
    drift: state.drifting ? clamp((Math.abs(state.lateral) - 2) / 8, 0.2, 1) : 0,
  });

  const speed = Math.round(Math.abs(state.forward) * 3.6);

  if (speed !== game.shownSpeed) {
    game.shownSpeed = speed;
    speedText.textContent = speed;
    hud.style.setProperty('--carga', Math.min(1, Math.abs(state.forward) / car.physics.maxSpeed).toFixed(3));
  }

  if (game.tip > 0) {
    game.tip -= delta;
    if (game.tip <= 0) tip.classList.remove('visible');
  }
}

function chaseCamera(delta, pose) {
  const { state } = game.driver;
  const camera = game.camera;
  const speed = Math.hypot(...state.velocity);
  const ratio = Math.min(1, speed / currentCar().physics.maxSpeed);
  let target = state.yaw;

  if (speed > 4 && state.forward > 0) {
    const heading = Math.atan2(-state.velocity[0], -state.velocity[1]);

    target += clamp(angleTo(heading, state.yaw), -0.6, 0.6) * 0.55;
  }

  if (!camera.ready) {
    Object.assign(camera, { ready: true, yaw: target, focusY: pose.position[1] });
  }

  camera.yaw += angleTo(target, camera.yaw) * (1 - Math.exp(-5 * delta));
  camera.focusY = mix(camera.focusY, pose.position[1], 1 - Math.exp(-7 * delta));
  camera.shake *= Math.exp(-7 * delta);

  const focus = [pose.position[0], camera.focusY + 1.1, pose.position[2]];
  const back = [Math.sin(camera.yaw), 0, Math.cos(camera.yaw)];
  const portrait = canvas.clientWidth < canvas.clientHeight ? 1.4 : 1;
  const wanted = add(add(focus, back, (5.6 + ratio * 2.2) * portrait), [0, (0.85 + ratio * 0.35) * portrait, 0]);
  const toEye = sub(wanted, focus);
  const length = Math.hypot(...toEye);
  const direction = scale(toEye, 1 / length);
  const free = game.track.raycast(focus, direction, length);
  const eye = add(focus, direction, Math.max(0.9, free - 0.35));
  const floor = game.track.ground(eye[0], eye[2], eye[1]);

  if (floor) eye[1] = Math.max(eye[1], floor.height + 0.4);

  if (camera.shake > 0.01 && motion()) {
    const shake = camera.shake * 0.12;

    eye[0] += (Math.random() - 0.5) * shake;
    eye[1] += (Math.random() - 0.5) * shake;
  }

  const look = add(focus, back, -3.5);

  look[1] = focus[1] + 0.1;

  const view = normalize(sub(look, eye));

  return {
    eye,
    yaw: Math.atan2(-view[0], -view[2]),
    pitch: Math.asin(view[1]),
    roll: -state.wheel * 0.015 * ratio * motion(),
    field: FIELD + ratio * 0.22 * (motion() ? 1 : 0.4),
  };
}

function carPose() {
  const shape = currentShape();
  const hover = shape.flota ? shape.flota + Math.sin(game.time * 2.3) * 0.045 * motion() : 0;

  if (game.mode === 'garage' || !game.driver) {
    const { centro } = game.data.garaje;

    return {
      position: [centro[0], centro[1] + hover, centro[2]],
      ground: centro[1],
      yaw: reducedMotion.matches ? 0.6 : game.time * 0.3,
      pitch: 0, roll: 0, steer: 0, spin: 0, brake: 0,
    };
  }

  const { state } = game.driver;
  const below = game.track.ground(state.position[0], state.position[2], state.position[1] + 0.05);

  return {
    position: add(state.position, [0, hover, 0]),
    ground: below ? below.height : state.position[1],
    yaw: state.yaw,
    pitch: state.pitch,
    roll: state.roll,
    steer: state.steer,
    spin: state.spin,
    brake: state.braking,
  };
}

function carObjects(pose) {
  const { id } = currentCar();
  const shape = currentShape();
  const body = chain(translation(pose.position), rotateY(pose.yaw), rotateX(pose.pitch), rotateZ(pose.roll));
  const objects = [{ model: id, matrix: body, brake: pose.brake }];

  if (shape.rueda) {
    const center = translation(scale(shape.rueda.origen, -1));

    shape.ruedas.forEach((wheel, i) => {
      const front = wheel[2] < 0;

      objects.push({
        model: `${id}:rueda`,
        matrix: chain(body, translation(wheel), rotateY(front ? -pose.steer * 0.42 : 0), rotateX(-pose.spin),
          scaling(shape.radios[i] / shape.rueda.radio), center),
      });
    });
  }

  return { body, objects };
}

function carLights(pose, body) {
  const shape = currentShape();
  const height = pose.position[1] - pose.ground;
  const glow = shape.flota ? 2.2 + Math.sin(game.time * 7) * 0.25 * motion() : 1.6;

  return {
    glow: { position: transform(body, [0, 0.22, 0]), range: shape.flota ? 7 : 5.5, color: scale(shape.brillo, glow) },
    head: {
      position: transform(body, [0, shape.faros[0][1], shape.faros[0][2]]),
      direction: normalize(turn(body, [0, -0.07, -1])),
      range: 60,
      color: HEAD_COLOR,
    },
    shadow: {
      center: [pose.position[0], pose.position[2], pose.ground],
      strength: 0.62 * clamp(1 - (height - (shape.flota ?? 0)) / 4, 0, 1),
      axis: [Math.cos(pose.yaw), -Math.sin(pose.yaw)],
      half: [shape.ancho * 0.48, shape.largo * 0.47],
    },
  };
}

function drawSprites(addSprite, view, pose, body) {
  const shape = currentShape();
  const car = currentCar();

  shape.pilotos.forEach((light) => {
    const size = 0.16 + pose.brake * 0.16;

    addSprite(transform(body, light), scale(view.up, size), scale(view.right, size), SPRITE.dot, TAIL, 0.45 + pose.brake * 0.9);
  });
  shape.faros.forEach((light) => {
    addSprite(transform(body, light), scale(view.up, 0.22), scale(view.right, 0.22), SPRITE.dot, WHITE, 0.9);
  });

  if (shape.flota) {
    [[-0.7, 1.55], [0.7, 1.55], [-0.7, -1.4], [0.7, -1.4]].forEach(([x, z], i) => {
      const size = 0.32 + Math.sin(game.time * 9 + i * 1.7) * 0.05 * motion();

      addSprite(transform(body, [x, 0.08, z]), scale(view.up, size), scale(view.right, size), SPRITE.dot, shape.brillo.map((v) => Math.min(1, v * 1.2)), 0.8);
    });
  }

  game.trails.forEach((points) => {
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1];
      const b = points[i];

      if (b.link) {
        const center = scale(add(a.position, b.position), 0.5);
        const along = scale(sub(b.position, a.position), 0.5);
        const across = scale(normalize(cross(along, sub(center, view.eye))), 0.07);

        addSprite(center, across, along, SPRITE.beam, car.trail, (Math.min(a.life, b.life) / TRAIL_LIFE) * 1.3);
      }
    }
  });

  game.sparks.forEach(({ position, velocity, life }) => {
    const along = scale(velocity, 0.016);
    const across = scale(normalize(cross(velocity, sub(position, view.eye))), 0.025);

    addSprite(position, across, along, SPRITE.dot, SPARK, Math.min(1, life / SPARK_LIFE) * 1.6);
  });
}

function reflectHeight(pose) {
  const { centro, piso } = game.data.garaje;
  const inside = Math.abs(pose.position[0] - centro[0]) < STORE[0] && Math.abs(pose.position[2] - centro[2]) < STORE[1];

  if (inside) return piso;

  return pose.ground > 5 ? pose.ground : game.data.reflejo ?? 0;
}

function shelter() {
  const { centro, piso } = game.data.garaje;

  return [
    [centro[0] - STORE[0], piso, centro[2] - STORE[1]],
    [centro[0] + STORE[0], STORE_TOP, centro[2] + STORE[1]],
  ];
}

function draw(delta) {
  const pose = carPose();
  const { body, objects } = carObjects(pose);
  const driving = game.mode !== 'garage' && game.driver;
  const camera = driving ? chaseCamera(delta, pose) : garageCamera();
  const speed = driving ? Math.hypot(...game.driver.state.velocity) : 0;

  if (driving && delta > 0) updateTrails(pose, body);

  renderer.render({
    camera,
    time: game.time,
    motion: motion(),
    fade: game.fade,
    speed: clamp((speed - 26) / 30, 0, 1),
    focus: pose.position,
    reflectHeight: reflectHeight(pose),
    shelter: shelter(),
    objects,
    car: carLights(pose, body),
    drawSprites: (addSprite, view) => drawSprites(addSprite, view, pose, body),
  }, delta);
}

function updateEffects(delta) {
  game.trails.forEach((points, side) => {
    points.forEach((point) => { point.life -= delta; });
    game.trails[side] = points.filter(({ life }) => life > 0);
  });
  game.sparks.forEach((spark) => {
    spark.life -= delta;
    spark.velocity[1] -= 14 * delta;
    spark.position = add(spark.position, spark.velocity, delta);
  });
  game.sparks = game.sparks.filter(({ life }) => life > 0);
  game.fade = Math.max(0, game.fade - delta * 1.6);
}

function tick(now) {
  const delta = clamp((now - game.last) / 1000, 0.0001, 0.1);

  game.last = now;
  game.frame = requestAnimationFrame(tick);

  if (game.mode === 'paused') {
    if (controls.resume()) menu.close();
    if (game.redraw) draw(0);
    game.redraw = false;
    return;
  }

  game.time += delta;
  if (game.mode === 'garage') updateGarage(delta);
  else if (game.mode === 'driving') updateDriving(delta);
  updateEffects(delta);
  draw(delta);
}

function run() {
  if (game.frame) return;

  game.last = performance.now();
  game.frame = requestAnimationFrame(tick);
}

async function fetchFile(name) {
  const response = await fetch(new URL(name, MODELS_URL));

  if (!response.ok) throw new Error(`${response.status} al cargar ${name}`);

  return response;
}

async function fetchBytes(name, onProgress) {
  const response = await fetchFile(name);
  const total = Number(response.headers.get('content-length')) || 0;

  if (!total || !response.body || !onProgress) return response.arrayBuffer();

  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress(Math.min(1, received / total));
  }

  return new Blob(chunks).arrayBuffer();
}

function showProgress(fraction) {
  loading.classList.add('medida');
  loading.style.setProperty('--progreso', fraction.toFixed(3));
  loading.setAttribute('aria-valuenow', Math.round(fraction * 100));
}

const isWheel = ({ material }) => material.name.includes('@rueda');

async function loadCar(car) {
  const shape = await (await fetchFile(`${car.id}.json`)).json();
  const primitives = parseGlb(await fetchBytes(shape.modelo));
  const wheel = primitives.filter(isWheel);

  renderer.addModel(car.id, primitives.filter((primitive) => !isWheel(primitive)));
  if (wheel.length) renderer.addModel(`${car.id}:rueda`, wheel);
  game.shapes[car.id] = shape;
}

async function loadCity() {
  const data = await (await fetchFile('ciudad.json')).json();
  const primitives = parseGlb(await fetchBytes(data.modelo, showProgress));

  renderer.setWorld(primitives, data);
  game.data = data;
  game.track = createTrack(data);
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
    await Promise.all([loadCity(), ...CARS.map(loadCar)]);
  } catch (error) {
    console.error(error);
    fail('No se pudo cargar el juego. Revisa la conexión y recarga la página.');
    return;
  }

  loading.hidden = true;
  showCar(0, false);
  enterGarage();
  run();
}

$('anterior').addEventListener('click', () => showCar(game.selected - 1));
$('siguiente').addEventListener('click', () => showCar(game.selected + 1));
$('elegir').addEventListener('click', () => {
  if (game.mode === 'garage') drive();
});
$('boton-pausa').addEventListener('click', pause);

menu.addEventListener('close', () => {
  const choice = menu.returnValue;

  menu.returnValue = '';
  if (choice === 'garaje') {
    enterGarage();
    sound.start(false);
  } else {
    resume();
  }
});
menu.addEventListener('pointerdown', (event) => { game.pressed = event.target; });
menu.addEventListener('click', (event) => {
  if (event.target === menu && game.pressed === menu) menu.close();
});

canvas.addEventListener('pointerdown', (event) => {
  if (game.mode !== 'garage') return;

  canvas.setPointerCapture(event.pointerId);
  game.garage.drag = { id: event.pointerId, x: event.clientX };
});
canvas.addEventListener('pointermove', (event) => {
  const { drag } = game.garage;

  if (!drag || drag.id !== event.pointerId || !game.data) return;

  const [low, high] = game.data.garaje.camara.giro;

  game.garage.angle = clamp(game.garage.angle + (event.clientX - drag.x) * 0.006, low, high);
  drag.x = event.clientX;
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
  canvas.addEventListener(type, () => { game.garage.drag = null; });
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

['pointerdown', 'pointerup', 'keydown'].forEach((type) => {
  document.addEventListener(type, startSound, true);
});

window.addEventListener('resize', () => {
  measureGarage();
  game.redraw = true;
});
canvas.addEventListener('webglcontextrestored', () => { game.redraw = true; });
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
document.addEventListener('keydown', (event) => {
  if (game.mode === 'paused' && event.code === 'KeyP' && !event.repeat) menu.close();
});

start();
