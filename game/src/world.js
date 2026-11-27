// The farm the turkey runs through: stage zones, the spawn plan, and every
// moving thing that is not the turkey or the farmer — obstacles, pickups,
// thrown and falling knives, rolling pumpkins, river streams, irrigation
// ditches, scarecrows and rolling hay bales, particles and floating text.
// (The dog lives in dog.js, the cat in cat.js, the feast meter in physics.js.)
import { GAME, STAGES, HAZARDS, POINTS } from './config.js';
import { pick, range, chance } from './random.js';

export function createWorld() {
  return {
    obstacles: [], // {dist, kind, w, h, burstT, bursting, passed}
    pickups: [], // {dist, kind, y, taken}
    thrown: [], // {x, y, vx, vy, spin}
    falling: [], // {dist, y, vy, stuck}
    pumpkins: [], // {dist, x, spin}
    rollbales: [], // {dist, spin} — hay bales rolling at the turkey (stage 5)
    particles: [], // {x, y, vx, vy, life, maxLife, size, color, grav}
    floats: [], // {x, y, text, life, color, size}
    decor: [], // {dist, kind, seed} — barns, trees, fences, pumpkins
    nextSpawn: 46, // first hazard waits ~5 s in, so the player learns the run
    nextDecor: 8,
    rainT: 6,
    haystackCount: 0,
  };
}

export function stageAt(distance) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

export function spawnDecor(G) {
  const w = G.world;
  while (w.nextDecor < G.distance + 110) {
    const d = w.nextDecor;
    const stage = stageAt(d);
    const kinds = stage === 0
      ? ['fence', 'cornrow', 'pumpkinPatch', 'tree', 'fence', 'cornrow']
      : stage === 1
        ? ['barn', 'fence', 'silo', 'pumpkinPatch', 'tree', 'fence']
        : stage === 2
          ? ['pine', 'pine', 'fence', 'pumpkinPatch', 'pine', 'tree']
          : stage === 3
            ? ['reed', 'log', 'pine', 'reed', 'willow', 'pine']
            : ['cornrow', 'scarecrow', 'sunflower', 'cornrow', 'fence', 'sunflower'];
    w.decor.push({ dist: d, kind: pick(G.rng, kinds), seed: G.rng() });
    w.nextDecor += range(G.rng, 6, 14);
  }
  // Prune what is far behind.
  while (w.decor.length && w.decor[0].dist < G.distance - 25) w.decor.shift();
}

// One spawn pattern at a distance: an obstacle (or two), a pickup line, and
// sometimes a haystack to hide in. Patterns change with the stage.
export function spawnPattern(G) {
  const w = G.world;
  const d = w.nextSpawn;
  const stage = stageAt(d);
  const def = STAGES[stage];
  const r = G.rng;

  // A haystack every ~90-130 m: the stealth option.
  if (d - (w.lastHaystack ?? -200) > range(r, 85, 130)) {
    w.obstacles.push({ dist: d, kind: 'haystack', w: HAZARDS.haystack.w, h: HAZARDS.haystack.h, passed: false });
    w.lastHaystack = d;
    w.nextSpawn = d + range(r, 14, 20) / def.density;
    return;
  }

  const roll = r();
  if (stage === 0) {
    if (roll < 0.4) addObstacle(w, d, 'fence', r);
    else if (roll < 0.75) addObstacle(w, d, 'bale', r);
    else {
      addObstacle(w, d, 'fence', r);
      addObstacle(w, d + range(r, 5, 7), 'bale', r);
    }
  } else if (stage === 1) {
    if (roll < 0.35) addObstacle(w, d, 'oven', r);
    else if (roll < 0.6) addObstacle(w, d, 'bale', r);
    else if (roll < 0.8) addObstacle(w, d, 'fence', r);
    else {
      addObstacle(w, d, 'oven', r);
      addObstacle(w, d + range(r, 6, 8), 'fence', r);
    }
    if (chance(r, 0.3)) addPumpkin(w, d + range(r, 10, 16));
    if (chance(r, 0.15)) w.obstacles.push({ dist: d + range(r, 8, 12), kind: 'mud', w: HAZARDS.mud.w, h: 0, passed: false });
  } else if (stage === 2) {
    if (roll < 0.3) addObstacle(w, d, 'fence', r);
    else if (roll < 0.55) addObstacle(w, d, 'bale', r);
    else if (roll < 0.75) addObstacle(w, d, 'oven', r);
    else {
      addObstacle(w, d, 'fence', r);
      addObstacle(w, d + range(r, 5, 7), 'bale', r);
    }
    if (chance(r, 0.55)) addPumpkin(w, d + range(r, 8, 14));
    if (chance(r, 0.3)) w.obstacles.push({ dist: d + range(r, 8, 12), kind: 'mud', w: HAZARDS.mud.w, h: 0, passed: false });
  } else if (stage === 3) {
    // Stage 4, the river: streams you must jump, with the forest's leftovers.
    if (roll < 0.35) addObstacle(w, d, 'stream', r);
    else if (roll < 0.6) addObstacle(w, d, 'fence', r);
    else if (roll < 0.8) addObstacle(w, d, 'bale', r);
    else {
      addObstacle(w, d, 'stream', r);
      addObstacle(w, d + range(r, 7, 10), 'fence', r);
    }
    if (chance(r, 0.45)) addPumpkin(w, d + range(r, 8, 14));
    if (chance(r, 0.25)) w.obstacles.push({ dist: d + range(r, 8, 12), kind: 'mud', w: HAZARDS.mud.w, h: 0, passed: false });
  } else {
    // Stage 5, the harvest dawn: wide ditches to glide over, scarecrows
    // with sweeping arms, and hay bales rolling in at you.
    if (roll < 0.3) addObstacle(w, d, 'ditch', r);
    else if (roll < 0.55) addObstacle(w, d, 'scarecrow', r);
    else if (roll < 0.75) addObstacle(w, d, 'fence', r);
    else {
      addObstacle(w, d, 'ditch', r);
      addObstacle(w, d + range(r, 8, 11), 'scarecrow', r);
    }
    if (chance(r, 0.5)) addRollbale(w, d + range(r, 9, 15));
    if (chance(r, 0.4)) addPumpkin(w, d + range(r, 8, 14));
    if (chance(r, 0.2)) w.obstacles.push({ dist: d + range(r, 8, 12), kind: 'mud', w: HAZARDS.mud.w, h: 0, passed: false });
  }

  // Pickups: a corn arc over the obstacle, or a line along the ground.
  if (chance(r, 0.75)) {
    const n = 3 + Math.floor(r() * 3);
    const arc = chance(r, 0.5);
    for (let i = 0; i < n; i++) {
      const pd = d - 2 + i * 1.4;
      const y = arc ? 120 - Math.sin((i / (n - 1)) * Math.PI) * 90 : 30;
      w.pickups.push({ dist: pd, kind: 'corn', y, taken: false });
    }
  }
  if (chance(r, 0.22)) w.pickups.push({ dist: d + range(r, 3, 6), kind: 'feather', y: 110, taken: false });
  if (chance(r, 0.16)) w.pickups.push({ dist: d + range(r, 3, 6), kind: 'pie', y: 30, taken: false });
  if (chance(r, 0.08)) w.pickups.push({ dist: d + range(r, 4, 8), kind: 'wishbone', y: 130, taken: false });
  // Cranberries: three of them trigger FEAST RUSH (x2 points for 8 s).
  if (chance(r, 0.2)) w.pickups.push({ dist: d + range(r, 3, 6), kind: 'cranberry', y: 60, taken: false });
  // Golden corn: rare, worth 300 — and it only grows in the dawn (stage 5).
  if (stage === 4 && chance(r, 0.14)) {
    w.pickups.push({ dist: d + range(r, 3, 6), kind: 'goldencorn', y: 90, taken: false });
  }

  w.nextSpawn = d + range(r, 16, 26) / def.density;
}

function addObstacle(w, dist, kind, rng) {
  const h = HAZARDS[kind];
  w.obstacles.push({
    dist, kind, w: h.w, h: h.h,
    phase: 'idle', phaseT: range(rng, 0.8, 2.0),
    armT: range(rng, 0, HAZARDS.scarecrow.armCycle),
    passed: false,
  });
}

function addPumpkin(w, dist) {
  w.pumpkins.push({ dist, spin: 0 });
}

function addRollbale(w, dist) {
  w.rollbales.push({ dist, spin: 0 });
}

// The farmer throws a knife at the turkey's chest height.
export function throwKnife(G) {
  const fx = GAME.turkeyX - G.gap * GAME.pxPerMetre;
  const ty = GAME.groundY - 60 - G.turkey.y;
  G.world.thrown.push({
    x: fx + 30,
    y: GAME.groundY - 80,
    vx: 430 + G.speed * GAME.pxPerMetre * 0.4,
    vy: (ty - (GAME.groundY - 80)) * 0.9,
    spin: 0,
  });
}

// A knife rains from the sky onto the turkey's path, with a shadow warning.
export function rainKnife(G) {
  G.world.falling.push({ dist: G.distance + range(G.rng, 6, 12), y: -40, vy: 0, stuck: 0 });
}

export function addParticles(G, x, y, n, color, speed, grav, size) {
  for (let i = 0; i < n; i++) {
    const a = G.rng() * Math.PI * 2;
    const s = speed * (0.4 + G.rng() * 0.8);
    G.world.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - speed * 0.4,
      life: 0.5 + G.rng() * 0.5,
      maxLife: 1,
      size: size * (0.6 + G.rng() * 0.8),
      color,
      grav,
    });
  }
}

export function addFloat(G, x, y, text, color, size = 22) {
  G.world.floats.push({ x, y, text, life: 1.1, color, size });
}

export function updateWorld(G, dt) {
  const w = G.world;
  spawnDecor(G);
  while (w.nextSpawn < G.distance + 95) spawnPattern(G);

  // Ovens breathe fire on a timer: idle -> warn (glow) -> burst (flames) -> idle.
  for (const o of w.obstacles) {
    if (o.kind !== 'oven') continue;
    o.phaseT -= dt;
    if (o.phaseT > 0) continue;
    if (o.phase === 'idle') {
      o.phase = 'warn';
      o.phaseT = HAZARDS.oven.warnTime;
    } else if (o.phase === 'warn') {
      o.phase = 'burst';
      o.phaseT = HAZARDS.oven.burstTime;
    } else {
      o.phase = 'idle';
      o.phaseT = HAZARDS.oven.burstEvery * (0.8 + G.rng() * 0.5);
    }
  }

  // Scarecrow arms sweep on their own cycle.
  for (const o of w.obstacles) {
    if (o.kind !== 'scarecrow') continue;
    o.armT += dt;
    if (o.armT >= HAZARDS.scarecrow.armCycle) o.armT -= HAZARDS.scarecrow.armCycle;
  }

  // Knife rain in the later stages.
  const def = G.stageDef;
  if (def.rain) {
    w.rainT -= dt;
    if (w.rainT <= 0) {
      rainKnife(G);
      w.rainT = range(G.rng, 3.5, 6) / def.density;
    }
  }

  // Thrown knives fly; falling knives drop.
  for (const k of w.thrown) {
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.vy += 260 * dt;
    k.spin += dt * 14;
  }
  w.thrown = w.thrown.filter((k) => k.x < GAME.width + 80 && k.y < GAME.groundY + 40);
  for (const k of w.falling) {
    if (k.stuck > 0) {
      k.stuck -= dt;
      continue;
    }
    k.vy += 2400 * dt;
    k.y += k.vy * dt;
    if (k.y >= GAME.groundY - 6) {
      k.y = GAME.groundY - 6;
      k.stuck = 1.6;
    }
  }
  w.falling = w.falling.filter((k) => k.dist > G.distance - 15 && (k.stuck > 0 || k.y < GAME.groundY));

  // Pumpkins roll toward the turkey; stage-5 bales roll faster.
  for (const p of w.pumpkins) {
    p.dist -= HAZARDS.pumpkin.rollSpeed * dt;
    p.spin += dt * 9;
  }
  w.pumpkins = w.pumpkins.filter((p) => p.dist > G.distance - 12);
  for (const b of w.rollbales) {
    b.dist -= HAZARDS.rollbale.rollSpeed * dt;
    b.spin += dt * 12;
  }
  w.rollbales = w.rollbales.filter((b) => b.dist > G.distance - 12);

  // Prune passed obstacles and pickups.
  w.obstacles = w.obstacles.filter((o) => o.dist > G.distance - 12);
  w.pickups = w.pickups.filter((p) => p.dist > G.distance - 12 && !p.taken);

  // Particles and floating score text.
  for (const p of w.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.grav * dt;
  }
  w.particles = w.particles.filter((p) => p.life > 0);
  for (const f of w.floats) {
    f.life -= dt;
    f.y -= 42 * dt;
  }
  w.floats = w.floats.filter((f) => f.life > 0);
}

// Screen x of something at a world distance.
export function screenXOf(dist, G) {
  return GAME.turkeyX + (dist - G.distance) * GAME.pxPerMetre;
}
