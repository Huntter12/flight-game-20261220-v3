// Solstice Post entry point: game loop, sortie rules and screenshot poses.
import { createState, missionOf, buyUpgrade, startSortie, finishSortie } from './state.js';
import { Input } from './input.js';
import { PostAudio } from './audio.js';
import { stepFlight, dropCanister } from './physics.js';
import { gatePoints, dropPoints, landingGrade, scoreSortie } from './missions.js';
import { drawScene } from './render.js';
import { drawChart, drawWin, drawLose, drawHelp, chartHit } from './screens.js';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
state.missionCache = missionOf(state);
const audio = new PostAudio();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) { // exact 1280x480 render for screenshots
  document.getElementById('stage').style.cssText = 'padding:0;max-width:1280px';
  document.getElementById('touchbar').style.display = 'none';
  document.body.style.background = '#000';
}
const seed = Number(params.get('seed') || 7);
function say(msg, secs = 3) { state.message = msg; state.msgT = secs; }
function beginSortie() {
  state.missionCache = missionOf(state);
  startSortie(state, seed); audio.ensure();
}
function press(code, point) {
  audio.ensure();
  if (code === 'KeyM') { say(audio.toggleMute() ? 'Sound muted' : 'Sound on', 2); return; }
  if (code === 'KeyH') { state.help = !state.help; return; }
  if (state.screen === 'chart') {
    if (code === 'Enter' || code === 'Space') beginSortie();
    else if (/^Digit[1-8]$/.test(code)) { state.missionIndex = Number(code.slice(5)) - 1; state.missionCache = missionOf(state); }
    else if (code === 'ArrowDown') state.selectedUpgrade = (state.selectedUpgrade + 1) % 6;
    else if (code === 'ArrowUp') state.selectedUpgrade = (state.selectedUpgrade + 5) % 6;
    else if (code === 'KeyB') { if (!buyUpgrade(state)) say('Cannot fit that yet — earn more coins', 2.5); }
    else if (code === 'KeyA') { state.assist = !state.assist; say(`Gate assist ${state.assist ? 'on' : 'off'}`, 2); }
    else if (code === 'KeyC') state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
    else if (code === 'Pointer' && point) {
      const hit = chartHit(state, point.x, point.y);
      if (hit?.type === 'mission') { state.missionIndex = hit.index; state.missionCache = missionOf(state); }
      else if (hit?.type === 'upgrade') { state.selectedUpgrade = hit.index; if (!buyUpgrade(state, hit.index)) say('Selected — press B when you can afford it', 2.5); }
      else if (hit?.type === 'fly') beginSortie();
    }
    return;
  }
  if (state.screen === 'win' || state.screen === 'lose') {
    if (code === 'Enter') state.screen = 'chart';
    else if (code === 'KeyR') beginSortie();
    return;
  }
  // flying
  const s = state.sortie;
  if (code === 'KeyP') state.paused = !state.paused;
  else if (code === 'KeyR') beginSortie();
  else if (code === 'KeyC') { state.camera = state.camera === 'chase' ? 'cockpit' : 'chase'; say(state.camera === 'chase' ? 'Chase camera' : 'Cockpit camera', 2); }
  else if (code === 'KeyF') { s.flaps = !s.flaps; say(s.flaps ? 'Flaps down — slower, kinder' : 'Flaps up', 2); }
  else if (code === 'KeyG') { s.floats = !s.floats; say(s.floats ? 'Floats down — ready to splash' : 'Floats up — cleaner, faster', 2); }
  else if (code === 'Space') { if (dropCanister(state)) { say('Canister away!', 2.5); audio.bell(); } }
  else if (code === 'KeyA') state.assist = !state.assist;
}
const input = new Input(canvas, press);
function updateSortie(dt) {
  const s = state.sortie, prevZ = s.z;
  stepFlight(state, input.axes(), dt, input);
  for (const gate of s.world.gates) {
    if (!gate.done && prevZ < gate.z && s.z >= gate.z) {
      gate.done = true;
      const dist = Math.hypot(s.x - gate.x, s.alt - gate.y);
      gate.score = gatePoints(dist, gate.r);
      s.gateScore += gate.score;
      if (gate.score > 0) { s.gatesHit++; say(`Arch threaded! +${gate.score}`, 2.6); audio.gate(true); }
      else if (dist < gate.r * 1.5) { s.hull -= 18; s.spray = 0.7; say('Clipped the chalk arch! Hull −18', 3); audio.gate(false); }
      else { say('Arch missed — the post still flies', 2.6); audio.gate(false); }
    }
  }
  if (s.canister?.landed && s.dropScore === null) {
    const c = s.canister;
    s.dropDist = Math.hypot(c.x - s.world.drop.x, (c.z - s.world.drop.z) / 8);
    s.dropScore = dropPoints(s.dropDist, s.world.drop.r);
    say(`Canister ${Math.round(s.dropDist)} m from the ring · +${s.dropScore}`, 3.4); audio.bell();
  }
  const gatesLeft = s.world.gates.some((g) => !g.done);
  s.phase = gatesLeft ? 'gates' : (!s.dropped ? 'drop' : 'land');
  // cliff shoulders and regatta masts punish careless low flying
  if (Math.abs(s.x) > 478 && s.alt < 205) {
    s.hull -= dt * 26; s.x = Math.sign(s.x) * 478;
    if (s.warnT <= 0) { say('Chalk cliff! Turn back to the course', 2); s.warnT = 2.5; }
  }
  s.warnT = Math.max(0, s.warnT - dt);
  if (s.alt < 42) for (const b of s.world.boats) {
    if (Math.abs(b.z - s.z) < 46 && Math.abs(b.x - s.x) < 34 && s.warnT <= 0) {
      s.hull -= 14; s.spray = 0.8; s.warnT = 2.5; say('Mast strike! Hull −14', 2.6); audio.gate(false);
    }
  }
  if (s.hull <= 0) { finishSortie(state, false, 'Hull torn open — SP-3 settles into the turquoise shallows, post and all.'); audio.splash(false); return; }
  if (s.z > s.world.lane.z1 + 1100) { finishSortie(state, false, 'Overshot the buoy lane and ran out of sheltered water.'); return; }
  if (s.alt <= 0) {
    const lane = s.world.lane;
    const inLane = s.z >= lane.z0 - 250 && s.z <= lane.z1 && Math.abs(s.x - lane.x) < lane.half + 46;
    s.spray = 1;
    if (inLane && s.floats && s.speed < 108 && s.vspeed > -88) {
      s.alt = 0; s.landing = landingGrade(s, state.tiers);
      const sc = scoreSortie(state); state.coins += sc.coins;
      finishSortie(state, true); audio.splash(true);
    } else if (inLane && !s.floats) {
      finishSortie(state, false, 'Floats still up — the hull dug in and cartwheeled down the lane.'); audio.splash(false);
    } else if (s.vspeed <= -88 || s.speed >= 122) {
      finishSortie(state, false, `Arrived at ${Math.round(s.speed)} kt sinking hard — the sea does not forgive that.`); audio.splash(false);
    } else {
      s.hull -= 34; s.alt = 34; s.vspeed = 26; s.speed = Math.max(58, s.speed - 24);
      say('Rough water arrival! Hull −34 — climb away and use the lane', 3.4); audio.splash(false);
      if (s.hull <= 0) finishSortie(state, false, 'One rough arrival too many — the teak hull gives up.');
    }
  }
}
function poseShot(name) {
  state.coins = 640; state.tiers = { engine:2, wing:1, tank:2, hull:1, floats:2, gyro:1 };
  state.log = [{ mission:'Calm Dawn Circuit', won:true, time:88 }, { mission:'Arch Slalom', won:true, time:104 }];
  if (name === 'chart' || name === 'start') { state.screen = 'chart'; state.missionIndex = 2; state.missionCache = missionOf(state); state.selectedUpgrade = 0; return; }
  state.missionIndex = 0; state.missionCache = missionOf(state);
  startSortie(state, seed);
  const s = state.sortie;
  s.world.gates[0].done = true; s.world.gates[0].score = 92; s.gateScore = 92; s.gatesHit = 1;
  s.z = s.world.gates[1].z - 680; s.x = -34; s.alt = 268; s.speed = 112; s.heading = 92;
  s.throttle = 0.68; s.fuel = 84; s.hull = 96; s.floats = true; s.elapsed = 38; s.roll = 0.16; s.pitch = 0.12;
  state.message = ''; state.msgT = 0;
  if (name === 'win' || name === 'end') {
    s.world.gates.forEach((g) => { g.done = true; g.score = 90; });
    s.gatesHit = s.world.gates.length; s.gateScore = 90 * s.world.gates.length;
    s.dropped = true; s.dropDist = 14; s.dropScore = 96;
    s.landing = { centre:88, sink:92, speed:85, total:89 };
    s.elapsed = 84; s.hull = 88; s.phase = 'land'; s.spray = 0.9; s.alt = 26; s.speed = 69;
    state.screen = 'win';
  } else if (name === 'lose') {
    s.gatesHit = 2; s.dropped = true; s.dropDist = 64; s.dropScore = 41;
    s.elapsed = 57; s.hull = 0; s.spray = 1; s.alt = 44; s.speed = 74; s.roll = -0.5;
    s.cause = 'Clipped the chalk arch at speed — hull torn open above the regatta.';
    state.screen = 'lose';
  }
}
if (shot) poseShot(shot);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  state.time += dt;
  if (state.msgT > 0) state.msgT -= dt;
  if (!shot && state.screen === 'fly' && !state.paused && !state.help) updateSortie(dt);
  audio.setEngine(state.sortie?.throttle ?? 0, state.screen === 'fly' && !state.paused);
  const t = shot ? 2.4 : state.time;
  if (state.screen === 'chart') drawChart(ctx, state, t);
  else {
    drawScene(ctx, state, t);
    if (state.screen === 'win') drawWin(ctx, state, t);
    else if (state.screen === 'lose') drawLose(ctx, state, t);
  }
  if (state.help || state.paused) drawHelp(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Test hooks for the scripted playtest (no effect on normal play).
window.__solstice = { state, press, beginSortie, buyUpgrade: () => buyUpgrade(state),
  drop: () => dropCanister(state), update: updateSortie, input };
