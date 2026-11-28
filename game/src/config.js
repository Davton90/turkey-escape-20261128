// Shared tuning and palette for Turkey Escape.

export const VIEW = { w: 1280, h: 720 };
export const GROUND_Y = 580;

export const PALETTE = {
  skyTop: '#2b1d3a',
  skyBottom: '#d97b3a',
  sun: '#ffd27a',
  hillFar: '#5b3f63',
  hillNear: '#7d4a3f',
  soil: '#4a2f22',
  soilDark: '#332016',
  grass: '#c9a227',
  grassDark: '#8f6f16',
  cream: '#fff3d6',
  ink: '#241812',
  turkey: '#8b4a2b',
  turkeyDark: '#5e2f1b',
  turkeyLight: '#c97a45',
  wattle: '#d23b2f',
  beak: '#f2b134',
  corn: '#ffd23f',
  cornDark: '#c98a12',
  farmer: '#3f5d7d',
  farmerDark: '#2b4058',
  shirt: '#b23a2e',
  skin: '#e0a878',
  hat: '#d9b45b',
  steel: '#cfd6dd',
  steelDark: '#8d99a6',
  flame: '#ff7a1a',
  flameLight: '#ffd23f',
  danger: '#e23b2e',
  white: '#fffaf0',
};

export const TUNING = {
  baseSpeed: 250,
  speedPerStage: 45,
  maxSpeed: 520,
  gravity: 2100,
  jump: 760,
  doubleJump: 680,
  slideTime: 0.55,
  dashTime: 0.22,
  dashCooldown: 1.6,
  dashBoost: 260,
  goalDistance: 1200,
  startGap: 300,
  gapRecover: 7,
  hitGapLoss: 95,
  maxLives: 3,
  invulnTime: 1.3,
  cornScore: 10,
};

export const STAGES = [
  { name: 'THE FARMYARD', from: 0, skyTop: '#2b1d3a', skyBottom: '#e08a45', hill: '#5b3f63', ground: '#c9a227' },
  { name: 'THE BARN', from: 400, skyTop: '#241a20', skyBottom: '#8a4a2a', hill: '#4a2f22', ground: '#8f6f16' },
  { name: 'THE KITCHEN', from: 800, skyTop: '#1d2a33', skyBottom: '#4a6b72', hill: '#2f4a52', ground: '#cfd6dd' },
];

export function stageAt(distance) {
  let s = STAGES[0];
  for (const st of STAGES) if (distance >= st.from) s = st;
  return s;
}