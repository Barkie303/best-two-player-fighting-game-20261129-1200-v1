// The match: two fighters, a round timer, best of three, and the
// phases a fight moves through (title, announce, fight, round end,
// match end). It owns the hit resolution, the hitstop freeze, the
// particles, and the banners the renderer draws.

import { ARENA, FIGHTERS, KEYS, MATCH } from './config.js';
import { Fighter } from './fighter.js';
import { MOVES } from './config.js';

export const PHASES = ['title', 'announce', 'fight', 'roundEnd', 'matchEnd'];

export class Match {
  constructor(sfx) {
    this.sfx = sfx;
    this.fighter1 = new Fighter(FIGHTERS.ember, 420, 1);
    this.fighter2 = new Fighter(FIGHTERS.rime, 860, -1);
    this.phase = 'title';
    this.phaseTime = 0;
    this.round = 1;
    this.timer = MATCH.roundTime;
    this.banner = '';
    this.bannerSub = '';
    this.winner = null;
    this.roundWinner = null;
    this.hitstop = 0;
    this.particles = [];
    this.displayHp1 = MATCH.maxHp;
    this.displayHp2 = MATCH.maxHp;
    this.time = 0;
  }

  startMatch() {
    this.fighter1.wins = 0;
    this.fighter2.wins = 0;
    this.round = 1;
    this.winner = null;
    this.startRound();
  }

  startRound() {
    this.fighter1.resetForRound(420, 1);
    this.fighter2.resetForRound(860, -1);
    this.timer = MATCH.roundTime;
    this.phase = 'announce';
    this.phaseTime = 0;
    this.banner = `ROUND ${this.round}`;
    this.bannerSub = `${this.fighter1.name} vs ${this.fighter2.name}`;
    this.roundWinner = null;
    this.displayHp1 = MATCH.maxHp;
    this.displayHp2 = MATCH.maxHp;
    this.particles = [];
  }

  // The big button on the title screen, in canvas coordinates.
  fightButton() {
    return { x: ARENA.width / 2 - 150, y: 545, w: 300, h: 64 };
  }

  rematchButton() {
    return { x: ARENA.width / 2 - 150, y: 520, w: 300, h: 64 };
  }

  update(dt, input) {
    this.time += dt;
    this.phaseTime += dt;
    this.updateParticles(dt);

    // The health bars drain behind the real HP, so a big hit reads.
    this.displayHp1 += (this.fighter1.hp - this.displayHp1) * Math.min(1, dt * 6);
    this.displayHp2 += (this.fighter2.hp - this.displayHp2) * Math.min(1, dt * 6);

    if (this.phase === 'title') {
      const b = this.fightButton();
      const clicked = input.mouse.clicked
        && input.mouse.x >= b.x && input.mouse.x <= b.x + b.w
        && input.mouse.y >= b.y && input.mouse.y <= b.y + b.h;
      if (input.wasPressed('Enter') || input.wasPressed('Space') || clicked) {
        this.sfx.ensure();
        this.sfx.click();
        this.startMatch();
      }
      return;
    }

    if (this.phase === 'announce') {
      if (this.phaseTime >= MATCH.announceTime) {
        this.phase = 'fight';
        this.phaseTime = 0;
        this.banner = 'FIGHT!';
        this.bannerSub = '';
        this.sfx.bell();
      }
      return;
    }

    if (this.phase === 'fight') {
      if (this.hitstop > 0) {
        this.hitstop -= dt;
        return;
      }
      this.timer -= dt;
      if (this.timer <= 0) {
        this.timer = 0;
        this.finishByTime();
        return;
      }
      this.stepFight(dt, input);
      return;
    }

    if (this.phase === 'roundEnd') {
      if (this.phaseTime >= MATCH.roundEndPause) {
        if (this.winner) {
          this.phase = 'matchEnd';
          this.phaseTime = 0;
          this.banner = `${this.winner.name} WINS THE MATCH`;
          this.bannerSub = 'Press R or click REMATCH to fight again';
        } else {
          this.round += 1;
          this.startRound();
        }
      }
      return;
    }

    if (this.phase === 'matchEnd') {
      const b = this.rematchButton();
      const clicked = input.mouse.clicked
        && input.mouse.x >= b.x && input.mouse.x <= b.x + b.w
        && input.mouse.y >= b.y && input.mouse.y <= b.y + b.h;
      if (input.wasPressed('KeyR') || input.wasPressed('Enter') || clicked) {
        this.sfx.click();
        this.startMatch();
      }
    }
  }

  stepFight(dt, input) {
    const f1 = this.fighter1;
    const f2 = this.fighter2;
    const k1 = KEYS.p1;
    const k2 = KEYS.p2;

    f1.faceOpponent(f2);
    f2.faceOpponent(f1);

    const move1 = (input.isDown(k1.right) ? 1 : 0) - (input.isDown(k1.left) ? 1 : 0);
    const move2 = (input.isDown(k2.right) ? 1 : 0) - (input.isDown(k2.left) ? 1 : 0);

    f1.update(
      dt, move1,
      input.wasPressed(k1.jump), input.isDown(k1.block),
      input.wasPressed(k1.punch), input.wasPressed(k1.kick),
      this.sfx,
    );
    f2.update(
      dt, move2,
      input.wasPressed(k2.jump), input.isDown(k2.block),
      input.wasPressed(k2.punch), input.wasPressed(k2.kick),
      this.sfx,
    );

    // Push the fighters apart so their bodies never overlap.
    const gap = f2.x - f1.x;
    const minGap = 66;
    if (Math.abs(gap) < minGap) {
      const push = (minGap - Math.abs(gap)) / 2;
      const dir = gap >= 0 ? 1 : -1;
      f1.x -= push * dir;
      f2.x += push * dir;
      f1.x = Math.max(ARENA.leftWall + 31, Math.min(ARENA.rightWall - 31, f1.x));
      f2.x = Math.max(ARENA.leftWall + 31, Math.min(ARENA.rightWall - 31, f2.x));
    }

    this.resolveHits(f1, f2);
    this.resolveHits(f2, f1);

    if (f1.hp <= 0) this.endRound(f2, 'K.O.!');
    else if (f2.hp <= 0) this.endRound(f1, 'K.O.!');
  }

  resolveHits(attacker, defender) {
    const box = attacker.attackBox();
    if (!box || attacker.attackHasHit) return;
    const body = defender.bodyBox();
    if (!boxesOverlap(box, body)) return;
    attacker.attackHasHit = true;
    const move = MOVES[attacker.attackName];
    const wasBlocked = defender.blocking && Math.sign(attacker.x - defender.x) === defender.facing;
    const dealt = defender.takeHit(move, attacker.x);
    const cx = defender.x - (defender.facing * defender.width) / 2 + (defender.facing * 10);
    const cy = defender.y - 110;
    if (wasBlocked) {
      this.sfx.block();
      this.addSparks(cx, cy, '#9fd8ff', 8, 160);
      this.hitstop = 0.03;
    } else {
      if (attacker.attackName === 'punch') this.sfx.punch();
      else this.sfx.kick();
      this.addSparks(cx, cy, '#ffd23f', attacker.attackName === 'kick' ? 16 : 11, 300);
      this.addDust(defender.x, ARENA.groundY, 4);
      this.hitstop = move.hitstop;
    }
    void dealt;
  }

  finishByTime() {
    const f1 = this.fighter1;
    const f2 = this.fighter2;
    if (f1.hp === f2.hp) {
      this.banner = 'DRAW';
      this.bannerSub = 'Same round, fought again';
      this.roundWinner = null;
      this.phase = 'roundEnd';
      this.phaseTime = 0;
      this.sfx.bell();
      return;
    }
    const winner = f1.hp > f2.hp ? f1 : f2;
    this.endRound(winner, 'TIME UP');
  }

  endRound(winner, reason) {
    winner.wins += 1;
    this.roundWinner = winner;
    this.banner = reason;
    this.bannerSub = `${winner.name} takes round ${this.round}`;
    this.phase = 'roundEnd';
    this.phaseTime = 0;
    if (reason === 'K.O.!') this.sfx.ko();
    else this.sfx.bell();
    if (winner.wins >= MATCH.roundsToWin) {
      this.winner = winner;
      winner.state = 'win';
      winner.stateTime = 0;
    }
  }

  addSparks(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        kind: 'spark', x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        life: 0.28 + Math.random() * 0.18, maxLife: 0.46,
        color, size: 2 + Math.random() * 3,
      });
    }
  }

  addDust(x, y, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'dust', x: x + (Math.random() - 0.5) * 70, y: y - 4,
        vx: (Math.random() - 0.5) * 120, vy: -30 - Math.random() * 60,
        life: 0.4 + Math.random() * 0.2, maxLife: 0.6,
        color: '#8a7f8d', size: 3 + Math.random() * 4,
      });
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spark') p.vy += 500 * dt;
      else p.vy += 140 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
