const KEYS = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right',
  ArrowRight: 'right', KeyJ: 'pass', KeyZ: 'pass', KeyK: 'shoot', KeyX: 'shoot', KeyL: 'sprint', ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
};
const PAD = { a: 0, b: 1, x: 2, rb: 5, rt: 7, start: 9, up: 12, down: 13, left: 14, right: 15 };
const DEAD_ZONE = 0.2;
const FLICK = 0.6;
const STICK = { radius: 52, dead: 0.16, sprint: 1.5 };
const NO_MOVE = [0, 0];

function deadZone([x, y], dead) {
  const size = Math.hypot(x, y);

  if (size < dead) return NO_MOVE;

  const part = Math.min(1, (size - dead) / (1 - dead)) / size;

  return [x * part, y * part];
}

export function createControls({ buttons, zone, stick, isActive, onPause, onPad }) {
  const held = new Map();
  const pressed = new Set();
  const padBefore = [];
  const thumb = { id: null, from: NO_MOVE, move: NO_MOVE, sprint: false };
  let flickBefore = [0, 0];

  const holds = (action) => [...held.values()].includes(action);

  function showTouch(visible) {
    document.body.classList.toggle('tactil', visible);
  }

  function dropStick() {
    Object.assign(thumb, { id: null, move: NO_MOVE, sprint: false });
    stick.classList.remove('visible', 'corre');
  }

  function release() {
    held.clear();
    pressed.clear();
    dropStick();
    Object.values(buttons).forEach((button) => button.classList.remove('pulsado'));
  }

  document.addEventListener('keydown', (event) => {
    if (!isActive() || event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.code === 'KeyP' || event.code === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) onPause();
      return;
    }

    const action = KEYS[event.code];

    if (!action) return;

    event.preventDefault();
    showTouch(false);
    if (event.repeat) return;
    held.set(event.code, action);
    pressed.add(action);
  });
  document.addEventListener('keyup', (event) => held.delete(event.code));

  document.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') showTouch(true);
    else if (event.pointerType === 'mouse') showTouch(false);
  }, true);

  Object.entries(buttons).forEach(([action, button]) => {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!isActive()) return;
      button.setPointerCapture(event.pointerId);
      button.classList.add('pulsado');
      pressed.add(action);
      held.set(button, action);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
      button.addEventListener(type, () => {
        button.classList.remove('pulsado');
        held.delete(button);
      });
    });
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  });

  function moveStick(event) {
    const away = [event.clientX - thumb.from[0], event.clientY - thumb.from[1]].map((value) => value / STICK.radius);
    const size = Math.hypot(...away);
    const shown = away.map((value) => (value / Math.max(1, size)) * STICK.radius);

    thumb.move = deadZone(away, STICK.dead);
    thumb.sprint = size > STICK.sprint;
    stick.classList.toggle('corre', thumb.sprint);
    stick.style.setProperty('--x', `${shown[0].toFixed(1)}px`);
    stick.style.setProperty('--y', `${shown[1].toFixed(1)}px`);
  }

  zone.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (!isActive() || thumb.id !== null) return;
    zone.setPointerCapture(event.pointerId);
    Object.assign(thumb, { id: event.pointerId, from: [event.clientX, event.clientY] });
    stick.style.left = `${event.clientX}px`;
    stick.style.top = `${event.clientY}px`;
    stick.classList.add('visible');
    moveStick(event);
  });
  zone.addEventListener('pointermove', (event) => {
    if (event.pointerId === thumb.id) moveStick(event);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
    zone.addEventListener(type, (event) => {
      if (event.pointerId === thumb.id) dropStick();
    });
  });
  zone.addEventListener('contextmenu', (event) => event.preventDefault());

  showTouch(window.matchMedia('(pointer: coarse)').matches);

  function pad() {
    const pads = navigator.getGamepads?.() ?? [];

    return [...pads].find((gamepad) => gamepad?.connected && gamepad.mapping === 'standard') ?? null;
  }

  function padPresses(gamepad) {
    const now = gamepad ? gamepad.buttons.map((button) => button.pressed) : [];
    const fresh = new Set();

    now.forEach((down, i) => {
      if (down && !padBefore[i]) fresh.add(i);
    });
    padBefore.length = 0;
    padBefore.push(...now);

    if (fresh.size) {
      showTouch(false);
      onPad();
    }

    return fresh;
  }

  return {
    release,
    read() {
      const gamepad = pad();
      const fresh = padPresses(gamepad);
      const down = (...list) => list.some((i) => gamepad?.buttons[i]?.pressed);
      const axis = (positive, negative) => Number(holds(positive)) - Number(holds(negative));
      const cross = (positive, negative) => Number(Boolean(down(positive))) - Number(Boolean(down(negative)));
      const lever = deadZone([gamepad?.axes[0] ?? 0, gamepad?.axes[1] ?? 0], DEAD_ZONE);
      const move = [
        axis('right', 'left') + cross(PAD.right, PAD.left) + lever[0] + thumb.move[0],
        axis('down', 'up') + cross(PAD.down, PAD.up) + lever[1] + thumb.move[1],
      ];
      const size = Math.hypot(...move);
      const input = {
        move: size > 1 ? move.map((value) => value / size) : move,
        sprint: holds('sprint') || thumb.sprint || down(PAD.rb, PAD.rt),
        pass: pressed.has('pass') || fresh.has(PAD.a),
        shootPressed: pressed.has('shoot') || fresh.has(PAD.b) || fresh.has(PAD.x),
        shoot: holds('shoot') || down(PAD.b, PAD.x),
      };

      pressed.clear();
      if (fresh.has(PAD.start)) onPause();

      return input;
    },
    menu() {
      const gamepad = pad();
      const fresh = padPresses(gamepad);
      const now = [gamepad?.axes[0] ?? 0, gamepad?.axes[1] ?? 0];
      const flick = now.map((value, i) => (Math.abs(value) > FLICK && Math.abs(flickBefore[i]) <= FLICK ? Math.sign(value) : 0));

      flickBefore = now;

      return {
        up: fresh.has(PAD.up) || flick[1] < 0,
        down: fresh.has(PAD.down) || flick[1] > 0,
        left: fresh.has(PAD.left) || flick[0] < 0,
        right: fresh.has(PAD.right) || flick[0] > 0,
        accept: fresh.has(PAD.a),
        back: fresh.has(PAD.b) || fresh.has(PAD.start),
      };
    },
  };
}
