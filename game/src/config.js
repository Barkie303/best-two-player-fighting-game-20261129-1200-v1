// Rooftop Rumble: every number the fight runs on, in one place.
// Tune here and the whole game follows: walk speed, jump, damage,
// ranges, timings, arena size, round rules.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 600,
  leftWall: 48,
  rightWall: 1232,
};

export const MATCH = {
  maxHp: 100,
  roundTime: 60,
  roundsToWin: 2,
  announceTime: 0.9,
  fightCallTime: 0.6,
  koPause: 1.7,
  roundEndPause: 2.4,
};

export const PHYSICS = {
  walkSpeed: 275,
  jumpVelocity: -830,
  gravity: 2350,
  bodyWidth: 62,
  bodyHeight: 168,
  pushApart: 66,
};

// One entry per attack: damage, reach from the attacker's chest,
// and the three beats every move has (wind up, hit, recover).
export const MOVES = {
  punch: {
    damage: 6, range: 84, startup: 0.07, active: 0.09, recover: 0.15,
    knockback: 135, hitstop: 0.055, chip: 1,
  },
  kick: {
    damage: 11, range: 114, startup: 0.15, active: 0.10, recover: 0.30,
    knockback: 285, hitstop: 0.085, chip: 1,
  },
  blockStun: 0.14,
  hitStun: 0.34,
};

export const FIGHTERS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    title: 'The Spark Brawler',
    body: '#ff6b35',
    dark: '#c73e12',
    light: '#ffb199',
    glow: '#ff9a3d',
    accent: '#ffd23f',
    skin: '#f2c19b',
    hair: '#ffcf3f',
  },
  rime: {
    id: 'rime',
    name: 'RIME',
    title: 'The Frost Duelist',
    body: '#35c8ff',
    dark: '#0f7fb8',
    light: '#bfeaff',
    glow: '#7fe3ff',
    accent: '#e8fbff',
    skin: '#e8d8c8',
    hair: '#dff6ff',
  },
};

export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL' },
};
