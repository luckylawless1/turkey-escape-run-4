// Buster, the farmer's dog — a second chaser with his own little AI.
//   trail  — runs a few metres behind the turkey, keeping pace.
//   windup — stops, barks (the farmer hears it and closes in), 0.55 s.
//   lunge  — sprints at the turkey for ~1.15 s; jump him or take the hit.
//   tired  — spent, he drops back to his trail spot and catches his breath.
// He only joins the chase once the run is past DOG.activateAt metres, so the
// opening stays fair. While the turkey is hidden he loses the trail too and
// sniffs around the haystacks instead of lunging.
import { DOG, GAME } from './config.js';

export function createDog() {
  return {
    active: false,
    state: 'trail',
    stateT: 0,
    gap: DOG.trailGap, // metres behind the turkey
    lungeCd: 3.5, // s until the first lunge
    animPhase: 0,
    barked: false, // set for one frame when a bark goes off
  };
}

export function dogScreenX(gap) {
  return GAME.turkeyX - gap * GAME.pxPerMetre;
}

// Called every frame while playing (from updateTurkey, before collisions).
// Returns { barked } — the main loop plays the bark and shows "WOOF!".
export function updateDog(G, dt) {
  const d = G.dog;
  const events = { barked: false };
  if (!d.active) {
    if (G.distance >= DOG.activateAt) {
      d.active = true;
      d.gap = DOG.trailGap;
    } else {
      return events;
    }
  }
  d.stateT += dt;
  d.animPhase += dt * (d.state === 'lunge' ? 22 : d.state === 'windup' ? 6 : 13);

  if (G.turkey.hidden) {
    // He sniffs around, confused — no lunges while the turkey is hidden.
    d.state = 'trail';
    d.stateT = 0;
    d.gap = Math.min(DOG.trailGap, d.gap + 4 * dt);
    return events;
  }

  if (d.state === 'trail') {
    // Keep pace a few metres back; drift to the trail spot.
    d.gap += (DOG.trailGap - d.gap) * Math.min(1, dt * 1.5);
    d.lungeCd -= dt;
    if (d.lungeCd <= 0) {
      d.state = 'windup';
      d.stateT = 0;
      d.barked = true;
      events.barked = true;
    }
    return events;
  }

  if (d.state === 'windup') {
    if (d.stateT >= DOG.windupTime) {
      d.state = 'lunge';
      d.stateT = 0;
    }
    return events;
  }

  if (d.state === 'lunge') {
    d.gap = Math.max(0, d.gap - DOG.lungeSpeed * dt);
    if (d.stateT >= DOG.lungeTime || d.gap <= 0) {
      d.state = 'tired';
      d.stateT = 0;
    }
    return events;
  }

  // tired: he drops back, panting, then resumes the trail.
  d.gap = Math.min(DOG.trailGap + 6, d.gap + 8 * dt);
  if (d.stateT >= DOG.tiredTime) {
    d.state = 'trail';
    d.stateT = 0;
    const faster = G.stage >= 3 ? 0.65 : 1;
    d.lungeCd = DOG.lungeEvery * faster * (0.85 + G.rng() * 0.4);
  }
  return events;
}
