import { multiply } from '../../../../scripts/utils/glb.js';
import { createArena, createBoardText } from './arena.js';
import { createControls } from './controles.js';
import { createBodies, poseBody } from './cuerpos.js';
import { TEAMS } from './equipos.js';
import { BALL_RADIUS, PITCH } from './fisica.js';
import { rotateY, scaling, translation } from './formas.js';
import { SPRITE, createRenderer } from './motor.js';
import { HALF_TIME, createMatch } from './partido.js';
import { createCover } from './portada.js';
import { createSound } from './sonido.js';

const PLAYERS = 10;
const CROWD = 4;
const FIELD = 0.55;
const TRAIL_LIFE = 0.34;
const TIP_TIME = 9;
const WHITE = [0.8, 0.95, 1];

const $ = (id) => document.getElementById(id);
const canvas = $('juego');
const notice = $('aviso');
const message = $('mensaje');
const tip = $('consejo');
const power = $('potencia');
const cover = $('portada');
const ending = $('final');
const board = $('marcador');
const menu = $('menu');
const touchButtons = { pass: $('boton-pase'), shoot: $('boton-tiro'), sprint: $('boton-correr') };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const game = { mode: 'cover', level: 'normal', setup: null, rival: null, shown: '', attacking: true, redraw: false, pressed: null, teams: [], palettes: [] };
const controls = createControls({
  buttons: touchButtons,
  zone: $('zona-palanca'),
  stick: $('palanca'),
  isActive: () => game.mode === 'playing',
  onPause: pause,
  onPad: () => document.body.classList.add('con-mando'),
});
const sound = createSound();
const menus = createCover({ onPlay: (setup) => play(setup), onPreview: showDemo, onSelect: sound.select });
let match = null;

const view = {
  time: 0, last: 0, fade: 1, focus: [0, 0], shake: 0, net: 0, cheer: 0, tip: TIP_TIME, trail: [], sparks: [],
  hits: Array.from({ length: 4 }, () => ({ point: [0, -50, 0], age: 9 })), spin: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  nextHit: 0,
};
const auras = new Set();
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

function sides() {
  const left = match.direction[0] > 0 ? 0 : 1;

  return [game.teams[left].glow, game.teams[1 - left].glow];
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function setTeams(teams) {
  Object.assign(game, {
    teams,
    palettes: [
      ...teams,
      ...teams.map(({ keeper, glow }) => ({ ...keeper, glow })),
      ...teams.map(({ glow }) => ({ primary: [0.05, 0.045, 0.11], secondary: [0.13, 0.1, 0.16], glow })),
    ],
  });
  teams.forEach(({ name, color }, side) => {
    document.body.style.setProperty(`--equipo-${side}`, color);
    document.querySelectorAll(`[data-equipo="${side}"]`).forEach((label) => { label.textContent = name; });
  });
}

function startMatch(options) {
  match = createMatch({ ...options, traits: game.teams.map(({ traits }) => traits) });
}

function showDemo(mine = pick(TEAMS), rival = null) {
  setTeams([mine, rival ?? pick(TEAMS.filter((team) => team !== mine))]);
  startMatch({ human: false });
}

const sideColor = (x) => sides()[x < 0 ? 0 : 1];

function say(text, { big = false, team = null } = {}) {
  message.textContent = text;
  message.classList.toggle('mensaje--grande', big);
  message.style.setProperty('--tono', team === null ? 'var(--cian)' : `var(--equipo-${team})`);
  message.classList.toggle('visible', Boolean(text));
}

function showEnding() {
  const [mine, theirs] = match.score;
  const { shots, saves, possession } = match.stats;
  const total = possession[0] + possession[1] || 1;
  const share = Math.round((possession[0] / total) * 100);

  $('final-titulo').textContent = mine > theirs ? '¡Ganaste!' : mine < theirs ? 'Perdiste' : 'Empate';
  $('final-marcador').textContent = `${mine} - ${theirs}`;
  [['tiros', shots], ['paradas', saves], ['posesion', [`${share} %`, `${100 - share} %`]]].forEach(([id, [a, b]]) => {
    $(`${id}-0`).textContent = a;
    $(`${id}-1`).textContent = b;
  });
  game.mode = 'ending';
  sound.finish(mine - theirs);
  if (game.setup.league) menus.finish(match.score);
  $('otra-vez').hidden = game.setup.league;
  $('cambiar').textContent = game.setup.league ? 'Ver la tabla' : 'Volver al menú';
  ending.hidden = false;
  document.body.classList.remove('en-partido');
  $(game.setup.league ? 'cambiar' : 'otra-vez').focus({ preventScroll: true });
}

function showCover() {
  game.mode = 'cover';
  sound.stop();
  sound.select();
  showDemo();
  ending.hidden = true;
  cover.hidden = false;
  cover.scrollTop = 0;
  document.body.classList.remove('en-partido');
  $('jugar').focus({ preventScroll: true });
}

function play(setup, rival = setup.rival ?? pick(TEAMS.filter((team) => team !== setup.mine && team !== game.rival))) {
  Object.assign(game, { setup, rival, level: setup.level });
  say('');
  setTeams([setup.mine, rival]);
  startMatch({ level: game.level });
  game.mode = 'playing';
  sound.begin();
  cover.hidden = true;
  ending.hidden = true;
  view.tip = TIP_TIME;
  tip.classList.add('visible');
  document.body.classList.add('en-partido');
  controls.release();
  document.activeElement?.blur();
}

function pause() {
  if (game.mode !== 'playing') return;

  game.mode = 'paused';
  sound.stop();
  controls.release();
  Object.assign(match.active, { charge: 0, charging: false });
  $('menu-liga').hidden = !game.setup.league;
  menu.returnValue = '';
  menu.showModal();
}

function resume() {
  game.mode = 'playing';
  sound.resume();
  controls.release();
  view.last = performance.now();
}

function navigate(panel) {
  const { up, down, left, right, accept, back } = controls.menu();
  const stops = [...panel.querySelectorAll('button, a[href], input:checked, input[type="range"]')]
    .filter((stop) => stop.getClientRects().length);
  const current = document.activeElement;
  const place = stops.indexOf(current);

  if (back && panel === menu) {
    menu.close();
    return;
  }

  if (up || down) {
    stops[place < 0 ? 0 : (place + (down ? 1 : -1) + stops.length) % stops.length].focus();
    sound.select();
  }

  if ((left || right) && current.type === 'range') {
    current.valueAsNumber += right ? 1 : -1;
    current.dispatchEvent(new Event('input'));
  }

  if ((left || right) && current.type === 'radio') {
    const options = [...panel.querySelectorAll(`input[name="${current.name}"]:enabled`)];
    const next = options[(options.indexOf(current) + (right ? 1 : -1) + options.length) % options.length];

    next.checked = true;
    next.focus();
    next.dispatchEvent(new Event('change', { bubbles: true }));
  }

  if (accept) {
    if (current.type === 'radio') menus.accept(current);
    else if (place >= 0) current.click();
    else stops.find((stop) => stop.matches('button'))?.focus();
  }
}

function showRole() {
  const attacking = (match.owner ?? match.passTarget)?.team === 0;

  if (attacking === game.attacking) return;

  game.attacking = attacking;
  document.body.classList.toggle('sin-balon', !attacking);
  touchButtons.pass.setAttribute('aria-label', attacking ? 'Pase' : 'Cambiar de jugador');
  touchButtons.shoot.setAttribute('aria-label', attacking ? 'Tiro: mantén para cargar' : 'Quitar el balón');
}

const HANDLERS = {
  wall({ point, speed, normal }) {
    if (speed < 3) return;

    view.hits[view.nextHit] = { point: add(point, normal, BALL_RADIUS), age: 0 };
    view.nextHit = (view.nextHit + 1) % view.hits.length;
    addSparks(point, scale(normal, -1), Math.min(12, Math.round(speed / 2)), sideColor(point[0]));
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
  block({ point }) {
    addSparks(point, [0, 0.8, 0], 8, WHITE);
  },
  save({ point, player }) {
    addSparks(point, [0, 0.8, 0], 20, game.teams[player.team].glow);
    view.shake = Math.max(view.shake, 0.3);
    view.cheer = Math.max(view.cheer, 0.6);
  },
  steal({ point, player }) {
    addSparks(point, [0, 0.5, 0], 12, game.teams[player.team].glow);
  },
  resist({ point, player }) {
    addSparks(point, [0, 0.9, 0], 16, game.teams[player.team].glow);
  },
  goal({ point, side, team, own }) {
    addSparks(point, [-side, 0.6, 0], 60, game.teams[team].glow);
    view.cheer = 1;
    view.shake = 0.8;
    if (game.mode === 'playing') say(own ? '¡En contra!' : '¡GOL!', { big: true, team });
  },
  kickoff() {
    view.fade = 0.55;
    view.trail = [];
    if (game.mode !== 'playing') return;
    if (match.clock === HALF_TIME && match.half === 1) say(`Rival: ${game.rival.name}`, { team: 1 });
    else say(match.half === 1 ? '1.er tiempo' : '2.º tiempo');
  },
  play() {
    say('');
  },
  half() {
    if (game.mode === 'playing') say(`Descanso · ${match.score.join(' - ')}`);
  },
  end() {
    if (game.mode === 'playing') showEnding();
    else showDemo();
  },
};

function updateBoard() {
  const seconds = Math.ceil(match.clock);
  const text = [
    match.score.join('-'), `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, match.half,
  ];

  if (game.shown === text.join()) return;

  game.shown = text.join();
  match.score.forEach((goals, team) => { $(`goles-${team}`).textContent = goals; });
  $('reloj').textContent = text[1];
  $('tiempo').textContent = match.half === 1 ? '1.er tiempo' : '2.º tiempo';
  board.classList.toggle('apura', match.clock <= 10 && match.phase === 'play');
}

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
  view.cheer = match.phase === 'goal' ? 1 : view.cheer * Math.exp(-1.6 * delta);
  view.shake *= Math.exp(-6 * delta);
  view.fade = Math.max(0, view.fade - delta * 1.8);

  if (view.tip > 0 && match.phase === 'play') {
    view.tip -= delta;
    if (view.tip <= 0) tip.classList.remove('visible');
  }
}

function tension() {
  if (match.phase !== 'play') return 0;

  return clamp((Math.abs(match.ball.position[0]) - 7) / 12, 0, 1) * 0.7 + (match.shot ? 0.3 : 0);
}

function camera(delta) {
  const { ball, active: player } = match;
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const blend = 1 - Math.exp(-3.4 * delta);
  const wanted = [
    ball.position[0] * 0.8 + player.position[0] * 0.2 + clamp(ball.velocity[0] * 0.16, -2.5, 2.5),
    ball.position[2] * 0.8 + player.position[1] * 0.2,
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

function drawMarkers(addSprite, { right, up }) {
  const { active, owner } = match;
  const ring = (player, size, alpha) => {
    const [x, z] = player.position;

    addSprite([x, 0.03, z], [0, 0, size], [size, 0, 0], SPRITE.ring, game.teams[player.team].glow, alpha);
  };

  if (owner && owner !== active) ring(owner, 0.75, 0.45);
  if (game.mode !== 'playing') return;

  const [x, z] = active.position;
  const forward = [Math.sin(active.yaw), 0, Math.cos(active.yaw)];
  const side = [forward[2], 0, -forward[0]];
  const height = 3 + Math.sin(view.time * 4) * 0.06 * motion();

  ring(active, 0.85, 1.3);
  addSprite(add([x, 0.03, z], forward, 1.12), scale(forward, 0.17), scale(side, 0.2), SPRITE.arrow, game.teams[0].glow, 1.6);
  addSprite([x, height, z], scale(up, -0.2), scale(right, 0.24), SPRITE.arrow, WHITE, 1.5);
}

function drawSprites(addSprite, camera3d) {
  const { eye } = camera3d;
  const trail = match.lastTouch ? game.teams[match.lastTouch.team].glow : WHITE;

  drawMarkers(addSprite, camera3d);

  for (let i = 1; i < view.trail.length; i += 1) {
    const [a, b] = [view.trail[i - 1], view.trail[i]];
    const part = b.life / TRAIL_LIFE;

    if (b.power > 0.02 && Math.hypot(...sub(b.position, a.position)) > 0.01) {
      drawBeam(addSprite, eye, a.position, b.position, BALL_RADIUS * (0.35 + part * 0.6), trail, part * part * b.power * 1.1);
    }
  }

  view.sparks.forEach(({ position, velocity, life, color }) => {
    drawBeam(addSprite, eye, position, add(position, velocity, 0.03), 0.035, color, Math.min(1, life * 4) * 2);
  });
}

function draw(delta) {
  const { ball, active, owner } = match;
  const focus = owner ?? active;
  const [left, right] = sides();

  renderer.clearInstances();
  renderer.addInstance('ball', multiply(translation(ball.position), view.spin));
  match.players.forEach((player) => {
    const palette = player.team + (player.keeper ? game.teams.length : 0);
    const { id } = game.teams[player.team];

    poseBody(player, id, view.time + player.role * 0.7, (part, matrix) => {
      renderer.addInstance(`${id}-${part}`, matrix, palette);
      if (auras.has(id)) renderer.addInstance(`${id}-${part}-aura`, matrix, palette);
    });
  });
  renderer.render({
    camera: camera(delta),
    pitch: PITCH,
    sides: [left, right],
    palettes: game.palettes,
    time: view.time * motion(),
    fade: view.fade,
    ball: ball.position,
    net: view.net,
    cheer: view.cheer,
    hits: view.hits,
    lights: [
      { position: [-PITCH.length - 0.4, 1.6, 0], range: 8, color: scale(left, 1.4 + view.cheer) },
      { position: [PITCH.length + 0.4, 1.6, 0], range: 8, color: scale(right, 1.4 + view.cheer) },
      { position: add(ball.position, [0, 0.35, 0]), range: 2.6, color: [0.2, 0.5, 0.65] },
      { position: [focus.position[0], 0.7, focus.position[1]], range: 2.8, color: scale(game.teams[focus.team].glow, 0.5) },
    ],
    drawSprites,
  }, delta);
}

function tick(now) {
  const delta = clamp((now - view.last) / 1000, 0.0001, 0.1);

  view.last = now;
  requestAnimationFrame(tick);

  if (game.mode === 'paused') {
    navigate(menu);
    if (game.redraw) draw(0);
    game.redraw = false;
    return;
  }

  view.time += delta;

  const input = game.mode === 'playing' ? controls.read() : null;

  if (game.mode === 'paused') return;
  if (!input) navigate(game.mode === 'cover' ? cover : ending);
  match.update(delta, input).forEach((event) => {
    if (game.mode === 'playing') sound.hear(event);
    HANDLERS[event.type]?.(event);
  });
  updateEffects(delta);
  updateBoard();
  showRole();
  if (game.mode !== 'cover') sound.update(delta, tension());

  const { active, owner, passTarget } = match;

  power.style.setProperty('--carga', active.charge.toFixed(3));
  power.classList.toggle('visible', game.mode === 'playing' && active.charging && (owner === active || passTarget === active));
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
  cover.hidden = true;
}

function start() {
  try {
    renderer = createRenderer(canvas, { text: createBoardText(), level: window.matchMedia('(pointer: coarse)').matches ? 2 : 0 });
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
  Object.entries(createBodies()).forEach(([id, { parts, aura }]) => {
    Object.entries(parts).forEach(([part, shape]) => {
      renderer.addModel(`${id}-${part}`, shape, { capacity: PLAYERS * 2, casts: true });
    });
    if (!aura) return;

    auras.add(id);
    Object.entries(aura).forEach(([part, shape]) => {
      renderer.addModel(`${id}-${part}-aura`, shape, { capacity: PLAYERS * 2, additive: true });
    });
  });
  renderer.addModel('glass', arena.glass, { fixed: true, additive: true });
  document.body.classList.add('jugando');
  $('jugar').focus({ preventScroll: true });
  view.last = performance.now();
  requestAnimationFrame(tick);
}

canvas.addEventListener('contextmenu', (event) => event.preventDefault());
$('otra-vez').addEventListener('click', () => play(game.setup));
$('cambiar').addEventListener('click', showCover);
$('boton-pausa').addEventListener('click', pause);
menu.addEventListener('close', () => {
  const choice = menu.returnValue;

  if (choice === 'reiniciar') play(game.setup, game.rival);
  else if (choice === 'portada') showCover();
  else resume();
});
menu.addEventListener('pointerdown', (event) => { game.pressed = event.target; });
menu.addEventListener('click', (event) => {
  if (event.target === menu && game.pressed === menu) menu.close();
});
document.addEventListener('keydown', (event) => {
  if (game.mode !== 'paused') return;
  if (event.repeat && ['KeyP', 'Escape'].includes(event.code)) event.preventDefault();
  else if (event.code === 'KeyP') menu.close();
});
document.addEventListener('pointerdown', () => document.body.classList.remove('con-mando'), true);
window.addEventListener('blur', pause);
window.addEventListener('resize', () => { game.redraw = true; });
canvas.addEventListener('webglcontextrestored', () => { game.redraw = true; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

showDemo();
start();
