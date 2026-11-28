// Drive the game with real key events and report state transitions.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port = 9500 + Math.floor(Math.random() * 200);
const profile = mkdtempSync(join(tmpdir(), 'turkey-test-'));
const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=1280,720', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWs() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      return (await r.json()).webSocketDebuggerUrl;
    } catch { await sleep(250); }
  }
  throw new Error('no chrome');
}

const ws = new WebSocket(await getWs());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
function send(method, params = {}) {
  return new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
}
await send('Runtime.enable');
await send('Page.enable');
const t = await send('Target.createTarget', { url: 'about:blank' });
const a = await send('Target.attachToTarget', { targetId: t.result.targetId, flatten: true });
const s = a.result.sessionId;
function sendTo(method, params = {}) {
  return new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params, sessionId: s })); });
}
async function ev(expr) {
  const r = await sendTo('Runtime.evaluate', { expression: expr, returnByValue: true });
  return r.result?.result?.value;
}
async function key(code, vk) {
  await sendTo('Input.dispatchKeyEvent', { type: 'keyDown', code, key: code === 'Space' ? ' ' : code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await sleep(60);
  await sendTo('Input.dispatchKeyEvent', { type: 'keyUp', code, key: code === 'Space' ? ' ' : code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
}

await sendTo('Page.navigate', { url: 'http://localhost:8090/?seed=1' });
await sleep(1500);
console.log('title mode:', await ev('window.__game && window.__game.mode'));
await key('Space', 32);
await sleep(2500);
console.log('after start:', await ev('JSON.stringify({mode:__game.mode,dist:Math.floor(__game.distance),lives:__game.lives,gap:Math.floor(__game.farmer.gap)})'));
await key('Space', 32);
await sleep(400);
await key('ShiftLeft', 16);
await sleep(1500);
console.log('after jumps:', await ev('JSON.stringify({mode:__game.mode,dist:Math.floor(__game.distance),lives:__game.lives,y:Math.floor(__game.player.y)})'));
await ev('__game.player.worldX = 11990');
await sleep(800);
console.log('forced goal:', await ev('JSON.stringify({mode:__game.mode,win:__game.win,stats:__game.stats})'));
await key('KeyR', 82);
await sleep(600);
console.log('after restart:', await ev('JSON.stringify({mode:__game.mode,dist:Math.floor(__game.distance),lives:__game.lives})'));
ws.close();
proc.kill();
process.exit(0);