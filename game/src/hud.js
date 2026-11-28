import { clamp } from './random.js';

const number = (value) => Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));

export function createHUD() {
  const root = document.querySelector('#hud');
  const score = document.querySelector('#hud-score');
  const distance = document.querySelector('#hud-distance');
  const stageName = document.querySelector('#hud-stage');
  const stageMarker = document.querySelector('#stage-marker');
  const stageProgress = document.querySelector('.stage-progress');
  const lives = document.querySelector('#hud-lives');
  const gapValue = document.querySelector('#hud-gap');
  const gapFill = document.querySelector('#gap-fill');
  const decoyCount = document.querySelector('#decoy-count');
  const popup = document.querySelector('#hud-combo');
  const ribbon = document.querySelector('#stage-announcement');
  let popupLeft = '50%';
  let popupTimer = 0;
  let ribbonTimer = 0;
  let lastLives = -1;

  function renderLives(count) {
    lives.replaceChildren();
    for (let index = 0; index < 3; index += 1) {
      const drumstick = document.createElement('span');
      drumstick.className = `drumstick${index < count ? ' is-alive' : ' is-lost'}`;
      drumstick.setAttribute('aria-label', index < count ? 'life remaining' : 'life lost');
      drumstick.innerHTML = '<svg viewBox="0 0 44 30" aria-hidden="true"><path d="M26 17l9 5m0 0c5-1 8 3 4 5-2 1-4-1-4-3-1 3-5 3-6 0-1-2 2-4 6-2" fill="#fff0ce" stroke="#fff0ce" stroke-width="4" stroke-linecap="round"/><path d="M28 18C36 3 18-4 8 4-2 12 3 27 14 27c5 0 10-5 14-9Z" fill="#cc7e39" stroke="#f8d18b" stroke-width="1.3"/><path d="M9 8c4-4 9-4 12-1" fill="none" stroke="#edb965" stroke-width="3" stroke-linecap="round"/></svg>';
      lives.append(drumstick);
    }
  }

  return {
    setVisible(visible) {
      root.classList.toggle('is-hidden', !visible);
    },
    update(state) {
      score.textContent = number(state.score).toLocaleString('en-US');
      distance.textContent = `${Math.floor(state.distance || 0)} m`;
      stageName.textContent = state.stage?.title || 'THE FARMYARD';
      const segment = (state.distance || 0) / 900;
      const marker = 7 + clamp(segment, 0, 1) * 86;
      stageMarker.style.left = `${marker}%`;
      stageProgress.style.width = `${marker}%`;
      if (state.lives !== lastLives) { renderLives(clamp(number(state.lives), 0, 3)); lastLives = state.lives; }
      decoyCount.textContent = String(number(state.charges));
      const gap = clamp(Number.isFinite(state.gap) ? state.gap : 0, 0, 16);
      gapValue.textContent = `${Math.round(gap)} m`;
      gapFill.style.width = `${Math.pow(gap / 16, 3.7) * 100}%`;
      gapFill.classList.toggle('is-critical', gap < 4.5);
      if (popupTimer > 0) {
        popupTimer = Math.max(0, popupTimer - (state.dt ?? 1 / 60));
        popup.style.left = popupLeft;
        popup.style.opacity = String(Math.min(1, popupTimer * 3.5));
        popup.style.transform = `translate(-50%, ${-popupTimer * 22}px) scale(${1 + Math.sin((1 - popupTimer) * Math.PI) * 0.12})`;
      } else {
        popup.style.opacity = '0';
      }
      if (ribbonTimer > 0) {
        ribbonTimer = Math.max(0, ribbonTimer - (state.dt ?? 1 / 60));
        ribbon.classList.add('is-visible');
      } else {
        ribbon.classList.remove('is-visible');
      }
    },
    showCombo(combo, x = 0) {
      popup.querySelector('.popup-title').textContent = 'CLOSE SHAVE  +50';
      popup.querySelector('.popup-multiplier').textContent = `×${Math.max(1, Math.min(combo, 5))}`;
      popupLeft = `${50 + clamp(x, -2.3, 2.3) * 5.1}%`;
      popupTimer = 1.15;
      popup.style.opacity = '1';
      popup.classList.remove('is-bursting');
      requestAnimationFrame(() => popup.classList.add('is-bursting'));
    },
    announce(stage) {
      ribbon.textContent = stage.ribbon;
      ribbonTimer = 1.2;
      ribbon.classList.remove('is-visible');
      void ribbon.offsetWidth;
      ribbon.classList.add('is-visible');
    },
  };
}
