// Procedural obstacle and corn generation for the run.

import { GROUND_Y, TUNING, stageAt } from './config.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TYPES = {
  bale: { w: 74, h: 56, y: GROUND_Y - 56 },
  fence: { w: 46, h: 112, y: GROUND_Y - 112 },
  oven: { w: 96, h: 86, y: GROUND_Y - 86 },
  knife: { w: 58, h: 22, y: GROUND_Y - 60 },
};

export class World {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.obstacles = [];
    this.corn = [];
    this.nextSpawn = 900;
    this.nextCorn = 500;
    this.distance = 0;
  }

  reset(seed) {
    this.rng = makeRng(seed);
    this.obstacles.length = 0;
    this.corn.length = 0;
    this.nextSpawn = 900;
    this.nextCorn = 500;
    this.distance = 0;
  }

  stage() {
    return stageAt(this.distance);
  }

  spawnObstacle(x) {
    const stage = this.stage().name;
    let pool;
    if (stage === 'THE FARMYARD') pool = ['bale', 'bale', 'fence', 'knife'];
    else if (stage === 'THE BARN') pool = ['bale', 'fence', 'knife', 'knife', 'oven'];
    else pool = ['oven', 'knife', 'knife', 'fence'];
    const type = pool[Math.floor(this.rng() * pool.length)];
    const t = TYPES[type];
    this.obstacles.push({ type, x, y: t.y, w: t.w, h: t.h, hit: false, phase: this.rng() * 6.28 });
  }

  spawnCornArc(x) {
    const n = 3 + Math.floor(this.rng() * 3);
    const baseY = GROUND_Y - 150 - this.rng() * 90;
    for (let i = 0; i < n; i++) {
      this.corn.push({ x: x + i * 46, y: baseY - Math.sin((i / (n - 1)) * Math.PI) * 46, taken: false, phase: this.rng() * 6.28 });
    }
  }

  update(dt, worldX) {
    this.distance = worldX / 10;
    const ahead = worldX + 1500;
    while (this.nextSpawn < ahead) {
      this.spawnObstacle(this.nextSpawn);
      this.nextSpawn += 300 + this.rng() * 260;
    }
    while (this.nextCorn < ahead) {
      this.spawnCornArc(this.nextCorn);
      this.nextCorn += 420 + this.rng() * 380;
    }
    this.obstacles = this.obstacles.filter((o) => o.x > worldX - 240);
    this.corn = this.corn.filter((c) => c.x > worldX - 240 && !c.taken);
  }
}