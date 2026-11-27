// Turkey Run 4 — state machine, frame loop, screenshot shot mode and the
// debug hooks the playtest drives. The game runs on one canvas, 1280x720,
// with no network request and no assets: every pixel is drawn in code.
import { GAME, STAGES, TURKEY, POINTS } from './config.js';
import { makeRng } from './random.js';
import { createDog } from './dog.js';
import { createCat } from './cat.js';
import { createAudio } from './audio.js';
import { createInput, bindInput } from './input.js';
import { createFarmer, updateFarmer, farmerScreenX } from './farmer.js';
import { createWorld, updateWorld, throwKnife, stageAt, addFloat, addParticles, screenXOf } from './world.js';
import { createTurkey, updateTurkey } from './physics.js';
import { renderGame } from './render.js';
import { drawHud, drawTitle, drawCaught, drawEscaped, drawButton, hitButton } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = GAME.width;
canvas.height = GAME.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '20261128');
const shot = params.get('shot') || '';

const audio = createAudio();
const input = createInput();
bindInput(input, canvas);

function readBest() {
  try {
    return Number(localStorage.getItem(GAME.bestKey) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(v) {
  try {
    localStorage.setItem(GAME.bestKey, String(Math.floor(v)));
  } catch {
    // Storage may be off; the best score is a nicety, not the game.
  }
}

function newGame() {
  const rng = makeRng(seed + Math.floor(Math.random() * 100000));
  return {
    mode: 'title',
    time: 0,
    distance: 0,
    speed: STAGES[0].baseSpeed,
    score: 0,
    combo: 1,
    comboTimer: 0,
    best: readBest(),
    hearts: TURKEY.maxHearts,
    gap: 18,
    stage: 0,
    stageDef: STAGES[0],
    stageCardT: 0,
    shake: 0,
    runTime: 0,
    corn: 0,
    goldenCorn: 0, // rare dawn pickups
    cranberries: 0, // toward the next FEAST RUSH (3)
    feastT: 0, // s of x2 points left
    feasts: 0, // FEAST RUSHes triggered this run
    feathers: 0, // toward the next GOBBLE BLAST (5)
    gobbles: 0, // GOBBLE BLASTs fired this run
    gobbleRingT: 0, // s of shockwave ring left to draw
    hides: 0,
    dashes: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    dog: createDog(),
    cat: createCat(),
    world: createWorld(),
    rng,
    audio,
    hoverStart: false,
    button: null,
  };
}

let G = newGame();

function resetRun() {
  const best = G.best;
  G = newGame();
  G.best = best;
  G.mode = 'playing';
  G.stageCardT = 2.2;
  audio.ensure();
  audio.startMusic();
  audio.click();
}

function endRun(kind) {
  if (G.mode !== 'playing') return;
  G.mode = kind;
  G.turkey.hidden = false;
  if (kind === 'escaped') {
    G.score += POINTS.escapeBonus + G.hearts * POINTS.heartBonus;
    audio.escaped();
    addParticles(G, GAME.turkeyX, GAME.groundY - 120, 30, '#9ad65a', 260, 200, 5);
  } else {
    audio.caught();
  }
  audio.stopMusic();
  if (G.score > G.best) {
    G.best = Math.floor(G.score);
    saveBest(G.best);
  }
}

function update(dt) {
  G.time += dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 1.6);

  // Mute works everywhere.
  if (input.muteQueued) {
    input.muteQueued = false;
    audio.ensure();
    audio.setMuted(!audio.muted);
  }

  if (G.mode === 'title') {
    if (input.startQueued || input.jumpQueued) {
      input.startQueued = false;
      input.jumpQueued = false;
      resetRun();
      return;
    }
    if (input.consumeClick() && G.button && hitButton(G.button, input.mouseX, input.mouseY)) resetRun();
    G.hoverStart = G.button ? hitButton(G.button, input.mouseX, input.mouseY) : false;
    return;
  }

  if (G.mode === 'caught' || G.mode === 'escaped') {
    if (input.restartQueued || input.startQueued) {
      input.restartQueued = false;
      input.startQueued = false;
      resetRun();
      return;
    }
    if (input.consumeClick() && G.button && hitButton(G.button, input.mouseX, input.mouseY)) resetRun();
    G.hoverStart = G.button ? hitButton(G.button, input.mouseX, input.mouseY) : false;
    return;
  }

  if (G.mode === 'paused') {
    if (input.pauseQueued) {
      input.pauseQueued = false;
      G.mode = 'playing';
      audio.startMusic();
    }
    if (input.restartQueued) {
      input.restartQueued = false;
      resetRun();
    }
    return;
  }

  // Playing.
  if (input.pauseQueued) {
    input.pauseQueued = false;
    G.mode = 'paused';
    audio.stopMusic();
    return;
  }
  if (input.restartQueued) {
    input.restartQueued = false;
    resetRun();
    return;
  }

  G.runTime += dt;
  if (G.comboTimer > 0) {
    G.comboTimer -= dt;
    if (G.comboTimer <= 0) G.combo = 1;
  }
  if (G.stageCardT > 0) G.stageCardT -= dt;

  const tEvents = updateTurkey(G, dt, input);
  if (tEvents.hide) {
    G.hides++;
    audio.hideRustle();
  }
  if (tEvents.emerge) audio.sneak();
  if (tEvents.dashed) G.dashes++;
  if (tEvents.barked) {
    audio.bark();
    addFloat(G, GAME.turkeyX - 140, GAME.groundY - 190, 'WOOF!', '#ff9a3c', 24);
  }
  if (tEvents.meowed) {
    audio.meow();
    addFloat(G, GAME.turkeyX + 150, GAME.groundY - 190, 'MEOW!', '#ff9a3c', 24);
  }
  if (tEvents.pounced) audio.pounce();

  const fEvents = updateFarmer(G, dt);
  if (fEvents.threw) {
    throwKnife(G);
    audio.knifeWhoosh();
  }
  if (fEvents.chaseStarted) audio.spotted();
  if (G.farmer.spotted) {
    G.farmer.spotted = false;
    audio.spotted();
    addFloat(G, farmerScreenX(G.gap), GAME.groundY - 190, 'SPOTTED!', '#ff6a5a', 26);
  }

  updateWorld(G, dt);

  // Stage transitions.
  const stage = stageAt(G.distance);
  if (stage > G.stage) {
    G.stage = stage;
    G.stageDef = STAGES[stage];
    G.stageCardT = 2.4;
    G.score += POINTS.stageBonus;
    if (stage === 4) audio.dawn();
    else audio.stageClear();
    addFloat(G, GAME.turkeyX, GAME.groundY - 180, `STAGE BONUS +${POINTS.stageBonus}`, '#ffe9a8', 26);
  }

  audio.musicTick(G.stage);

  if (tEvents.caught || fEvents.caught) endRun('caught');
  else if (tEvents.escaped) endRun('escaped');
}

function render() {
  ctx.clearRect(0, 0, GAME.width, GAME.height);
  if (G.mode === 'title') {
    // A lively farmyard behind the title: the game idles in attract mode.
    renderGame(ctx, G);
    G.button = drawTitle(ctx, G);
    return;
  }
  renderGame(ctx, G);
  drawHud(ctx, G);
  if (G.mode === 'caught') G.button = drawCaught(ctx, G);
  else if (G.mode === 'escaped') G.button = drawEscaped(ctx, G);
  else G.button = null;
}

let last = performance.now();
let shotReady = false;
function frame(now) {
  const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
  last = now;
  update(dt);
  render();
  if (!shotReady) {
    shotReady = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

// --- screenshot shot mode: ?seed=N&shot=title|chase|dawn|hide|escaped -----
function setupShot() {
  if (!shot) return;
  G.rng = makeRng(seed);
  if (shot === 'title') {
    G.mode = 'title';
  } else if (shot === 'chase') {
    G.mode = 'playing';
    G.distance = 520;
    G.stage = 2;
    G.stageDef = STAGES[2];
    G.gap = 10; // farmer further back, so Buster shows between them
    G.score = 5240;
    G.combo = 3;
    G.feastT = 6.5; // FEAST RUSH in progress: golden glow + x2
    G.cranberries = 1;
    G.feathers = 5; // GOBBLE READY: the meter shows full in the HUD
    G.farmer.state = 'chase';
    G.farmer.stateT = 1.2;
    G.farmer.throwT = 0.4;
    // Buster winding up to lunge, WOOF! bubble up, clearly between the
    // farmer and the turkey for the photo; he lunges a moment later.
    G.dog.active = true;
    G.dog.state = 'windup';
    G.dog.stateT = 0;
    G.dog.gap = 5.5;
    // Mittens crouching ahead, tail lashing, MEOW! bubble up — she pounces
    // a moment later, so the shot catches the telegraph.
    G.cat.active = true;
    G.cat.state = 'crouch';
    G.cat.stateT = 0.2;
    G.cat.gap = 9;
    G.cat.prevGap = 9;
    G.turkey.y = 120;
    G.turkey.vy = -300;
    G.turkey.grounded = false;
    G.world.obstacles.push({ dist: 531, kind: 'fence', w: 1.6, h: 62, passed: false });
    G.world.obstacles.push({ dist: 538, kind: 'bale', w: 2.2, h: 78, passed: false });
    G.world.pickups.push({ dist: 529, kind: 'corn', y: 120, taken: false });
    G.world.pickups.push({ dist: 531, kind: 'corn', y: 140, taken: false });
    G.world.pickups.push({ dist: 534, kind: 'cranberry', y: 60, taken: false });
    G.world.thrown.push({ x: 420, y: GAME.groundY - 90, vx: 430, vy: 0, spin: 1.2 });
    G.world.nextSpawn = 620; // keep the staged scene clean for the photo
  } else if (shot === 'dawn') {
    // Stage-5 check scene (and screenshot): the harvest dawn, a wide ditch
    // to glide over, a scarecrow with its arms up, a rolling bale coming
    // in, golden corn ahead, Mittens stalking in the cornrows.
    G.mode = 'playing';
    G.distance = 1450;
    G.stage = 4;
    G.stageDef = STAGES[4];
    G.stageCardT = 2.0;
    G.gap = 10;
    G.score = 24840;
    G.combo = 2;
    G.feathers = 3;
    G.dog.active = true;
    G.dog.state = 'trail';
    G.dog.gap = 11;
    G.cat.active = true;
    G.cat.state = 'stalk';
    G.cat.gap = 9;
    G.cat.prevGap = 9;
    G.turkey.y = 90;
    G.turkey.vy = -200;
    G.turkey.grounded = false;
    G.world.obstacles.push({ dist: 1462, kind: 'ditch', w: 5.0, h: 0, passed: false });
    G.world.obstacles.push({ dist: 1474, kind: 'scarecrow', w: 1.8, h: 84, armT: 0.2, passed: false });
    G.world.obstacles.push({ dist: 1486, kind: 'fence', w: 1.6, h: 62, passed: false });
    G.world.rollbales.push({ dist: 1496, spin: 0.8 });
    G.world.pickups.push({ dist: 1466, kind: 'goldencorn', y: 90, taken: false });
    G.world.pickups.push({ dist: 1458, kind: 'corn', y: 120, taken: false });
    G.world.pickups.push({ dist: 1480, kind: 'feather', y: 110, taken: false });
    G.world.decor.push({ dist: 1440, kind: 'cornrow', seed: 0.3 });
    G.world.decor.push({ dist: 1500, kind: 'sunflower', seed: 0.6 });
    G.world.nextSpawn = 1560; // keep the staged scene clean for the photo
  } else if (shot === 'hide') {
    G.mode = 'playing';
    G.distance = 380;
    G.stage = 1;
    G.stageDef = STAGES[1];
    G.gap = 9;
    G.score = 3860;
    G.turkey.hidden = true;
    G.farmer.state = 'suspicious';
    G.farmer.stateT = 0.4;
    G.farmer.suspicion = 0.65;
    // Buster sniffs around the haystack, confused.
    G.dog.active = true;
    G.dog.state = 'trail';
    G.dog.gap = 8;
    G.world.obstacles.push({ dist: 380, kind: 'haystack', w: 2.8, h: 86, passed: false });
    G.world.obstacles.push({ dist: 392, kind: 'oven', w: 2.6, h: 74, phase: 'warn', phaseT: 0.4, passed: false });
    G.world.pickups.push({ dist: 396, kind: 'pie', y: 30, taken: false });
    G.world.nextSpawn = 500; // keep the staged scene clean for the photo
  } else if (shot === 'escaped') {
    G.mode = 'escaped';
    G.distance = 1800;
    G.stage = 4;
    G.stageDef = STAGES[4];
    G.score = 31480;
    G.hearts = 2;
    G.corn = 88;
    G.goldenCorn = 3;
    G.cranberries = 1;
    G.feathers = 2;
    G.feasts = 3;
    G.gobbles = 2;
    G.hides = 4;
    G.dashes = 21;
    G.runTime = 168.4;
    G.best = 31480;
  }
}

setupShot();
requestAnimationFrame(frame);

// --- debug hooks for the playtest driver ------------------------------------
Object.defineProperty(window, '__gameDebug', {
  get() {
    return {
      mode: G.mode,
      distance: Math.round(G.distance * 10) / 10,
      score: Math.floor(G.score),
      hearts: G.hearts,
      gap: Math.round(G.gap * 10) / 10,
      turkeyY: Math.round(G.turkey.y),
      stage: G.stage,
      farmerState: G.farmer.state,
      combo: G.combo,
      stamina: Math.round(G.turkey.stamina),
      hidden: G.turkey.hidden,
      hides: G.hides,
      dashes: G.dashes,
      dogActive: G.dog.active,
      dogState: G.dog.state,
      dogGap: Math.round(G.dog.gap * 10) / 10,
      catActive: G.cat.active,
      catState: G.cat.state,
      catGap: Math.round(G.cat.gap * 10) / 10,
      cranberries: G.cranberries,
      feastT: Math.round(G.feastT * 10) / 10,
      feasts: G.feasts,
      feathers: G.feathers,
      gobbles: G.gobbles,
      gliding: G.turkey.gliding,
      goldenCorn: G.goldenCorn,
      // Obstacle kinds within 40 m ahead, for the playtest's stage-5 check.
      nearKinds: G.world.obstacles.filter((o) => o.dist >= G.distance && o.dist < G.distance + 40).map((o) => o.kind),
    };
  },
});
window.__turkey = {
  forceCaught() {
    if (G.mode === 'playing') endRun('caught');
  },
  forceEscaped() {
    if (G.mode === 'playing') endRun('escaped');
  },
  start() {
    if (G.mode === 'title') resetRun();
  },
  // Debug-only warp: jump the run forward to a distance (stage checks).
  warp(dist) {
    if (G.mode !== 'playing') return;
    G.distance = dist;
    G.world.nextSpawn = Math.max(G.world.nextSpawn, dist - 20);
    G.world.nextDecor = Math.max(G.world.nextDecor, dist - 20);
  },
  // Debug-only: charge the GOBBLE BLAST meter (playtest's gobble check).
  grantGobble() {
    G.feathers = 5;
  },
};

const status = document.getElementById('status');
if (status) status.textContent = 'Turkey Run 4: the turkey is running from the farmer, his dog and his cat — glide to the sunrise gate.';
