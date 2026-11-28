/* Live attract title, pause veil, stage plaques, and illustrated freedom/dinner end screens. */
import { PALETTE as P, STAGES, VIEW } from './config.js';
import { roundRect, drawText, inkLine, paperPath, oval, drawGlow } from './lighting.js';
import { drawControlsRow, number, drawFeather } from './hud.js';
import { drawWoods } from './scenery.js';
import { drawTurkey, createTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawPumpkin } from './hazards.js';
import { drawPosterScene, drawComposedTurkey } from './shots.js';
function drawTitleFeather(ctx, x, y, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.rotate(-.45);
  paperPath(ctx, 'M0 31 C-43-3-23-50 3-61 Q29-58 18-27 Q17 1 0 31Z', '#F4D185', '#AC7644', '#70452E', 1.5, -60, 32);
  inkLine(ctx, 'M0 39 L3-51 M1-13 L-12-29 M1 3 L13-17', '#FDEDC1', 1.8); ctx.restore();
}
export function drawTitleScreen(ctx, game, time, muted) {
  drawPosterScene(ctx, game, time);
  ctx.save(); ctx.font = "700 90px Georgia, 'Times New Roman', serif"; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#2A1410'; ctx.fillStyle = '#F8EAD0';
  ctx.shadowColor = '#C98A3B'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 4;
  ctx.strokeText('FOWL PLAY', 76, 150); ctx.fillText('FOWL PLAY', 76, 150); ctx.restore();
  drawText(ctx, 'a Thanksgiving jailbreak', 76, 188, 28, '#F8EAD0', { serif: true, italic: true, weight: 400, outline: 1, stroke: '#2A1410', shadow: 0 });
  inkLine(ctx, 'M76 208 L410 208', '#C98A3B', 2);
  drawText(ctx, 'STAGE 3 - THE KITCHEN', 76, 234, 19, '#EAC88A', { spacing: 2.2, outline: 1, stroke: '#2A1410' });
  drawText(ctx, 'One bird. Three stages. No second helping.', 76, 262, 19, '#F8EAD0', { weight: 400, outline: 1, stroke: '#2A1410' });
  const bottom = ctx.createLinearGradient(0, 625, 0, 720); bottom.addColorStop(0, '#23171300'); bottom.addColorStop(1, '#21171BEF'); ctx.fillStyle = bottom; ctx.fillRect(0, 625, 1280, 95);
  ctx.save(); const pulse = .5 + Math.sin(time * 3) * .12;
  ctx.globalAlpha = pulse; ctx.filter = 'blur(5px)'; ctx.strokeStyle = '#EBC16B'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(836, 599, 247, 33, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  drawText(ctx, 'PRESS SPACE TO RUN', 836, 612, 36, '#F6C667', { serif: true, align: 'center', spacing: 1, outline: 3, stroke: '#2A1410' });
  drawControlsRow(ctx, 666);
  drawText(ctx, `SOUND ${muted ? 'OFF' : 'ON'} [M]`, 1180, 690, 13, '#E4CEAA', { align: 'center', spacing: .5, outline: 1 });
}
export function drawStagePlaque(ctx, stage, life) {
  if (life <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, life * 2);
  roundRect(ctx, 375, 158, 530, 82, 5, '#3E303BEE', '#2B2734EE', '#BC965D', 2);
  drawText(ctx, `STAGE ${stage + 1} — ${STAGES[stage].name}`, 640, 194, 26, '#F7DFAC', { serif: true, align: 'center', spacing: 1, outline: 2 });
  drawText(ctx, STAGES[stage].mood, 640, 221, 14, '#D4BFA0', { align: 'center', weight: 400, outline: 1 }); ctx.restore();
}
export function drawPauseScreen(ctx) {
  ctx.fillStyle = 'rgba(43,29,47,.78)'; ctx.fillRect(0, 0, 1280, 720);
  drawText(ctx, 'PAUSED', 640, 310, 87, P.cream, { serif: true, align: 'center', spacing: 7, outline: 4 });
  drawText(ctx, 'P TO RESUME', 640, 375, 23, P.butter, { align: 'center', spacing: 3 });
  drawControlsRow(ctx, 470);
}
function drawParchment(ctx, caught) {
  ctx.save(); ctx.translate(756, 149);
  paperPath(ctx, 'M-13 9 L0 2 L37 4 L93-3 L145 2 L212-2 L268 3 L325-1 L401 5 L419 1 L424 40 L419 106 L423 166 L419 233 L425 301 L419 362 L423 426 L416 472 L366 470 L313 474 L253 470 L190 474 L134 468 L79 472 L20 467 L-12 473 L-8 412 L-14 345 L-7 283 L-12 220 L-7 157 L-14 95Z', '#F7E8C7', '#DFC79B', '#6C503C', 3, 0, 474);
  roundRect(ctx, 5, 17, 398, 435, 2, '#F7E8C700', '#F7E8C700', '#B79563', 1);
  inkLine(ctx, 'M19 31 L43 31 M19 31 L19 55 M389 31 L365 31 M389 31 L389 55 M19 438 L43 438 M389 438 L365 438', '#AD8653', 2);
  drawText(ctx, 'FOWL PLAY', 205, 48, 13, '#997644', { serif: true, align: 'center', spacing: 5, outline: 0, shadow: 0 });
  drawText(ctx, caught ? 'CAUGHT!' : 'ESCAPED!', 205, 120, caught ? 64 : 62, caught ? '#8C3F30' : '#46594A', { serif: true, align: 'center', spacing: 1, outline: 0, shadow: 0 });
  drawText(ctx, caught ? 'THANKSGIVING DINNER IS SERVED' : 'FREEDOM AT LAST', 205, 151, caught ? 12 : 17, '#8B633D', { align: 'center', spacing: caught ? .8 : 2, outline: 0, shadow: 0 });
  inkLine(ctx, 'M42 170 L368 170', '#B3996E', 1);
  ctx.restore();
}
function drawEndStats(ctx, game, caught) {
  const time = `${Math.floor(game.elapsed / 60)}:${String(Math.floor(game.elapsed % 60)).padStart(2, '0')}`;
  const stats = [['DISTANCE', `${number(game.distance)} m`], ['TIME', time], ['CORN', String(game.corn)], ['BEST COMBO', `×${game.bestCombo}`], ['BEST', number(Math.max(game.best, game.score))]];
  for (let i = 0; i < stats.length; i++) {
    drawText(ctx, stats[i][0], 800, 355 + i * 31, 13, '#886947', { spacing: 1.5, outline: 0, shadow: 0 });
    drawText(ctx, stats[i][1], 1117, 355 + i * 31, 21, '#4F493A', { serif: true, align: 'right', outline: 0, shadow: 0 });
  }
  inkLine(ctx, 'M800 496 L1121 496', '#B3996E', 1);
  drawText(ctx, `SCORE ${number(game.score)}`, 960, 528, 21, '#8E5D35', { serif: true, align: 'center', spacing: 1, outline: 0, shadow: 0 });
  roundRect(ctx, 794, 552, 329, 47, 5, caught ? '#955236' : '#586B50', caught ? '#6E382F' : '#384E43', '#9B794C', 1.5);
  drawText(ctx, caught ? 'TRY AGAIN [SPACE]' : 'RUN AGAIN [SPACE]', 959, 583, 18, '#FFF1CF', { align: 'center', spacing: 1.6, outline: 1 });
}
export function drawEscapedScreen(ctx, game, time) {
  drawWoods(ctx);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const [a, b, c, d] of [[338, 243, 94, 604], [398, 239, 397, 606], [441, 255, 700, 578]]) {
    const ray = ctx.createLinearGradient(a, b, c, d); ray.addColorStop(0, '#FFE9AC04'); ray.addColorStop(.35, '#FFE9AC32'); ray.addColorStop(1, '#FFE9AC00');
    ctx.fillStyle = ray; ctx.beginPath(); ctx.moveTo(a - 9, b); ctx.lineTo(a + 9, b); ctx.lineTo(c + 55, d); ctx.lineTo(c - 55, d); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const hero = createTurkey(); hero.state = 'flap'; hero.grounded = true;
  drawGlow(ctx, 361, 398, 200, '255,221,149', .25);
  drawComposedTurkey(ctx, hero, 0, { x: 361, y: 410, scale: 1.24, silhouette: true });
  drawText(ctx, 'THE ONE THAT GOT AWAY.', 355, 637, 22, '#E7D9B2', { serif: true, italic: true, align: 'center', weight: 400, outline: 2 });
  drawText(ctx, 'A VERY HAPPY UN-THANKSGIVING.', 355, 668, 11, '#B8BFA2', { align: 'center', spacing: 2, outline: 1 });
  for (let i = 0; i < 3; i++) inkLine(ctx, `M${448 + i * 42} ${247 + i % 2 * 14} q10 -12 20 0 q10 -12 20 0`, '#717B78', 2);
  drawParchment(ctx, false); drawEndStats(ctx, game, false);
  ctx.save(); ctx.translate(1148, 180); ctx.rotate(-.08); ctx.scale(.82, .82);
  oval(ctx, 0, 0, 58, 58, '#EAC77C', '#BB8E48', 0, '#F7DEA0', 3);
  oval(ctx, 0, 0, 49, 49, '#DAB366', '#C99A4E', 0, '#8F713C', 1.5);
  drawText(ctx, 'GRADE', 0, -20, 11, '#735B37', { align: 'center', spacing: 2, outline: 0, shadow: 0 });
  drawText(ctx, game.grade ?? 'S', 0, 29, 59, '#FFF0C7', { serif: true, align: 'center', outline: 2, stroke: '#A07940' }); ctx.restore();
  drawFeather(ctx, 564, 516, true, 1.3);
}
export function drawCaughtScreen(ctx, game, time) {
  const shade = ctx.createLinearGradient(0, 0, 0, 720); shade.addColorStop(0, 'rgba(37,24,37,.3)'); shade.addColorStop(1, 'rgba(37,24,37,.6)'); ctx.fillStyle = shade; ctx.fillRect(0, 0, 1280, 720);
  drawFarmer(ctx, { ...game.farmer, state: 'DISTANT' }, time, { x: 635, y: 590, scale: 1.02, lunge: -.2, tipping: true });
  ctx.save(); ctx.translate(330, 561);
  oval(ctx, 0, 4, 220, 43, '#DCDCC9', '#889696', -.05, '#42515A', 4); oval(ctx, 0, -3, 201, 32, '#FFF3D2', '#C7C4AB', -.05, '#97A19C', 2);
  for (let i = 0; i < 15; i++) {
    const x = -169 + i * 24, y = -11 + Math.sin(i * 2) * 8;
    for (let j = 0; j < 3; j++) oval(ctx, x + Math.cos(j * 2.1) * 7, y + Math.sin(j * 2.1) * 5, 9, 6, '#93A45B', '#40663E', j, '#47663B', 1);
  }
  oval(ctx, 2, -64, 119, 74, '#E9AC53', '#914825', -.1, '#6C3B2D', 3);
  paperPath(ctx, 'M-89-87 Q-74-132-12-135 Q44-138 86-108 Q38-115 10-102 Q-25-94-46-109 Q-72-109-89-87Z', '#FFD477', '#D9953E', '#D79B49', 1, -138, -86);
  oval(ctx, -35, -53, 49, 36, '#E9AE60', '#9D5531', -.2, '#8D4D2F', 2);
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side, 1);
    paperPath(ctx, 'M64-56 Q85-96 110-74 Q132-52 104-32 L140-18 L133-4 L95-27 Q65-18 64-56Z', '#E6A35A', '#A36134', '#78432B', 2, -90, 0);
    paperPath(ctx, 'M127-19 Q137-34 144-20 Q160-24 159-11 Q154-2 139-7 L129-6Z', '#FFF3D1', '#D5C2A0', '#AD9169', 1.5, -35, 0);
    inkLine(ctx, 'M83-66 Q104-78 111-55', '#FFD489', 3); ctx.restore();
  }
  for (let i = 0; i < 4; i++) { const xx = -50 + i * 26; inkLine(ctx, `M${xx} -102 q-2 10 8 17`, '#FFE4A0', 3); }
  drawPumpkin(ctx, -178, -14, .55);
  inkLine(ctx, 'M-65-155 Q-85-181-61-207 M-7-152 Q-28-185-4-214 M46-145 Q29-172 49-196', '#E7D5BB77', 4);
  ctx.restore();
  drawText(ctx, 'WELL. THIS IS AWKWARD.', 402, 645, 24, '#E8C997', { serif: true, italic: true, align: 'center', weight: 400, outline: 2 });
  drawParchment(ctx, true); drawEndStats(ctx, game, true);
}
