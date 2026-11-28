// The farmer, who chases, gains ground when the turkey stumbles and gives up at the forest.

import { GROUND_Y, TUNING } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = TUNING.startGap;
    this.x = -200;
    this.phase = 0;
    this.caught = false;
    this.y = GROUND_Y;
  }

  update(dt, player, stageIndex) {
    this.phase += dt * 7;
    const recover = TUNING.gapRecover * (1 - stageIndex * 0.18);
    this.gap = Math.min(430, this.gap + recover * dt);
    this.x = player.screenX - this.gap;
    this.y = GROUND_Y;
    if (this.gap <= 0) this.caught = true;
  }

  stumble() {
    this.gap = Math.max(-40, this.gap - TUNING.hitGapLoss);
  }
}