// Turkey Run 4 — every tuning number in one place.
// The breakout runs further now: five stages from the farmyard to the
// harvest dawn, 1800 metres. New in v4: Mittens the farm cat, the GOBBLE
// BLAST (feathers charge it), gliding, golden corn and the dawn bonus,
// scarecrows, irrigation ditches and rolling hay bales in the last stage.
export const GAME = {
  title: 'TURKEY RUN 4',
  subtitle: 'The Great Thanksgiving Breakout — Harvest Dawn',
  width: 1280,
  height: 720,
  groundY: 600,
  turkeyX: 300,
  goalDistance: 1800, // metres to the sunrise gate
  pxPerMetre: 12,
  bestKey: 'turkeyRun4Best',
};

// The five stages of the escape. Each has its own palette, hazards and pace.
export const STAGES = [
  {
    name: 'STAGE 1 — THE FARMYARD',
    tip: 'Jump the fences. Grab the corn. Mind the farmer.',
    from: 0,
    to: 350,
    skyTop: '#2b1a4e',
    skyMid: '#c65a3a',
    skyLow: '#f2a65a',
    sun: '#ffd27a',
    ground: '#5a3a22',
    grass: '#7a9a3a',
    accent: '#e8b23a',
    baseSpeed: 9.0,
    density: 1.0,
    knifeEvery: 4.2,
    rain: false,
  },
  {
    name: 'STAGE 2 — BARN & KITCHEN YARD',
    tip: 'The ovens are lit! Time your jumps past the fire bursts.',
    from: 350,
    to: 700,
    skyTop: '#1c1038',
    skyMid: '#8a2f4d',
    skyLow: '#e07840',
    sun: '#ffb35c',
    ground: '#4a2c1c',
    grass: '#6a7a2e',
    accent: '#ff7a3c',
    baseSpeed: 11.5,
    density: 1.25,
    knifeEvery: 3.1,
    rain: true,
  },
  {
    name: 'STAGE 3 — THE FOREST EDGE',
    tip: 'The gate is close. Pumpkins roll, knives fall — dash through!',
    from: 700,
    to: 1000,
    skyTop: '#0e1a2e',
    skyMid: '#274a5e',
    skyLow: '#c98a4a',
    sun: '#ffe9a8',
    ground: '#2e3a1e',
    grass: '#4a6a2e',
    accent: '#9ad65a',
    baseSpeed: 13.5,
    density: 1.5,
    knifeEvery: 2.4,
    rain: true,
  },
  {
    name: 'STAGE 4 — THE MOONLIT RIVER',
    tip: 'Jump the streams! Buster is loose — and the gate is just past the water.',
    from: 1000,
    to: 1400,
    skyTop: '#070a1e',
    skyMid: '#1c2a4e',
    skyLow: '#7a5a8a',
    sun: '#f2ead8', // the moon in the river stage
    ground: '#1e2e22',
    grass: '#3e6a3e',
    accent: '#8ec8ff',
    baseSpeed: 15.0,
    density: 1.7,
    knifeEvery: 2.0,
    rain: true,
  },
  {
    name: 'STAGE 5 — THE HARVEST DAWN',
    tip: 'Dawn is breaking! Glide over the ditches, dodge Mittens, grab the golden corn!',
    from: 1400,
    to: 1800,
    skyTop: '#7a2a5a',
    skyMid: '#e07840',
    skyLow: '#ffd27a',
    sun: '#fff2b0', // the rising sun
    ground: '#4a341e',
    grass: '#8a9a3a',
    accent: '#ffd27a',
    baseSpeed: 16.5,
    density: 1.9,
    knifeEvery: 1.8,
    rain: true,
  },
];

export const TURKEY = {
  maxHearts: 3,
  jumpVelocity: 980, // px/s upward
  flapVelocity: 760, // second jump mid-air
  gravity: 2600, // px/s^2
  maxFall: 1200,
  dashCost: 35, // stamina
  dashTime: 0.45, // s of burst speed
  dashBoost: 6.5, // extra m/s while dashing
  staminaMax: 100,
  staminaRegen: 16, // per s
  staminaSprintDrain: 10, // per s while holding Right
  staminaEaseBonus: 10, // extra regen while holding Left
  sprintFactor: 1.2,
  easeFactor: 0.7,
  stumbleTime: 0.7,
  invulnTime: 1.0,
  hideSneakBonus: 150,
  glideFall: 95, // px/s: the slowest a gliding turkey sinks
  glideDrain: 12, // stamina per s while gliding
  glideBoost: 1.0, // extra m/s while gliding
};

export const FARMER = {
  startGap: 18, // metres behind the turkey
  catchGap: 0, // gap at or below this means caught
  warnGap: 7, // closer than this: red warning + heartbeat
  noticeGap: 12, // hiding inside this gap: he saw you dive in
  suspicionTime: 1.2, // s of "?" before he searches the haystack
  searchTime: 0.9, // s of searching before he grabs you
  chaseTime: 4.0, // s of sprinting after you burst out
  chaseThrowEvery: 1.4,
  hiddenGain: 5, // m/s of gap regained while he loses the trail
  maxGap: 32,
};

// Buster, the farmer's dog: he trails a few metres behind the turkey, then
// winds up with a bark and lunges. Jump him like any other hazard — but he
// keeps coming back, and every bark hurries the farmer up behind you.
export const DOG = {
  activateAt: 120, // metres: the opening stays fair, Buster is loose after that
  trailGap: 11, // metres behind the turkey while trailing
  windupTime: 0.55, // s of barking before the lunge
  lungeTime: 1.15, // s of sprinting at the turkey
  lungeSpeed: 9.5, // m/s faster than the turkey's pace, closing the gap
  lungeEvery: 5.5, // s between lunges (shorter in the last stage)
  tiredTime: 1.6, // s of falling back after a lunge
  barkGapClose: 1.5, // metres the farmer gains when Buster barks
  bodyH: 46, // px: jump this high to clear him
};

// Mittens, the farm cat — a front ambusher, not a rear chaser like Buster.
// She stalks a few metres AHEAD of the turkey, hides in the cornrows, then
// crouches (tail lashing, "MEOW!") and pounces across the turkey's path.
// Jump her mid-pounce, or be where she lands and take the hit.
export const CAT = {
  activateAt: 500, // metres: she only starts hunting once the run is going
  stalkGap: 9, // metres ahead of the turkey while stalking
  crouchTime: 0.8, // s of crouching + tail lash before the pounce
  pounceSpeed: 15, // m/s across the turkey's path during the pounce
  pounceEvery: 7, // s between pounces
  retreatTime: 2.0, // s to slip back to her stalk spot after a pounce
  bodyH: 40, // px: jump this high to clear her pounce
};

// GOBBLE BLAST — the feather-powered shockwave. Every feather pickup charges
// the meter; at 5 feathers press G: the farmer is shoved back, Buster is
// knocked off his trail, every knife in the air is cleared, and the turkey
// is untouchable for a moment.
export const GOBBLE = {
  feathersNeeded: 5,
  pushGap: 12, // metres the farmer is shoved back
  invulnTime: 1.5, // s of untouchability after the blast
};

export const FEAST = {
  cranberriesNeeded: 3, // cranberries to trigger FEAST RUSH
  rushTime: 8, // s of x2 points
  rushMultiplier: 2,
};

export const POINTS = {
  perMetre: 2,
  corn: 50,
  feather: 25,
  pie: 100,
  wishbone: 500,
  cranberry: 75,
  goldenCorn: 300, // rare, stage 5 only
  dawnBonus: 2, // every pickup is worth x2 in the dawn light (stage 5)
  stageBonus: 1000,
  escapeBonus: 2000,
  heartBonus: 500,
  sneak: 150,
};

export const HAZARDS = {
  fence: { w: 1.6, h: 62 },
  bale: { w: 2.2, h: 78 },
  oven: { w: 2.6, h: 74, burstEvery: 2.2, warnTime: 0.5, burstTime: 0.6 },
  pumpkin: { w: 1.8, h: 44, rollSpeed: 3.0 },
  mud: { w: 3.2, slow: 0.55 },
  haystack: { w: 2.8, h: 86 },
  stream: { w: 3.6, h: 0 }, // a strip of water: jump it or take a soaking hit
  ditch: { w: 5.0, h: 0 }, // a wide irrigation ditch (stage 5): glide over it
  scarecrow: { w: 1.8, h: 84, armCycle: 1.6, armsUp: 0.8 }, // sweeping arms
  rollbale: { w: 2.0, h: 56, rollSpeed: 4.5 }, // a hay bale rolling at you
};

export const COMBO = {
  window: 4, // s between pickups to keep the chain
  max: 5,
};
