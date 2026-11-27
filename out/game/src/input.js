import { TURKEY } from './config.js';

const JUMP_KEYS = new Set(['Space', 'KeyW', 'ArrowUp']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyJ']);
const DUCK_KEYS = new Set(['KeyS', 'ArrowDown']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const CONFIRM_KEYS = new Set(['Space', 'Enter']);
const MUTE_KEYS = new Set(['KeyM']);
const RESTART_KEYS = new Set(['KeyR']);
const DOUBLE_TAP_MS = 260;

export function createInput(target) {
  const input = {
    jumpBuffer: 0,
    dashBuffer: 0,
    duckBuffer: 0,
    jumpHeld: false,
    duckHeld: false,
    leftHeld: false,
    rightHeld: false,
    confirm: 0,
    pause: 0,
    restart: 0,
    mute: 0,

    direction() {
      return (this.rightHeld ? 1 : 0) - (this.leftHeld ? 1 : 0);
    },

    takeConfirm() {
      const value = this.confirm;
      this.confirm = 0;
      return value;
    },

    takePause() {
      const value = this.pause;
      this.pause = 0;
      return value;
    },

    takeRestart() {
      const value = this.restart;
      this.restart = 0;
      return value;
    },

    takeMute() {
      const value = this.mute;
      this.mute = 0;
      return value;
    },

    tick(dt) {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      this.dashBuffer = Math.max(0, this.dashBuffer - dt);
      this.duckBuffer = Math.max(0, this.duckBuffer - dt);
    },

    clear() {
      this.jumpBuffer = 0;
      this.dashBuffer = 0;
      this.duckBuffer = 0;
      this.confirm = 0;
      this.pause = 0;
      this.restart = 0;
      this.mute = 0;
      this.leftHeld = false;
      this.rightHeld = false;
      this.jumpHeld = false;
      this.duckHeld = false;
    },
  };

  let lastRightTap = -1e9;

  function onKeyDown(event) {
    const code = event.code;
    if (JUMP_KEYS.has(code)) {
      if (!event.repeat) input.jumpBuffer = TURKEY.jumpBufferTime;
      input.jumpHeld = true;
      if (CONFIRM_KEYS.has(code) && !event.repeat) input.confirm = 1;
      event.preventDefault();
      return;
    }
    if (DASH_KEYS.has(code)) {
      if (!event.repeat) input.dashBuffer = TURKEY.dashBufferTime;
      event.preventDefault();
      return;
    }
    if (code === 'ArrowRight' || code === 'KeyD') {
      input.rightHeld = true;
      if (code === 'ArrowRight' && !event.repeat) {
        const now = performance.now();
        if (now - lastRightTap <= DOUBLE_TAP_MS) input.dashBuffer = TURKEY.dashBufferTime;
        lastRightTap = now;
      }
      event.preventDefault();
      return;
    }
    if (code === 'ArrowLeft' || code === 'KeyA') {
      input.leftHeld = true;
      event.preventDefault();
      return;
    }
    if (DUCK_KEYS.has(code)) {
      if (!event.repeat) input.duckBuffer = 0.16;
      input.duckHeld = true;
      event.preventDefault();
      return;
    }
    if (PAUSE_KEYS.has(code)) {
      if (!event.repeat) input.pause = 1;
      event.preventDefault();
      return;
    }
    if (CONFIRM_KEYS.has(code)) {
      if (!event.repeat) input.confirm = 1;
      event.preventDefault();
      return;
    }
    if (RESTART_KEYS.has(code)) {
      if (!event.repeat) input.restart = 1;
      event.preventDefault();
      return;
    }
    if (MUTE_KEYS.has(code)) {
      if (!event.repeat) input.mute = 1;
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    const code = event.code;
    if (JUMP_KEYS.has(code)) input.jumpHeld = false;
    else if (DUCK_KEYS.has(code)) input.duckHeld = false;
    else if (code === 'ArrowRight' || code === 'KeyD') input.rightHeld = false;
    else if (code === 'ArrowLeft' || code === 'KeyA') input.leftHeld = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => input.clear());

  if (target) {
    target.addEventListener('pointerdown', (event) => {
      input.confirm = 1;
      if (event.pointerType === 'mouse') event.preventDefault();
    });
    target.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  return input;
}
