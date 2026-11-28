import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { writeFile, readFile, stat } from 'node:fs/promises';
import { createDirector } from '../game/src/spawner.js';

for (let seed = 1; seed <= 512; seed++) {
  const director = createDirector(seed);
  const objects = [];
  for (let d = 0; d <= 900; d += 7) director.advance(d, (object) => objects.push(object));
  assert(director.waves[0].at >= 12);
  director.waves.forEach((wave, i) => {
    assert(!wave.hazards.includes(wave.freeLane), `seed ${seed}: obstructed reserved lane`);
    assert(wave.hazards.length <= 2);
    if (i) assert(wave.at - director.waves[i - 1].at >= 14 && wave.at - director.waves[i - 1].at <= 22.00001);
  });
  assert(objects.filter((o) => o.type === 'knife').every((o) => o.at >= 600));
  assert.deepEqual(objects.filter((o) => o.type === 'wishbone').map((o) => o.at), [250, 500, 750]);
}
console.log('Director: 512 seeds; first 12 m clear, 14–22 m spacing, reserved lanes and stage restrictions pass.');

const server = spawn(process.execPath, ['serve.ts', '--port', '8139'], { stdio: 'ignore' });
const browser = spawn('chromium', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9235',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox',
  '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required',
  '--user-data-dir=/data/tmp/opencode/fowl-verifier-profile', 'about:blank'], { stdio: 'ignore' });
let ws;
const errors = [];
const warnings = [];
let nextId = 1;
const pending = new Map();
const report = { directorSeeds: 512 };
try {
  let target;
  for (let i = 0; i < 100; i++) {
    try { target = (await (await fetch('http://127.0.0.1:9235/json/list')).json()).find((p) => p.type === 'page'); } catch { /* launch */ }
    if (target) break;
    await delay(100);
  }
  assert(target, 'Chromium CDP did not start');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
      if (m.error) reject(new Error(JSON.stringify(m.error))); else resolve(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled') {
      const text = m.params.args.map((a) => a.value || a.description).join(' ');
      if (m.params.type === 'error') errors.push(text);
      if (m.params.type === 'warning') warnings.push(text);
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text);
  };
  function send(method, params = {}) {
    const id = nextId++; ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  }
  async function evaluate(expression) {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async function until(expression, timeout = 15000) {
    const start = Date.now();
    while (Date.now() - start < timeout) { if (await evaluate(expression)) return; await delay(100); }
    throw new Error(`Timed out: ${expression}; state=${JSON.stringify(await evaluate('window.__FOWL_GAME__?.getDiagnostics()'))}`);
  }
  async function key(code, keyValue, vk) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: keyValue, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: keyValue, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    await evaluate('new Promise(resolve => requestAnimationFrame(() => resolve(true)))');
  }
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:8139/?demo=1&seed=1' });
  await until('window.__FOWL_GAME__?.state.time > 0.1', 45000);
  await key('KeyM', 'm', 77);
  assert.equal((await evaluate('__FOWL_GAME__.getDiagnostics()')).audio.muted, true);
  await key('KeyM', 'm', 77);
  // Thirty real seconds, driven through the regular animation loop and fixed-step physics.
  await until('__FOWL_GAME__.state.time >= 30 || __FOWL_GAME__.state.mode !== "play"', 45000);
  await key('KeyP', 'p', 80);
  report.demo = await evaluate('__FOWL_GAME__.getDiagnostics()');
  console.log('30-second demo:', JSON.stringify(report.demo.demoAt30));
  assert.equal(report.demo.mode, 'paused');
  assert(report.demo.time >= 30);
  assert(report.demo.finite);
  assert.deepEqual(report.demo.freeLaneViolations, []);
  assert.deepEqual(report.demo.demoEvents.map((e) => e.action), ['jump', 'slide', 'right']);
  for (const [i, targetDistance] of [40, 55, 70].entries()) assert(Math.abs(report.demo.demoEvents[i].distance - targetDistance) < 0.5);
  assert.equal(report.demo.audio.looping, false);
  const pausedAt = report.demo.time;
  await delay(300);
  assert.equal(await evaluate('__FOWL_GAME__.state.time'), pausedAt);
  await key('Escape', 'Escape', 27);
  assert.equal(await evaluate('__FOWL_GAME__.state.mode'), 'play');
  assert.equal((await evaluate('__FOWL_GAME__.getDiagnostics()')).audio.looping, true);
  await evaluate('__FOWL_GAME__.state.pausedShot = true');
  report.kitchen = await evaluate('__FOWL_GAME__.advance(8)');
  assert.equal(report.kitchen.stage, 'kitchen');
  assert.equal(await evaluate('__FOWL_GAME__.scene.getObjectByName("farmyard and orchard set").visible'), false);
  await evaluate('__FOWL_GAME__.advance(75 * Math.log((1050 + 882) / (1050 + __FOWL_GAME__.state.distance)))');
  assert.equal(await evaluate('__FOWL_GAME__.state.mode'), 'play');
  report.escape = await evaluate('__FOWL_GAME__.advance(3)');
  assert.equal(report.escape.mode, 'escaped');
  console.log('Kitchen, late door, and escape passed.');
  assert.equal(await evaluate('__FOWL_GAME__.scene.getObjectByName("the farmer").visible'), false);
  assert.equal(await evaluate('Number(localStorage.getItem("fowl-play-best"))'), Math.floor(report.escape.score));
  await key('KeyR', 'r', 82);
  assert.equal(await evaluate('__FOWL_GAME__.state.mode'), 'play');
  assert.equal(await evaluate('__FOWL_GAME__.state.lives'), 3);

  // Actual keyboard actions, a single-obstacle hit, death, restart, and persisted title state.
  await send('Page.navigate', { url: 'http://127.0.0.1:8139/' });
  await until('window.__FOWL_GAME__?.state.mode === "title"');
  assert((await evaluate('document.querySelector("#title-best").textContent')).startsWith('BEST '));
  await key('Space', ' ', 32);
  await evaluate('__FOWL_GAME__.state.pausedShot = true');
  await key('Space', ' ', 32);
  await evaluate('__FOWL_GAME__.advance(0.2)');
  assert(await evaluate('__FOWL_GAME__.state.jumpY > 0.4'));
  await key('Space', ' ', 32);
  await evaluate('__FOWL_GAME__.advance(1 / 60)');
  assert(await evaluate('__FOWL_GAME__.state.flapUsed'));
  await evaluate('__FOWL_GAME__.advance(1)');
  await key('KeyS', 's', 83);
  await evaluate('__FOWL_GAME__.advance(1 / 60)');
  assert(await evaluate('__FOWL_GAME__.state.slidingTimer > 0'));
  await key('ArrowRight', 'ArrowRight', 39);
  await evaluate('__FOWL_GAME__.advance(1 / 60)');
  assert.equal(await evaluate('__FOWL_GAME__.state.lane'), 2);
  await key('ShiftLeft', 'Shift', 16);
  await evaluate('__FOWL_GAME__.advance(1 / 60)');
  assert(await evaluate('__FOWL_GAME__.state.dashTimer > 0'));
  const charges = await evaluate('__FOWL_GAME__.state.charges');
  await key('KeyE', 'e', 69);
  await evaluate('__FOWL_GAME__.advance(1 / 60)');
  assert.equal(await evaluate('__FOWL_GAME__.state.charges'), charges - 1);
  report.oneHit = await evaluate('__FOWL_GAME__.reset(); __FOWL_GAME__.state.pausedShot = true; __FOWL_GAME__.advance(3.5)');
  assert.equal(report.oneHit.hits, 1, 'One obstacle may only take one life, including during slow motion');
  assert.equal(report.oneHit.lives, 2);
  report.catch = await evaluate('__FOWL_GAME__.advance(60)');
  assert.equal(report.catch.mode, 'caught');
  console.log('Keyboard controls, one-hit mercy, and caught ending passed.');
  // End card click runs the same restart path as SPACE and R.
  await evaluate('document.querySelector("#end-restart").click()');
  assert.equal(await evaluate('__FOWL_GAME__.state.mode'), 'play');
  await send('Page.navigate', { url: 'http://127.0.0.1:8139/?shot=escaped' });
  await until('window.__FOWL_GAME__?.state.mode === "escaped"');
  await key('Space', ' ', 32);
  assert.equal(await evaluate('__FOWL_GAME__.state.mode'), 'play');
  assert.deepEqual(errors, [], 'Browser console / runtime errors');
  report.errors = errors; report.warnings = [...new Set(warnings)];
  report.shots = {};
  for (const name of ['title', 'farmyard', 'kitchen', 'escaped', 'caught']) {
    const path = `/data/home/turkey-v5/shots/${name}.png`;
    const png = await readFile(path);
    report.shots[name] = { width: png.readUInt32BE(16), height: png.readUInt32BE(20), bytes: (await stat(path)).size };
  }
  await writeFile('/data/home/turkey-v5/shots/verification.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.log('Verification evidence:', JSON.stringify({ report, errors }, null, 2));
  throw error;
} finally {
  ws?.close(); browser.kill('SIGTERM'); server.kill('SIGTERM');
}
