// All the art: the autumn farm at dusk, drawn with canvas primitives —
// parallax sky, barn and pines, the turkey, the farmer, Buster the dog,
// Mittens the cat, ovens, pumpkins, haystacks, river streams, irrigation
// ditches, scarecrows, fireflies, morning mist and the rising dawn sun.
// No images, no fonts from the net.
import { GAME, STAGES, HAZARDS, FARMER, DOG, CAT } from './config.js';
import { screenXOf } from './world.js';
import { dogScreenX } from './dog.js';
import { catScreenX } from './cat.js';
import { farmerScreenX } from './farmer.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, G) {
  const s = G.stageDef;
  const g = ctx.createLinearGradient(0, 0, 0, GAME.groundY);
  g.addColorStop(0, s.skyTop);
  g.addColorStop(0.55, s.skyMid);
  g.addColorStop(1, s.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME.width, GAME.groundY + 2);
  // Low sun, sinking as the stages pass — a pale moon by the river stage,
  // and a rising sun breaking over the horizon in the dawn stage.
  const sunX = G.stage === 4 ? 300 + G.distance * 0.12 : 980 - G.stage * 60;
  const sunY = G.stage === 4 ? 430 - (G.distance - 1400) * 0.14 : 150 + G.stage * 40;
  const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 120);
  sg.addColorStop(0, s.sun);
  sg.addColorStop(0.35, s.sun + 'cc');
  sg.addColorStop(1, s.sun + '00');
  ctx.fillStyle = sg;
  ctx.fillRect(sunX - 130, sunY - 130, 260, 260);
  ctx.fillStyle = s.sun;
  ellipse(ctx, sunX, sunY, 46, 46);
  if (G.stage === 4) {
    // Sun rays fanning out over the dawn cornfield.
    ctx.strokeStyle = 'rgba(255, 242, 176, 0.35)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.85 + i * Math.PI * 0.12;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(a) * 320, sunY + Math.sin(a) * 320);
      ctx.stroke();
    }
  }
  if (G.stage === 3) {
    // The moon's shadowed face, and stars overhead.
    ctx.fillStyle = 'rgba(120, 130, 160, 0.5)';
    ellipse(ctx, sunX - 14, sunY - 8, 12, 12);
    ellipse(ctx, sunX + 10, sunY + 14, 8, 8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 137 + 53) % 1280);
      const sy = ((i * 89 + 31) % 220) + 10;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(G.time * 1.5 + i));
      ctx.globalAlpha = tw;
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 220, 190, 0.20)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 340 - G.distance * 6 + 9000) % 1500) - 110;
    const cy = 60 + i * 34;
    ellipse(ctx, cx, cy, 70, 16);
    ellipse(ctx, cx + 44, cy + 6, 52, 13);
  }
  // Birds heading home.
  ctx.strokeStyle = 'rgba(40, 20, 40, 0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 420 - G.distance * 22 + 6000) % 1400) - 60;
    const by = 110 + i * 46;
    const flap = Math.sin(G.time * 6 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by + flap);
    ctx.quadraticCurveTo(bx, by - 6, bx, by);
    ctx.quadraticCurveTo(bx, by - 6, bx + 12, by + flap);
    ctx.stroke();
  }
}

function drawDistant(ctx, G) {
  const s = G.stageDef;
  // Rolling hills.
  ctx.fillStyle = G.stage === 2 ? '#1e2e22' : G.stage === 4 ? '#5a2a3a' : '#3a2a3a';
  ctx.beginPath();
  ctx.moveTo(0, GAME.groundY);
  for (let x = 0; x <= GAME.width; x += 80) {
    ctx.lineTo(x, GAME.groundY - 60 - Math.sin((x + G.distance * 4) * 0.004) * 34);
  }
  ctx.lineTo(GAME.width, GAME.groundY);
  ctx.closePath();
  ctx.fill();
  // Distant decor: barns, silos, pines by stage.
  for (const d of G.world.decor) {
    const x = screenXOf(d.dist, G) + Math.sin(d.seed * 40) * 20;
    if (x < -160 || x > GAME.width + 160) continue;
    const base = GAME.groundY - 4;
    if (d.kind === 'barn') drawBarn(ctx, x, base - 90, 1.15, '#5a2320', '#7a2e26');
    else if (d.kind === 'silo') drawSilo(ctx, x, base - 120, 1.1);
    else if (d.kind === 'pine') drawPine(ctx, x, base, 1 + d.seed * 0.5, '#16281c');
    else if (d.kind === 'tree') drawTree(ctx, x, base, 1 + d.seed * 0.4, '#3a2e1a');
    else if (d.kind === 'reed') drawReed(ctx, x, base, 1 + d.seed * 0.4);
    else if (d.kind === 'log') drawLog(ctx, x, base, 1 + d.seed * 0.3);
    else if (d.kind === 'willow') drawWillow(ctx, x, base, 1 + d.seed * 0.3);
    else if (d.kind === 'cornrow') drawCornrow(ctx, x, base, 1 + d.seed * 0.4);
    else if (d.kind === 'scarecrow') drawScarecrowDecor(ctx, x, base, 1 + d.seed * 0.2);
    else if (d.kind === 'sunflower') drawSunflower(ctx, x, base, 1 + d.seed * 0.3);
  }
}

function drawBarn(ctx, x, y, s, wall, roof) {
  ctx.fillStyle = wall;
  ctx.fillRect(x - 55 * s, y, 110 * s, 88 * s);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 66 * s, y);
  ctx.lineTo(x, y - 44 * s);
  ctx.lineTo(x + 66 * s, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1210';
  ctx.fillRect(x - 20 * s, y + 34 * s, 40 * s, 54 * s);
  ctx.strokeStyle = '#e8b23a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y + 34 * s);
  ctx.lineTo(x + 20 * s, y + 88 * s);
  ctx.moveTo(x + 20 * s, y + 34 * s);
  ctx.lineTo(x - 20 * s, y + 88 * s);
  ctx.stroke();
}

function drawSilo(ctx, x, y, s) {
  ctx.fillStyle = '#8a8f96';
  rr(ctx, x - 26 * s, y, 52 * s, 120 * s, 22 * s);
  ctx.fill();
  ctx.fillStyle = '#6a6f76';
  ellipse(ctx, x, y, 26 * s, 10 * s);
}

function drawPine(ctx, x, base, s, color) {
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(x - 5 * s, base - 34 * s, 10 * s, 34 * s);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = (64 - i * 16) * s;
    const y = base - 30 * s - i * 34 * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - 44 * s);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawTree(ctx, x, base, s, color) {
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(x - 6 * s, base - 44 * s, 12 * s, 44 * s);
  ctx.fillStyle = color;
  ellipse(ctx, x, base - 62 * s, 34 * s, 28 * s);
  ellipse(ctx, x - 22 * s, base - 44 * s, 22 * s, 18 * s);
  ellipse(ctx, x + 22 * s, base - 44 * s, 22 * s, 18 * s);
}

// Riverbank reeds, swaying.
function drawReed(ctx, x, base, s) {
  ctx.strokeStyle = '#3e6a3e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(x + i * 9 * s, base);
    ctx.quadraticCurveTo(x + i * 9 * s + sway, base - 40 * s, x + i * 9 * s + sway * 2, base - 74 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#6a4a2a';
  ellipse(ctx, x - 14 * s, base - 76 * s, 4, 9);
  ellipse(ctx, x + 12 * s, base - 70 * s, 4, 9);
}

// A fallen log by the river.
function drawLog(ctx, x, base, s) {
  ctx.fillStyle = '#4a3018';
  rr(ctx, x - 44 * s, base - 22 * s, 88 * s, 22 * s, 10 * s);
  ctx.fill();
  ctx.fillStyle = '#6a4a2a';
  ellipse(ctx, x + 44 * s, base - 11 * s, 5, 11);
  ctx.fillStyle = '#3e6a3e';
  ellipse(ctx, x - 20 * s, base - 24 * s, 14, 6);
  ellipse(ctx, x + 8 * s, base - 26 * s, 10, 5);
}

// A drooping willow.
function drawWillow(ctx, x, base, s) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(x - 8 * s, base - 70 * s, 16 * s, 70 * s);
  ctx.fillStyle = '#2e4a2e';
  ellipse(ctx, x, base - 92 * s, 46 * s, 30 * s);
  ctx.strokeStyle = '#3e6a3e';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 13 * s, base - 78 * s);
    ctx.quadraticCurveTo(x + i * 15 * s, base - 40 * s, x + i * 11 * s, base - 6 * s);
    ctx.stroke();
  }
}

// A row of tall corn in the dawn fields.
function drawCornrow(ctx, x, base, s) {
  ctx.strokeStyle = '#4a6a2e';
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(i * 1.3 + x * 0.01) * 4;
    ctx.beginPath();
    ctx.moveTo(x + i * 12 * s, base);
    ctx.quadraticCurveTo(x + i * 12 * s + sway, base - 50 * s, x + i * 12 * s + sway * 2, base - 96 * s);
    ctx.stroke();
    ctx.fillStyle = '#ffd23c';
    ellipse(ctx, x + i * 12 * s + sway, base - 58 * s, 6, 12);
  }
}

// A distant scarecrow standing guard over the corn.
function drawScarecrowDecor(ctx, x, base, s) {
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, base - 70 * s);
  ctx.lineTo(x, base);
  ctx.moveTo(x - 24 * s, base - 52 * s);
  ctx.lineTo(x + 24 * s, base - 52 * s);
  ctx.stroke();
  ctx.fillStyle = '#c65a3a';
  ctx.fillRect(x - 12 * s, base - 82 * s, 24 * s, 12 * s);
  ctx.fillStyle = '#ffd23c';
  ellipse(ctx, x, base - 76 * s, 9 * s, 7 * s);
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(x - 22 * s, base - 52 * s, 44 * s, 26 * s);
}

// A sunflower turning to the rising sun.
function drawSunflower(ctx, x, base, s) {
  ctx.strokeStyle = '#3e6a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.quadraticCurveTo(x + 6 * s, base - 50 * s, x, base - 88 * s);
  ctx.stroke();
  ctx.fillStyle = '#ffd23c';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 14 * s, base - 88 * s + Math.sin(a) * 14 * s, 7 * s, 4 * s);
  }
  ctx.fillStyle = '#6a4a2a';
  ellipse(ctx, x, base - 88 * s, 10 * s, 10 * s);
}

function drawGround(ctx, G) {
  const s = G.stageDef;
  ctx.fillStyle = s.ground;
  ctx.fillRect(0, GAME.groundY, GAME.width, GAME.height - GAME.groundY);
  // Grass tufts scrolling by.
  ctx.strokeStyle = s.grass;
  ctx.lineWidth = 3;
  const off = (G.distance * GAME.pxPerMetre) % 46;
  for (let x = -off; x < GAME.width; x += 46) {
    const sway = Math.sin(G.time * 2 + x * 0.05) * 3;
    ctx.beginPath();
    ctx.moveTo(x, GAME.groundY + 8);
    ctx.lineTo(x + sway - 4, GAME.groundY - 6);
    ctx.moveTo(x + 8, GAME.groundY + 8);
    ctx.lineTo(x + 8 + sway + 4, GAME.groundY - 8);
    ctx.stroke();
  }
  // Stage-2 kitchen tiles peeking through the dirt near the barn.
  if (G.stage === 1) {
    ctx.fillStyle = 'rgba(220, 200, 170, 0.10)';
    for (let x = -((G.distance * GAME.pxPerMetre) % 64); x < GAME.width; x += 64) {
      ctx.fillRect(x, GAME.groundY + 50, 24, 18);
    }
  }
  // Fallen leaves in the forest stage.
  if (G.stage === 2) {
    ctx.fillStyle = '#c98a4a';
    for (let i = 0; i < 8; i++) {
      const lx = ((i * 173 - G.distance * GAME.pxPerMetre) % 1400 + 1400) % 1400 - 60;
      ellipse(ctx, lx, GAME.groundY + 30 + (i % 4) * 18, 7, 4);
    }
  }
  // The sunrise gate, waiting at 1800 m.
  const gateX = screenXOf(GAME.goalDistance, G);
  if (gateX < GAME.width + 200) {
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(gateX - 90, GAME.groundY - 190, 20, 190);
    ctx.fillRect(gateX + 70, GAME.groundY - 190, 20, 190);
    ctx.fillStyle = '#e8b23a';
    ctx.beginPath();
    ctx.moveTo(gateX - 110, GAME.groundY - 180);
    ctx.quadraticCurveTo(gateX, GAME.groundY - 250, gateX + 110, GAME.groundY - 180);
    ctx.lineTo(gateX + 90, GAME.groundY - 160);
    ctx.quadraticCurveTo(gateX, GAME.groundY - 210, gateX - 90, GAME.groundY - 160);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a1c10';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SUNRISE GATE', gateX, GAME.groundY - 200);
    ctx.fillText('FREEDOM', gateX, GAME.groundY - 172);
  }
}

// --- the turkey -----------------------------------------------------------
function drawTurkey(ctx, G) {
  const t = G.turkey;
  if (t.hidden) return; // tucked inside the haystack
  const x = GAME.turkeyX;
  const baseY = GAME.groundY - t.y;
  const squashY = 1 - t.squash * 0.25;
  const squashX = 1 + t.squash * 0.2;
  const blink = t.invulnT > 0 && Math.floor(G.time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(squashX, squashY);
  if (blink) ctx.globalAlpha = 0.35;
  // Shadow — long and low in the dawn light.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  const shadowStretch = G.stage === 4 ? 1.8 : 1;
  ellipse(ctx, -14 * (shadowStretch - 1), 2, 34 * shadowStretch, 7);
  const runBob = t.grounded ? Math.sin(t.runPhase) * 3 : 0;
  ctx.translate(0, runBob - 4);
  // Fanned tail.
  ctx.fillStyle = '#8a4a2a';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -34, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a4a';
    ctx.beginPath();
    ctx.ellipse(-26, -46, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a4a2a';
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#6a3a22';
  ellipse(ctx, 0, -34, 34, 30);
  ctx.fillStyle = '#8a4a2a';
  ellipse(ctx, 2, -30, 28, 22);
  // Wing: flapping mid-air, spread wide while gliding.
  const wingFlap = t.gliding ? 0.9 : t.grounded ? Math.sin(t.runPhase) * 0.2 : Math.sin(G.time * 22) * 0.7;
  ctx.save();
  ctx.translate(-4, -36);
  ctx.rotate(-0.4 + wingFlap);
  ctx.fillStyle = '#5a2e1a';
  ellipse(ctx, t.gliding ? -14 : -6, 0, t.gliding ? 26 : 20, 11);
  ctx.restore();
  // Legs, running.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = t.grounded ? Math.sin(t.runPhase) * 12 : 8;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#6a3a22';
  ellipse(ctx, 26, -62, 17, 15);
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.moveTo(38, -64);
  ctx.lineTo(52, -59);
  ctx.lineTo(38, -55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23c2e';
  ellipse(ctx, 34, -50, 5, 8);
  ctx.fillStyle = '#fff';
  ellipse(ctx, 30, -66, 5, 5);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 31, -66, 2.5, 2.5);
  // A brave little scarf, fluttering.
  ctx.strokeStyle = '#d23c2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(12, -52);
  ctx.quadraticCurveTo(-2 - Math.sin(G.time * 8) * 6, -48, -14 - Math.sin(G.time * 8) * 8, -54);
  ctx.stroke();
  // Shield shimmer.
  if (t.shield) {
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -36, 52 + Math.sin(G.time * 5) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  // FEAST RUSH: a golden glow around the turkey.
  if (G.feastT > 0) {
    ctx.strokeStyle = `rgba(255, 90, 122, ${0.55 + Math.sin(G.time * 8) * 0.25})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -36, 60 + Math.sin(G.time * 8) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// --- the farmer -----------------------------------------------------------
function drawFarmer(ctx, G) {
  const f = G.farmer;
  const x = farmerScreenX(G.gap);
  if (x < -140 || x > GAME.width + 140) return;
  const baseY = GAME.groundY;
  const bob = Math.abs(Math.sin(f.animPhase)) * 4;
  ctx.save();
  ctx.translate(x, baseY - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, bob + 2, 36, 7);
  const angry = f.state === 'chase' || f.state === 'search';
  // Legs.
  ctx.strokeStyle = '#3a3a4a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const swing = Math.sin(f.animPhase) * 14;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#3a5a8a';
  rr(ctx, -18, -78, 36, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#c65a3a';
  ctx.fillRect(-18, -78, 36, 14);
  // Shirt + arms, one arm outstretched with the knife.
  ctx.fillStyle = '#e8dcc0';
  ellipse(ctx, 0, -84, 24, 20);
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-16, -88);
  ctx.lineTo(-30, -62 + Math.sin(f.animPhase) * 4);
  ctx.moveTo(14, -88);
  ctx.lineTo(38, -76);
  ctx.stroke();
  // The carving knife in his hand.
  ctx.save();
  ctx.translate(44, -78);
  ctx.rotate(0.5 + Math.sin(f.animPhase) * 0.1);
  ctx.fillStyle = '#d8dde2';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(30, -2);
  ctx.lineTo(30, 3);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(-10, -4, 10, 8);
  ctx.restore();
  // Head: beard, flat cap, eyes.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 0, -108, 17, 16);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, 0, -96, 15, 9);
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.moveTo(-18, -116);
  ctx.quadraticCurveTo(0, -134, 18, -116);
  ctx.lineTo(16, -110);
  ctx.lineTo(-16, -110);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = angry ? '#ff3a2a' : '#1a1a1a';
  ellipse(ctx, -6, -110, 2.5, angry ? 4 : 2.5);
  ellipse(ctx, 7, -110, 2.5, angry ? 4 : 2.5);
  if (angry) {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -118);
    ctx.lineTo(-2, -114);
    ctx.moveTo(11, -118);
    ctx.lineTo(3, -114);
    ctx.stroke();
  }
  // State bubbles: ? while suspicious, ! while chasing.
  if (f.state === 'suspicious') {
    drawBubble(ctx, 0, -168, '?', '#ffd27a');
  } else if (f.state === 'search') {
    drawBubble(ctx, 0, -168, '?!', '#ff6a5a');
  } else if (f.state === 'chase') {
    drawBubble(ctx, 0, -168, '!', '#ff3a2a');
  }
  ctx.restore();
}

// --- Buster the dog ------------------------------------------------------
function drawDog(ctx, G) {
  const d = G.dog;
  if (!d.active) return;
  const x = dogScreenX(d.gap);
  if (x < -160 || x > GAME.width + 160) return;
  const baseY = GAME.groundY;
  const bob = Math.abs(Math.sin(d.animPhase)) * (d.state === 'lunge' ? 6 : 3);
  ctx.save();
  ctx.translate(x, baseY - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, bob + 2, 30, 6);
  const lunging = d.state === 'lunge';
  const winding = d.state === 'windup';
  // Legs, running hard.
  ctx.strokeStyle = '#6a4a2a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const swing = Math.sin(d.animPhase) * (lunging ? 16 : 10);
  ctx.beginPath();
  ctx.moveTo(-12, -22);
  ctx.lineTo(-12 + swing, 0);
  ctx.moveTo(12, -22);
  ctx.lineTo(12 - swing, 0);
  ctx.moveTo(-4, -22);
  ctx.lineTo(-4 - swing, 0);
  ctx.moveTo(4, -22);
  ctx.lineTo(4 + swing, 0);
  ctx.stroke();
  // Body — a tan coat, so he reads against the dark ground and the turkey.
  ctx.fillStyle = '#c98a4a';
  ellipse(ctx, 0, -28, 30, 14);
  // Tail, wagging fast when lunging.
  ctx.strokeStyle = '#c98a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-28, -34);
  ctx.quadraticCurveTo(-40, -44 - Math.sin(d.animPhase * 1.6) * (lunging ? 8 : 3), -36, -52);
  ctx.stroke();
  // Head, floppy ears, open barking mouth.
  ctx.fillStyle = '#c98a4a';
  ellipse(ctx, 28, -40, 15, 12);
  ctx.fillStyle = '#6a4a2a';
  ellipse(ctx, 20, -38, 6, 11);
  ctx.fillStyle = '#c98a4a';
  ellipse(ctx, 36, -36, 7, 5);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 32, -44, 2.5, 2.5);
  if (winding || lunging) {
    ctx.fillStyle = '#a83a2a';
    ellipse(ctx, 40, -32, 5, 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(36, -36, 8, 2);
  }
  // Red collar.
  ctx.strokeStyle = '#d23c2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -40);
  ctx.lineTo(16, -28);
  ctx.stroke();
  // "WOOF!" bubble while winding up.
  if (winding) drawBubble(ctx, 30, -78, 'WOOF!', '#ff6a5a');
  ctx.restore();
}

function drawBubble(ctx, x, y, text, color) {
  ctx.fillStyle = '#fff8ea';
  ellipse(ctx, x, y, 20, 20);
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 16);
  ctx.lineTo(x + 2, y + 16);
  ctx.lineTo(x - 2, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

// --- Mittens the cat -------------------------------------------------------
// A grey tabby with stripes, green eyes and a tail that lashes while she
// crouches. During the pounce she arcs high over the turkey's path.
function drawCat(ctx, G) {
  const c = G.cat;
  if (!c.active) return;
  const x = catScreenX(c.gap);
  if (x < -160 || x > GAME.width + 160) return;
  const pouncing = c.state === 'pounce';
  // Height of the pounce arc: up and over, landing behind the turkey.
  const pounceH = pouncing ? Math.sin(Math.min(1, Math.max(0, (CAT.stalkGap - c.gap) / (CAT.stalkGap + 2)))) * 70 : 0;
  const baseY = GAME.groundY - pounceH;
  const crouching = c.state === 'crouch';
  const bob = Math.abs(Math.sin(c.animPhase)) * (pouncing ? 5 : 2);
  ctx.save();
  ctx.translate(x, baseY - bob);
  // Shadow (stays on the ground under the arc).
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, bob + pounceH + 2, 26, 6);
  const crouchSquash = crouching ? 0.8 : 1;
  ctx.scale(1.15, crouchSquash);
  // Legs — tucked while pouncing, padding while stalking.
  ctx.strokeStyle = '#5a5a66';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const swing = Math.sin(c.animPhase) * (pouncing ? 4 : 9);
  ctx.beginPath();
  ctx.moveTo(-10, -18);
  ctx.lineTo(-10 + swing, 0);
  ctx.moveTo(10, -18);
  ctx.lineTo(10 - swing, 0);
  ctx.stroke();
  // Body — grey tabby with darker stripes.
  ctx.fillStyle = '#8a8f96';
  ellipse(ctx, 0, -24, 26, 12);
  ctx.strokeStyle = '#5a5a66';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 12 - 3, -34);
    ctx.lineTo(i * 12 + 3, -16);
    ctx.stroke();
  }
  // Tail — lashing hard while crouching, straight out while pouncing.
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 5;
  const lash = crouching ? Math.sin(c.animPhase * 2.4) * 10 : Math.sin(c.animPhase) * 3;
  ctx.beginPath();
  ctx.moveTo(-24, -28);
  ctx.quadraticCurveTo(-38, -36 - lash, -34, -50 - lash);
  ctx.stroke();
  // Head, ears, green eyes.
  ctx.fillStyle = '#8a8f96';
  ellipse(ctx, 24, -34, 13, 11);
  ctx.fillStyle = '#5a5a66';
  ctx.beginPath();
  ctx.moveTo(16, -42);
  ctx.lineTo(19, -52);
  ctx.lineTo(24, -43);
  ctx.closePath();
  ctx.moveTo(26, -43);
  ctx.lineTo(30, -52);
  ctx.lineTo(33, -42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7ac74a';
  ellipse(ctx, 28, -37, 2.5, 3);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 28, -37, 1.2, 2.4);
  // Open mouth while crouching (the meow), ears back while pouncing.
  if (crouching) {
    ctx.fillStyle = '#a83a2a';
    ellipse(ctx, 34, -28, 4, 3);
  }
  // "MEOW!" bubble while crouching.
  if (crouching) drawBubble(ctx, 26, -66, 'MEOW!', '#ff9a3c');
  ctx.restore();
}

// --- obstacles, pickups, knives -------------------------------------------
function drawObstacles(ctx, G) {
  for (const o of G.world.obstacles) {
    const x = screenXOf(o.dist, G);
    if (x < -220 || x > GAME.width + 220) continue;
    if (o.kind === 'fence') drawFence(ctx, x, o);
    else if (o.kind === 'bale') drawBale(ctx, x, o);
    else if (o.kind === 'oven') drawOven(ctx, x, o, G);
    else if (o.kind === 'haystack') drawHaystack(ctx, x, o, G);
    else if (o.kind === 'mud') drawMud(ctx, x, o);
    else if (o.kind === 'stream') drawStream(ctx, x, o, G);
    else if (o.kind === 'ditch') drawDitch(ctx, x, o, G);
    else if (o.kind === 'scarecrow') drawScarecrow(ctx, x, o, G);
  }
  for (const p of G.world.pumpkins) {
    const x = screenXOf(p.dist, G);
    if (x < -80 || x > GAME.width + 80) continue;
    ctx.save();
    ctx.translate(x, GAME.groundY - HAZARDS.pumpkin.h / 2);
    ctx.rotate(p.spin);
    ctx.fillStyle = '#e07820';
    ellipse(ctx, 0, 0, 26, 22);
    ctx.fillStyle = '#c65a10';
    ellipse(ctx, -8, 0, 6, 20);
    ellipse(ctx, 8, 0, 6, 20);
    ctx.fillStyle = '#4a6a2e';
    ctx.fillRect(-3, -26, 6, 8);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, -9, -4, 3, 4);
    ellipse(ctx, 9, -4, 3, 4);
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.quadraticCurveTo(0, 14, 8, 8);
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  // Rolling hay bales (stage 5): they spin as they come at you.
  for (const b of G.world.rollbales) {
    const x = screenXOf(b.dist, G);
    if (x < -80 || x > GAME.width + 80) continue;
    ctx.save();
    ctx.translate(x, GAME.groundY - HAZARDS.rollbale.h / 2);
    ctx.rotate(b.spin);
    ctx.fillStyle = '#d8a83c';
    ellipse(ctx, 0, 0, 30, 28);
    ctx.strokeStyle = '#a87a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Motion lines behind the bale.
    ctx.strokeStyle = 'rgba(216, 168, 60, 0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 40 + i * 8, GAME.groundY - 40 + i * 14);
      ctx.lineTo(x + 70 + i * 8, GAME.groundY - 40 + i * 14);
      ctx.stroke();
    }
  }
}

function drawFence(ctx, x, o) {
  const y = GAME.groundY;
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 42, y - o.h, 8, o.h);
  ctx.fillRect(x + 34, y - o.h, 8, o.h);
  ctx.fillStyle = '#9a6a3e';
  ctx.fillRect(x - 46, y - o.h + 8, 92, 9);
  ctx.fillRect(x - 46, y - o.h + 30, 92, 9);
}

function drawBale(ctx, x, o) {
  const y = GAME.groundY;
  ctx.fillStyle = '#d8a83c';
  ellipse(ctx, x, y - 34, 44, 34);
  ctx.strokeStyle = '#a87a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y - 34, 30, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - 34, 16, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawOven(ctx, x, o, G) {
  const y = GAME.groundY;
  const warn = o.phase === 'warn';
  const burst = o.phase === 'burst';
  // Glow while warming up or bursting.
  if (warn || burst) {
    const g = ctx.createRadialGradient(x, y - 40, 6, x, y - 40, burst ? 110 : 60);
    g.addColorStop(0, burst ? 'rgba(255, 120, 30, 0.85)' : 'rgba(255, 120, 30, 0.35)');
    g.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 120, y - 160, 240, 170);
  }
  ctx.fillStyle = '#3a3a42';
  rr(ctx, x - 46, y - o.h, 92, o.h, 8);
  ctx.fill();
  ctx.fillStyle = '#22222a';
  rr(ctx, x - 34, y - o.h + 14, 68, 34, 6);
  ctx.fill();
  // The fire inside.
  ctx.fillStyle = burst ? '#ffdd55' : warn ? '#ff8830' : '#c65a20';
  const flameH = burst ? 26 + Math.sin(G.time * 30) * 8 : warn ? 12 : 8;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - o.h + 44);
  ctx.quadraticCurveTo(x - 28, y - o.h + 44 - flameH, x, y - o.h + 44 - flameH - 10);
  ctx.quadraticCurveTo(x + 28, y - o.h + 44 - flameH, x + 24, y - o.h + 44);
  ctx.closePath();
  ctx.fill();
  if (burst) {
    ctx.fillStyle = 'rgba(255, 90, 20, 0.8)';
    for (let i = 0; i < 4; i++) {
      const fx = x - 30 + i * 20 + Math.sin(G.time * 24 + i) * 5;
      ellipse(ctx, fx, y - o.h - 8 - (i % 2) * 14, 7, 12 + Math.sin(G.time * 28 + i * 2) * 5);
    }
  }
  ctx.fillStyle = '#c65a3a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', x, y - o.h - 8);
}

function drawHaystack(ctx, x, o, G) {
  const y = GAME.groundY;
  const hiddenHere = G.turkey.hidden && Math.abs(o.dist - G.distance) < o.w / 2 + 1.2;
  const wobble = hiddenHere ? Math.sin(G.time * 9) * 2 : 0;
  ctx.save();
  ctx.translate(x + wobble, 0);
  ctx.fillStyle = '#c99a2e';
  ctx.beginPath();
  ctx.moveTo(x - 58, y);
  ctx.quadraticCurveTo(x - 52, y - o.h - 12, x, y - o.h - 6);
  ctx.quadraticCurveTo(x + 52, y - o.h - 12, x + 58, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a87a22';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 20, y - 6);
    ctx.quadraticCurveTo(x + i * 22, y - o.h / 2, x + i * 14, y - o.h + 8);
    ctx.stroke();
  }
  if (hiddenHere) {
    // Two worried turkey eyes peeking out.
    ctx.fillStyle = '#fff';
    ellipse(ctx, x - 10, y - o.h + 22, 6, 7);
    ellipse(ctx, x + 10, y - o.h + 22, 6, 7);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, x - 10, y - o.h + 22, 3, 3);
    ellipse(ctx, x + 10, y - o.h + 22, 3, 3);
  } else if (!G.turkey.hidden) {
    ctx.fillStyle = 'rgba(255, 248, 234, 0.95)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE!  ↓', x, y - o.h - 14);
  }
  ctx.restore();
}

function drawMud(ctx, x, o) {
  const y = GAME.groundY;
  ctx.fillStyle = '#4a3018';
  ellipse(ctx, x, y + 4, 60, 10);
  ctx.fillStyle = '#5a3a1e';
  ellipse(ctx, x - 18, y + 2, 22, 6);
  ellipse(ctx, x + 20, y + 3, 18, 5);
}

// A strip of river water cutting across the path — jump it.
function drawStream(ctx, x, o, G) {
  const y = GAME.groundY;
  const halfW = (o.w * GAME.pxPerMetre) / 2;
  ctx.fillStyle = '#2a5a8a';
  ctx.fillRect(x - halfW, y - 2, halfW * 2, 14);
  ctx.fillStyle = '#4a8ac8';
  ctx.fillRect(x - halfW, y - 2, halfW * 2, 5);
  // Animated ripples.
  ctx.strokeStyle = 'rgba(180, 220, 255, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const rx = x - halfW + ((G.time * 30 + i * 22) % (halfW * 2));
    ctx.beginPath();
    ctx.moveTo(rx - 8, y + 4 + (i % 2) * 4);
    ctx.quadraticCurveTo(rx, y + 1 + (i % 2) * 4, rx + 8, y + 4 + (i % 2) * 4);
    ctx.stroke();
  }
  // Bank stones.
  ctx.fillStyle = '#5a6a72';
  ellipse(ctx, x - halfW - 4, y + 2, 7, 5);
  ellipse(ctx, x + halfW + 4, y + 2, 7, 5);
}

// A wide irrigation ditch (stage 5) — glide over it, or take the soak.
function drawDitch(ctx, x, o, G) {
  const y = GAME.groundY;
  const halfW = (o.w * GAME.pxPerMetre) / 2;
  ctx.fillStyle = '#1e4a72';
  ctx.fillRect(x - halfW, y - 2, halfW * 2, 16);
  ctx.fillStyle = '#3a7ab8';
  ctx.fillRect(x - halfW, y - 2, halfW * 2, 6);
  // Faster, wider ripples than the river streams.
  ctx.strokeStyle = 'rgba(180, 220, 255, 0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const rx = x - halfW + ((G.time * 46 + i * 26) % (halfW * 2));
    ctx.beginPath();
    ctx.moveTo(rx - 10, y + 5 + (i % 2) * 5);
    ctx.quadraticCurveTo(rx, y + 1 + (i % 2) * 5, rx + 10, y + 5 + (i % 2) * 5);
    ctx.stroke();
  }
  // Wooden ditch boards on both banks.
  ctx.fillStyle = '#6a4a2a';
  ctx.fillRect(x - halfW - 8, y - 6, 8, 10);
  ctx.fillRect(x + halfW, y - 6, 8, 10);
  // Reeds at the edges.
  ctx.strokeStyle = '#3e6a3e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - halfW - 12, y);
  ctx.quadraticCurveTo(x - halfW - 16, y - 30, x - halfW - 10, y - 52);
  ctx.moveTo(x + halfW + 12, y);
  ctx.quadraticCurveTo(x + halfW + 16, y - 26, x + halfW + 10, y - 48);
  ctx.stroke();
}

// A scarecrow with sweeping arms — jump when the arms are down.
function drawScarecrow(ctx, x, o, G) {
  const y = GAME.groundY;
  const armsUp = o.armT < HAZARDS.scarecrow.armsUp;
  const armAngle = armsUp ? -0.9 : 0.25;
  // Post and crossbar.
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - o.h);
  ctx.lineTo(x, y);
  ctx.stroke();
  // Shirt body.
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(x - 20, y - o.h + 22, 40, 40);
  // Sweeping arms on the crossbar.
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - o.h + 30);
  ctx.lineTo(x - 20 - Math.cos(armAngle) * 26, y - o.h + 30 - Math.sin(armAngle) * 26);
  ctx.moveTo(x + 20, y - o.h + 30);
  ctx.lineTo(x + 20 + Math.cos(armAngle) * 26, y - o.h + 30 - Math.sin(armAngle) * 26);
  ctx.stroke();
  // Straw hands.
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x - 20 - Math.cos(armAngle) * 30, y - o.h + 30 - Math.sin(armAngle) * 30, 6, 6);
  ellipse(ctx, x + 20 + Math.cos(armAngle) * 30, y - o.h + 30 - Math.sin(armAngle) * 30, 6, 6);
  // Straw head + hat.
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x, y - o.h + 8, 13, 11);
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - o.h - 2);
  ctx.lineTo(x + 16, y - o.h - 2);
  ctx.lineTo(x + 10, y - o.h - 12);
  ctx.lineTo(x - 10, y - o.h - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x - 5, y - o.h + 6, 2, 2);
  ellipse(ctx, x + 5, y - o.h + 6, 2, 2);
  // A stitched smile.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - o.h + 13);
  ctx.quadraticCurveTo(x, y - o.h + 17, x + 6, y - o.h + 13);
  ctx.stroke();
  if (armsUp) {
    ctx.fillStyle = 'rgba(255, 248, 234, 0.9)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ARMS UP!', x, y - o.h - 20);
  }
}

function drawPickups(ctx, G) {
  for (const p of G.world.pickups) {
    if (p.taken) continue;
    const x = screenXOf(p.dist, G);
    if (x < -40 || x > GAME.width + 40) continue;
    const y = GAME.groundY - p.y + Math.sin(G.time * 4 + p.dist) * 4;
    if (p.kind === 'corn') {
      ctx.fillStyle = '#ffd23c';
      ellipse(ctx, x, y, 10, 16);
      ctx.fillStyle = '#7a9a3a';
      ctx.fillRect(x - 3, y + 12, 6, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(x - 6, y - 12, 3, 24);
      ctx.fillRect(x + 3, y - 12, 3, 24);
    } else if (p.kind === 'goldencorn') {
      // Golden corn: bigger, glowing, with sparkles — stage 5 only.
      const glow = 0.6 + 0.4 * Math.sin(G.time * 6 + p.dist);
      ctx.globalAlpha = glow * 0.5;
      ctx.fillStyle = '#ffe98a';
      ellipse(ctx, x, y, 22, 26);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffe98a';
      ellipse(ctx, x, y, 12, 19);
      ctx.fillStyle = '#fff8d0';
      ellipse(ctx, x - 3, y - 4, 4, 8);
      ctx.fillStyle = '#7a9a3a';
      ctx.fillRect(x - 3, y + 14, 6, 11);
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        const sx = x + Math.cos(G.time * 3 + i * 2.1) * 18;
        const sy = y + Math.sin(G.time * 3 + i * 2.1) * 14;
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
      ctx.fillStyle = '#ffe98a';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOLD! 300', x, y - 30);
    } else if (p.kind === 'feather') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(G.time * 3) * 0.3);
      ctx.fillStyle = '#bfe8ff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7ab8d8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'pie') {
      ctx.fillStyle = '#c65a20';
      ctx.beginPath();
      ctx.moveTo(x - 16, y + 6);
      ctx.lineTo(x + 16, y + 6);
      ctx.lineTo(x + 12, y - 10);
      ctx.lineTo(x - 12, y - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 10);
      ctx.lineTo(x + 12, y - 10);
      ctx.lineTo(x + 8, y - 16);
      ctx.lineTo(x - 8, y - 16);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'wishbone') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(G.time * 2) * 0.2);
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(-12, -12);
      ctx.moveTo(0, 10);
      ctx.lineTo(12, -12);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ellipse(ctx, -12, -12, 5, 5);
      ellipse(ctx, 12, -12, 5, 5);
      ctx.restore();
    } else if (p.kind === 'cranberry') {
      // A little cluster of red berries on a sprig.
      ctx.strokeStyle = '#3e6a3e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x, y - 4);
      ctx.stroke();
      ctx.fillStyle = '#d23c5e';
      ellipse(ctx, x - 9, y - 2, 7, 7);
      ellipse(ctx, x + 9, y - 2, 7, 7);
      ellipse(ctx, x, y - 10, 8, 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ellipse(ctx, x - 11, y - 5, 2, 2);
      ellipse(ctx, x + 7, y - 5, 2, 2);
      ellipse(ctx, x - 2, y - 13, 2, 2);
      ctx.fillStyle = '#ff8aa8';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('3 = FEAST!', x, y - 24);
    }
  }
  // Thrown knives, spinning.
  for (const k of G.world.thrown) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.spin);
    ctx.fillStyle = '#d8dde2';
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.lineTo(22, 0);
    ctx.lineTo(-4, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(-14, -3, 10, 6);
    ctx.restore();
  }
  // Falling knives with their shadow warning.
  for (const k of G.world.falling) {
    const x = screenXOf(k.dist, G);
    if (k.stuck <= 0) {
      ctx.fillStyle = 'rgba(255, 60, 40, 0.35)';
      ellipse(ctx, x, GAME.groundY + 4, 18 + Math.sin(G.time * 16) * 4, 5);
    }
    if (k.y > -20) {
      ctx.save();
      ctx.translate(x, k.y);
      ctx.fillStyle = '#d8dde2';
      ctx.beginPath();
      ctx.moveTo(-4, -22);
      ctx.lineTo(4, -22);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2416';
      ctx.fillRect(-4, -30, 8, 9);
      ctx.restore();
    }
  }
}

function drawParticles(ctx, G) {
  for (const p of G.world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.size, p.size * 0.8);
  }
  ctx.globalAlpha = 1;
  for (const f of G.world.floats) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.fillStyle = f.color;
    ctx.font = `bold ${f.size}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// Speed lines while dashing.
function drawSpeedLines(ctx, G) {
  if (G.turkey.dashT <= 0) return;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 120 + i * 90 + Math.sin(G.time * 20 + i) * 10;
    const x0 = GAME.turkeyX + 60 + i * 30;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x0 + 90, y);
    ctx.stroke();
  }
}

// The GOBBLE BLAST shockwave: an expanding gold ring around the turkey.
function drawGobbleRing(ctx, G) {
  if (G.gobbleRingT <= 0) return;
  const progress = 1 - G.gobbleRingT / 0.7;
  ctx.strokeStyle = `rgba(255, 210, 122, ${1 - progress})`;
  ctx.lineWidth = 6 - progress * 4;
  ctx.beginPath();
  ctx.arc(GAME.turkeyX, GAME.groundY - G.turkey.y - 36, 40 + progress * 260, 0, Math.PI * 2);
  ctx.stroke();
}

export function renderGame(ctx, G) {
  ctx.save();
  // Screen shake on hits.
  if (G.shake > 0) {
    const s = G.shake * 10;
    ctx.translate((G.rng() - 0.5) * s, (G.rng() - 0.5) * s);
  }
  drawSky(ctx, G);
  drawDistant(ctx, G);
  drawGround(ctx, G);
  drawObstacles(ctx, G);
  drawPickups(ctx, G);
  drawFarmer(ctx, G);
  drawDog(ctx, G);
  drawCat(ctx, G);
  drawTurkey(ctx, G);
  drawParticles(ctx, G);
  drawSpeedLines(ctx, G);
  drawGobbleRing(ctx, G);
  // Fireflies drifting over the river stage.
  if (G.stage === 3) {
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 211 - G.distance * 8 + 3000) % 1400 + 1400) % 1400 - 60;
      const fy = 380 + ((i * 67) % 180) + Math.sin(G.time * 1.4 + i * 2) * 14;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(G.time * 2.2 + i * 1.3));
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe98a';
      ellipse(ctx, fx, fy, 3.5, 3.5);
    }
    ctx.globalAlpha = 1;
  }
  // Morning mist drifting over the dawn fields.
  if (G.stage === 4) {
    for (let i = 0; i < 5; i++) {
      const mx = ((i * 360 - G.distance * 4 + 2000) % 1500 + 1500) % 1500 - 110;
      const my = GAME.groundY - 30 - i * 22;
      ctx.globalAlpha = 0.10 + 0.05 * Math.sin(G.time * 0.7 + i);
      ctx.fillStyle = '#ffe9c8';
      ellipse(ctx, mx, my, 150, 18);
      ellipse(ctx, mx + 90, my + 8, 110, 14);
    }
    ctx.globalAlpha = 1;
  }
  // Warm dusk vignette.
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,8,20,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  ctx.restore();
}
