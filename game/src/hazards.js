/* Handmade Thanksgiving obstacles, readable tells, and moving carving-knife/pitchfork volleys. */
import { VIEW, PALETTE as P } from './config.js';
import { paperPath, oval, inkLine, drawGlow, roundRect, drawText } from './lighting.js';
import { createHazard } from './course.js';
function findClearThrow(course, worldX, speed, vx) {
  for (let lead = 1150; lead < 2200; lead += 180) {
    const intercept = worldX + lead * speed / (speed - vx);
    const blocked = course.hazards.some(h => !h.passed && ['hay', 'fence', 'goose', 'pumpkin', 'crate', 'dog', 'pin', 'flame', 'steam'].includes(h.type) && Math.abs(h.x - intercept) < 360);
    if (!blocked) return worldX + lead;
  }
  return null;
}
export function spawnKnifeVolley(course, worldX, phase = 0, speed = 500) {
  const x = findClearThrow(course, worldX, speed, -105);
  if (x !== null) { const first = createHazard('knife', x, phase), second = createHazard('knife', x + 90, phase + 1); first.angle = -.2; second.angle = .2; course.hazards.push(first, second); }
}
export function spawnPitchforkVolley(course, worldX, speed = 430) {
  const x = findClearThrow(course, worldX, speed, -80);
  if (x !== null) course.hazards.push(createHazard('pitchfork', x, 1));
}
export function updateHazards(course, dt, camera) {
  for (const hazard of course.hazards) if (!hazard.passed && hazard.x - camera < 1550 && hazard.vx) hazard.x += hazard.vx * dt;
}
export function drawHayBale(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  paperPath(ctx, 'M-62-80 L43-88 L62-73 L65-5 L-57 0 L-67-15Z', '#EDC46B', '#B17D3F', '#775136', 2, -90, 0);
  paperPath(ctx, 'M-62-80 L43-88 L62-73 L-44-65Z', '#FFDC88', '#DFA851', '#AE7D3D', 1.5, -88, -65);
  for (let i = 0; i < 23; i++) {
    const yy = -65 + i * 2.5, xx = -56 + i % 4 * 4;
    inkLine(ctx, `M${xx} ${yy} l${82 + i % 6 * 3} -5`, i % 3 === 0 ? '#F7D985' : '#B78645', 1);
  }
  paperPath(ctx, 'M-30-83 L-24-82 L-22-2 L-29-1Z M25-86 L31-85 L34-5 L27-4Z', '#9F6B3E', '#694B32', '#80542F', 1, -85, 0);
  inkLine(ctx, 'M-63-77 l10 16 M-51-83 l10 13 M46-83 l8 14', '#FFE09A', 2); ctx.restore();
}
export function drawPumpkin(ctx, x, y, scale = 1, rotation = 0) {
  ctx.save(); ctx.translate(x, y - 32 * scale); ctx.scale(scale, scale); ctx.rotate(rotation);
  oval(ctx, 0, 0, 42, 34, '#F7AF4B', '#BA4F23', -.04, '#813D26', 2.3);
  oval(ctx, -13, 0, 22, 33, '#F5A546', '#CC6426', -.1, '#A95225', 1.5);
  oval(ctx, 11, 0, 17, 33, '#FBB854', '#D56A28', .1, '#B35B27', 1.5);
  inkLine(ctx, 'M-2-28 Q-10-4-3 27 M-28-21 Q-37-3-24 22 M29-19 Q37 0 27 23', '#FFCD79', 1.5);
  paperPath(ctx, 'M-7-31 L-5-47 L5-51 L11-47 L4-31Z', '#8D9258', '#505D3D', '#515235', 2, -50, -30);
  inkLine(ctx, 'M6-39 Q29-49 25-34 Q21-24 15-33', '#84905A', 2); ctx.restore();
}
export function drawCarvingKnife(ctx, x, y, angle = 0, scale = 1, trails = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  if (trails) {
    ctx.save(); ctx.globalAlpha = .5;
    inkLine(ctx, 'M97-3 L213-3 M110 5 L184 5 M103-12 L158-12', '#F9D79F', 2); ctx.restore();
  }
  paperPath(ctx, 'M-83-15 L34-15 L37 12 Q-21 29-92 9 Q-101 5-107-3Z', '#F3F1D6', '#80A1B0', '#495568', 2.4, -17, 23);
  paperPath(ctx, 'M-99 4 Q-38 19 35 5 L36 13 Q-21 30-92 9Z', '#FFFFFF', '#D4E0DE', '#B9D2D2', 0, 0, 20);
  paperPath(ctx, 'M38-19 L45-19 L46 20 L37 20Z', '#D3AE65', '#83613F', '#674C3D', 1.5, -19, 20);
  paperPath(ctx, 'M45-11 C59-19 61-9 76-16 Q95-22 104-10 L103 12 Q90 24 76 13 Q63 7 46 13Z', '#FFF0C8', '#C9AE85', '#715642', 2, -18, 20);
  oval(ctx, 61, 0, 2.7, 2.7, '#9B7B52', '#65503B', 0, '#775D40', 1); oval(ctx, 91, 0, 2.7, 2.7, '#9B7B52', '#65503B', 0, '#775D40', 1);
  inkLine(ctx, 'M-73-8 L16-9', '#FFFFFF', 2);
  inkLine(ctx, 'M-39-24 L-39-2 M-50-13 L-28-13', '#FFF5D1', 2);
  ctx.restore();
}
export function drawFlameJet(ctx, x, y, time = 0, scale = 1) {
  drawGlow(ctx, x, y - 63 * scale, 160 * scale, '255,144,49', .6);
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  roundRect(ctx, -44, -9, 88, 13, 4, '#777876', '#393D48', '#262D38', 2);
  for (let i = -2; i < 3; i++) {
    ctx.save(); ctx.translate(i * 14, -9); ctx.scale(.55 + (2 - Math.abs(i)) * .17, 1 - Math.abs(i) * .14);
    const bend = Math.sin(time * 11 + i * 1.5) * 13;
    paperPath(ctx, `M-18 0 C-47-48 8-65 ${bend}-142 C42-111 15-87 30-68 C58-38 36-12 18 0Z`, '#FFD879', '#EA652B', '#CC5E28', 1, -140, 0);
    paperPath(ctx, `M-9-2 C-25-34 12-42 ${bend + 5}-87 Q39-31 9-2Z`, '#FFF9B8', '#FFCC64', '#FFD576', 0, -90, 0); ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = .18;
  for (let i = 0; i < 3; i++) { const sway = Math.sin(time * 4 + i) * 8; inkLine(ctx, `M${-25 + i * 27} -152 q${sway} -12 0 -24 q${-sway} -12 0 -24`, '#FFECC1', 2); }
  ctx.restore();
  ctx.restore();
}
function drawGoose(ctx, time) {
  oval(ctx, -4, -32, 41, 27, '#FAF0D6', '#B8BEAC', -.1, '#676B5D', 2);
  paperPath(ctx, 'M-13-37 Q16-58 23-36 Q19-13-20-24Z', '#FFF8E7', '#D7D7C2', '#989D8A', 1.5);
  paperPath(ctx, 'M18-40 Q28-51 18-70 Q16-93 34-94 Q53-92 48-74 L43-42Z', '#FFF8DE', '#CFD2BA', '#717766', 2);
  paperPath(ctx, 'M46-84 L73-75 L47-70Z', '#F6BA54', '#D17C36', '#A96F35', 1.5);
  oval(ctx, 38, -84, 3.2, 3.6, '#403737', '#403737', 0, '#403737', 0);
  inkLine(ctx, `M-12-8 L-15 0 L-29 1 M15-8 L${18 + Math.sin(time * 8) * 4} 1 L31 1`, '#C77C37', 5);
}
function drawBranch(ctx) {
  paperPath(ctx, 'M-105-252 Q-51-194 90-183 L97-168 Q-29-164-91-213Z', '#84764F', '#514D3B', '#393E35', 3, -252, -168);
  for (let i = 0; i < 8; i++) {
    const x = -90 + i * 25, y = -185 + Math.sin(i) * 15;
    oval(ctx, x, y, 34, 20, i % 2 ? '#9C9B58' : '#797F48', '#495637', i * .5, '#4A5034', 1.5);
    if (i % 2) { oval(ctx, x + 8, y + 54, 18, 20, '#D57745', '#963B30', 0, '#6F3930', 2); inkLine(ctx, `M${x + 8} ${y + 35} l4 -11`, '#9C7A48', 3); }
  }
  inkLine(ctx, 'M-70-165 Q-20-146 76-150', '#E4B767', 1.5);
}
function drawDog(ctx, time) {
  inkLine(ctx, 'M-52-45 Q-102-73-162-38', '#A7A198', 3);
  for (let i = 0; i < 7; i++) oval(ctx, -65 - i * 14, -48 - Math.sin(i / 3) * 17, 7, 3, '#ACAB9C', '#77796E', -.1, '#626D69', 1);
  oval(ctx, -7, -43, 50, 31, '#C99862', '#77553E', -.1, '#573F32', 2);
  paperPath(ctx, 'M17-64 Q16-99 45-101 L66-87 L63-59 L39-39Z', '#B78450', '#815637', '#573E30', 2);
  paperPath(ctx, 'M26-93 Q10-115 7-87 L22-64Z', '#5E4839', '#473830', '#473830', 2);
  oval(ctx, 64, -72, 24, 14, '#DDB87A', '#AB8355', 0, '#684C32', 2);
  oval(ctx, 81, -76, 8, 6, '#4E4038', '#332C2C', 0, '#332C2C', 0);
  oval(ctx, 47, -86, 3, 4, '#272E2C', '#272E2C', 0, '#272E2C', 0);
  inkLine(ctx, 'M-39-19 L-42-1 M-15-19 L-8-1 M21-18 L27-1 M-50-46 Q-76-60-64-77', '#9E744C', 9);
  inkLine(ctx, 'M24-54 L52-59', '#C24735', 7);
  drawText(ctx, 'WOOF!', 80, -111 - Math.sin(time * 5) * 4, 19, '#E8C78E', { serif: true });
}
function drawCrate(ctx) {
  paperPath(ctx, 'M-51-89 L48-89 L49-3 L-51 0Z', '#BE945F', '#815B3D', '#574432', 2, -90, 0);
  for (let i = 0; i < 4; i++) { const y = -80 + i * 23; roundRect(ctx, -52, y, 104, 17, 1, '#C9A36C', '#9B744C', '#705239', 1); }
  inkLine(ctx, 'M-40-84 L38-12 M40-83 L-38-10', '#D3AC74', 7);
  for (let i = 0; i < 4; i++) oval(ctx, -32 + i * 22, -92, 14, 15, '#DF8E54', '#A44634', .1, '#713C2D', 1.5);
}
function drawPitchfork(ctx, time) {
  ctx.save(); ctx.translate(0, -112); ctx.rotate(-.18 + Math.sin(time * 3) * .05);
  inkLine(ctx, 'M-74 1 L67 1', '#B99560', 8); inkLine(ctx, 'M58 1 L90 1 M86-23 L59-23 Q49-23 49 0 Q49 23 59 23 L86 23', '#B8C7BC', 5);
  inkLine(ctx, 'M-99-7 L-151-7 M-95 8 L-137 8', '#F0C78D', 2); ctx.restore();
}
function drawRollingPin(ctx, time) {
  ctx.save(); ctx.translate(0, -25); ctx.rotate(Math.sin(time * 7) * .05);
  roundRect(ctx, -72, -9, 144, 18, 8, '#DAB67F', '#8F623E', '#684B36', 2);
  roundRect(ctx, -47, -24, 94, 48, 14, '#FFE0A0', '#BC864E', '#825A38', 2);
  inkLine(ctx, 'M-29-16 Q-14-3-29 16 M27-15 Q14 0 28 17', '#F9D79A', 2); ctx.restore();
}
function drawSteamVent(ctx, time) {
  roundRect(ctx, -43, -6, 86, 12, 3, '#AEB6AD', '#535F65', '#444650', 2);
  for (let i = 0; i < 5; i++) {
    ctx.save(); ctx.globalAlpha = .24 - i * .025;
    const sx = Math.sin(time * 3 + i) * 15;
    oval(ctx, sx, -28 - i * 27, 19 + i * 5, 25, '#F5E9D1', '#9BA9B0', 0, '#E5D8C9', 0); ctx.restore();
  }
}
function drawGlassTunnel(ctx) {
  inkLine(ctx, 'M-102-218 L102-218', '#CBA579', 5);
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.translate(-52 + i * 54, -118);
    paperPath(ctx, 'M-18-96 L18-96 L20-64 Q18-39 3-35 L3-9 L19-5 L19 0 L-19 0 L-19-5 L-3-9 L-3-35 Q-20-40-20-64Z', '#9BAFB1AA', '#556B7D55', '#D2E1D9', 2, -96, 0);
    inkLine(ctx, 'M-14-87 L-13-64 Q-13-49-7-46 M-12-5 L11-5', '#FFF3D0', 2); ctx.restore();
  }
}
export function drawHazard(ctx, hazard, camera, time) {
  const x = hazard.x - camera;
  if (x < -240 || x > 1500) return;
  ctx.save(); ctx.translate(x, VIEW.ground);
  if (hazard.hit) ctx.globalAlpha = .55;
  switch (hazard.type) {
    case 'hay': drawHayBale(ctx, 0, 0); break;
    case 'pumpkin': drawPumpkin(ctx, 0, -Math.abs(Math.sin(time * 5 + hazard.phase)) * 7, 1, time * 2); break;
    case 'goose': drawGoose(ctx, time); break;
    case 'fence':
      paperPath(ctx, 'M-49-105 L-39-117 L-29-105 L-29 0 L-49 0Z M29-105 L39-117 L49-105 L49 0 L29 0Z', '#CCA16B', '#7D5A3D', '#644734', 2);
      paperPath(ctx, 'M-61-89 L61-85 L61-68 L-61-72Z M-61-48 L61-44 L61-27 L-61-31Z', '#D3AD78', '#93653F', '#624A35', 2); break;
    case 'mud': oval(ctx, 0, -1, 85, 12, '#8A7654', '#4D4A3C', 0, '#6C613F', 2); inkLine(ctx, 'M-52-1 Q-24-8-2-1 M15 1 L50-3', '#B4A079', 2); break;
    case 'branch': drawBranch(ctx); break;
    case 'crate': drawCrate(ctx); break;
    case 'dog': drawDog(ctx, time); break;
    case 'pitchfork': drawPitchfork(ctx, time); break;
    case 'knife': drawCarvingKnife(ctx, 0, -112, hazard.angle ?? Math.sin(hazard.phase) * .18, 1, true); break;
    case 'flame': drawFlameJet(ctx, 0, 0, time, hazard.scale ?? 1); break;
    case 'pin': drawRollingPin(ctx, time); break;
    case 'steam': drawSteamVent(ctx, time); break;
    case 'glass': drawGlassTunnel(ctx); break;
  }
  ctx.restore();
}
