const KEYS = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right',
  ArrowRight: 'right', KeyJ: 'pass', KeyZ: 'pass', KeyK: 'shoot', KeyX: 'shoot', KeyL: 'sprint', ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
};

export function createControls({ isActive }) {
  const held = new Map();
  const pressed = new Set();
  const holds = (action) => [...held.values()].includes(action);

  function release() {
    held.clear();
    pressed.clear();
  }

  document.addEventListener('keydown', (event) => {
    const action = KEYS[event.code];

    if (!action || !isActive() || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault();
    if (event.repeat) return;
    held.set(event.code, action);
    pressed.add(action);
  });
  document.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) release();
  });

  return {
    release,
    read() {
      const axis = (positive, negative) => Number(holds(positive)) - Number(holds(negative));
      const move = [axis('right', 'left'), axis('down', 'up')];
      const size = Math.hypot(...move);
      const input = {
        move: size > 1 ? move.map((value) => value / size) : move,
        sprint: holds('sprint'),
        pass: pressed.has('pass'),
        shootPressed: pressed.has('shoot'),
        shoot: holds('shoot'),
      };

      pressed.clear();

      return input;
    },
  };
}
