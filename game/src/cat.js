// Mittens, the farm cat — the front ambusher. Buster chases from behind;
// Mittens waits AHEAD of the turkey, half-hidden in the cornrows.
//   stalk   — pads along a few metres ahead, keeping pace, tail low.
//   crouch  — she freezes, tail lashing, and meows ("MEOW!"): the pounce
//             is coming in 0.8 s — get ready to jump.
//   pounce  — she leaps across the turkey's path in a high arc; if the
//             turkey is still on the ground where she lands, she catches it.
//   retreat — spent, she slips back to her stalk spot and starts over.
// She only starts hunting once the run is past CAT.activateAt metres, so the
// opening stays fair. While the turkey is hidden she loses the trail too and
// prowls the cornrows instead of pouncing. A GOBBLE BLAST sends her
// scampering back to her stalk spot.
import { CAT, GAME } from './config.js';

export function createCat() {
  return {
    active: false,
    state: 'stalk',
    stateT: 0,
    gap: CAT.stalkGap, // metres AHEAD of the turkey while stalking
    pounceCd: 4.5, // s until the first pounce
    animPhase: 0,
    meowed: false, // set for one frame when the crouch meow goes off
    pounced: false, // set for one frame when the pounce launches
    prevGap: CAT.stalkGap, // gap last frame, so physics can spot the crossing
  };
}

export function catScreenX(gap) {
  return GAME.turkeyX + gap * GAME.pxPerMetre;
}

// Called every frame while playing (from updateTurkey, before collisions).
// Returns { meowed, pounced } — the main loop plays the sounds and bubbles.
export function updateCat(G, dt) {
  const c = G.cat;
  const events = { meowed: false, pounced: false };
  if (!c.active) {
    if (G.distance >= CAT.activateAt) {
      c.active = true;
      c.gap = CAT.stalkGap;
      c.prevGap = c.gap;
    } else {
      return events;
    }
  }
  c.prevGap = c.gap;
  c.stateT += dt;
  c.animPhase += dt * (c.state === 'pounce' ? 24 : c.state === 'crouch' ? 5 : 11);

  if (G.turkey.hidden) {
    // She prowls the cornrows, confused — no pounces while the turkey hides.
    c.state = 'stalk';
    c.stateT = 0;
    c.gap += (CAT.stalkGap - c.gap) * Math.min(1, dt * 1.2);
    return events;
  }

  if (c.state === 'stalk') {
    // Keep pace a few metres ahead; drift to the stalk spot.
    c.gap += (CAT.stalkGap - c.gap) * Math.min(1, dt * 1.5);
    c.pounceCd -= dt;
    if (c.pounceCd <= 0) {
      c.state = 'crouch';
      c.stateT = 0;
      c.meowed = true;
      events.meowed = true;
    }
    return events;
  }

  if (c.state === 'crouch') {
    // Frozen, tail lashing — the telegraph. Then she springs.
    if (c.stateT >= CAT.crouchTime) {
      c.state = 'pounce';
      c.stateT = 0;
      c.pounced = true;
      events.pounced = true;
    }
    return events;
  }

  if (c.state === 'pounce') {
    // She sails across the turkey's path and lands behind it.
    c.gap -= CAT.pounceSpeed * dt;
    if (c.gap <= -2) {
      c.state = 'retreat';
      c.stateT = 0;
    }
    return events;
  }

  // retreat: she slips back ahead, then resumes the stalk.
  c.gap += (CAT.stalkGap - c.gap) * Math.min(1, dt * 2.2);
  if (c.stateT >= CAT.retreatTime) {
    c.state = 'stalk';
    c.stateT = 0;
    const faster = G.stage >= 4 ? 0.7 : 1;
    c.pounceCd = CAT.pounceEvery * faster * (0.85 + G.rng() * 0.4);
  }
  return events;
}

// A GOBBLE BLAST sends Mittens scampering back to her stalk spot.
export function scareCat(G) {
  const c = G.cat;
  if (!c.active) return;
  c.state = 'retreat';
  c.stateT = 0;
  c.gap = Math.max(c.gap, 4);
}
