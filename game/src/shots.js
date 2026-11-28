// Screenshot staging: ?shot=start|play|kitchen|end&seed=N renders one fixed scene.

import { GROUND_Y } from './config.js';
import { World } from './world.js';
import { Player } from './player.js';
import { Farmer } from './farmer.js';

export function applyShot(state, params) {
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1');
  if (!shot) return false;

  state.best = 842;
  state.time = 1.2;
  state.banner = 0;

  if (shot === 'start') {
    state.mode = 'title';
    state.world = new World(seed);
    state.player = new Player();
    state.farmer = new Farmer();
    state.distance = 0;
    state.corn = 0;
    state.lives = 3;
  } else if (shot === 'play' || shot === 'kitchen') {
    const worldX = shot === 'kitchen' ? 9000 : 1500;
    const w = new World(seed);
    w.distance = worldX / 10;
    w.obstacles = [];
    w.corn = [];
    const base = worldX;
    const items = shot === 'kitchen'
      ? [['oven', 260], ['knife', 520], ['oven', 760]]
      : [['bale', 240], ['fence', 470], ['knife', 700]];
    for (const [type, dx] of items) {
      const dims = { bale: [74, 56], fence: [46, 112], oven: [96, 86], knife: [58, 22] }[type];
      const y = type === 'knife' ? GROUND_Y - 60 : GROUND_Y - dims[1];
      w.obstacles.push({ type, x: base + dx, y, w: dims[0], h: dims[1], hit: false, phase: dx / 90 });
    }
    for (let i = 0; i < 5; i++) {
      w.corn.push({ x: base + 120 + i * 48, y: GROUND_Y - 190 - Math.sin(i / 4 * Math.PI) * 40, taken: false, phase: i });
    }
    const p = new Player();
    p.worldX = worldX;
    p.screenX = 360;
    p.y = GROUND_Y - 150;
    p.vy = -60;
    p.onGround = false;
    p.jumps = 1;
    p.runPhase = 1.4;
    state.world = w;
    state.player = p;
    state.farmer = new Farmer();
    state.farmer.gap = 250;
    state.farmer.x = 60;
    state.mode = 'play';
    state.distance = worldX / 10;
    state.corn = 7;
    state.lives = 3;
    state.stageIndex = shot === 'kitchen' ? 2 : 0;
  } else if (shot === 'end') {
    state.mode = 'win';
    state.win = true;
    state.world = new World(seed);
    state.player = new Player();
    state.farmer = new Farmer();
    state.distance = 1200;
    state.corn = 16;
    state.lives = 2;
    state.stats = { distance: 1200, corn: 16, score: 16120 };
  } else {
    return false;
  }
  return true;
}