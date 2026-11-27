// The farmer: a little state machine with a memory.
//   trail      — walks behind the turkey, throws a knife now and then.
//   suspicious — the turkey dove into a haystack in plain sight; he stops,
//                squints ("?"), and walks up to search it.
//   search     — he is digging through the haystack; burst out before he
//                finishes or you are dinner.
//   chase      — you burst out under his nose; he sprints and throws fast
//                for a few seconds, then tires and falls back.
// While the turkey is hidden and unseen, the farmer loses the trail: the gap
// grows again, because he stops to peer into the wrong haystacks.
import { FARMER, GAME } from './config.js';

export function createFarmer() {
  return {
    state: 'trail',
    stateT: 0,
    suspicion: 0, // 0..1 while suspicious
    throwT: 2.5,
    animPhase: 0,
    spotted: false, // set for one frame when he notices the dive
  };
}

export function farmerScreenX(gap) {
  return GAME.turkeyX - gap * GAME.pxPerMetre;
}

// Called every frame while playing. Returns events for the main loop:
// { threw: bool, caught: bool, chaseStarted: bool }.
export function updateFarmer(G, dt) {
  const f = G.farmer;
  const events = { threw: false, caught: false, chaseStarted: false };
  f.stateT += dt;
  f.animPhase += dt * (f.state === 'chase' ? 14 : f.state === 'trail' ? 9 : 4);

  const stage = G.stageDef;

  if (G.turkey.hidden) {
    if (f.state === 'suspicious') {
      // He saw the dive: he closes in on the haystack, then searches it.
      G.gap = Math.max(2, G.gap - 9 * dt);
      f.suspicion = Math.min(1, f.suspicion + dt / FARMER.suspicionTime);
      if (f.suspicion >= 1 && f.stateT > FARMER.suspicionTime) {
        f.state = 'search';
        f.stateT = 0;
      }
    } else if (f.state === 'search') {
      if (f.stateT >= FARMER.searchTime) {
        events.caught = true; // dug through the haystack and found lunch
      }
    } else {
      // He never saw the dive: he loses the trail and falls behind.
      G.gap = Math.min(FARMER.maxGap, G.gap + FARMER.hiddenGain * dt);
      f.state = 'trail';
      f.stateT = 0;
    }
    return events;
  }

  // Turkey is out in the open.
  if (f.state === 'search' || f.state === 'suspicious') {
    // Burst out from under his nose: he gives chase.
    f.state = 'chase';
    f.stateT = 0;
    f.throwT = 0.8;
    events.chaseStarted = true;
  }

  if (f.state === 'chase') {
    G.gap = Math.max(1.5, G.gap - 3.2 * dt);
    f.throwT -= dt;
    if (f.throwT <= 0) {
      f.throwT = FARMER.chaseThrowEvery * (stage.knifeEvery / 3.0);
      events.threw = true;
    }
    if (f.stateT >= FARMER.chaseTime) {
      // He tires: falls back, gasping.
      f.state = 'trail';
      f.stateT = 0;
      f.throwT = 2.0;
      G.gap = Math.min(FARMER.maxGap, G.gap + 10);
    }
    return events;
  }

  // trail: he matches the turkey's pace from behind, drifting closer when
  // the turkey dawdles and easing off when it sprints.
  const drift = (G.speed - 10.5) * 0.55;
  G.gap = Math.max(2, Math.min(FARMER.maxGap, G.gap - drift * dt));
  f.throwT -= dt;
  if (f.throwT <= 0) {
    f.throwT = stage.knifeEvery * (0.85 + G.rng() * 0.4);
    events.threw = true;
  }
  return events;
}

// The turkey just dove into a haystack. Did the farmer see it?
export function farmerNoticesDive(G) {
  const f = G.farmer;
  if (G.gap <= FARMER.noticeGap && f.state !== 'chase') {
    f.state = 'suspicious';
    f.stateT = 0;
    f.suspicion = 0;
    f.spotted = true;
    return true;
  }
  return false;
}
