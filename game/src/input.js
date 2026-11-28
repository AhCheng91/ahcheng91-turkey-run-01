/* Immediate keyboard and touch controls with a short, forgiving jump-press buffer. */
import { MOTION, VIEW } from './config.js';
const KEY_ACTION = { Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyS: 'slide', ArrowDown: 'slide', ShiftLeft: 'dash', ShiftRight: 'dash', KeyE: 'decoy', KeyP: 'pause', Escape: 'pause', KeyM: 'mute', Enter: 'jump' };
export function createInput(canvas, unlockAudio) {
  const held = new Set(), presses = new Map();
  const press = action => { if (!held.has(action)) presses.set(action, performance.now()); held.add(action); };
  window.addEventListener('keydown', event => {
    const action = KEY_ACTION[event.code];
    if (!action) return;
    event.preventDefault(); unlockAudio();
    if (!event.repeat) press(action);
  });
  window.addEventListener('keyup', event => { const action = KEY_ACTION[event.code]; if (action) { event.preventDefault(); held.delete(action); } });
  window.addEventListener('blur', () => held.clear());
  const pointers = new Map();
  canvas.addEventListener('pointerdown', event => {
    event.preventDefault(); unlockAudio(); canvas.focus(); canvas.setPointerCapture(event.pointerId);
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) * VIEW.width / box.width;
    const y = (event.clientY - box.top) * VIEW.height / box.height;
    let action = y > 620 ? (x < 220 ? 'jump' : x < 425 ? 'slide' : x < 625 ? 'dash' : x < 825 ? 'decoy' : 'jump') : 'jump';
    if (x > 1140 && y < 80) action = 'mute';
    pointers.set(event.pointerId, action); press(action);
  });
  const release = event => { held.delete(pointers.get(event.pointerId)); pointers.delete(event.pointerId); };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  return {
    held: action => held.has(action),
    take(action, seconds = action === 'jump' ? MOTION.jumpBuffer : 0.3) {
      const time = presses.get(action); if (time === undefined) return false;
      presses.delete(action); return performance.now() - time < seconds * 1000;
    },
    clear: () => { presses.clear(); held.clear(); },
  };
}
