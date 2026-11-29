// One fighter on the rooftop: a small state machine with its own
// physics, health and attacks. The match drives two of these and
// reads their hitboxes; a fighter never touches the other directly.

import { ARENA, MOVES, PHYSICS } from './config.js';

// States a fighter can be in. Attacks, hits and blocks lock the
// fighter out of movement until their timer runs out.
export const FIGHTER_STATES = ['idle', 'walk', 'jump', 'attack', 'block', 'hit', 'ko', 'win'];

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.name = def.name;
    this.x = x;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 faces right, -1 faces left
    this.hp = 100;
    this.wins = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.attackName = null;
    this.attackHasHit = false;
    this.onGround = true;
    this.walkBob = 0;
    this.flash = 0; // white flash timer after taking a hit
  }

  get width() {
    return PHYSICS.bodyWidth;
  }

  get height() {
    return PHYSICS.bodyHeight;
  }

  // The body box, centred on x, feet on y.
  bodyBox() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height,
      w: this.width,
      h: this.height,
    };
  }

  // The attack box, only while the current move is in its active
  // window: a rectangle reaching out in front of the fighter.
  attackBox() {
    if (this.state !== 'attack' || !this.attackName) return null;
    const move = MOVES[this.attackName];
    const t = this.stateTime;
    if (t < move.startup || t > move.startup + move.active) return null;
    const reach = move.range;
    const front = this.x + (this.facing * this.width) / 2;
    return {
      x: this.facing === 1 ? front : front - reach,
      y: this.y - this.height + 42,
      w: reach,
      h: 52,
    };
  }

  get blocking() {
    return this.state === 'block';
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko' || this.state === 'win';
  }

  resetForRound(x, facing) {
    this.x = x;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.state = 'idle';
    this.stateTime = 0;
    this.attackName = null;
    this.attackHasHit = false;
    this.onGround = true;
    this.flash = 0;
  }

  startAttack(name) {
    if (this.busy || !this.onGround) return false;
    this.state = 'attack';
    this.attackName = name;
    this.stateTime = 0;
    this.attackHasHit = false;
    this.vx = 0;
    return true;
  }

  startBlock() {
    if (this.busy || !this.onGround) return false;
    this.state = 'block';
    this.stateTime = 0;
    this.vx = 0;
    return true;
  }

  takeHit(move, fromX) {
    if (this.state === 'ko') return 0;
    const blocked = this.blocking && Math.sign(fromX - this.x) === this.facing;
    const damage = blocked ? move.chip : move.damage;
    this.hp = Math.max(0, this.hp - damage);
    this.flash = 0.12;
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateTime = 0;
      this.attackName = null;
      this.vx = Math.sign(this.x - fromX) * 320;
      this.vy = -260;
      this.onGround = false;
      return damage;
    }
    if (blocked) {
      this.state = 'block';
      this.stateTime = 0;
      this.vx = Math.sign(this.x - fromX) * 40;
    } else {
      this.state = 'hit';
      this.stateTime = 0;
      this.attackName = null;
      this.vx = Math.sign(this.x - fromX) * move.knockback;
    }
    return damage;
  }

  // One physics + state step. `move` is -1, 0 or 1 from the keys.
  update(dt, move, wantsJump, wantsBlock, punchPressed, kickPressed, sfx) {
    if (this.state === 'ko' || this.state === 'win') {
      this.stepPhysics(dt);
      this.stateTime += dt;
      if (this.flash > 0) this.flash -= dt;
      return;
    }

    this.stateTime += dt;
    if (this.flash > 0) this.flash -= dt;

    if (this.state === 'attack') {
      const moveDef = MOVES[this.attackName];
      const total = moveDef.startup + moveDef.active + moveDef.recover;
      if (this.stateTime >= total) {
        this.state = 'idle';
        this.stateTime = 0;
        this.attackName = null;
      }
      this.stepPhysics(dt);
      return;
    }

    if (this.state === 'hit') {
      if (this.stateTime >= MOVES.hitStun) {
        this.state = 'idle';
        this.stateTime = 0;
      }
      this.stepPhysics(dt);
      return;
    }

    if (this.state === 'block') {
      if (!wantsBlock || !this.onGround) {
        this.state = 'idle';
        this.stateTime = 0;
      }
      this.vx = 0;
      this.stepPhysics(dt);
      return;
    }

    // Idle / walk / jump: free to move, jump, block or attack.
    if (punchPressed) {
      if (this.startAttack('punch')) return;
    }
    if (kickPressed) {
      if (this.startAttack('kick')) return;
    }
    if (wantsBlock && this.onGround) {
      this.startBlock();
      return;
    }
    if (wantsJump && this.onGround) {
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.state = 'jump';
      if (sfx) sfx.jump();
    }

    this.vx = move * PHYSICS.walkSpeed;
    if (move !== 0 && this.onGround) {
      this.state = 'walk';
      this.walkBob += dt * 14;
    } else if (this.onGround) {
      this.state = 'idle';
    } else {
      this.state = 'jump';
    }
    this.stepPhysics(dt);
  }

  stepPhysics(dt) {
    this.vy += PHYSICS.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < ARENA.leftWall + this.width / 2) {
      this.x = ARENA.leftWall + this.width / 2;
      this.vx = Math.max(0, this.vx);
    }
    if (this.x > ARENA.rightWall - this.width / 2) {
      this.x = ARENA.rightWall - this.width / 2;
      this.vx = Math.min(0, this.vx);
    }
    if (this.y >= ARENA.groundY) {
      this.y = ARENA.groundY;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }
    // Friction on the ground so knockback slides to a stop.
    if (this.onGround && (this.state === 'hit' || this.state === 'ko' || this.state === 'block')) {
      this.vx *= Math.pow(0.0001, dt);
      if (Math.abs(this.vx) < 5) this.vx = 0;
    }
  }

  // Keep the fighters facing each other while both are free.
  faceOpponent(other) {
    if (this.busy || !this.onGround) return;
    this.facing = other.x >= this.x ? 1 : -1;
  }
}
