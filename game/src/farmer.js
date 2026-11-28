/* A stout, lantern-bearing pursuer in a plaid shirt, denim overalls, and straw hat. */
import { RUN, VIEW, PALETTE as P, clamp } from './config.js';
import { drawGlow, drawContactShadow, drawText } from './lighting.js';

const INK = '#4B3024';
const SHIRT = '#B4442E';
const OVERALLS = '#3E5A80';

export function createFarmer() { return { gap: RUN.initialGap, suspicion: 1, state: 'CHASE', distracted: 0, anim: 0, throwTimer: 7, searching: 0 }; }
export function readFarmerGap(farmer) { return Math.max(0, farmer.gap); }
export function readFarmerX(farmer) { return Math.max(154, VIEW.heroX - 240 - farmer.gap * 7); }
export function distractFarmer(farmer) { farmer.distracted = RUN.decoyDuration; farmer.state = 'DECOY'; farmer.searching = 0; }

export function updateFarmer(farmer, turkey, dt, stage, spawnVolley) {
  farmer.anim += dt; farmer.distracted = Math.max(0, farmer.distracted - dt);
  if (farmer.distracted > 0) { farmer.gap += RUN.decoyGapRate * dt; farmer.suspicion -= dt * .3; farmer.state = 'DECOY'; }
  else if (turkey.hidden) { farmer.gap += RUN.hiddenGapRate * dt; farmer.suspicion -= dt * .55; farmer.state = 'SEARCH'; farmer.searching += dt; }
  else { farmer.suspicion += dt * .23; farmer.gap -= RUN.gapDrain * (1 + stage * .23) * dt; farmer.state = farmer.gap <= 4.5 ? 'ALMOST' : farmer.gap > 14 ? 'DISTANT' : 'CHASE'; }
  if (turkey.stumble > 0) farmer.gap -= dt * 1.1;
  farmer.gap = clamp(farmer.gap, 0, RUN.maximumGap); farmer.suspicion = clamp(farmer.suspicion, 0, 1);
  farmer.throwTimer -= dt;
  if (stage === 1 && farmer.throwTimer <= 0 && farmer.distracted <= 0 && !turkey.hidden) { spawnVolley(); farmer.throwTimer = 8; }
}

function path(ctx, build, fill, edge = INK, width = 2) {
  ctx.beginPath(); build(ctx);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (width > 0) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}

function vertical(ctx, top, bottom, first, last) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, first); gradient.addColorStop(1, last); return gradient;
}

function drawBoot(ctx, x, y, angle, far = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  path(ctx, c => {
    c.moveTo(-12, -40); c.lineTo(12, -40); c.lineTo(14, -14); c.quadraticCurveTo(18, -8, 34, -3);
    c.quadraticCurveTo(43, 1, 39, 9); c.quadraticCurveTo(36, 14, -16, 12); c.quadraticCurveTo(-21, 9, -18, 2); c.lineTo(-15, -13); c.closePath();
  }, far ? '#3E291C' : '#4A2E1C', '#271C17', 2.4);
  path(ctx, c => { c.moveTo(10, -10); c.quadraticCurveTo(24, -6, 37, 1); c.lineTo(35, 8); c.quadraticCurveTo(22, 4, 11, 2); c.closePath(); }, '#866044', '#38251A', 1.2);
  ctx.strokeStyle = '#AF8960'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(35, 8); ctx.stroke();
  ctx.restore();
}

function drawFarLeg(ctx, x, phase, far) {
  const swing = far ? -phase : phase;
  const kneeX = x + swing * 13, ankleX = x - swing * 13;
  const kneeY = -53 - Math.max(0, swing) * 3;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  path(ctx, c => { c.moveTo(x - 12, -110); c.lineTo(x + 11, -110); c.lineTo(kneeX + 12, kneeY); c.lineTo(kneeX - 11, kneeY + 4); c.closePath(); }, far ? '#324A69' : OVERALLS, '#2C4260', 2);
  path(ctx, c => { c.moveTo(kneeX - 10, kneeY); c.lineTo(kneeX + 11, kneeY + 1); c.lineTo(ankleX + 10, -32); c.lineTo(ankleX - 11, -31); c.closePath(); }, far ? '#344B6B' : OVERALLS, '#2C4260', 2);
  ctx.strokeStyle = '#2C4260'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(kneeX + 4, kneeY + 5); ctx.lineTo(ankleX + 3, -34); ctx.stroke();
  ctx.fillStyle = '#47668E'; ctx.beginPath(); ctx.ellipse(kneeX, kneeY + 1, 10, 8, .08, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawBoot(ctx, ankleX, -7, swing * .34, far);
}

function drawPitchfork(ctx, pose) {
  let start, end, forks, rotation = 0;
  if (pose === 'throw') {
    start = [103, -161]; end = [175, -210]; forks = [[162, -218], [171, -209], [180, -199]]; rotation = -.12;
  } else if (pose === 'search') {
    start = [-77, -169]; end = [-113, -233]; forks = [[-125, -246], [-115, -246], [-105, -246]];
  } else if (pose === 'caught') {
    start = [-80, -165]; end = [-112, -205]; forks = [[-126, -218], [-116, -218], [-106, -218]];
  } else {
    start = [-74, -170]; end = [-103, -252]; forks = [[-117, -266], [-106, -269], [-95, -266]];
  }
  if (pose === 'throw') {
    ctx.save(); ctx.translate(start[0], start[1]); ctx.rotate(rotation); ctx.translate(-start[0], -start[1]);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#422918'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(start[0], start[1]); ctx.lineTo(end[0], end[1]); ctx.stroke();
  ctx.strokeStyle = '#7A4A28'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(start[0], start[1]); ctx.lineTo(end[0], end[1]); ctx.stroke();
  const steel = (x, y) => {
    ctx.strokeStyle = '#65707B'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(end[0], end[1]); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = '#C8CDD4'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(end[0], end[1]); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = '#F5F5ED'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(end[0] + 1, end[1] - 1); ctx.lineTo(x + 1, y - 2); ctx.stroke();
  };
  for (const [x, y] of forks) steel(x, y);
  if (pose === 'throw') ctx.restore();
}

function drawFarArm(ctx, pose, swing) {
  if (pose === 'caught') {
    path(ctx, c => { c.moveTo(-29, -174); c.quadraticCurveTo(-49, -192, -39, -218); c.lineTo(-24, -225); c.quadraticCurveTo(-22, -196, 2, -239); c.lineTo(12, -230); c.quadraticCurveTo(-3, -193, -21, -166); c.closePath(); }, '#A43B2A', '#7C3026', 2.2);
    path(ctx, c => { c.moveTo(2, -239); c.quadraticCurveTo(7, -246, 15, -241); c.lineTo(18, -234); c.quadraticCurveTo(10, -226, 4, -231); c.closePath(); }, '#D8A87C', '#9A6948', 1.5);
    return;
  }
  if (pose === 'throw') {
    path(ctx, c => { c.moveTo(-34, -175); c.quadraticCurveTo(-27, -184, -14, -177); c.lineTo(17, -158); c.quadraticCurveTo(32, -151, 47, -160); c.lineTo(54, -147); c.quadraticCurveTo(30, -132, 7, -145); c.lineTo(-30, -159); c.closePath(); }, '#A53D2B', '#752D25', 2.3);
    path(ctx, c => { c.moveTo(47, -160); c.lineTo(61, -154); c.lineTo(54, -142); c.quadraticCurveTo(45, -144, 42, -151); c.closePath(); }, '#D8A87C', '#9A6948', 1.4);
    return;
  }
  const elbowX = pose === 'search' ? -57 : -54 + swing * 4;
  path(ctx, c => {
    c.moveTo(-31, -174); c.quadraticCurveTo(-43, -181, -54, -173); c.lineTo(elbowX - 9, -163);
    c.quadraticCurveTo(-83, -163, -78, -174); c.lineTo(-69, -184); c.quadraticCurveTo(-60, -176, -48, -183);
    c.lineTo(-32, -191); c.closePath();
  }, '#9F3C2B', '#752E26', 2.2);
  path(ctx, c => { c.moveTo(-78, -174); c.quadraticCurveTo(-84, -179, -80, -185); c.lineTo(-72, -188); c.lineTo(-66, -179); c.closePath(); }, '#D8A87C', '#9A6948', 1.3);
}

function shirtShape(ctx) {
  ctx.beginPath(); ctx.moveTo(-34, -189); ctx.quadraticCurveTo(-11, -202, 13, -194);
  ctx.lineTo(37, -185); ctx.lineTo(45, -133); ctx.quadraticCurveTo(31, -116, 6, -110);
  ctx.lineTo(-38, -118); ctx.lineTo(-48, -156); ctx.closePath();
}

function drawTorso(ctx) {
  shirtShape(ctx);
  const shirt = vertical(ctx, -201, -110, '#D05A3E', SHIRT);
  ctx.fillStyle = shirt; ctx.fill(); ctx.strokeStyle = '#793326'; ctx.lineWidth = 2.7; ctx.stroke();
  ctx.save(); shirtShape(ctx); ctx.clip();
  ctx.strokeStyle = '#E8D6B0'; ctx.lineWidth = 3; ctx.globalAlpha = .88;
  for (const x of [-22, 14]) { ctx.beginPath(); ctx.moveTo(x, -207); ctx.lineTo(x + 5, -105); ctx.stroke(); }
  for (const y of [-166, -132]) { ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(55, y - 3); ctx.stroke(); }
  ctx.restore();
  // Cream collar points sit over the plaid and frame the neck.
  path(ctx, c => { c.moveTo(-20, -194); c.lineTo(-3, -181); c.lineTo(-14, -165); c.lineTo(-28, -185); c.closePath(); }, '#F0E1C1', '#A68B67', 1.4);
  path(ctx, c => { c.moveTo(5, -192); c.lineTo(20, -184); c.lineTo(11, -165); c.lineTo(-2, -181); c.closePath(); }, '#F0E1C1', '#A68B67', 1.4);
  // Bib, two denim straps, top-stitching, and brass buttons.
  path(ctx, c => { c.moveTo(-20, -153); c.lineTo(22, -154); c.lineTo(24, -108); c.quadraticCurveTo(2, -100, -22, -109); c.closePath(); }, '#49688E', '#2C4260', 2.2);
  path(ctx, c => { c.moveTo(-33, -190); c.lineTo(-20, -193); c.lineTo(-11, -144); c.lineTo(-24, -141); c.closePath(); }, '#55749A', '#2C4260', 2);
  path(ctx, c => { c.moveTo(15, -192); c.lineTo(28, -188); c.lineTo(23, -142); c.lineTo(10, -144); c.closePath(); }, '#55749A', '#2C4260', 2);
  ctx.strokeStyle = '#93A6BC'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(-16, -149); ctx.lineTo(-18, -112); ctx.moveTo(18, -148); ctx.lineTo(19, -113); ctx.stroke(); ctx.setLineDash([]);
  for (const [x, y] of [[-25, -177], [20, -176]]) {
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = '#E0B65E'; ctx.fill(); ctx.strokeStyle = '#78532E'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - 1, y - 1, 1, 0, Math.PI * 2); ctx.fillStyle = '#FFF0B2'; ctx.fill();
  }
}

function drawNearArm(ctx, pose, swing) {
  if (pose === 'caught') {
    path(ctx, c => { c.moveTo(30, -174); c.quadraticCurveTo(48, -183, 57, -167); c.lineTo(65, -138); c.quadraticCurveTo(68, -125, 60, -115); c.lineTo(48, -120); c.lineTo(44, -150); c.lineTo(27, -157); c.closePath(); }, '#B4442E', '#7A3026', 2.3);
    path(ctx, c => { c.moveTo(55, -119); c.quadraticCurveTo(63, -126, 71, -119); c.lineTo(67, -108); c.quadraticCurveTo(59, -104, 54, -111); c.closePath(); }, '#D8A87C', '#9A6948', 1.3);
    drawLantern(ctx, -57, -97, 0);
    return;
  }
  const raised = pose === 'search';
  const lx = raised ? 69 : 61, ly = raised ? -149 : -104;
  const elbowX = raised ? 49 : 53 + Math.sin(swing) * 4;
  const elbowY = raised ? -148 : -141;
  path(ctx, c => {
    c.moveTo(26, -177); c.quadraticCurveTo(44, -184, 52, -166); c.lineTo(elbowX + 8, elbowY + 11);
    c.quadraticCurveTo(lx + 3, ly + 22, lx - 8, ly + 17); c.lineTo(lx - 16, ly + 9);
    c.quadraticCurveTo(elbowX - 2, elbowY + 6, elbowX - 12, elbowY + 12); c.lineTo(23, -151); c.closePath();
  }, '#B4442E', '#7A3026', 2.3);
  path(ctx, c => { c.moveTo(lx - 14, ly + 17); c.quadraticCurveTo(lx - 6, ly + 9, lx + 3, ly + 15); c.lineTo(lx + 4, ly + 23); c.quadraticCurveTo(lx - 5, ly + 28, lx - 13, ly + 23); c.closePath(); }, '#D8A87C', '#9A6948', 1.4);
  drawLantern(ctx, lx, ly, swing * .08);
}

function drawHead(ctx, turn, grin) {
  ctx.save(); ctx.translate(turn ? -3 : 0, turn ? 1 : 0); ctx.rotate(turn ? -.12 : 0);
  ctx.beginPath(); ctx.ellipse(5, -211, 26, 27, -.04, 0, Math.PI * 2);
  const skin = ctx.createLinearGradient(-16, -237, 29, -184);
  skin.addColorStop(0, '#EDC597'); skin.addColorStop(.52, '#D8A87C'); skin.addColorStop(1, '#B67C56');
  ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = '#72462F'; ctx.lineWidth = 2; ctx.stroke();
  // Eyes stay small and alert beneath lowered, angry brows.
  for (const [x, y] of [[0, -214], [16, -214]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 2.7, 3.3, 0, 0, Math.PI * 2); ctx.fillStyle = '#FFF8E8'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + .7, y, 1.25, 0, Math.PI * 2); ctx.fillStyle = '#33241D'; ctx.fill();
  }
  ctx.strokeStyle = '#4A2A18'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-7, -222); ctx.lineTo(3, -219); ctx.moveTo(11, -219); ctx.lineTo(23, -223); ctx.stroke();
  // A broad, curled moustache is the strongest face silhouette.
  path(ctx, c => {
    c.moveTo(-11, -202); c.quadraticCurveTo(-2, -212, 7, -203); c.quadraticCurveTo(17, -211, 29, -204);
    c.quadraticCurveTo(27, -194, 17, -195); c.quadraticCurveTo(11, -192, 6, -198);
    c.quadraticCurveTo(-3, -192, -11, -196); c.closePath();
  }, '#4A2A18', '#2D1B14', 1.5);
  ctx.strokeStyle = '#805039'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-2, -198); ctx.quadraticCurveTo(4, -201, 7, -198); ctx.stroke();
  // Red nose peeks from the centre of the moustache.
  ctx.beginPath(); ctx.ellipse(9, -205, 7, 6, .08, 0, Math.PI * 2); ctx.fillStyle = '#B94736'; ctx.fill(); ctx.strokeStyle = '#793327'; ctx.lineWidth = 1.2; ctx.stroke();
  if (grin) { ctx.strokeStyle = '#F3D9BB'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, -192); ctx.quadraticCurveTo(19, -187, 25, -193); ctx.stroke(); }
  ctx.restore();
}

function drawHat(ctx, tipping) {
  if (tipping) { ctx.save(); ctx.translate(17, -8); ctx.rotate(-.17); }
  path(ctx, c => {
    c.moveTo(-29, -238); c.quadraticCurveTo(-25, -252, -18, -260); c.quadraticCurveTo(-5, -265, 19, -262);
    c.quadraticCurveTo(31, -259, 31, -239); c.quadraticCurveTo(6, -233, -29, -238); c.closePath();
  }, vertical(ctx, -265, -235, '#EAD17B', '#C39A4A'), '#78562C', 2.3);
  // The crown's slight pinch at the centre reads as a soft straw dent.
  ctx.strokeStyle = '#B58A45'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -258); ctx.quadraticCurveTo(-1, -253, 10, -258); ctx.stroke();
  path(ctx, c => { c.moveTo(-28, -247); c.quadraticCurveTo(-3, -252, 29, -247); c.lineTo(31, -238); c.quadraticCurveTo(0, -233, -30, -238); c.closePath(); }, '#6B4A22', '#4A351C', 1.5);
  ctx.strokeStyle = '#D0A955'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -241); ctx.quadraticCurveTo(0, -237, 28, -242); ctx.stroke();
  path(ctx, c => { c.moveTo(-51, -239); c.quadraticCurveTo(-47, -250, -24, -250); ctx.lineTo(27, -249); ctx.quadraticCurveTo(48, -248, 51, -237); ctx.quadraticCurveTo(7, -229, -50, -235); ctx.closePath(); }, vertical(ctx, -251, -229, '#E9CF80', '#C49B4F'), '#805D2F', 2.5);
  ctx.strokeStyle = '#F3D990'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-41, -241); ctx.quadraticCurveTo(2, -235, 40, -240); ctx.stroke();
  if (tipping) ctx.restore();
}

function drawFarmerRim(ctx) {
  ctx.save(); ctx.globalAlpha *= .7; ctx.strokeStyle = '#FFD9A0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = '#FFD9A0'; ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.moveTo(-48, -184); ctx.quadraticCurveTo(-55, -154, -42, -124); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -239); ctx.quadraticCurveTo(-16, -250, 34, -243); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-19, -263); ctx.quadraticCurveTo(-8, -267, 13, -264); ctx.stroke();
  ctx.restore();
}

export function drawLantern(ctx, x, y, time = 0) {
  // The additive 130 px bloom warms the chest and reaches the dirt beneath the lamp.
  drawGlow(ctx, x, y - 7, 130, '255,182,78', .48, true);
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.translate(14, -5 - y); ctx.scale(1, .20);
  const pool = ctx.createRadialGradient(0, 0, 3, 0, 0, 76);
  pool.addColorStop(0, 'rgba(255,190,91,.36)'); pool.addColorStop(.55, 'rgba(255,174,65,.15)'); pool.addColorStop(1, 'rgba(255,174,65,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(0, 0, 76, 43, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#8C622E'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-13, -29); ctx.bezierCurveTo(-27, -69, 27, -69, 13, -29); ctx.stroke();
  ctx.strokeStyle = '#E2BC68'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, -32); ctx.bezierCurveTo(-20, -59, 20, -59, 10, -32); ctx.stroke();
  path(ctx, c => { c.moveTo(-19, -31); c.lineTo(19, -31); c.lineTo(24, 19); c.lineTo(-24, 19); c.closePath(); }, '#C08A3A', '#62431F', 2.5);
  path(ctx, c => { c.moveTo(-11, -25); c.lineTo(11, -25); c.lineTo(14, 10); c.lineTo(-14, 10); c.closePath(); }, vertical(ctx, -25, 11, '#FFF4CC', '#F4B94F'), '#FFE0A0', 1.2);
  path(ctx, c => { c.moveTo(0, 7); c.bezierCurveTo(-10, -3, -2, -13, 2, -18); c.bezierCurveTo(2, -9, 13, -5, 8, 5); c.quadraticCurveTo(4, 12, 0, 7); c.closePath(); }, '#FFF9D7', '#FFC75D', .8);
  path(ctx, c => { c.moveTo(-24, -32); c.lineTo(-18, -40); c.lineTo(18, -40); c.lineTo(24, -32); c.closePath(); }, '#D7A34E', '#674820', 2);
  path(ctx, c => { c.moveTo(-27, 19); c.lineTo(27, 19); c.lineTo(24, 26); c.lineTo(-24, 26); c.closePath(); }, '#A66E2E', '#674820', 2);
  ctx.strokeStyle = '#7A5329'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-18, -28); ctx.lineTo(-21, 16); ctx.moveTo(18, -28); ctx.lineTo(21, 16); ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time, options = {}) {
  const x = options.x ?? readFarmerX(farmer);
  const y = options.y ?? VIEW.ground, scale = options.scale ?? 1;
  const state = String(farmer.state ?? 'CHASE').toLowerCase();
  const caught = Boolean(options.tipping || state === 'caught');
  const throwing = Boolean(options.throwing || state === 'throw');
  const searching = state === 'search' || state === 'decoy';
  const pose = caught ? 'caught' : throwing ? 'throw' : searching ? 'search' : 'chase';
  const running = pose === 'chase';
  drawContactShadow(ctx, x, y, 120);
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  const stride = running ? Math.sin(time * 11) : 0;
  const lunge = options.lunge ?? (searching ? -.02 : caught ? -.05 : throwing ? .18 : .035);
  ctx.rotate(.14 + lunge); ctx.translate(0, -Math.abs(stride) * 4);
  // The small hard oval keeps both boots visibly planted under the soft cast shadow.
  ctx.fillStyle = 'rgba(42,28,20,.58)'; ctx.beginPath(); ctx.ellipse(0, 2, 36, 3, 0, 0, Math.PI * 2); ctx.fill();
  if (running) {
    ctx.fillStyle = 'rgba(198,159,111,.4)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-51 - i * 11 + stride * 4, -5 - i * 4, 11 - i, 4, -.16, 0, Math.PI * 2); ctx.fill(); }
  }
  drawFarArm(ctx, pose, stride);
  drawPitchfork(ctx, pose);
  drawFarLeg(ctx, -19, stride, true); drawFarLeg(ctx, 17, stride, false);
  drawTorso(ctx);
  drawNearArm(ctx, pose, stride);
  // Glow is intentionally before face and hat so the lamp warms his own chest, too.
  drawHead(ctx, searching, caught);
  drawHat(ctx, caught);
  drawFarmerRim(ctx);
  ctx.restore();
  if (searching) drawText(ctx, state === 'search' ? '?' : 'CORN?!', x + 31, y - 300 * scale, 22, P.butter, { serif: true, align: 'center' });
}
