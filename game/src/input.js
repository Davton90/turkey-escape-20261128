// Keyboard state, edge-triggered presses and the on-screen control hints.

const down = new Set();
const pressed = new Set();

const BLOCK = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight']);

addEventListener('keydown', (e) => {
  if (BLOCK.has(e.code)) e.preventDefault();
  if (!down.has(e.code)) pressed.add(e.code);
  down.add(e.code);
});

addEventListener('keyup', (e) => {
  down.delete(e.code);
});

addEventListener('blur', () => {
  down.clear();
  pressed.clear();
});

export const input = {
  isDown(...codes) {
    return codes.some((c) => down.has(c));
  },
  wasPressed(...codes) {
    return codes.some((c) => pressed.has(c));
  },
  endFrame() {
    pressed.clear();
  },
  jumpHeld() {
    return this.isDown('Space', 'ArrowUp', 'KeyW');
  },
  slideHeld() {
    return this.isDown('ArrowDown', 'KeyS');
  },
  dashPressed() {
    return this.wasPressed('ShiftLeft', 'ShiftRight');
  },
  leftHeld() {
    return this.isDown('ArrowLeft', 'KeyA');
  },
  rightHeld() {
    return this.isDown('ArrowRight', 'KeyD');
  },
  confirmPressed() {
    return this.wasPressed('Enter', 'Space', 'KeyW', 'ArrowUp');
  },
  restartPressed() {
    return this.wasPressed('KeyR');
  },
};