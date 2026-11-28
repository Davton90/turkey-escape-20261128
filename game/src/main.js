// Turkey Escape: state machine, collisions, scoring and the main loop.

import { GROUND_Y, STAGES, TUNING, VIEW, stageAt } from './config.js';
import { input } from './input.js';
import { sfx, unlockAudio } from './audio.js';
import { World } from './world.js';
import { Player } from './player.js';
import { Farmer } from './farmer.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });

const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || '1') || 1;

function loadBest() {
  try {
    return Number(localStorage.getItem('turkeyEscapeBest') || '0') || 0;
  } catch {
    return 0;
  }
}

function saveBest(v) {
  try {
    localStorage.setItem('turkeyEscapeBest', String(Math.floor(v)));
  } catch {
    /* storage unavailable */
  }
}

const state = {
  mode: 'title',
  time: 0,
  world: new World(seed),
  player: new Player(),
  farmer: new Farmer(),
  distance: 0,
  corn: 0,
  lives: TUNING.maxLives,
  best: loadBest(),
  banner: 0,
  stageIndex: 0,
  win: false,
  stats: { distance: 0, corn: 0, score: 0 },
};

function startRun() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  state.world = new World(seed);
  state.player = new Player();
  state.farmer = new Farmer();
  state.mode = 'play';
  state.distance = 0;
  state.corn = 0;
  state.lives = TUNING.maxLives;
  state.banner = 1.6;
  state.stageIndex = 0;
  state.win = false;
  state.stats = { distance: 0, corn: 0, score: 0 };
  unlockAudio();
  sfx.start();
}

function endRun(win) {
  state.mode = win ? 'win' : 'lose';
  state.win = win;
  const score = Math.floor(state.distance) * 10 + state.corn * TUNING.cornScore + (win ? 5000 : 0);
  state.stats = { distance: state.distance, corn: state.corn, score };
  if (state.distance > state.best) {
    state.best = state.distance;
    saveBest(state.best);
  }
  if (win) sfx.win();
  else sfx.lose();
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update(dt) {
  state.time += dt;
  if (state.banner > 0) state.banner = Math.max(0, state.banner - dt);

  if (state.mode === 'title') {
    if (input.confirmPressed()) startRun();
    input.endFrame();
    return;
  }
  if (state.mode === 'win' || state.mode === 'lose') {
    if (input.restartPressed() || input.confirmPressed()) startRun();
    input.endFrame();
    return;
  }

  const stage = stageAt(state.distance);
  let stageIndex = 0;
  for (let i = 0; i < STAGES.length; i++) if (stage.name === STAGES[i].name) stageIndex = i;
  if (stageIndex !== state.stageIndex) {
    state.stageIndex = stageIndex;
    state.banner = 1.6;
  }

  let speed = TUNING.baseSpeed + stageIndex * TUNING.speedPerStage + Math.min(150, state.distance * 0.11);
  if (state.player.dashT > 0) speed += TUNING.dashBoost;
  if (input.rightHeld()) speed *= 1.12;
  if (input.leftHeld()) speed *= 0.88;
  speed = Math.min(TUNING.maxSpeed, speed);

  state.player.update(dt, speed);
  state.world.update(dt, state.player.worldX);
  state.distance = state.player.worldX / 10;
  state.farmer.update(dt, state.player, stageIndex);

  if (state.farmer.caught) {
    endRun(false);
    input.endFrame();
    return;
  }

  const hb = state.player.getHitbox();
  for (const o of state.world.obstacles) {
    if (o.hit) continue;
    const sx = o.x - state.player.worldX + 330;
    if (overlap(hb, { x: sx, y: o.y, w: o.w, h: o.h })) {
      if (state.player.hurt()) {
        o.hit = true;
        state.lives -= 1;
        state.farmer.stumble();
        if (state.lives <= 0) {
          endRun(false);
          input.endFrame();
          return;
        }
      }
    }
  }

  const pcx = state.player.screenX;
  const pcy = state.player.y - state.player.height / 2;
  for (const c of state.world.corn) {
    if (c.taken) continue;
    const sx = c.x - state.player.worldX + 330;
    if (Math.hypot(sx - pcx, c.y - pcy) < 42) {
      c.taken = true;
      state.corn += 1;
      sfx.corn();
    }
  }

  if (state.distance >= TUNING.goalDistance) {
    endRun(true);
    input.endFrame();
    return;
  }

  input.endFrame();
}

let last = performance.now();
let shotDone = false;

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!shotDone) {
    update(dt);
    render(ctx, state);
  }
  requestAnimationFrame(frame);
}

window.__game = state;

if (applyShot(state, params)) {
  render(ctx, state);
  window.__shotReady = true;
  shotDone = true;
} else {
  window.__shotReady = false;
  requestAnimationFrame(frame);
}

// Keep the canvas crisp if the window is resized.
addEventListener('resize', () => {
  canvas.width = VIEW.w;
  canvas.height = VIEW.h;
});