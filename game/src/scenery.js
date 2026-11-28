/* Cached three-depth storybook sets: dusk farm, moonlit orchard, copper kitchen, dawn woods. */
import { VIEW, STAGES, PALETTE as P } from './config.js';
import { createRandom, between } from './random.js';
import { paperPath, oval, inkLine, roundRect, drawGlow as glowBrush, drawText, drawCastShadow, mixColor, beginSceneLighting, endSceneLighting } from './lighting.js';
import { drawHayBale, drawPumpkin } from './hazards.js';
function drawGlow(ctx, x, y, radius, color, alpha) { glowBrush(ctx, x, y, radius, color, alpha, true); }
function canvasLayer(width = 2560) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = 720;
  return [canvas, canvas.getContext('2d')];
}
function drawHill(ctx, y, color, dark, phase = 0) {
  let d = `M-20 720 L-20 ${y}`;
  for (let x = 0; x <= 2620; x += 160) d += ` Q${x + 80} ${y - 70 + Math.sin(x * .002 + phase) * 55} ${x + 160} ${y + Math.sin(x * .004 + phase) * 34}`;
  paperPath(ctx, d + ' L2640 720Z', color, dark, dark, 0, y - 100, 720);
}
function drawFir(ctx, x, y, height, color, dark) {
  ctx.save(); ctx.translate(x, y); ctx.scale(height / 200, height / 200);
  paperPath(ctx, 'M-5 0 L-4-42 L-55-36 L-36-72 L-63-70 L-34-111 L-45-112 L-18-153 L-25-153 L0-208 L25-153 L18-153 L45-112 L34-111 L63-70 L36-72 L55-36 L4-42 L5 0Z', color, dark, dark, 0); ctx.restore();
}
function drawBarn(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  paperPath(ctx, 'M-170 0 L-170-171 L-118-249 L3-288 L120-243 L172-170 L172 0Z', '#AB6350', '#793F38', '#633C37', 2, -290, 0);
  for (let i = -160; i < 170; i += 18) inkLine(ctx, `M${i} -165 L${i} 0`, '#BB7D60', 1);
  paperPath(ctx, 'M-187-164 L-131-255 L3-303 L137-253 L190-163 L169-171 L122-240 L2-283 L-116-241 L-169-162Z', '#786357', '#4F4D4C', '#614B40', 2, -305, -160);
  paperPath(ctx, 'M-80 0 L-80-132 Q0-153 80-132 L80 0Z', '#713E36', '#442F34', '#D6AE7D', 5, -145, 0);
  inkLine(ctx, 'M0-136 L0 0 M-74-123 L72-7 M74-123 L-72-7', '#C7A27C', 5);
  oval(ctx, 1, -207, 26, 25, '#F2D09B', '#A78468', 0, '#633F38', 4);
  inkLine(ctx, 'M-20-207 L20-207 M1-227 L1-187', '#795646', 4);
  drawText(ctx, 'HARVEST HILL', 0, -160, 14, '#E9C99C', { serif: true, align: 'center', outline: 0, spacing: 2 }); ctx.restore();
}
function drawWheat(ctx, x, y, height, color, dark = '#7B5B37', bend = 10) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(bend * .006); const scale = height / 140; ctx.scale(scale, scale);
  inkLine(ctx, 'M0 0 Q-8-65 0-140', dark, 2);
  for (let n = 0; n < 7; n++) { const y0 = -80 - n * 8; oval(ctx, -6, y0, 4, 10, color, dark, -.55, dark, .5); oval(ctx, 5, y0 - 5, 4, 10, color, dark, .55, dark, .5); }
  inkLine(ctx, 'M-2-59 Q-22-78-24-86 M-2-37 Q16-57 18-67', color, 2); ctx.restore();
}
function drawAppleTree(ctx, x, y, scale, rng, far = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  paperPath(ctx, 'M-17 0 Q-8-86-41-149 L-81-177 L-73-190 L-28-166 L-38-223 L-25-230 L0-163 L36-220 L45-212 L23-154 L71-189 L81-175 L21-123 L14 0Z', far ? '#1C2B40' : '#172235', far ? '#142238' : P.night.tree, '#101A2C', 1);
  for (let i = 0; i < 18; i++) {
    const angle = between(rng, 0, Math.PI * 2), radius = between(rng, 15, 100);
    oval(ctx, Math.cos(angle) * radius, -190 + Math.sin(angle) * radius * .6, between(rng, 40, 67), between(rng, 30, 49), far ? '#1B2B42' : i % 2 ? '#122135' : P.night.leaves, far ? '#18273D' : P.night.tree, angle * .1, P.night.tree, 0);
  }
  if (!far) for (let i = 0; i < 6; i++) { const ax = between(rng, -95, 95), ay = between(rng, -246, -153); oval(ctx, ax, ay, 7, 8, '#A45349', '#4B2636', 0, '#162032', 1); inkLine(ctx, `M${ax - 3} ${ay - 3} q1 -3 4 -3`, '#D99D75', 1.4); }
  ctx.restore();
}
function drawFestivalLights(ctx, offset = 0) {
  ctx.save(); ctx.translate(offset, 0); inkLine(ctx, 'M-30 91 Q307 190 645 99 Q977 184 1310 83', '#070E1D', 3);
  for (let i = 0; i < 20; i++) {
    const x = i * 69, t = x <= 645 ? (x + 30) / 675 : (x - 645) / 665;
    const y = x <= 645 ? (1 - t) ** 2 * 91 + 2 * t * (1 - t) * 190 + t * t * 99 : (1 - t) ** 2 * 99 + 2 * t * (1 - t) * 184 + t * t * 83;
    drawGlow(ctx, x, y + 12, 23, P.dusk.halo, .23);
    inkLine(ctx, `M${x} ${y} l0 9`, '#5E5142', 2);
    oval(ctx, x, y + 14, 4, 6, '#FFE9B0', P.night.bulb, 0, P.night.bulb, .7);
  }
  ctx.restore();
}
function drawMoonWindow(ctx, x, y, w = 253, h = 285) {
  drawGlow(ctx, x + w / 2, y + h / 2, 205, '88,132,183', .23);
  roundRect(ctx, x - 13, y - 13, w + 26, h + 26, [90, 90, 4, 4], '#65514D', '#352935', '#1D1C2A', 4);
  roundRect(ctx, x, y, w, h, [80, 80, 0, 0], '#182942', P.hearth.window, '#151A2B', 4);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, w - 6, h - 6, [78, 78, 0, 0]); ctx.clip();
  oval(ctx, x + w * .65, y + 64, 34, 34, '#E2E7C4', '#AFCAD1', 0, '#AFCAD1', 0);
  drawGlow(ctx, x + w * .65, y + 64, 79, '167,198,217', .3);
  for (let i = 0; i < 8; i++) drawFir(ctx, x + i * 42, y + h + 30, 80 + i % 3 * 25, '#31445C', '#25354C');
  ctx.fillStyle = 'rgba(146,183,207,.08)'; ctx.beginPath(); ctx.moveTo(x + 40, y); ctx.lineTo(x + 140, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - 50, y + h); ctx.fill(); ctx.restore();
  inkLine(ctx, `M${x + w / 2} ${y + 3} L${x + w / 2} ${y + h} M${x} ${y + h * .46} L${x + w} ${y + h * .46}`, '#667B8C', 7);
  roundRect(ctx, x - 21, y + h, w + 42, 13, 2, '#78909D', '#485365', '#292638', 2);
}
function drawCopperPot(ctx, x, y, scale = 1, pan = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  inkLine(ctx, 'M0-230 L0-70', '#6B5147', 4); oval(ctx, 0, -65, 8, 12, '#B29068', '#78604D', 0, '#71523F', 3);
  if (pan) {
    paperPath(ctx, 'M-6-67 L6-67 L8-10 L-8-10Z', '#D59756', '#935336', '#694432', 2, -70, 0);
    oval(ctx, 0, 30, 47, 50, '#D18B53', '#744533', 0, '#573B32', 4); oval(ctx, 0, 30, 35, 39, '#A76C47', '#563F36', 0, '#D99D63', 2);
    inkLine(ctx, 'M-25-1 Q-43 21-28 52', '#FFD9A0', 4);
  } else {
    inkLine(ctx, 'M-38-8 Q-71-19-60 10 Q-57 25-38 23 M38-8 Q71-19 60 10 Q57 25 38 23', '#CA965F', 6);
    paperPath(ctx, 'M-43-22 L43-22 L38 34 Q0 58-38 34Z', '#EDA867', '#915439', '#6C4435', 2, -25, 53);
    oval(ctx, 0, -22, 45, 10, '#F1BB7F', '#A36946', 0, '#754832', 2);
    inkLine(ctx, 'M-29-9 L-24 29 M-17-10 L-14 35', '#FFD9A0', 3);
    inkLine(ctx, 'M-36-25 Q-23-32-9-29', '#FFE8BE', 4);
  }
  ctx.restore();
}
function drawOven(ctx, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.scale(.87, 1);
  drawGlow(ctx, 0, -55, 220, '255,128,42', .38);
  paperPath(ctx, 'M-148 2 L-148-192 Q-151-222-116-230 L117-230 Q150-223 149-195 L149 2Z', '#4A4241', '#222831', '#1B1D28', 4, -230, 0);
  roundRect(ctx, -163, -242, 325, 25, 4, '#C0A17A', '#716559', '#443C3B', 3);
  for (let i = -1; i <= 1; i++) { oval(ctx, i * 93, -251, 35, 9, '#2E333A', '#4B4D4E', 0, '#B99A72', 3); inkLine(ctx, `M${i * 93 - 28} -255 l52 5`, '#77756C', 2); }
  roundRect(ctx, -129, -202, 258, 45, 5, '#9F8B69', '#6A6152', '#3E3D3C', 2);
  for (let i = -2; i <= 2; i++) { oval(ctx, i * 49, -180, 11, 12, '#E3C28A', '#9E7C54', 0, '#4C443A', 2); inkLine(ctx, `M${i * 49} -188 l0 6`, '#67523A', 2); }
  roundRect(ctx, -126, -143, 252, 141, [24, 24, 7, 7], '#E4964E', '#81462E', '#DFA166', 5);
  roundRect(ctx, -111, -132, 222, 125, [22, 22, 3, 3], P.hearth.fire[0], P.hearth.fire[1], '#EBA15B', 4);
  const glow = ctx.createLinearGradient(0, -125, 0, -8); glow.addColorStop(0, P.hearth.fire[0]); glow.addColorStop(.58, P.hearth.fire[1]); glow.addColorStop(1, '#FFD578'); ctx.fillStyle = glow; ctx.fillRect(-101, -119, 202, 111);
  for (let i = -2; i <= 2; i++) {
    paperPath(ctx, `M${i * 33 - 15}-9 Q${i * 33 - 29}-40 ${i * 33 + 5}-75 Q${i * 33 - 2}-41 ${i * 33 + 17}-31 L${i * 33 + 15}-9Z`, '#FFE9A0', '#F68F39', '#F2A74A', 0, -75, -9);
  }
  inkLine(ctx, 'M-102-40 L102-40 M-102-47 L102-47', '#63432F', 5);
  paperPath(ctx, 'M-139 5 L-165 48 L164 48 L139 5Z', '#9A7955', '#514137', '#C0925E', 3, 5, 48);
  inkLine(ctx, 'M-124 20 L125 20 M-141 39 L143 39', '#BF9667', 3);
  ctx.restore();
}
function paintFarmFar(ctx, stage, rng) {
  const colors = stage === 0 ? P.dusk.hills.map(color => mixColor(color, '#B85C3C', .35)) : ['#25334D', '#1D2C44', '#16263A'];
  for (let i = 0; i < 3; i++) drawHill(ctx, 370 + i * 45, colors[i], colors[i], i * 2 + 1);
  for (let i = 0; i < 30; i++) drawFir(ctx, i * 94, 461, between(rng, 35, 85), stage === 0 ? '#694434' : '#14253A', stage === 0 ? '#594032' : '#101E32');
  if (stage === 0) {
    drawBarn(ctx, 930, 474, .77); drawBarn(ctx, 2130, 467, .65);
    roundRect(ctx, 1113, 245, 80, 222, [40, 40, 0, 0], '#A58265', '#6A5C50', '#5C4A44', 2);
    oval(ctx, 1153, 251, 42, 16, '#D3AA77', '#8D7159', 0, '#71554B', 2);
    inkLine(ctx, 'M1190 276 L1190 462', '#F2C48A', 2);
    for (let y = 286; y < 467; y += 28) inkLine(ctx, `M1115 ${y} L1191 ${y}`, '#6D5D4F', 1);
  } else {
    // A small, dark farmhouse lets its windows be the distant warm key.
    paperPath(ctx, 'M1042 477 L1042 360 L1121 303 L1210 360 L1210 477Z', '#1C293D', '#111D30', '#0C1526', 3);
    paperPath(ctx, 'M1028 364 L1121 290 L1223 363 L1207 371 L1121 311 L1042 373Z', '#11192A', '#0B1221', '#0B1221', 2);
    for (const x of [1070, 1150]) {
      drawGlow(ctx, x + 17, 366, 98, '255,170,76', .31);
      roundRect(ctx, x, 345, 34, 43, 2, '#FFD696', '#E88D46', '#0D1728', 4);
      inkLine(ctx, `M${x + 17} 345 L${x + 17} 388 M${x} 366 L${x + 34} 366`, '#625047', 3);
    }
    for (let i = 0; i < 10; i++) drawAppleTree(ctx, 50 + i * 285, 475, .75, rng, true);
  }
}
function paintFarmMid(ctx, stage, rng) {
  if (stage === 0) {
    for (let i = 0; i < 85; i++) drawWheat(ctx, i * 32, 499 + rng() * 10, between(rng, 29, 62), '#CEAE68', '#9A834E', i % 7);
    for (let i = 0; i < 15; i++) {
      const x = i * 180 + 120;
      drawCastShadow(ctx, x + 8, 522, 22);
      paperPath(ctx, `M${x} 522 L${x} 438 L${x + 7} 426 L${x + 17} 439 L${x + 19} 524Z`, '#B79A70', '#82684C', '#7E684A', 1, 430, 525);
      inkLine(ctx, `M${x} 453 L${x + 180} 462 M${x} 490 L${x + 180} 497`, '#BEA17A', 8);
    }
    drawCastShadow(ctx, 1200, 535, 86); drawCastShadow(ctx, 1255, 538, 72); drawCastShadow(ctx, 1172, 539, 59);
    drawHayBale(ctx, 1200, 535, .65); drawHayBale(ctx, 1255, 538, .55); drawPumpkin(ctx, 1172, 539, .7);
    inkLine(ctx, 'M1160 483 L1228 478 L1240 488 M1221 494 L1278 490', P.dusk.rim, 3);
  } else {
    for (const x of [-65, 860, 1670, 2470]) { drawCastShadow(ctx, x, 534, 120, 1); drawAppleTree(ctx, x, 534, 1.25, rng); }
    drawFestivalLights(ctx); drawFestivalLights(ctx, 1280);
    roundRect(ctx, 1015, 397, 180, 52, 3, '#413C40', '#272C38', '#151E2B', 2);
    drawText(ctx, 'CIDER & BAD IDEAS', 1105, 430, 16, '#B9AA90', { serif: true, align: 'center', outline: 1 });
  }
}
function paintKitchenFar(ctx, poster = false) {
  roundRect(ctx, 0, 0, 2560, 598, 0, P.hearth.ceiling, P.hearth.wall, P.hearth.wall, 0);
  for (let y = 60, row = 0; y < 560; y += 54, row++) for (let x = -122; x < 2660; x += 122) {
    roundRect(ctx, x + (row % 2) * 61, y, 117, 49, 3, '#452624', P.hearth.wall, '#281819', 1.3);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, 596);
  shade.addColorStop(0, '#241413E8'); shade.addColorStop(.33, '#241413BF'); shade.addColorStop(.66, '#24141300'); shade.addColorStop(1, '#24141355');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, 2560, 596);
  for (const offset of [0, 1280]) {
    drawGlow(ctx, offset + 1045, 485, 355, '255,130,47', .43);
    drawMoonWindow(ctx, offset + (poster ? 30 : 110), poster ? 300 : 170, poster ? 140 : 190, 230);
    roundRect(ctx, offset + 470, 323, 360, 170, 7, '#4C3B35', '#2B272B', '#261F25', 3);
    roundRect(ctx, offset + 470, 318, 360, 17, 2, '#98714F', '#5C4337', '#38282A', 2);
    for (let i = 0; i < 4; i++) roundRect(ctx, offset + 487 + i * 82, 350, 65, 121, 4, '#604632', '#382C29', '#735039', 2);
    for (let i = 0; i < 4; i++) oval(ctx, offset + 520 + i * 82, 366, 3.7, 4, '#BD915C', '#795138', 0, '#3A2B29', 1);
    inkLine(ctx, `M${offset + 510} 157 L${offset + 1200} 157`, '#493B37', 8);
    drawCopperPot(ctx, offset + (poster ? 790 : 585), 205, .72, true); drawCopperPot(ctx, offset + (poster ? 955 : 758), 205, .82); drawCopperPot(ctx, offset + 1152, 190, .66, true);
    drawPumpkin(ctx, offset + 529, 317, .5);
    roundRect(ctx, offset + 655, 283, 88, 34, 4, '#A4967C', '#726558', '#51403A', 2);
    if (!poster) drawText(ctx, 'FLOUR', offset + 699, 305, 12, '#3F2E2D', { serif: true, align: 'center', outline: 0 });
    inkLine(ctx, `M${offset + 20} 84 L${offset + 1260} 84`, '#50332B', 6);
  }
}
function paintKitchenMid(ctx, poster = false) {
  for (const offset of [0, 1280]) {
    drawOven(ctx, offset + (poster ? 1160 : 1045), 568);
    paperPath(ctx, `M${offset + 13} 595 L${offset + 13} 218 Q${offset + 42} 184 ${offset + 76} 218 L${offset + 76} 595Z`, '#6C554A', '#3B3036', '#382C33', 3, 185, 595);
    roundRect(ctx, offset + 349, 480, 510, 64, 4, '#71503A', '#3B2C29', '#302427', 2);
    inkLine(ctx, `M${offset + 361} 487 L${offset + 843} 487 M${offset + 361} 535 L${offset + 843} 535`, '#A8794C', 2);
  }
}
function paintGround(ctx, stage, rng) {
  const top = stage === 2 ? 560 : VIEW.horizon;
  const colors = stage === 2 ? P.hearth.floor : stage === 1 ? P.night.ground : [P.dusk.path, '#966032'];
  roundRect(ctx, 0, top, 2560, 720 - top, 0, colors[0], colors[1], colors[1], 0);
  if (stage === 2) {
    // Every grout ray meets the same vanishing point; row spacing grows toward camera.
    const rows = [560, 582, 614, 660, 727];
    for (const offset of [0, 1280]) for (let row = 0; row < rows.length - 1; row++) {
      const y0 = rows[row], y1 = rows[row + 1];
      for (let col = -5; col < 9; col++) {
        const a = col * 210, b = a + 210, project = (x, y) => offset + 640 + (x - 640) * (y - 470) / 250;
        const light = (row + col) % 2 ? '#92573D' : '#7C4735', dark = row > 1 ? '#492A25' : '#683D2F';
        paperPath(ctx, `M${project(a, y0)} ${y0} L${project(b, y0)} ${y0} L${project(b, y1)} ${y1} L${project(a, y1)} ${y1}Z`, light, dark, '#332025', 2, 560, 727);
      }
    }
  } else {
    const verge = stage === 0 ? P.dusk.grass : '#263A45';
    paperPath(ctx, 'M0 470 L2560 470 L2560 511 Q2240 502 1920 518 Q1600 505 1280 513 Q960 501 640 516 Q320 505 0 514Z', verge, stage === 0 ? '#68532D' : '#1D303F', verge, 0, 470, 520);
    for (let i = 0; i < 3; i++) {
      const y = 548 + i * 34;
      inkLine(ctx, `M-20 ${y} Q400 ${y - 17} 800 ${y + 3} T1630 ${y + 2} T2580 ${y - 3}`, stage === 0 ? P.dusk.rut : '#1B2D40', 5 - i);
      inkLine(ctx, `M-20 ${y + 5} Q400 ${y - 12} 800 ${y + 8} T1630 ${y + 7} T2580 ${y + 2}`, stage === 0 ? '#D5984D' : '#3A4C5B', 1);
    }
    for (let i = 0; i < 370; i++) {
      const x = rng() * 2560, y = between(rng, top + 38, 650), length = between(rng, 3, 14);
      inkLine(ctx, `M${x} ${y} l${length} -1`, stage === 0 ? (i % 3 ? '#AC7038' : '#D89D54') : (i % 3 ? '#25384B' : '#3C4E5A'), .8);
    }
    roundRect(ctx, 0, 650, 2560, 70, 0, stage === 0 ? P.dusk.foreground : '#142032', stage === 0 ? '#3E2B1C' : '#0D1728', '#000000', 0);
    for (let i = 0; i < 120; i++) {
      const x = rng() * 2560, y = 653 + rng() * 65;
      inkLine(ctx, `M${x} ${y} q-7 -12 -4 -19 M${x} ${y} q3 -16 10 -20`, stage === 0 ? '#34271D' : '#0C1627', 1.8);
    }
  }
}
function paintForeground(ctx, stage) {
  ctx.save(); ctx.filter = stage === 2 ? 'blur(1.2px)' : 'blur(.65px)';
  if (stage === 2) {
    paperPath(ctx, 'M780 669 Q1020 651 1280 660 L1280 720 L780 720Z', P.hearth.counter, '#170F15', '#160E14', 2, 660, 720);
    inkLine(ctx, 'M784 671 Q1040 657 1280 665', '#6E4330', 2);
    paperPath(ctx, 'M949 674 L1115 666 L1140 689 L957 699 L929 690Z', '#805134', '#4D3026', '#281B1C', 2, 666, 699);
    inkLine(ctx, 'M964 682 L1104 676 M973 689 L1091 683', '#9A6B43', 1);
    ctx.save(); ctx.translate(1041, 676); ctx.rotate(-.17);
    paperPath(ctx, 'M-48 0 L-48-37 L17-37 L18-2Z', '#A7B8BD', '#4F687A', '#1B2430', 2, -37, 0);
    inkLine(ctx, 'M-44-34 L13-34 M-45-2 L15-3', '#DFE8DE', 2);
    roundRect(ctx, 17, -30, 56, 13, 4, '#4E3329', '#231B20', '#17151C', 2);
    oval(ctx, 35, -24, 2, 2, '#B1A38B', '#B1A38B', 0, '#B1A38B', 0); ctx.restore();
  } else {
    const silhouette = stage === 0 ? '#211C19' : '#091221';
    drawWheat(ctx, 3, 752, 176, silhouette, silhouette, -62);
    drawWheat(ctx, 58, 758, 129, silhouette, silhouette, -38);
    drawWheat(ctx, 1253, 748, 169, silhouette, silhouette, 47);
    paperPath(ctx, 'M-18 720 L-11 501 L18 485 L35 503 L27 720Z', stage === 0 ? '#4C3828' : '#142033', silhouette, silhouette, 3, 480, 720);
    inkLine(ctx, 'M17 504 L14 659', stage === 0 ? '#AA7945' : '#304253', 2);
  }
  ctx.restore();
}
function paintSky(ctx, stage, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, stage === 0 ? VIEW.horizon : 720);
  if (stage === 0) {
    for (const [index, stop] of [0, .55, .8, 1].entries()) sky.addColorStop(stop, P.dusk.sky[index]);
  } else {
    sky.addColorStop(0, stage === 1 ? P.night.sky[0] : P.hearth.ceiling);
    sky.addColorStop(1, stage === 1 ? P.night.sky[1] : P.hearth.wall);
  }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  if (stage === 0) {
    ctx.save(); ctx.filter = 'blur(9px)'; ctx.globalAlpha = .22;
    for (const [x, y, w] of [[-90, 130, 650], [455, 197, 580], [50, 308, 700]]) {
      paperPath(ctx, `M${x} ${y} Q${x + w * .25} ${y - 20} ${x + w * .5} ${y - 5} T${x + w} ${y} Q${x + w * .7} ${y + 14} ${x + w * .45} ${y + 10} T${x} ${y}Z`, P.dusk.cloud, P.dusk.cloud, P.dusk.cloud, 0);
    }
    ctx.restore();
    for (const [scale, alpha] of [[4, .08], [2.6, .18], [1.6, .35]]) drawGlow(ctx, 960, 250, 74 * scale, P.dusk.halo, alpha);
    oval(ctx, 960, 250, 74, 74, P.dusk.sun, P.dusk.sun, 0, P.dusk.sun, 0);
    ctx.save(); ctx.translate(960, 250); ctx.scale(1, .025); drawGlow(ctx, 0, 0, 410, P.dusk.halo, .25); ctx.restore();
    for (let i = 0; i < 5; i++) {
      const x = 90 + i * 48, y = 160 + Math.sin(i * 1.6) * 25;
      inkLine(ctx, `M${x - 8} ${y - 4} q5 -1 8 5 q4 -6 9 -5`, '#382334', 2);
    }
  } else if (stage === 1) {
    for (let i = 0; i < 40; i++) {
      const x = between(rng, 25, 1260), y = between(rng, 25, 370), r = between(rng, .7, 1.7);
      ctx.save(); ctx.globalAlpha = between(rng, .35, .85);
      oval(ctx, x, y, r, r, '#D1DDEF', '#D1DDEF', 0, '#D1DDEF', 0); ctx.restore();
    }
    drawGlow(ctx, 1020, 170, 165, '182,204,230', .22);
    drawGlow(ctx, 1020, 170, 95, '221,225,216', .13);
    oval(ctx, 1020, 170, 56, 56, P.night.moon, P.night.moon, 0, P.night.moon, 0);
    for (const [x, y, r] of [[1001, 151, 12], [1040, 184, 8], [1009, 195, 5]]) oval(ctx, x, y, r, r, '#D5D4C444', '#D5D4C422', 0, '#D5D4C4', 0);
  }
}
export function createScenery(seed, poster = false) {
  return STAGES.map(stage => {
    const rng = createRandom(seed + stage.id * 901), [sky, sc] = canvasLayer(1280), [far, fc] = canvasLayer(), [mid, mc] = canvasLayer(), [ground, gc] = canvasLayer(), [frame, xc] = canvasLayer(1280);
    paintSky(sc, stage.id, rng);
    if (stage.id < 2) {
      paintFarmFar(fc, stage.id, rng); paintFarmMid(mc, stage.id, rng);
    } else { paintKitchenFar(fc, poster); paintKitchenMid(mc, poster); }
    paintGround(gc, stage.id, rng); paintForeground(xc, stage.id);
    let warmLight = null, coolLight = null;
    if (stage.id === 2) {
      const [warm, wc] = canvasLayer(1280), [cool, cc] = canvasLayer(1280);
      for (const offset of [-1280, 0]) kitchenFloorLight(wc, (poster ? 1160 : 1045) + offset);
      kitchenWindowLight(cc, poster ? 100 : 205);
      warmLight = warm; coolLight = cool;
    }
    return { sky, far, mid, ground, frame, warmLight, coolLight, ovenX: poster ? 1160 : 1045 };
  });
}
function drawStrip(ctx, image, offset) {
  const x = -((offset % image.width + image.width) % image.width);
  ctx.drawImage(image, x, 0); if (x + image.width < VIEW.width) ctx.drawImage(image, x + image.width, 0);
}
function stripPositions(position, offset, width = 2560) {
  const x = position - ((offset % width + width) % width);
  return [x - width, x, x + width].filter(value => value > -700 && value < 1800);
}
function groundPool(ctx, x, y, radius, color, alpha, squash = .34) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, squash); drawGlow(ctx, 0, 0, radius, color, alpha); ctx.restore();
}
function kitchenFloorLight(ctx, x) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 560, VIEW.width, 160); ctx.clip();
  groundPool(ctx, x - 35, 588, 470, '255,136,48', .46, .55);
  ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(8px)';
  paperPath(ctx, `M${x - 70} 550 L${x + 54} 565 L${x - 130} 720 L${x - 605} 720Z`, '#FFB24A6B', '#FF8B3210', '#FFB24A', 0, 550, 720);
  ctx.restore();
}
function kitchenWindowLight(ctx, x) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(5px)';
  paperPath(ctx, `M${x - 95} 400 L${x + 95} 400 L${x + 369} 720 L${x - 50} 720Z`, '#6A9ACB00', '#5F8FC53D', '#6A9ACB', 0, 400, 720); ctx.restore();
}
let steamWisp = null;
function steamStamp() {
  if (!steamWisp) {
    steamWisp = document.createElement('canvas'); steamWisp.width = 90; steamWisp.height = 154;
    const ctx = steamWisp.getContext('2d'); ctx.filter = 'blur(2px)';
    inkLine(ctx, 'M45 143 C15 117 77 98 45 74 S28 33 55 14', '#FFD5A3', 5);
  }
  return steamWisp;
}
function kitchenAir(ctx, x, time) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // Three slow wisps, with smaller wavering refraction lines just over the stove.
  for (let i = 0; i < 3; i++) {
    const sway = Math.sin(time * 1.2 + i * 2) * 12, xx = x - 63 + i * 57;
    ctx.globalAlpha = .17 - i * .025;
    ctx.drawImage(steamStamp(), xx - 45 + sway * .35, 179 + Math.sin(time * .7 + i) * 5);
    ctx.globalAlpha = .13;
    inkLine(ctx, `M${xx} 425 q${sway + 8} -17 0 -31 q${-sway - 6} -16 2 -29`, '#FFCB91', 2);
  }
  ctx.filter = 'none';
  for (let i = 0; i < 12; i++) {
    const life = (time * .22 + i * .137) % 1, xx = x - 85 + (i * 37 % 160) + Math.sin(time * 1.5 + i) * 13, yy = 545 - life * 184;
    ctx.globalAlpha = (1 - life) * .7;
    inkLine(ctx, `M${xx} ${yy} l${Math.sin(i) * 2} -${2 + i % 4}`, i % 2 ? '#FFC46A' : '#FF8A3A', 1.7);
  }
  ctx.restore();
}
export function drawScenery(ctx, scenery, stage, camera, time) {
  endSceneLighting(ctx);
  const scene = scenery[stage];
  ctx.drawImage(scene.sky, 0, 0); drawStrip(ctx, scene.far, camera * .15);
  drawStrip(ctx, scene.ground, camera);
  if (stage === 0) {
    groundPool(ctx, 960, 494, 610, '255,171,80', .21, .46);
    for (const x of stripPositions(930, camera * .15)) drawCastShadow(ctx, x, 474, 265);
    for (const x of stripPositions(2130, camera * .15)) drawCastShadow(ctx, x, 470, 223);
    for (const x of stripPositions(1153, camera * .15)) drawCastShadow(ctx, x, 470, 80);
  } else if (stage === 1) {
    groundPool(ctx, 1020, 512, 520, '80,121,187', .12, .4);
    for (const x of stripPositions(1120, camera * .15)) { groundPool(ctx, x, 483, 210, '255,170,76', .24, .35); drawCastShadow(ctx, x, 477, 168, 1); }
  } else {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    drawStrip(ctx, scene.warmLight, camera * .35); drawStrip(ctx, scene.coolLight, camera * .15); ctx.restore();
  }
  drawStrip(ctx, scene.mid, camera * .35);
  if (stage === 0) {
    for (let i = 0; i < 22; i++) {
      const x = 510 + ((i * 73.7 + time * (5 + i % 4)) % 710), y = 280 + ((i * 47.3 - time * (3 + i % 3)) % 275 + 275) % 275;
      ctx.save(); ctx.globalAlpha = .3 + (Math.sin(time * .8 + i) + 1) * .15;
      oval(ctx, x, y, 1.2 + i % 3 * .4, 1.2 + i % 3 * .4, '#FFE6B4', '#FFE6B4', 0, '#FFE6B4', 0); ctx.restore();
    }
  } else if (stage === 2) {
    for (const x of stripPositions(scene.ovenX, camera * .35, 1280)) { drawGlow(ctx, x, 507, 220, '255,135,42', .2); kitchenAir(ctx, x, time); }
  }
  const ovenX = stripPositions(scene.ovenX, camera * .35, 1280).reduce((nearest, x) => Math.abs(x - 640) < Math.abs(nearest - 640) ? x : nearest);
  beginSceneLighting(ctx, stage, ovenX);
}
export function drawForeground(ctx, scenery, stage) { endSceneLighting(ctx); ctx.drawImage(scenery[stage].frame, 0, 0); }
let woods = null;
export function drawWoods(ctx) {
  if (!woods) {
    const [canvas, wc] = canvasLayer(1280), rng = createRandom(870);
    roundRect(wc, 0, 0, 1280, 720, 0, '#536882', '#F4CA84', '#536882', 0);
    glowBrush(wc, 401, 318, 295, '255,222,151', .75); oval(wc, 401, 318, 104, 104, '#FFF2B9', '#F7CF86', 0, '#F7CF86', 0);
    drawHill(wc, 426, '#A3A18B', '#7D897C', 2); drawHill(wc, 496, '#728779', '#566B66', 4);
    for (let i = 0; i < 20; i++) drawFir(wc, i * 82 - 55, 565, between(rng, 100, 280), '#5B756C', '#435D5C');
    paperPath(wc, 'M0 602 Q250 532 471 559 Q690 596 894 543 Q1100 507 1280 560 L1280 720 L0 720Z', '#455A51', '#2C3D40', '#344B46', 0, 540, 720);
    inkLine(wc, 'M20 601 Q250 539 471 566 Q690 603 894 550', '#D2C58A', 2);
    drawFir(wc, 39, 734, 660, '#2E4142', '#24353A'); drawFir(wc, 1250, 752, 710, '#2D4040', '#213237');
    for (let i = 0; i < 80; i++) drawWheat(wc, rng() * 1280, 734, between(rng, 20, 80), '#82916D', '#3E5146', i % 13);
    woods = canvas;
  }
  ctx.drawImage(woods, 0, 0);
}
