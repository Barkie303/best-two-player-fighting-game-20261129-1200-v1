// Every pixel of Rooftop Rumble: the dusk skyline stage, the two
// fighters in their poses, the health bars, the round banners and
// the title screen. All art is drawn in code; no images are loaded.

import { ARENA, FIGHTERS, MATCH } from './config.js';

// A fixed-seed shuffle so the skyline looks the same every load.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKYLINE_FAR = [];
const SKYLINE_NEAR = [];
{
  const rand = mulberry32(20261129);
  let x = -20;
  while (x < ARENA.width + 40) {
    const w = 50 + rand() * 90;
    const h = 90 + rand() * 170;
    SKYLINE_FAR.push({ x, w, h, lit: rand() });
    x += w + 8 + rand() * 26;
  }
  x = -30;
  while (x < ARENA.width + 60) {
    const w = 70 + rand() * 110;
    const h = 150 + rand() * 220;
    SKYLINE_NEAR.push({ x, w, h, lit: rand() });
    x += w + 14 + rand() * 30;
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

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawScene(ctx, match, input) {
  drawStage(ctx, match.time);
  if (match.phase === 'title') {
    drawTitle(ctx, match, input);
    return;
  }
  drawFighter(ctx, match.fighter2);
  drawFighter(ctx, match.fighter1);
  drawParticles(ctx, match.particles);
  drawHud(ctx, match);
  drawBanner(ctx, match);
  if (match.phase === 'matchEnd') drawMatchEnd(ctx, match, input);
}

function drawStage(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.groundY);
  sky.addColorStop(0, '#1b1038');
  sky.addColorStop(0.55, '#6e2a5c');
  sky.addColorStop(1, '#ff7a3d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.groundY);

  // Low sun, half sunk behind the skyline.
  const glow = ctx.createRadialGradient(1010, 330, 10, 1010, 330, 190);
  glow.addColorStop(0, 'rgba(255, 210, 63, 0.85)');
  glow.addColorStop(1, 'rgba(255, 210, 63, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(800, 120, 420, 420);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(1010, 330, 62, 0, Math.PI * 2);
  ctx.fill();

  // Far skyline, then near skyline, each with a few lit windows.
  ctx.fillStyle = '#2a1a4e';
  for (const b of SKYLINE_FAR) {
    ctx.fillRect(b.x, ARENA.groundY - b.h, b.w, b.h);
    ctx.fillStyle = 'rgba(255, 210, 63, 0.5)';
    for (let wy = ARENA.groundY - b.h + 14; wy < ARENA.groundY - 16; wy += 26) {
      if (((wy * 7 + b.x) % 53) < 26) ctx.fillRect(b.x + 10, wy, 8, 10);
    }
    ctx.fillStyle = '#2a1a4e';
  }
  ctx.fillStyle = '#170e2b';
  for (const b of SKYLINE_NEAR) {
    ctx.fillRect(b.x, ARENA.groundY - b.h, b.w, b.h);
    ctx.fillStyle = 'rgba(255, 210, 63, 0.35)';
    for (let wy = ARENA.groundY - b.h + 18; wy < ARENA.groundY - 20; wy += 34) {
      if (((wy * 5 + b.x) % 61) < 30) ctx.fillRect(b.x + 14, wy, 9, 12);
    }
    ctx.fillStyle = '#170e2b';
  }

  // One pink neon sign, hung in the gap between the two title cards.
  ctx.save();
  ctx.shadowColor = '#ff4d8d';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ff7ab0';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ROOFTOP', 545, 290);
  ctx.fillText('RUMBLE', 545, 320);
  ctx.restore();

  // The rooftop floor, its edge, and a vent + antenna.
  ctx.fillStyle = '#2e2438';
  ctx.fillRect(0, ARENA.groundY, ARENA.width, ARENA.height - ARENA.groundY);
  ctx.fillStyle = '#4a3a5e';
  ctx.fillRect(0, ARENA.groundY, ARENA.width, 6);
  ctx.fillStyle = '#241c30';
  ctx.fillRect(88, ARENA.groundY - 52, 110, 52);
  ctx.fillStyle = '#3a2c4e';
  ctx.fillRect(96, ARENA.groundY - 44, 94, 6);
  ctx.fillRect(96, ARENA.groundY - 30, 94, 6);
  ctx.strokeStyle = '#4a3a5e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1160, ARENA.groundY);
  ctx.lineTo(1160, ARENA.groundY - 170);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1160, ARENA.groundY - 170);
  ctx.lineTo(1210, ARENA.groundY - 150);
  ctx.stroke();
  const blink = Math.sin(time * 4) > 0;
  ctx.fillStyle = blink ? '#ff4040' : '#701818';
  ctx.beginPath();
  ctx.arc(1160, ARENA.groundY - 172, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawFighter(ctx, f) {
  const def = f.def;
  ctx.save();
  // Shadow on the floor, under the fighter's feet.
  const shadowW = f.onGround ? 46 : 34;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, f.y + 8, shadowW, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  if (f.state === 'ko') {
    ctx.rotate(-Math.PI / 2 + 0.12);
    ctx.translate(0, -14);
  } else if (f.state === 'hit') {
    ctx.rotate(-0.14);
  } else if (f.state === 'win') {
    ctx.rotate(0.05);
  }

  const bob = f.state === 'walk' ? Math.sin(f.walkBob) * 5 : 0;
  const lean = f.state === 'attack' && f.attackName === 'kick' ? -0.18 : 0;
  ctx.rotate(lean);

  // Legs: walk swings them, jump tucks them, kick throws one out.
  const hipY = -78;
  const legColor = '#26202e';
  if (f.state === 'attack' && f.attackName === 'kick' && f.stateTime >= 0.15 && f.stateTime <= 0.25) {
    limb(ctx, -6, hipY, -16, 0, 13, legColor);
    limb(ctx, 6, hipY, 78, -58, 13, legColor);
    limb(ctx, 78, -58, 96, -52, 11, def.dark);
  } else if (!f.onGround) {
    limb(ctx, -6, hipY, -20, -34, 13, legColor);
    limb(ctx, 6, hipY, 18, -30, 13, legColor);
  } else if (f.state === 'walk') {
    limb(ctx, -6, hipY, -16 + bob, 0, 13, legColor);
    limb(ctx, 6, hipY, 16 - bob, 0, 13, legColor);
  } else if (f.state === 'ko') {
    limb(ctx, -6, hipY, -34, -6, 13, legColor);
    limb(ctx, 6, hipY, 30, -10, 13, legColor);
  } else {
    limb(ctx, -8, hipY, -14, 0, 13, legColor);
    limb(ctx, 8, hipY, 14, 0, 13, legColor);
  }

  // Torso: a rounded slab in the fighter's colour, with a belt.
  ctx.fillStyle = def.body;
  roundRect(ctx, -27, -152, 54, 78, 12);
  ctx.fill();
  ctx.fillStyle = def.dark;
  ctx.fillRect(-27, -86, 54, 10);
  ctx.fillStyle = def.accent;
  ctx.fillRect(-27, -152, 54, 6);

  // Head: skin circle, hair sweep, headband in the accent colour.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(4, -166, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = def.hair;
  ctx.beginPath();
  ctx.arc(2, -172, 16, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -176, 30, 5);
  ctx.fillStyle = def.accent;
  ctx.fillRect(-13, -171, 34, 4);
  // Eye: a single determined dot.
  ctx.fillStyle = '#1a1220';
  ctx.beginPath();
  ctx.arc(14, -166, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Arms, posed by state.
  const shoulderY = -138;
  const armColor = def.body;
  if (f.state === 'attack' && f.attackName === 'punch' && f.stateTime >= 0.07 && f.stateTime <= 0.16) {
    limb(ctx, 8, shoulderY, 66, shoulderY + 4, 12, armColor);
    limb(ctx, 66, shoulderY + 4, 78, shoulderY + 4, 11, def.skin);
    limb(ctx, -8, shoulderY, -18, shoulderY + 22, 12, armColor);
  } else if (f.state === 'attack' && f.attackName === 'kick') {
    limb(ctx, 8, shoulderY, 30, shoulderY + 26, 12, armColor);
    limb(ctx, -8, shoulderY, -30, shoulderY + 20, 12, armColor);
  } else if (f.state === 'block') {
    limb(ctx, 8, shoulderY, 34, shoulderY - 6, 12, armColor);
    limb(ctx, -8, shoulderY, 30, shoulderY + 18, 12, armColor);
    ctx.strokeStyle = 'rgba(159, 216, 255, 0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(44, shoulderY + 4, 34, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
  } else if (f.state === 'win') {
    limb(ctx, 8, shoulderY, 26, shoulderY - 46, 12, armColor);
    limb(ctx, -8, shoulderY, -24, shoulderY + 18, 12, armColor);
  } else if (f.state === 'hit') {
    limb(ctx, 8, shoulderY, 34, shoulderY - 18, 12, armColor);
    limb(ctx, -8, shoulderY, -30, shoulderY - 8, 12, armColor);
  } else {
    // Guard: both fists up in front of the chin.
    limb(ctx, 8, shoulderY, 26, shoulderY - 12, 12, armColor);
    limb(ctx, -8, shoulderY, 20, shoulderY + 8, 12, armColor);
  }

  // White flash right after taking a hit.
  if (f.flash > 0) {
    ctx.globalAlpha = Math.min(0.75, f.flash * 6);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -27, -152, 54, 78, 12);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'spark') {
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = a;
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a * 0.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, x, y, w, h, hp, displayHp, alignRight, color) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a2c2c';
  ctx.fillRect(x, y, w, h);
  const ghostW = (displayHp / MATCH.maxHp) * w;
  const realW = (hp / MATCH.maxHp) * w;
  ctx.fillStyle = '#ffd9d9';
  if (alignRight) ctx.fillRect(x + w - ghostW, y, ghostW, h);
  else ctx.fillRect(x, y, ghostW, h);
  ctx.fillStyle = color;
  if (alignRight) ctx.fillRect(x + w - realW, y, realW, h);
  else ctx.fillRect(x, y, realW, h);
  ctx.strokeStyle = '#0d0a14';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function drawPips(ctx, cx, y, wins, color) {
  for (let i = 0; i < MATCH.roundsToWin; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 26, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? color : 'rgba(255, 255, 255, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#0d0a14';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawHud(ctx, match) {
  const f1 = match.fighter1;
  const f2 = match.fighter2;
  ctx.textBaseline = 'alphabetic';

  // Names and controls.
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`P1 · ${f1.name}`, 40, 24);
  ctx.textAlign = 'right';
  ctx.fillText(`${f2.name} · P2`, ARENA.width - 40, 24);

  healthBar(ctx, 40, 34, 480, 26, f1.hp, match.displayHp1, false, hpColor(f1.hp));
  healthBar(ctx, ARENA.width - 520, 34, 480, 26, f2.hp, match.displayHp2, true, hpColor(f2.hp));

  drawPips(ctx, 40, 78, f1.wins, FIGHTERS.ember.accent);
  drawPips(ctx, ARENA.width - 40 - 26, 78, f2.wins, FIGHTERS.rime.accent);

  // Round timer in the middle.
  ctx.fillStyle = '#0d0a14';
  ctx.beginPath();
  ctx.arc(ARENA.width / 2, 47, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(match.timer)), ARENA.width / 2, 58);

  // Round number under the timer.
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.fillText(`ROUND ${match.round}`, ARENA.width / 2, 104);

  // Controls reminder along the floor.
  ctx.font = '13px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick', 40, ARENA.height - 16);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick', ARENA.width - 40, ARENA.height - 16);
}

function hpColor(hp) {
  if (hp > 50) return '#58d654';
  if (hp > 25) return '#ffd23f';
  return '#ff5040';
}

function drawBanner(ctx, match) {
  if (match.phase !== 'announce' && match.phase !== 'fight' && match.phase !== 'roundEnd') return;
  if (match.phase === 'fight' && match.phaseTime > MATCH.fightCallTime) return;
  const scale = Math.min(1, match.phaseTime * 5);
  const alpha = match.phase === 'roundEnd' ? 1 : Math.min(1, match.phaseTime * 3);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(ARENA.width / 2, 300);
  ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.font = '900 84px Arial, sans-serif';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = match.banner === 'K.O.!' ? '#ff5040' : match.banner === 'FIGHT!' ? '#ffd23f' : '#ffffff';
  ctx.fillText(match.banner, 0, 0);
  ctx.restore();
  if (match.bannerSub) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillText(match.bannerSub, ARENA.width / 2, 348);
    ctx.restore();
  }
}

function drawTitle(ctx, match, input) {
  ctx.fillStyle = 'rgba(13, 10, 20, 0.55)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 76px Arial, sans-serif';
  ctx.shadowColor = '#ff6b35';
  ctx.shadowBlur = 26;
  ctx.fillText('ROOFTOP RUMBLE', ARENA.width / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('EMBER vs RIME — a two-player fighting game', ARENA.width / 2, 196);

  drawFighterCard(ctx, 300, 225, match.fighter1, ['A / D — move', 'W — jump', 'S — block', 'F — punch', 'G — kick']);
  drawFighterCard(ctx, 980, 225, match.fighter2, ['← / → — move', '↑ — jump', '↓ — block', 'K — punch', 'L — kick']);

  const b = match.fightButton();
  const hover = input.mouse.hoverX >= b.x && input.mouse.hoverX <= b.x + b.w
    && input.mouse.hoverY >= b.y && input.mouse.hoverY <= b.y + b.h;
  ctx.fillStyle = hover ? '#ffd23f' : '#ff6b35';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.fillStyle = '#1a1220';
  ctx.font = '900 34px Arial, sans-serif';
  ctx.fillText('FIGHT', ARENA.width / 2, b.y + 43);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText('Best of 3 rounds · 60 seconds a round · first to 2 round wins takes the match', ARENA.width / 2, 668);
}

function drawFighterCard(ctx, cx, y, fighter, controls) {
  const def = fighter.def;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  roundRect(ctx, cx - 190, y, 380, 300, 14);
  ctx.fill();
  ctx.strokeStyle = def.body;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = def.body;
  ctx.font = '900 38px Arial, sans-serif';
  ctx.fillText(def.name, cx, y + 48);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = 'italic 18px Arial, sans-serif';
  ctx.fillText(def.title, cx, y + 76);
  // A small portrait of the fighter, drawn by the same code that
  // draws them in the fight: a copy standing at the card's floor.
  ctx.save();
  ctx.translate(cx, y + 192);
  ctx.scale(0.45, 0.45);
  const portrait = { ...fighter, x: 0, y: 0, facing: 1, state: 'idle', stateTime: 0, flash: 0, walkBob: 0 };
  drawFighter(ctx, portrait);
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '15px Arial, sans-serif';
  controls.forEach((line, i) => {
    ctx.fillText(line, cx, y + 214 + i * 18);
  });
}

function drawMatchEnd(ctx, match, input) {
  ctx.fillStyle = 'rgba(13, 10, 20, 0.6)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 64px Arial, sans-serif';
  ctx.shadowColor = match.winner ? match.winner.def.body : '#ffffff';
  ctx.shadowBlur = 24;
  ctx.fillText(match.banner, ARENA.width / 2, 260);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText(`${match.fighter1.name} ${match.fighter1.wins} — ${match.fighter2.wins} ${match.fighter2.name}`, ARENA.width / 2, 320);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillText('Two original fighters, one rooftop, no mercy.', ARENA.width / 2, 360);

  const b = match.rematchButton();
  const hover = input.mouse.hoverX >= b.x && input.mouse.hoverX <= b.x + b.w
    && input.mouse.hoverY >= b.y && input.mouse.hoverY <= b.y + b.h;
  ctx.fillStyle = hover ? '#ffd23f' : '#ff6b35';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.fillStyle = '#1a1220';
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillText('REMATCH', ARENA.width / 2, b.y + 40);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText('or press R', ARENA.width / 2, b.y + 96);
}
