const MOUSE_SPEED = 0.0021;
const TOUCH_SPEED = 0.0062;
const KEY_TURN = 2.1;
const STICK_RADIUS = 52;
const RUN_THRESHOLD = 0.92;

const KEYS = {
  KeyW: 'forward', KeyS: 'back', KeyA: 'left', KeyD: 'right',
  ArrowLeft: 'turnLeft', ArrowRight: 'turnRight', ArrowUp: 'lookUp', ArrowDown: 'lookDown',
  ShiftLeft: 'run', ShiftRight: 'run', Space: 'jump', KeyF: 'fire', KeyE: 'action',
};

export function createControls(canvas, { stick, buttons, isPlaying, onPause, onResume }) {
  const held = new Set();
  const pressed = new Set();
  const look = [0, 0];
  const move = { id: null, origin: [0, 0], x: 0, y: 0 };
  const lookPointers = new Map();
  let mouseFire = false;

  function showTouch(visible) {
    document.body.classList.toggle('tactil', visible);
  }

  function isLocked() {
    return document.pointerLockElement === canvas;
  }

  async function lock() {
    if (!canvas.requestPointerLock || document.body.classList.contains('tactil')) return;

    try {
      await canvas.requestPointerLock();
    } catch {
      mouseFire = false;
    }
  }

  function moveStick(event) {
    const dx = event.clientX - move.origin[0];
    const dy = event.clientY - move.origin[1];
    const length = Math.hypot(dx, dy);
    const limit = length > STICK_RADIUS ? STICK_RADIUS / length : 1;

    move.x = (dx * limit) / STICK_RADIUS;
    move.y = (-dy * limit) / STICK_RADIUS;
    stick.style.setProperty('--x', `${dx * limit}px`);
    stick.style.setProperty('--y', `${dy * limit}px`);
  }

  function dropStick() {
    Object.assign(move, { id: null, x: 0, y: 0 });
    stick.classList.remove('activa');
    stick.removeAttribute('style');
  }

  function turn(event) {
    const last = lookPointers.get(event.pointerId);

    if (!last) return;

    look[0] += (event.clientX - last[0]) * TOUCH_SPEED;
    look[1] += (event.clientY - last[1]) * TOUCH_SPEED;
    lookPointers.set(event.pointerId, [event.clientX, event.clientY]);
  }

  function release() {
    held.clear();
    pressed.clear();
    lookPointers.clear();
    look.fill(0);
    mouseFire = false;
    dropStick();
    Object.values(buttons).forEach((button) => button.classList.remove('pulsado'));
  }

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (!isPlaying()) {
      if (event.code === 'KeyP' && !event.repeat) onResume();
      return;
    }

    if (event.code === 'KeyP' || event.code === 'Escape') {
      event.preventDefault();
      if (!event.repeat) onPause();
      return;
    }

    const key = KEYS[event.code];

    if (!key) return;

    event.preventDefault();
    if (!event.repeat) pressed.add(key);
    held.add(key);
  });

  document.addEventListener('keyup', (event) => held.delete(KEYS[event.code]));

  document.addEventListener('mousemove', (event) => {
    if (!isLocked() || !isPlaying()) return;

    look[0] += event.movementX * MOUSE_SPEED;
    look[1] += event.movementY * MOUSE_SPEED;
  });

  document.addEventListener('pointerlockchange', () => {
    if (!isLocked() && isPlaying()) onPause();
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  canvas.addEventListener('pointerdown', (event) => {
    if (!isPlaying()) return;

    if (event.pointerType === 'mouse') {
      showTouch(false);
      if (!isLocked()) lock();
      return;
    }

    showTouch(true);
    canvas.setPointerCapture(event.pointerId);

    if (event.clientX < window.innerWidth * 0.45 && move.id === null) {
      move.id = event.pointerId;
      move.origin = [event.clientX, event.clientY];
      stick.style.left = `${event.clientX}px`;
      stick.style.top = `${event.clientY}px`;
      stick.classList.add('activa');
    } else {
      lookPointers.set(event.pointerId, [event.clientX, event.clientY]);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId === move.id) moveStick(event);
    else turn(event);
  });

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
    canvas.addEventListener(type, (event) => {
      if (event.pointerId === move.id) dropStick();
      lookPointers.delete(event.pointerId);
    });
  });

  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 0 && isLocked() && isPlaying()) mouseFire = true;
  });

  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) mouseFire = false;
  });

  Object.entries(buttons).forEach(([key, button]) => {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!isPlaying()) return;
      button.setPointerCapture(event.pointerId);
      button.classList.add('pulsado');
      lookPointers.set(event.pointerId, [event.clientX, event.clientY]);
      pressed.add(key);
      held.add(key);
    });
    button.addEventListener('pointermove', turn);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
      button.addEventListener(type, (event) => {
        button.classList.remove('pulsado');
        lookPointers.delete(event.pointerId);
        held.delete(key);
      });
    });
  });

  showTouch(window.matchMedia('(pointer: coarse)').matches);

  return {
    lock,
    release,
    unlock() {
      if (isLocked()) document.exitPointerLock();
    },
    read(delta) {
      const axis = (positive, negative) => Number(held.has(positive)) - Number(held.has(negative));
      const input = {
        x: axis('right', 'left') + move.x,
        y: axis('forward', 'back') + move.y,
        run: held.has('run') || Math.hypot(move.x, move.y) > RUN_THRESHOLD,
        jump: pressed.has('jump'),
        action: pressed.has('action'),
        fire: held.has('fire') || pressed.has('fire') || mouseFire,
        yaw: -look[0] - axis('turnRight', 'turnLeft') * KEY_TURN * delta,
        pitch: -look[1] + axis('lookUp', 'lookDown') * KEY_TURN * 0.7 * delta,
      };

      pressed.clear();
      look.fill(0);

      return input;
    },
  };
}
