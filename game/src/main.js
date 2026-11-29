// Rooftop Rumble bootstrap: canvas, the frame loop, and the
// screenshot presets. `?shot=1..4` stages a real moment of the
// game through its own state (title, mid-fight, block, K.O.) so its
// maker can capture it; with no parameter the game plays normally.

import { ARENA, MOVES } from './config.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';
import { Match } from './game.js';
import { drawScene } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = new Sfx();
const input = new Input(canvas);
input.attach();
const match = new Match(sfx);

// The playtest and the screenshots read the live game through this.
window.__fight = { match, input, sfx, canvas };

// Stage one real moment of the game, through the match's own state.
function applyShot(n) {
  if (n === 1) return; // title screen, the match's starting phase
  match.startMatch();
  match.phase = 'fight';
  match.phaseTime = 1;
  match.banner = '';
  const f1 = match.fighter1;
  const f2 = match.fighter2;
  if (n === 2) {
    // Mid-fight: Ember's punch is landing, Rime is reeling.
    f1.x = 560;
    f2.x = 700;
    f1.hp = 82;
    f2.hp = 64;
    match.timer = 43;
    match.displayHp1 = 82;
    match.displayHp2 = 64;
    f1.startAttack('punch');
    f1.stateTime = MOVES.punch.startup + 0.02;
    f2.state = 'hit';
    f2.stateTime = 0.1;
    f2.flash = 0.1;
    match.addSparks(668, f2.y - 110, '#ffd23f', 12, 300);
  } else if (n === 3) {
    // Rime blocks Ember's kick: the guard holds, sparks fly.
    f1.x = 540;
    f2.x = 720;
    f1.hp = 91;
    f2.hp = 88;
    match.timer = 31;
    match.displayHp1 = 91;
    match.displayHp2 = 88;
    f1.startAttack('kick');
    f1.stateTime = MOVES.kick.startup + 0.02;
    f2.state = 'block';
    f2.stateTime = 0.1;
    match.addSparks(700, f2.y - 110, '#9fd8ff', 9, 170);
  } else if (n === 4) {
    // The round is over: Rime is down, Ember takes the round.
    f1.x = 600;
    f2.x = 760;
    f1.hp = 57;
    f2.hp = 0;
    match.timer = 18;
    match.displayHp1 = 57;
    match.displayHp2 = 0;
    f2.state = 'ko';
    f2.stateTime = 0.4;
    f2.vx = 0;
    f1.wins = 1;
    match.roundWinner = f1;
    match.phase = 'roundEnd';
    match.phaseTime = 0.4;
    match.banner = 'K.O.!';
    match.bannerSub = 'EMBER takes round 1';
  }
}

const shot = Number(new URLSearchParams(window.location.search).get('shot') || 0);
if (shot >= 1 && shot <= 4) applyShot(shot);

// M mutes the synth; anything else the match reads itself.
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') {
    sfx.ensure();
    sfx.toggleMute();
  }
});

let last = performance.now();
function frame(now) {
  // Clamp the step so a stalled tab never jumps the fight forward.
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  // A staged shot is frozen solid: the sparks stay mid-burst and
  // the banner stays up, so the capture is the same every time.
  const frozen = shot >= 2 && shot <= 4;
  if (!frozen) match.update(dt, input);
  drawScene(ctx, match, input);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
