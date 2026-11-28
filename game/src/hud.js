/* Legible corner instruments: score, three-act progress, pursuit, abilities, feathers, combos. */
import { RUN, VIEW, MOTION, PALETTE as P, STAGES, clamp } from './config.js';
import { roundRect, drawText, inkLine, paperPath, oval } from './lighting.js';
import { drawCorn } from './pickups.js';
import { drawPlayComposition } from './shots.js';
export const number = value => Math.floor(value).toLocaleString('en-US');
export function drawFeather(ctx, x, y, filled = true, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(.38); ctx.scale(scale, scale); ctx.globalAlpha *= filled ? 1 : .22;
  paperPath(ctx, 'M0 14 C-17 4-15-15-2-24 Q12-24 12-10 Q12 3 0 14Z', filled ? '#FFF0BA' : '#C6AB8C', filled ? '#D5A45C' : '#87715D', '#8B6746', 1.4, -24, 14);
  inkLine(ctx, 'M0 14 L0-19 M0-2 L-7-9 M0 5 L7-4', '#FFF4D2', 1); ctx.restore();
}
function drawAbilityChip(ctx, x, w, key, label, ready = 1, active = false) {
  roundRect(ctx, x, 650, w, 43, 7, active ? '#6C6746EE' : '#342936E8', active ? '#414B3AEF' : '#272432E8', active ? '#EAC77F' : '#967B5A', 1.3);
  const keyW = key === 'SPACE' ? 53 : key === 'SHIFT' ? 49 : 28;
  roundRect(ctx, x + 8, 660, keyW, 23, 4, '#F0DCAD', '#C6AE83', '#BC9A68', 1);
  drawText(ctx, key, x + 8 + keyW / 2, 677, key.length > 2 ? 11 : 14, '#473538', { align: 'center', outline: 0, shadow: 0 });
  drawText(ctx, label, x + keyW + 23, 677, 12, ready < 1 ? '#C6AA87' : P.cream, { spacing: .2, outline: 1 });
  if (key === 'SHIFT') {
    ctx.beginPath(); ctx.arc(x + w - 14, 671, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ready);
    ctx.strokeStyle = P.butter; ctx.lineWidth = 2; ctx.stroke();
  }
}
export function drawControlsRow(ctx, y = 666) {
  const groups = [['SPACE', 'JUMP'], ['SPACE', 'FLAP'], ['S', 'SLIDE'], ['SHIFT', 'DASH'], ['E', 'DECOY']];
  const widths = [152, 152, 124, 152, 130], gap = 20;
  let x = (1280 - widths.reduce((a, b) => a + b, 0) - gap * 4) / 2;
  let i = 0;
  for (const [key, action] of groups) {
    const keyW = key.length > 2 ? 57 : 28;
    roundRect(ctx, x, y - 15, keyW, 30, 4, '#F2DFB5', '#CFB684', '#93714A', 1.3);
    drawText(ctx, key, x + keyW / 2, y + 5, key.length > 2 ? 12 : 16, '#453439', { align: 'center', outline: 0, shadow: 0 });
    drawText(ctx, action, x + keyW + 10, y + 5, 13, '#F1DFC0', { spacing: 1, outline: 2 });
    x += widths[i++] + gap;
  }
}
export function drawHud(ctx, game, time, options = {}) {
  if (options.title || game.mode === 'title') return;
  // Acknowledge the retired visual toast. Scoring and slow motion use their own state;
  // comboTime now owns the lifetime of the single close-shave badge.
  game.closeShave = 0;
  drawPlayComposition(ctx, game, time);
  ctx.save();
  roundRect(ctx, 27, 20, 204, 112, 10, '#392C35DB', '#302733DB', '#A5885C88', 1);
  drawText(ctx, 'SCORE', 44, 43, 12, P.butter, { spacing: 2.5, outline: 1 });
  drawText(ctx, number(game.score), 43, 80, 34, P.cream, { spacing: 1, outline: 2 });
  drawText(ctx, `BEST ${number(game.best)}`, 45, 100, 12, '#D6BD97', { spacing: 1, outline: 1 });
  drawCorn(ctx, 53, 118, .25, -.5);
  drawText(ctx, `${game.corn}`, 66, 123, 14, P.butter, { outline: 1 });
  drawText(ctx, `DECOYS ×${game.ammo}`, 111, 123, 12, '#EFDCB7', { spacing: .2, outline: 1 });
  const barX = 450, barW = 380;
  roundRect(ctx, 435, 20, 410 * .9, 90, 10, '#392C35DB', '#302733DB', '#A5885C88', 1);
  drawText(ctx, `${number(game.distance)}`, 635, 59, 34, P.cream, { align: 'right', outline: 2 });
  drawText(ctx, '/ 2,100 m', 646, 56, 12, '#DCC8A9', { outline: 1 });
  roundRect(ctx, barX - 2, 69, barW - 36, 10, 4, '#332C38', '#332C38', '#A2855D', 1);
  for (let i = 0; i < 3; i++) {
    const progress = clamp((game.distance - i * 700) / 700, 0, 1);
    const segment = (barW - 40) / 3;
    if (progress > 0) roundRect(ctx, barX + i * segment, 72, (segment - 4) * progress, 4, 2, i < game.stage ? '#F7EAD3' : '#F6C667', i < game.stage ? '#DFC9A2' : '#D49140', '#F6C667', 0);
    if (i > 0) inkLine(ctx, `M${barX + i * segment - 2} 69 v10`, '#B99D77', 1);
    drawText(ctx, STAGES[i].short, barX + (i + .5) * segment, 99, 12, i === game.stage ? P.butter : i < game.stage ? P.cream : '#B4A38F', { align: 'center', spacing: 1, outline: 1 });
  }
  const gap = Math.ceil(game.farmer.gap), dangerous = gap <= 4;
  const alarm = dangerous ? '#EF9271' : P.butter;
  roundRect(ctx, 1024, 20, 229, 91, 10, dangerous ? '#68352DDB' : '#392C35DB', '#302733DB', dangerous ? '#C57854' : '#A5885C88', 1);
  drawText(ctx, 'FARMER', 1041, 43, 12, '#E8D1AA', { spacing: 2, outline: 1 });
  drawText(ctx, `${gap} m`, 1235, 57, 34, alarm, { align: 'right', outline: 2 });
  roundRect(ctx, 1041, 66, 194, 10, 4, '#231E2C', '#231E2C', '#6F5849', 1);
  roundRect(ctx, 1043, 68, Math.max(5, 190 * gap / RUN.maximumGap), 6, 2, dangerous ? '#F18D61' : '#E4B86D', dangerous ? '#B94B37' : '#A17743', '#E4B86D', 0);
  drawText(ctx, game.farmer.state, 1041, 98, 12, alarm, { spacing: 3, outline: 1 });
  if (!options.title) {
    drawAbilityChip(ctx, 30, 203, 'SPACE', 'JUMP / FLAP', 1, !game.turkey.grounded);
    drawAbilityChip(ctx, 243, 171, 'S', 'SLIDE / HIDE', 1, game.turkey.state === 'slide' || game.turkey.hidden);
    drawAbilityChip(ctx, 424, 203, 'SHIFT', 'DASH 1.2s', 1 - game.turkey.dashCooldown / MOTION.dashCooldown, game.turkey.dash > 0);
    drawAbilityChip(ctx, 637, 158, 'E', `DECOY ×${game.ammo}`, game.ammo > 0 ? 1 : 0, game.farmer.distracted > 0);
    ctx.save(); ctx.globalAlpha = .55;
    drawText(ctx, 'P PAUSE     M SOUND', 640, 706, 11, '#E9D5B0', { align: 'center', spacing: 1, outline: 0, shadow: 0 }); ctx.restore();
    drawText(ctx, 'LIVES', 1165, 648, 10, '#E0CBA9', { align: 'center', spacing: 2, outline: 1 });
    for (let i = 0; i < 3; i++) drawFeather(ctx, 1129 + i * 37, 679, i < game.feathers, 1);
    if (game.combo > 0 && game.comboTime > 0) {
      roundRect(ctx, 700, 150, 280, 48, 10, '#6B442EDB', '#422F2EDB', '#D6AD69', 1.5);
      drawText(ctx, game.shot === 'farmyard' ? 'CLOSE SHAVE +50' : `x${game.combo} CLOSE SHAVE`, 840, 181, 21, '#FFE4A1', { serif: true, align: 'center', outline: 1, spacing: .5 });
    }
  }
  ctx.restore();
}
