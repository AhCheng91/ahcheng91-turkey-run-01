const ACTION_KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  slide: ['ArrowDown', 'KeyS'],
  dash: ['ShiftLeft', 'ShiftRight'],
  decoy: ['KeyE'],
  mute: ['KeyM'],
  pause: ['KeyP', 'Escape'],
  restart: ['KeyR'],
};

const PREVENT_KEYS = new Set(Object.values(ACTION_KEYS).flat());

export function createInput({ onMute = () => {} } = {}) {
  const held = new Set();
  const pressed = new Set();
  const released = new Set();

  const onKeyDown = (event) => {
    if (PREVENT_KEYS.has(event.code)) event.preventDefault();
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
    if (event.code === 'KeyM' && !event.repeat) onMute();
  };
  const onKeyUp = (event) => {
    if (PREVENT_KEYS.has(event.code)) event.preventDefault();
    held.delete(event.code);
    released.add(event.code);
  };
  const onBlur = () => {
    held.clear();
    pressed.clear();
    released.clear();
  };

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp, { passive: false });
  window.addEventListener('blur', onBlur);

  return {
    down(action) {
      return (ACTION_KEYS[action] || []).some((key) => held.has(key));
    },
    take(action) {
      const keys = ACTION_KEYS[action] || [];
      const index = keys.findIndex((key) => pressed.has(key));
      if (index < 0) return false;
      for (const key of keys) pressed.delete(key);
      return true;
    },
    wasReleased(action) {
      const keys = ACTION_KEYS[action] || [];
      const found = keys.some((key) => released.has(key));
      if (found) for (const key of keys) released.delete(key);
      return found;
    },
    takeStart() {
      const startKeys = ['Space', 'Enter'];
      const found = startKeys.some((key) => pressed.has(key));
      if (found) for (const key of startKeys) pressed.delete(key);
      return found;
    },
    clearEdges() {
      pressed.clear();
      released.clear();
    },
    inject(action) {
      const key = ACTION_KEYS[action]?.[0];
      if (key) pressed.add(key);
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    },
  };
}
