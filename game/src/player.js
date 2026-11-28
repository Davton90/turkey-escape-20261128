// The turkey: movement, jumping, sliding, dashing and its hitbox.

import { GROUND_Y, TUNING } from './config.js';
import { input } from './input.js';
import { sfx } from './audio.js';

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.screenX = 330;
    this.worldX = 0;
    this.y = GROUND_Y;
    this.vy = 0;
    this.jumps = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideT = 0;
    this.dashT = 0;
    this.dashCd = 0;
    this.invuln = 0;
    this.flash = 0;
    this.runPhase = 0;
    this.dead = false;
  }

  get height() {
    return this.sliding ? 34 : 64;
  }

  getHitbox() {
    return { x: this.screenX - 26, y: this.y - this.height, w: 52, h: this.height };
  }

  update(dt, speed) {
    this.runPhase += dt * (6 + speed / 60);
    this.invuln = Math.max(0, this.invuln - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.dashT = Math.max(0, this.dashT - dt);
    this.slideT = Math.max(0, this.slideT - dt);

    if (this.sliding && !input.slideHeld() && this.onGround) this.sliding = false;
    if (input.slideHeld() && this.onGround && this.slideT <= 0) {
      this.sliding = true;
      this.slideT = TUNING.slideTime;
      sfx.slide();
    }
    if (this.sliding && this.slideT <= 0 && !input.slideHeld()) this.sliding = false;

    if (input.wasPressed('Space', 'ArrowUp', 'KeyW')) {
      if (this.onGround) {
        this.vy = -TUNING.jump;
        this.onGround = false;
        this.jumps = 1;
        this.sliding = false;
        sfx.jump();
      } else if (this.jumps < 2) {
        this.vy = -TUNING.doubleJump;
        this.jumps = 2;
        sfx.doubleJump();
      }
    }

    if (input.dashPressed() && this.dashCd <= 0) {
      this.dashT = TUNING.dashTime;
      this.dashCd = TUNING.dashCooldown;
      this.invuln = Math.max(this.invuln, TUNING.dashTime + 0.08);
      sfx.dash();
    }

    this.vy += TUNING.gravity * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      this.jumps = 0;
    }

    this.worldX += speed * dt;
  }

  hurt() {
    if (this.invuln > 0 || this.dead) return false;
    this.invuln = TUNING.invulnTime;
    this.flash = 0.5;
    this.vy = -320;
    this.onGround = false;
    sfx.hit();
    return true;
  }
}