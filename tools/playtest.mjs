// Scripted playtest: real keyboard input into headless Chrome over CDP.
// Usage: node tools/playtest.mjs [chrome-binary] [url]
import { spawn } from 'node:child_process';
const chromeBin = process.argv[2] || 'google-chrome';
const url = process.argv[3] || 'http://127.0.0.1:18123/?seed=7';
const port = 19331;
const chrome = spawn(chromeBin, ['--headless', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${port}`, '--window-size=1280,560', 'about:blank'],
  { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, msgId = 0;
const pending = new Map(); const consoleErrors = [];
function send(method, params = {}) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
}
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails));
  return res.result?.result?.value;
}
const KEY = { Enter:13, Space:32, ArrowUp:38, ArrowDown:40, ArrowRight:39, ArrowLeft:37 };
async function key(code, holdMs = 90) {
  const vk = KEY[code] || code.charCodeAt(code.length - 1);
  await send('Input.dispatchKeyEvent', { type:'keyDown', code, key: code === 'Space' ? ' ' : code, windowsVirtualKeyCode: vk });
  await sleep(holdMs);
  await send('Input.dispatchKeyEvent', { type:'keyUp', code, key: code === 'Space' ? ' ' : code, windowsVirtualKeyCode: vk });
  await sleep(60);
}
let pass = 0, total = 0;
function check(name, ok, detail = '') {
  total++; if (ok) pass++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
}
try {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); if (r.ok) break; } catch {}
    await sleep(250);
  }
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
      consoleErrors.push(m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Runtime.exceptionThrown')
      consoleErrors.push(m.params.exceptionDetails?.exception?.description || 'exception');
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
      consoleErrors.push(m.params.entry.text);
  });
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  await send('Page.navigate', { url });
  await sleep(1600);
  check('chart loads', await evaluate(`window.__solstice.state.screen`) === 'chart');
  check('canvas painted', await evaluate(`(() => { const c = document.getElementById('game');
    const d = c.getContext('2d').getImageData(0,0,1280,480).data; const seen = new Set();
    for (let i = 0; i < d.length; i += 4096) seen.add(d[i]+','+d[i+1]+','+d[i+2]); return seen.size; })()`) > 12);
  const coins0 = await evaluate(`window.__solstice.state.coins`);
  await key('KeyB');
  check('upgrade buy', await evaluate(`window.__solstice.state.tiers.engine`) === 1 &&
    await evaluate(`window.__solstice.state.coins`) < coins0, `coins ${coins0} -> ${await evaluate(`window.__solstice.state.coins`)}`);
  await key('Digit1'); await key('Enter');
  check('sortie starts', await evaluate(`window.__solstice.state.screen`) === 'fly');
  const alt0 = await evaluate(`window.__solstice.state.sortie.alt`);
  await key('KeyW', 500); await key('ArrowUp', 700);
  check('throttle+pitch answer', await evaluate(`window.__solstice.state.sortie.throttle`) > 0.7 &&
    await evaluate(`window.__solstice.state.sortie.alt`) > alt0,
    `alt ${Math.round(alt0)} -> ${Math.round(await evaluate(`window.__solstice.state.sortie.alt`))}`);
  const x0 = await evaluate(`window.__solstice.state.sortie.x`);
  await key('ArrowRight', 700);
  check('roll moves aircraft', await evaluate(`window.__solstice.state.sortie.x`) > x0 + 8);
  // thread the first arch: line up just short of it and fly through for real
  await evaluate(`(() => { const s = window.__solstice.state.sortie, g = s.world.gates[0];
    s.z = g.z - 260; s.x = g.x; s.alt = g.y; s.speed = 110; s.throttle = 0.7; })()`);
  await sleep(1400);
  check('gate threading scores', await evaluate(`window.__solstice.state.sortie.gatesHit`) >= 1,
    `gateScore ${await evaluate(`window.__solstice.state.sortie.gateScore`)}`);
  await evaluate(`(() => { const s = window.__solstice.state.sortie;
    s.world.gates.forEach(g => g.done = true); s.z = s.world.drop.z - 420;
    s.x = s.world.drop.x - 30; s.alt = 150; s.speed = 82; })()`);
  await key('Space');
  check('canister away', await evaluate(`window.__solstice.state.sortie.dropped`) === true);
  await sleep(2600);
  check('drop scoring lands', await evaluate(`window.__solstice.state.sortie.dropScore`) !== null,
    `dist ${Math.round(await evaluate(`window.__solstice.state.sortie.dropDist ?? -1`))} m, score ${await evaluate(`window.__solstice.state.sortie.dropScore`)}`);
  await key('KeyG'); await key('KeyF');
  check('floats+flaps toggle', await evaluate(`window.__solstice.state.sortie.floats && window.__solstice.state.sortie.flaps`) === true);
  await evaluate(`(() => { const s = window.__solstice.state.sortie;
    s.z = s.world.lane.z0 + 300; s.x = 4; s.alt = 3; s.speed = 68; s.vspeed = -18; s.throttle = 0.25; })()`);
  await sleep(900);
  check('splash-landing win', await evaluate(`window.__solstice.state.screen`) === 'win',
    `landing ${await evaluate(`window.__solstice.state.sortie.landing?.total`)}`);
  await key('Enter'); await key('Enter');
  check('relaunch after win', await evaluate(`window.__solstice.state.screen`) === 'fly');
  await evaluate(`(() => { const s = window.__solstice.state.sortie;
    s.alt = 1; s.speed = 140; s.vspeed = -100; s.z = 300; s.x = 300; })()`);
  await sleep(800);
  check('crash loss with cause', await evaluate(`window.__solstice.state.screen`) === 'lose' &&
    (await evaluate(`window.__solstice.state.sortie.cause.length`)) > 10,
    await evaluate(`window.__solstice.state.sortie.cause`));
  await key('KeyR');
  check('restart', await evaluate(`window.__solstice.state.screen`) === 'fly');
  await key('KeyP');
  check('pause', await evaluate(`window.__solstice.state.paused`) === true);
  await key('KeyP'); await key('KeyH');
  check('help', await evaluate(`window.__solstice.state.help`) === true);
  await key('KeyH'); await key('KeyM');
  check('mute', (await evaluate(`window.__solstice.state.message`)).includes('muted'));
  await key('KeyC');
  check('cockpit camera', await evaluate(`window.__solstice.state.camera`) === 'cockpit');
  await sleep(400);
  check('zero console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
  console.log(`PLAYTEST ${pass}/${total}`);
  process.exitCode = pass === total ? 0 : 1;
} finally {
  try { ws?.close(); } catch {}
  chrome.kill('SIGKILL');
}
