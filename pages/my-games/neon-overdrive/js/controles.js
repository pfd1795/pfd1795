const DEAD_ZONE = 0.15;

const KEYS = {
  KeyW: 'throttle', ArrowUp: 'throttle', KeyS: 'brake', ArrowDown: 'brake',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  Space: 'handbrake', KeyR: 'reset', Enter: 'choose', NumpadEnter: 'choose',
};

const PAD = { a: 0, b: 1, y: 3, lt: 6, rt: 7, start: 9, left: 14, right: 15 };

function deadZone(value) {
  const size = Math.abs(value);

  return size < DEAD_ZONE ? 0 : Math.sign(value) * ((size - DEAD_ZONE) / (1 - DEAD_ZONE));
}

export function createControls({ buttons, isActive, onPause, onPad }) {
  const held = new Map();
  const pressed = new Set();
  const padBefore = [];
  let stickBefore = 0;

  const holds = (action) => [...held.values()].includes(action);

  function showTouch(visible) {
    document.body.classList.toggle('tactil', visible);
  }

  function release() {
    held.clear();
    pressed.clear();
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

    const key = KEYS[event.code];

    if (!key || (event.target instanceof Element && event.target.closest('button, a') && ['choose', 'handbrake'].includes(key))) return;

    event.preventDefault();
    showTouch(false);
    if (!event.repeat) pressed.add(key);
    if (key === 'handbrake' && !event.repeat) pressed.add('choose');
    held.set(event.code, key);
  });

  document.addEventListener('keyup', (event) => held.delete(event.code));

  document.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') showTouch(true);
    else if (event.pointerType === 'mouse') showTouch(false);
  }, true);

  Object.entries(buttons).forEach(([key, button]) => {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!isActive()) return;
      button.setPointerCapture(event.pointerId);
      button.classList.add('pulsado');
      pressed.add(key);
      held.set(button, key);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
      button.addEventListener(type, () => {
        button.classList.remove('pulsado');
        held.delete(button);
      });
    });
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  });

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
      const button = (i) => gamepad?.buttons[i]?.value ?? 0;
      const axis = (positive, negative) => Number(holds(positive)) - Number(holds(negative));
      const steer = axis('right', 'left') + deadZone(gamepad?.axes[0] ?? 0) + button(PAD.right) - button(PAD.left);
      const input = {
        steer: Math.max(-1, Math.min(1, steer)),
        throttle: Math.min(1, Number(holds('throttle')) + button(PAD.rt)),
        brake: Math.min(1, Number(holds('brake')) + button(PAD.lt)),
        handbrake: holds('handbrake') || button(PAD.a) > 0.5,
        reset: pressed.has('reset') || fresh.has(PAD.y),
      };

      if (fresh.has(PAD.start)) onPause();
      pressed.clear();

      return input;
    },
    menu() {
      const gamepad = pad();
      const fresh = padPresses(gamepad);
      const stick = gamepad?.axes[0] ?? 0;
      const flick = Math.abs(stick) > 0.6 && Math.abs(stickBefore) <= 0.6 ? Math.sign(stick) : 0;
      const result = {
        previous: pressed.has('left') || fresh.has(PAD.left) || flick < 0,
        next: pressed.has('right') || fresh.has(PAD.right) || flick > 0,
        choose: pressed.has('choose') || fresh.has(PAD.a) || fresh.has(PAD.start),
      };

      stickBefore = stick;
      pressed.clear();

      return result;
    },
    resume() {
      const fresh = padPresses(pad());

      return fresh.has(PAD.start) || fresh.has(PAD.b);
    },
  };
}
