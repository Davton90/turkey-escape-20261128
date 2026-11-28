// All drawing: parallax stages, the turkey, the farmer, obstacles, HUD and screens.

import { GROUND_Y, PALETTE as P, TUNING, VIEW, stageAt } from './config.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'left', font = 'Georgia, serif', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, GROUND_Y);
}

function sun(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.4);
  g.addColorStop(0, 'rgba(255,210,122,0.95)');
  g.addColorStop(0.5, 'rgba(255,170,80,0.35)');
  g.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ellipse(ctx, x, y, r, r, P.sun);
}

function hills(ctx, worldX, color, base, amp, speed, step) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  const off = (worldX * speed) % step;
  for (let x = -step; x <= VIEW.w + step; x += step) {
    const h = base + Math.sin((x + off) / step * 1.7) * amp;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(VIEW.w, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarm(ctx, worldX, t) {
  sky(ctx, '#2b1d3a', '#e08a45');
  sun(ctx, 1020, 150, 58);
  hills(ctx, worldX, '#5b3f63', 380, 40, 0.08, 220);
  hills(ctx, worldX, '#7d4a3f', 460, 30, 0.16, 180);
  // barn silhouette
  const bx = 760 - ((worldX * 0.22) % 1600);
  ctx.fillStyle = '#3a2118';
  ctx.fillRect(bx, 330, 190, 150);
  poly(ctx, [[bx - 20, 330], [bx + 95, 260], [bx + 210, 330]], '#2b1710');
  ctx.fillStyle = '#d9b45b';
  ctx.fillRect(bx + 78, 380, 36, 100);
  // fence posts
  ctx.fillStyle = '#8a5a33';
  const foff = (worldX * 0.5) % 120;
  for (let x = -120; x < VIEW.w + 120; x += 120) {
    ctx.fillRect(x - foff, 500, 10, 80);
    ctx.fillRect(x - foff, 520, 120, 8);
    ctx.fillRect(x - foff, 552, 120, 8);
  }
}

function drawBarn(ctx, worldX, t) {
  sky(ctx, '#241a20', '#8a4a2a');
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(0, 0, VIEW.w, GROUND_Y);
  // planks
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  const off = (worldX * 0.4) % 90;
  for (let x = -90; x < VIEW.w + 90; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x - off, 0);
    ctx.lineTo(x - off, GROUND_Y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,90,0.10)';
  ctx.fillRect(0, 0, VIEW.w, GROUND_Y);
  // hay bales and tools
  const hoff = (worldX * 0.55) % 420;
  for (let x = -420; x < VIEW.w + 420; x += 420) {
    rr(ctx, x - hoff + 60, 470, 120, 80, 10);
    ctx.fillStyle = '#c9a227';
    ctx.fill();
    ctx.strokeStyle = '#8f6f16';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - hoff + 70, 500);
    ctx.lineTo(x - hoff + 170, 500);
    ctx.stroke();
  }
  // hanging tools
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 5;
  const toff = (worldX * 0.3) % 520;
  for (let x = -520; x < VIEW.w + 520; x += 520) {
    ctx.beginPath();
    ctx.moveTo(x - toff + 200, 60);
    ctx.lineTo(x - toff + 200, 190);
    ctx.stroke();
    ellipse(ctx, x - toff + 200, 200, 16, 22, '#8d99a6');
  }
}

function drawKitchen(ctx, worldX, t) {
  sky(ctx, '#1d2a33', '#4a6b72');
  // tiles
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  const toff = (worldX * 0.35) % 80;
  for (let x = -80; x < VIEW.w + 80; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x - toff, 0);
    ctx.lineTo(x - toff, GROUND_Y);
    ctx.stroke();
  }
  for (let y = 40; y < GROUND_Y; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.w, y);
    ctx.stroke();
  }
  // counter
  ctx.fillStyle = '#cfd6dd';
  ctx.fillRect(0, 470, VIEW.w, 24);
  ctx.fillStyle = '#8d99a6';
  ctx.fillRect(0, 494, VIEW.w, 86);
  // oven
  const ooff = (worldX * 0.45) % 640;
  for (let x = -640; x < VIEW.w + 640; x += 640) {
    const ox = x - ooff + 120;
    ctx.fillStyle = '#3a3f45';
    ctx.fillRect(ox, 380, 150, 180);
    ctx.fillStyle = '#1d2a33';
    ctx.fillRect(ox + 18, 410, 114, 90);
    ctx.fillStyle = '#ff7a1a';
    ctx.fillRect(ox + 26, 470, 98, 26);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(ox + 34, 476, 82, 12);
    ctx.fillStyle = '#8d99a6';
    for (let i = 0; i < 3; i++) ellipse(ctx, ox + 40 + i * 34, 398, 7, 7, '#cfd6dd');
  }
  // utensils
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 6;
  const uoff = (worldX * 0.3) % 500;
  for (let x = -500; x < VIEW.w + 500; x += 500) {
    ctx.beginPath();
    ctx.moveTo(x - uoff + 300, 40);
    ctx.lineTo(x - uoff + 300, 150);
    ctx.stroke();
    ellipse(ctx, x - uoff + 300, 165, 20, 26, '#8d99a6');
  }
}

function drawGround(ctx, stage, worldX) {
  const top = GROUND_Y;
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#cfd6dd' : P.soil;
  ctx.fillRect(0, top, VIEW.w, VIEW.h - top);
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#8d99a6' : P.soilDark;
  ctx.fillRect(0, top + 26, VIEW.w, VIEW.h - top - 26);
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#eef2f5' : P.grass;
  ctx.fillRect(0, top - 10, VIEW.w, 14);
  // scrolling speckles
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const off = (worldX * 1.0) % 90;
  for (let x = -90; x < VIEW.w + 90; x += 90) {
    ctx.fillRect(x - off, top + 44, 26, 8);
    ctx.fillRect(x - off + 40, top + 78, 16, 6);
  }
}

function drawObstacle(ctx, o, t) {
  const x = o.x;
  const y = o.y;
  if (o.type === 'bale') {
    rr(ctx, x, y, o.w, o.h, 8);
    ctx.fillStyle = '#c9a227';
    ctx.fill();
    ctx.strokeStyle = '#8f6f16';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + o.h * 0.5);
    ctx.lineTo(x + o.w - 8, y + o.h * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + o.w * 0.5, y + 6);
    ctx.lineTo(x + o.w * 0.5, y + o.h - 6);
    ctx.stroke();
  } else if (o.type === 'fence') {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x + 4, y, 10, o.h);
    ctx.fillRect(x + o.w - 14, y, 10, o.h);
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(x, y + 18 + i * 32, o.w, 9);
    }
    poly(ctx, [[x + 2, y], [x + 9, y - 14], [x + 16, y]], '#a06a3a');
    poly(ctx, [[x + o.w - 16, y], [x + o.w - 9, y - 14], [x + o.w - 2, y]], '#a06a3a');
  } else if (o.type === 'oven') {
    rr(ctx, x, y, o.w, o.h, 6);
    ctx.fillStyle = '#3a3f45';
    ctx.fill();
    ctx.fillStyle = '#1d2a33';
    ctx.fillRect(x + 12, y + 16, o.w - 24, o.h - 40);
    const flick = 0.7 + Math.sin(t * 12 + o.phase) * 0.3;
    ctx.fillStyle = `rgba(255,122,26,${flick})`;
    ctx.fillRect(x + 18, y + o.h - 30, o.w - 36, 18);
    ctx.fillStyle = P.flameLight;
    ctx.fillRect(x + 26, y + o.h - 26, o.w - 52, 8);
  } else if (o.type === 'knife') {
    const bob = Math.sin(t * 3 + o.phase) * 6;
    ctx.save();
    ctx.translate(x + o.w / 2, y + o.h / 2 + bob);
    ctx.rotate(-0.18);
    ctx.fillStyle = P.steel;
    ctx.beginPath();
    ctx.moveTo(-o.w / 2, 0);
    ctx.lineTo(o.w / 2 - 12, -o.h / 2);
    ctx.lineTo(o.w / 2, 0);
    ctx.lineTo(o.w / 2 - 12, o.h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.steelDark;
    ctx.fillRect(-o.w / 2 - 10, -4, 14, 8);
    ctx.restore();
    // glint
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(x + o.w * 0.55, y + 2 + bob, 10, 3);
  }
}

function drawCorn(ctx, c, t) {
  const bob = Math.sin(t * 4 + c.phase) * 4;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.rotate(Math.sin(t * 2 + c.phase) * 0.2);
  ellipse(ctx, 0, 0, 11, 16, P.corn);
  ctx.strokeStyle = P.cornDark;
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 5, -12);
    ctx.lineTo(i * 5, 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#5f8f3a';
  ctx.beginPath();
  ctx.ellipse(0, 14, 8, 4, 0.5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawTurkey(ctx, p, t) {
  if (p.invuln > 0 && Math.floor(t * 20) % 2 === 0) return;
  const x = p.screenX;
  const y = p.y;
  ctx.save();
  ctx.translate(x, y);
  if (p.sliding) {
    ctx.translate(0, -18);
    ctx.rotate(-0.25);
  }
  const bob = p.onGround ? Math.sin(p.runPhase * 2) * 2 : 0;
  // legs
  ctx.strokeStyle = P.beak;
  ctx.lineWidth = 5;
  const leg = p.onGround ? Math.sin(p.runPhase * 2) * 10 : 4;
  ctx.beginPath();
  ctx.moveTo(-8, -18);
  ctx.lineTo(-10 + leg, 0);
  ctx.moveTo(8, -18);
  ctx.lineTo(10 - leg, 0);
  ctx.stroke();
  // tail fan
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.28);
    ellipse(ctx, -30, -46 + bob, 12, 26, i % 2 ? P.turkeyDark : P.turkey);
    ctx.restore();
  }
  // body
  ellipse(ctx, 0, -34 + bob, 30, 26, P.turkey);
  ellipse(ctx, 4, -30 + bob, 20, 16, P.turkeyLight);
  // wing
  ellipse(ctx, -2, -32 + bob, 14, 10, P.turkeyDark);
  // head
  ellipse(ctx, 24, -58 + bob, 14, 14, P.turkeyLight);
  // wattle
  ellipse(ctx, 30, -44 + bob, 5, 8, P.wattle);
  // beak
  poly(ctx, [[36, -60 + bob], [50, -56 + bob], [36, -52 + bob]], P.beak);
  // eye
  ellipse(ctx, 28, -62 + bob, 3.4, 3.4, P.ink);
  ellipse(ctx, 29, -63 + bob, 1.1, 1.1, P.white);
  // comb
  ellipse(ctx, 20, -72 + bob, 4, 6, P.wattle);
  ctx.restore();

  if (p.dashT > 0) {
    ctx.strokeStyle = 'rgba(255,240,200,0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const yy = y - 20 - i * 12;
      ctx.beginPath();
      ctx.moveTo(x - 50 - i * 8, yy);
      ctx.lineTo(x - 90 - i * 14, yy);
      ctx.stroke();
    }
  }
}

function drawFarmer(ctx, f, t) {
  if (f.x < -140) return;
  const x = f.x;
  const y = f.y;
  const swing = Math.sin(f.phase) * 0.5;
  ctx.save();
  ctx.translate(x, y);
  // legs
  ctx.strokeStyle = P.farmerDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-8, -40);
  ctx.lineTo(-14 + swing * 16, 0);
  ctx.moveTo(8, -40);
  ctx.lineTo(14 - swing * 16, 0);
  ctx.stroke();
  // body overalls
  rr(ctx, -26, -96, 52, 62, 8);
  ctx.fillStyle = P.farmer;
  ctx.fill();
  ctx.fillStyle = P.shirt;
  ctx.fillRect(-26, -96, 52, 18);
  ctx.fillStyle = P.farmerDark;
  ctx.fillRect(-18, -70, 36, 30);
  // arms
  ctx.strokeStyle = P.shirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-24, -86);
  ctx.lineTo(-44, -60 + swing * 10);
  ctx.moveTo(24, -86);
  ctx.lineTo(44, -64 - swing * 10);
  ctx.stroke();
  // cleaver
  ctx.save();
  ctx.translate(48, -64 - swing * 10);
  ctx.rotate(-0.5 + swing * 0.4);
  ctx.fillStyle = P.steel;
  ctx.fillRect(-4, -4, 34, 22);
  ctx.fillStyle = P.steelDark;
  ctx.fillRect(-12, 0, 10, 8);
  ctx.restore();
  // head
  ellipse(ctx, 0, -116, 18, 18, P.skin);
  // beard
  ellipse(ctx, 0, -104, 14, 10, '#d9d2c4');
  // angry brows
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, -122);
  ctx.lineTo(-3, -118);
  ctx.moveTo(11, -122);
  ctx.lineTo(3, -118);
  ctx.stroke();
  // eyes
  ellipse(ctx, -6, -116, 2.6, 2.6, P.ink);
  ellipse(ctx, 6, -116, 2.6, 2.6, P.ink);
  // hat
  ctx.fillStyle = P.hat;
  ctx.fillRect(-22, -136, 44, 8);
  rr(ctx, -14, -156, 28, 22, 4);
  ctx.fill();
  ctx.restore();
}

function drawHUD(ctx, state) {
  const { distance, corn, lives, dashCd, stage } = state;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,8,0.55)';
  rr(ctx, 24, 20, 470, 64, 12);
  ctx.fill();
  text(ctx, `${Math.floor(distance)} m`, 44, 62, 30, P.cream);
  text(ctx, `CORN ${corn}`, 190, 60, 24, P.corn);
  // hearts
  for (let i = 0; i < TUNING.maxLives; i++) {
    const hx = 330 + i * 34;
    ctx.fillStyle = i < lives ? P.danger : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(hx, 52);
    ctx.bezierCurveTo(hx - 12, 40, hx - 12, 28, hx, 34);
    ctx.bezierCurveTo(hx + 12, 28, hx + 12, 40, hx, 52);
    ctx.fill();
  }
  // dash bar
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(430, 44, 90, 12);
  ctx.fillStyle = dashCd <= 0 ? P.corn : '#8d99a6';
  ctx.fillRect(430, 44, 90 * (1 - dashCd / TUNING.dashCooldown), 12);
  text(ctx, 'DASH', 430, 36, 12, P.cream, 'left', 'Trebuchet MS, sans-serif', 'bold');
  // stage tag
  text(ctx, stage.name, VIEW.w - 28, 52, 20, P.cream, 'right', 'Trebuchet MS, sans-serif', 'bold');
  ctx.restore();
}

function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(20,12,8,0.35)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, 'TURKEY ESCAPE', VIEW.w / 2, 200, 92, P.cream, 'center');
  text(ctx, 'A Thanksgiving dash for the forest', VIEW.w / 2, 250, 28, P.corn, 'center', 'Trebuchet MS, sans-serif', 'bold');
  text(ctx, 'SPACE  jump / double jump     S  slide     SHIFT  dash', VIEW.w / 2, 330, 22, P.cream, 'center', 'Trebuchet MS, sans-serif', 'normal');
  text(ctx, 'A / D  lean back or forward', VIEW.w / 2, 362, 20, 'rgba(255,243,214,0.8)', 'center', 'Trebuchet MS, sans-serif', 'normal');
  const pulse = 0.6 + Math.sin(performance.now() / 300) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE TO RUN', VIEW.w / 2, 470, 34, P.corn, 'center');
  ctx.globalAlpha = 1;
  if (best > 0) text(ctx, `BEST ${best} m`, VIEW.w / 2, 520, 20, 'rgba(255,243,214,0.75)', 'center', 'Trebuchet MS, sans-serif', 'normal');
  // turkey and farmer silhouettes
  drawTurkey(ctx, { screenX: 250, y: 640, sliding: false, onGround: true, runPhase: 0, invuln: 0, dashT: 0 }, 0);
  drawFarmer(ctx, { x: 1010, y: 640, phase: 0 }, 0);
}

function drawEnd(ctx, win, stats) {
  ctx.fillStyle = win ? 'rgba(20,40,20,0.55)' : 'rgba(40,12,10,0.6)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, win ? 'ESCAPED!' : 'CAUGHT!', VIEW.w / 2, 230, 96, win ? P.corn : P.danger, 'center');
  text(ctx, win ? 'The forest swallows you whole. Dinner is cancelled.' : 'The farmer got the turkey. Dinner is served.', VIEW.w / 2, 285, 24, P.cream, 'center', 'Trebuchet MS, sans-serif', 'normal');
  text(ctx, `DISTANCE ${Math.floor(stats.distance)} m`, VIEW.w / 2, 370, 30, P.cream, 'center');
  text(ctx, `CORN ${stats.corn}     SCORE ${stats.score}`, VIEW.w / 2, 412, 26, P.corn, 'center');
  const pulse = 0.6 + Math.sin(performance.now() / 300) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R TO RUN AGAIN', VIEW.w / 2, 500, 32, P.cream, 'center');
  ctx.globalAlpha = 1;
}

export function render(ctx, state) {
  const { mode, world, player, farmer, time, stage, distance, corn, lives, dashCd, best, win, stats, banner } = state;
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (mode === 'title') {
    drawFarm(ctx, 0, time);
    drawGround(ctx, stageAt(0), 0);
    drawTitle(ctx, best);
    return;
  }

  const st = stageAt(distance);
  if (st.name === 'THE FARMYARD') drawFarm(ctx, world.distance * 10, time);
  else if (st.name === 'THE BARN') drawBarn(ctx, world.distance * 10, time);
  else drawKitchen(ctx, world.distance * 10, time);
  drawGround(ctx, st, world.distance * 10);

  for (const c of world.corn) drawCorn(ctx, c, time);
  for (const o of world.obstacles) drawObstacle(ctx, o, time);
  drawFarmer(ctx, farmer, time);
  drawTurkey(ctx, player, time);

  if (banner > 0) {
    ctx.globalAlpha = Math.min(1, banner);
    text(ctx, st.name, VIEW.w / 2, 150, 44, P.cream, 'center');
    ctx.globalAlpha = 1;
  }

  drawHUD(ctx, { distance, corn, lives, dashCd, stage: st });

  if (mode === 'win' || mode === 'lose') drawEnd(ctx, mode === 'win', stats);
}