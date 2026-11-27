// The HUD and every screen: title, stage cards, pause, caught and escaped.
// Buttons are drawn on the canvas and hit-tested against the mouse.
import { GAME, STAGES, TURKEY, FARMER, FEAST, GOBBLE } from './config.js';

export function drawHud(ctx, G) {
  if (G.mode === 'title') return;
  const pad = 18;
  // Top-left: score + combo + feast meter + gobble meter. The panel grows
  // when the combo, the cranberry/feast line and the gobble line need rows.
  const showCombo = G.combo > 1;
  const showFeast = G.feastT > 0 || G.cranberries > 0;
  const showGobble = G.feathers > 0;
  const rows = (showCombo ? 1 : 0) + (showFeast ? 1 : 0) + (showGobble ? 1 : 0);
  const panelH = 64 + rows * 24;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20, 10, 20, 0.55)';
  roundRect(ctx, pad - 8, pad - 8, 250, panelH, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(G.score)}`, pad, pad + 26);
  let rowY = pad + 52;
  if (showCombo) {
    ctx.fillStyle = '#ff9a3c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`COMBO x${G.combo}`, pad, rowY);
    rowY += 24;
  }
  // Cranberry feast meter: 3 berries trigger FEAST RUSH (x2 points, 8 s).
  if (showFeast) {
    if (G.feastT > 0) {
      ctx.fillStyle = '#ff5a7a';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(`FEAST RUSH x2 — ${Math.ceil(G.feastT)}s`, pad, rowY);
    } else {
      ctx.fillStyle = '#ff8aa8';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(`CRANBERRIES ${'●'.repeat(G.cranberries)}${'○'.repeat(FEAST.cranberriesNeeded - G.cranberries)}`, pad, rowY);
    }
    rowY += 24;
  }
  // Gobble meter: 5 feathers charge the GOBBLE BLAST (press G).
  if (showGobble) {
    ctx.fillStyle = G.feathers >= GOBBLE.feathersNeeded ? '#ffd27a' : '#bfe8ff';
    ctx.font = 'bold 18px Georgia, serif';
    const label = G.feathers >= GOBBLE.feathersNeeded
      ? 'GOBBLE READY! Press G!'
      : `GOBBLE ${'●'.repeat(G.feathers)}${'○'.repeat(GOBBLE.feathersNeeded - G.feathers)}`;
    ctx.fillText(label, pad, rowY);
    rowY += 24;
  }
  // Top-right: hearts + shield.
  const hx = GAME.width - pad;
  ctx.textAlign = 'right';
  for (let i = 0; i < TURKEY.maxHearts; i++) {
    const x = hx - i * 38;
    drawHeart(ctx, x - 10, pad + 18, i < G.hearts);
  }
  if (G.turkey.shield) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('SHIELD', hx, pad + 56);
  }
  // Stamina bar under the hearts.
  ctx.fillStyle = 'rgba(20, 10, 20, 0.55)';
  roundRect(ctx, hx - 158, pad + 66, 160, 14, 7);
  ctx.fill();
  ctx.fillStyle = G.turkey.stamina < TURKEY.dashCost ? '#ff6a5a' : '#9ad65a';
  roundRect(ctx, hx - 156, pad + 68, 156 * (G.turkey.stamina / TURKEY.staminaMax), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('DASH (Shift)', hx - 2, pad + 62);
  if (G.turkey.gliding) {
    ctx.fillStyle = '#bfe8ff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('GLIDING...', hx, pad + 106);
  }

  // Distance progress bar along the bottom, with stage ticks and the farmer.
  const barY = GAME.height - 34;
  const barX = 60;
  const barW = GAME.width - 120;
  ctx.fillStyle = 'rgba(20, 10, 20, 0.6)';
  roundRect(ctx, barX - 6, barY - 8, barW + 12, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#3a2a3a';
  roundRect(ctx, barX, barY - 4, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#e8b23a';
  roundRect(ctx, barX, barY - 4, barW * Math.min(1, G.distance / GAME.goalDistance), 14, 7);
  ctx.fill();
  // Stage ticks.
  ctx.fillStyle = '#fff8ea';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  for (const s of STAGES) {
    const tx = barX + (s.from / GAME.goalDistance) * barW;
    ctx.fillRect(tx - 1, barY - 10, 2, 26);
  }
  const gateX = barX + barW;
  ctx.fillText('SUNRISE GATE', gateX - 44, barY - 16);
  // The turkey marker and the farmer marker on the bar.
  const tx = barX + Math.min(1, G.distance / GAME.goalDistance) * barW;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(tx, barY + 3, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c65a3a';
  ctx.beginPath();
  ctx.arc(tx - (G.gap * GAME.pxPerMetre) / 4, barY + 3, 5, 0, Math.PI * 2);
  ctx.fill();
  // The cat marker, ahead of the turkey.
  if (G.cat.active) {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.arc(tx + (G.cat.gap * GAME.pxPerMetre) / 4, barY + 3, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8ea';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${Math.floor(G.distance)} m  •  ${STAGES[G.stage].name}`, barX, barY - 16);

  // Warnings: the cat's pounce first (it comes from ahead), then the dog,
  // then the farmer right behind.
  if (G.mode === 'playing' && !G.turkey.hidden) {
    if (G.cat.active && G.cat.state === 'crouch') {
      const pulse = 0.6 + Math.sin(G.time * 10) * 0.4;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ff9a3c';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MITTENS IS ABOUT TO POUNCE — JUMP!', GAME.width / 2, 108);
      ctx.globalAlpha = 1;
    } else if (G.dog.active && G.dog.state === 'windup') {
      const pulse = 0.6 + Math.sin(G.time * 10) * 0.4;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ff9a3c';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('BUSTER IS ABOUT TO LUNGE — JUMP!', GAME.width / 2, 108);
      ctx.globalAlpha = 1;
    } else if (G.gap <= FARMER.warnGap) {
      const pulse = 0.6 + Math.sin(G.time * 8) * 0.4;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ff3a2a';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText("HE'S RIGHT BEHIND YOU — DASH!", GAME.width / 2, 108);
      ctx.globalAlpha = 1;
    } else if (G.farmer.state === 'chase') {
      ctx.fillStyle = '#ffb35c';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HE IS CHASING YOU!', GAME.width / 2, 108);
    }
  }
  if (G.mode === 'playing' && G.turkey.hidden) {
    if (G.farmer.state === 'suspicious' || G.farmer.state === 'search') {
      const pulse = 0.6 + Math.sin(G.time * 10) * 0.4;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ff6a5a';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(G.farmer.state === 'search' ? 'HE IS SEARCHING — BURST OUT! (Jump / Shift)' : 'HE SAW YOU DIVE IN — GET READY TO RUN!', GAME.width / 2, 108);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#9ad65a';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN... he lost your trail. Jump or Shift to pop out!', GAME.width / 2, 108);
    }
  }
  // Stage card.
  if (G.stageCardT > 0) {
    const a = Math.min(1, G.stageCardT);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(20, 10, 20, 0.55)';
    ctx.fillRect(0, 250, GAME.width, 150);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(STAGES[G.stage].name, GAME.width / 2, 310);
    ctx.fillStyle = '#fff8ea';
    ctx.font = '22px Georgia, serif';
    ctx.fillText(STAGES[G.stage].tip, GAME.width / 2, 352);
    ctx.globalAlpha = 1;
  }
  if (G.mode === 'paused') {
    ctx.fillStyle = 'rgba(20, 10, 20, 0.65)';
    ctx.fillRect(0, 0, GAME.width, GAME.height);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', GAME.width / 2, 330);
    ctx.fillStyle = '#fff8ea';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('P to resume  •  R to restart  •  M to mute', GAME.width / 2, 380);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, full) {
  ctx.fillStyle = full ? '#ff4a3c' : 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 14, x, y - 6);
  ctx.bezierCurveTo(x + 6, y - 14, x + 12, y - 4, x, y + 8);
  ctx.fill();
}

export function drawButton(ctx, x, y, w, h, label, hover) {
  ctx.fillStyle = hover ? '#ffb35c' : '#e8b23a';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#3a1c10';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
  return { x, y, w, h };
}

export function hitButton(b, mx, my) {
  return mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
}

export function drawTitle(ctx, G) {
  ctx.fillStyle = 'rgba(20, 10, 26, 0.45)';
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 8;
  ctx.strokeText(GAME.title, GAME.width / 2, 150);
  ctx.fillText(GAME.title, GAME.width / 2, 150);
  ctx.fillStyle = '#ff9a3c';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(GAME.subtitle, GAME.width / 2, 196);
  ctx.fillStyle = '#fff8ea';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Thanksgiving is coming, and the farmer has his carving knife out — his dog Buster, and now his cat Mittens.', GAME.width / 2, 250);
  ctx.fillText('Run 1800 metres through the farmyard, the kitchen yard, the forest edge, the moonlit river and the harvest dawn.', GAME.width / 2, 282);
  ctx.fillText('Jump the fences, ovens, streams and ditches. Dodge his knives. Hide in the haystacks. Jump Buster — and Mittens.', GAME.width / 2, 314);
  ctx.fillText('Grab 3 cranberries for a FEAST RUSH (x2 points), 5 feathers for a GOBBLE BLAST (G) — and glide over the dawn!', GAME.width / 2, 346);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#ffd27a';
  ctx.fillText('SPACE / ↑ / CLICK — jump (again mid-air to flap, hold to glide)    SHIFT / X — dash    G — gobble blast', GAME.width / 2, 402);
  ctx.fillText('↓ near a haystack — hide    ← / → — ease off / sprint    P — pause    M — mute', GAME.width / 2, 432);
  if (G.best > 0) {
    ctx.fillStyle = '#9ad65a';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`BEST SCORE: ${Math.floor(G.best)}`, GAME.width / 2, 478);
  }
  return drawButton(ctx, GAME.width / 2 - 140, 510, 280, 64, '▶  START THE RUN', G.hoverStart);
}

function endStats(ctx, G, y) {
  ctx.fillStyle = '#fff8ea';
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Score: ${Math.floor(G.score)}   •   Distance: ${Math.floor(G.distance)} m`, GAME.width / 2, y);
  ctx.fillText(`Corn: ${G.corn}   •   Golden corn: ${G.goldenCorn}   •   Hides: ${G.hides}   •   Dashes: ${G.dashes}`, GAME.width / 2, y + 34);
  ctx.fillText(`Feasts: ${G.feasts}   •   Gobble blasts: ${G.gobbles}   •   Time: ${G.runTime.toFixed(1)} s`, GAME.width / 2, y + 68);
  if (G.score > G.best) {
    ctx.fillStyle = '#9ad65a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('★ NEW BEST SCORE! ★', GAME.width / 2, y + 106);
  }
}

export function drawCaught(ctx, G) {
  ctx.fillStyle = 'rgba(30, 6, 6, 0.6)';
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6a5a';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 8;
  ctx.strokeText('CAUGHT!', GAME.width / 2, 220);
  ctx.fillText('CAUGHT!', GAME.width / 2, 220);
  ctx.fillStyle = '#fff8ea';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('The farmer got his Thanksgiving dinner after all.', GAME.width / 2, 272);
  ctx.fillText('The sunrise gate was so close. Run again — and jump when Mittens crouches to pounce.', GAME.width / 2, 306);
  endStats(ctx, G, 360);
  return drawButton(ctx, GAME.width / 2 - 140, 500, 280, 64, '↻  RUN AGAIN (R)', G.hoverStart);
}

export function drawEscaped(ctx, G) {
  ctx.fillStyle = 'rgba(10, 26, 12, 0.55)';
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9ad65a';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 8;
  ctx.strokeText('ESCAPED!', GAME.width / 2, 220);
  ctx.fillText('ESCAPED!', GAME.width / 2, 220);
  ctx.fillStyle = '#fff8ea';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('You slipped through the sunrise gate — no Thanksgiving dinner this year!', GAME.width / 2, 272);
  ctx.fillText('Buster is still sniffing the riverbank, and Mittens is napping in the corn. Gobble gobble.', GAME.width / 2, 306);
  endStats(ctx, G, 360);
  return drawButton(ctx, GAME.width / 2 - 140, 500, 280, 64, '↻  RUN AGAIN (R)', G.hoverStart);
}
