import { FIELD, PX_PER_M, STAGE_LENGTH_PX, TURKEY } from './config.js';
import { chance, integer, pick, range } from './random.js';
import { makeHazard } from './hazards.js';

const PATTERNS = {
  farm: [
    [{ kind: 'haybale', dx: 0 }],
    [{ kind: 'fence', dx: 0 }],
    [{ kind: 'goose', dx: 0 }],
    [{ kind: 'goose', dx: 0 }, { kind: 'goose', dx: 64 }],
    [{ kind: 'pumpkin', dx: 0 }],
    [{ kind: 'haybale', dx: 0, opts: { variant: 1 } }],
  ],
  orchard: [
    [{ kind: 'log', dx: 0 }],
    [{ kind: 'basket', dx: 0 }],
    [{ kind: 'basket', dx: 0 }, { kind: 'basket', dx: 88, opts: { phase: 2.1 } }],
    [{ kind: 'apple', dx: 0 }],
    [{ kind: 'apple', dx: 0 }, { kind: 'apple', dx: 64, opts: { phase: 1.4 } }],
  ],
  kitchen: [
    [{ kind: 'flame', dx: 0 }],
    [{ kind: 'knife', dx: 0 }],
    [{ kind: 'knife', dx: 0 }, { kind: 'knife', dx: 82, opts: { phase: 1.3 } }],
    [{ kind: 'pot', dx: 0 }],
    [{ kind: 'steam', dx: 0 }],
  ],
};

function makeCorn(x, y, random) {
  return {
    x,
    y,
    w: 26,
    h: 28,
    active: true,
    phase: range(random, 0, Math.PI * 2),
    kind: 'corn',
  };
}

function nearHazard(x, y, hazards, radius) {
  for (const hazard of hazards) {
    const hx = hazard.baseX ?? hazard.x;
    const hy = hazard.baseY ?? hazard.y;
    if (Math.abs(hx + hazard.w / 2 - x) < radius && Math.abs(hy + hazard.h / 2 - y) < radius) return true;
  }
  return false;
}

export function buildStageCourse(random, stage, stageIndex) {
  const startPx = stageIndex * STAGE_LENGTH_PX;
  const lengthPx = stage.length * PX_PER_M;
  const hazards = [];
  const corns = [];
  const wishbones = [];
  const patterns = PATTERNS[stage.id] ?? PATTERNS.farm;
  const minGap = stage.speed * 0.9 + 70;
  const jumpAirtime = (2 * Math.abs(TURKEY.jumpVelocity)) / TURKEY.gravity;
  const jumpLanding = stage.speed * jumpAirtime + 90;
  const groundKinds = new Set(['haybale', 'fence', 'log', 'pot', 'pumpkin']);
  const end = startPx + lengthPx - 480;
  let cursor = startPx + 900;
  let lastHazardX = startPx;
  let lastGroundObstacle = null;

  while (cursor < end) {
    const pattern = pick(random, patterns);
    let patternWidth = 0;
    let groundObstacle = null;

    for (const part of pattern) {
      const options = { ...(part.opts ?? {}) };
      if (options.phase === undefined) options.phase = range(random, 0, Math.PI * 2);
      if (options.variant === undefined && chance(random, 0.35)) options.variant = integer(random, 0, 2);
      let hazardX = cursor + part.dx;
      if (hazardX < lastHazardX + minGap) hazardX = lastHazardX + minGap;
      if (part.kind === 'goose' && lastGroundObstacle !== null) {
        const safeX = lastGroundObstacle.x + lastGroundObstacle.w + jumpLanding;
        if (hazardX < safeX) hazardX = safeX;
      }
      const hazard = makeHazard(part.kind, hazardX, options);
      hazards.push(hazard);
      lastHazardX = hazard.x;
      patternWidth = Math.max(patternWidth, hazard.x - cursor + hazard.w);
      if (groundObstacle === null && groundKinds.has(part.kind)) {
        groundObstacle = hazard;
      }
      if (groundKinds.has(part.kind)) lastGroundObstacle = hazard;
    }

    if (groundObstacle !== null && chance(random, 0.72)) {
      const count = 3;
      const span = (count - 1) * 36;
      const startX = groundObstacle.x + groundObstacle.w / 2 - span / 2;
      for (let index = 0; index < count; index += 1) {
        corns.push(makeCorn(startX + index * 36, groundObstacle.y - 34, random));
      }
    }

    if (chance(random, 0.82)) {
      const count = integer(random, 3, 6);
      const spacing = 44;
      const arc = chance(random, 0.55);
      const startX = cursor + patternWidth + 96;
      for (let index = 0; index < count; index += 1) {
        const t = count === 1 ? 0 : index / (count - 1);
        const x = startX + index * spacing;
        const y = arc ? FIELD.groundY - 54 - Math.sin(t * Math.PI) * 126 : FIELD.groundY - 52;
        if (!nearHazard(x + 13, y + 14, hazards, 54)) corns.push(makeCorn(x, y, random));
      }
    }

    cursor += patternWidth + minGap + range(random, 20, 280);
  }

  let wishboneX = startPx + lengthPx * range(random, 0.47, 0.67);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    if (!nearHazard(wishboneX, FIELD.groundY - 158, hazards, 130)) break;
    wishboneX += 150;
  }
  wishbones.push({
    x: wishboneX,
    y: FIELD.groundY - 176,
    w: 38,
    h: 40,
    active: true,
    phase: range(random, 0, Math.PI * 2),
  });
  for (let index = 0; index < 5; index += 1) {
    const t = index / 4;
    corns.push(makeCorn(wishboneX - 130 + index * 46, FIELD.groundY - 120 - Math.sin(t * Math.PI) * 64, random));
  }

  return {
    stageId: stage.id,
    stageIndex,
    startPx,
    endPx: startPx + lengthPx,
    hazards,
    corns,
    wishbones,
  };
}
