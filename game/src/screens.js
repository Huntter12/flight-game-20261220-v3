// Chart room (archipelago map, missions, hangar, logbook, weather),
// victory grade board, defeat cause card, pause and help overlays.
import { MISSIONS, UPGRADES } from './config.js';
import { rr, drawIsland, drawSailboat, drawBalloon } from './terrain.js';
import { scoreSortie } from './missions.js';
export function drawChart(ctx, state, t) {
  const bg = ctx.createLinearGradient(0, 0, 0, 480);
  bg.addColorStop(0, '#0d4b57'); bg.addColorStop(1, '#062730');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 480);
  ctx.fillStyle = '#e9a13b'; ctx.fillRect(0, 0, 1280, 5);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 34px Georgia';
  ctx.fillText('SOLSTICE POST', 26, 44);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia';
  ctx.fillText('SUNWARD ARCHIPELAGO · CHART ROOM', 28, 66);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 21px Georgia';
  ctx.fillText(`◎ ${state.coins} COINS`, 1252, 42);
  ctx.fillStyle = '#9fd8dd'; ctx.font = '14px Georgia';
  ctx.fillText('ENTER fly · 1–8 mission · B buy · A assist · C camera · H help', 1252, 64);
  drawMap(ctx, state, t);
  drawMissions(ctx, state);
  drawHangar(ctx, state);
  // logbook + weather strip
  panelBox(ctx, 24, 398, 1232, 62, 'LOGBOOK & WEATHER');
  const m = MISSIONS[state.missionIndex];
  ctx.textAlign = 'left'; ctx.font = '15px Georgia'; ctx.fillStyle = '#e8f6f2';
  const log = state.log.length
    ? state.log.map((e) => `${e.won ? '✓' : '✗'} ${e.mission} ${e.time}s`).join('   ·   ')
    : 'No sorties yet — the dawn post waits, pilot.';
  ctx.fillText(log, 42, 432);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 15px Georgia';
  ctx.fillText(`WEATHER: wind ${m.wind} kt · gusts ${m.gust} · fog ${Math.round(m.fog * 100)}% · ${m.note}`, 42, 452);
  if (state.message && state.msgT > 0) {
    ctx.textAlign = 'center'; ctx.font = 'bold 19px Georgia';
    ctx.fillStyle = 'rgba(125,42,26,0.92)'; rr(ctx, 440, 74, 400, 34, 10); ctx.fill();
    ctx.fillStyle = '#fff3cf'; ctx.fillText(state.message, 640, 97);
  }
}
function panelBox(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(10,52,64,0.92)'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#c99a4e'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(title, x + 16, y + 21);
}
function drawMap(ctx, state, t) {
  panelBox(ctx, 24, 80, 436, 306, 'ARCHIPELAGO CHART');
  const sea = ctx.createLinearGradient(0, 108, 0, 378);
  sea.addColorStop(0, '#2fa8a4'); sea.addColorStop(1, '#0b6d80');
  ctx.fillStyle = sea; rr(ctx, 38, 108, 408, 264, 9); ctx.fill();
  ctx.save(); rr(ctx, 38, 108, 408, 264, 9); ctx.clip();
  const isles = [[105,338,120,42,11,1,0],[205,200,135,46,22,1,1],[350,312,140,48,33,1,0],[400,158,110,36,44,0,0],[92,168,95,32,55,1,0]];
  for (const [x, y, w, h, seed, v, l] of isles) drawIsland(ctx, x, y, w, h, seed, !!v, !!l);
  // dashed post route with arch markers, drop ring and lane
  ctx.strokeStyle = '#fff2c8'; ctx.lineWidth = 3; ctx.setLineDash([9, 8]);
  ctx.beginPath(); ctx.moveTo(70, 340); ctx.quadraticCurveTo(180, 250, 240, 268);
  ctx.quadraticCurveTo(320, 290, 368, 238); ctx.stroke(); ctx.setLineDash([]);
  for (const [x, y] of [[150,292],[240,268],[318,282]]) {
    ctx.strokeStyle = '#ffb43c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff2c8'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center'; ctx.fillText('ARCH', x, y - 20); }
  ctx.strokeStyle = '#ff7a3c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(392, 232, 26, 10, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#fff2c8'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('DROP', 392, 212);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(404, 252); ctx.lineTo(428, 330); ctx.moveTo(384, 252); ctx.lineTo(396, 330); ctx.stroke();
  ctx.fillText('LANE', 414, 348);
  drawSailboat(ctx, 300, 345, 0.55, 1, t); drawBalloon(ctx, 150, 140, 0.42, 0);
  ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('✈ SP-3 dawn route', 52, 362);
  ctx.restore();
}
function drawMissions(ctx, state) {
  panelBox(ctx, 476, 80, 372, 306, 'MISSIONS — PICK A SORTIE');
  MISSIONS.forEach((m, i) => {
    const y = 112 + i * 33, sel = i === state.missionIndex;
    ctx.fillStyle = sel ? '#c94f30' : 'rgba(255,243,207,0.07)';
    rr(ctx, 490, y, 344, 29, 7); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; rr(ctx, 490, y, 344, 29, 7); ctx.stroke(); }
    ctx.textAlign = 'left'; ctx.fillStyle = sel ? '#ffffff' : '#e8f6f2';
    ctx.font = 'bold 15.5px Georgia'; ctx.fillText(`${m.id}. ${m.name}`, 502, y + 20);
    ctx.textAlign = 'right'; ctx.font = '13px Georgia';
    ctx.fillStyle = sel ? '#ffe9a8' : '#9fd8dd';
    ctx.fillText(`${m.gates} arches · wind ${m.wind}`, 822, y + 20);
  });
  const m = MISSIONS[state.missionIndex];
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 14.5px Georgia';
  ctx.fillText(`GOAL: ${m.goal}`, 490, 112 + 8 * 33 + 4);
}
function drawHangar(ctx, state) {
  panelBox(ctx, 864, 80, 392, 306, 'HANGAR — UPGRADES [B] BUY');
  UPGRADES.forEach((u, i) => {
    const y = 112 + i * 38, tier = state.tiers[u.id], sel = i === state.selectedUpgrade;
    ctx.fillStyle = sel ? 'rgba(233,161,59,0.28)' : 'rgba(255,243,207,0.06)';
    rr(ctx, 878, y, 364, 34, 7); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; rr(ctx, 878, y, 364, 34, 7); ctx.stroke(); }
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 15.5px Georgia';
    ctx.fillText(u.name, 890, y + 16);
    ctx.fillStyle = '#9fd8dd'; ctx.font = '12.5px Georgia'; ctx.fillText(u.desc, 890, y + 30);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k < tier ? '#ffb43c' : '#274b5a';
      rr(ctx, 1096 + k * 26, y + 7, 20, 12, 3); ctx.fill(); }
    ctx.textAlign = 'right'; ctx.font = 'bold 14px Georgia';
    ctx.fillStyle = tier >= 3 ? '#7ee2c8' : (state.coins >= u.costs[tier] ? '#ffe9a8' : '#ff9a8a');
    ctx.fillText(tier >= 3 ? 'MAX' : `◎ ${u.costs[tier]}`, 1232, y + 30);
  });
  ctx.fillStyle = '#c94f30'; rr(ctx, 878, 112 + 6 * 38, 364, 40, 9); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4; rr(ctx, 878, 112 + 6 * 38, 364, 40, 9); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('✈  FLY THE DAWN POST  [ENTER]', 1060, 112 + 6 * 38 + 27);
}
export function chartHit(state, x, y) {
  for (let i = 0; i < 8; i++) { const my = 112 + i * 33;
    if (x >= 490 && x <= 834 && y >= my && y <= my + 29) return { type:'mission', index:i }; }
  for (let i = 0; i < 6; i++) { const uy = 112 + i * 38;
    if (x >= 878 && x <= 1242 && y >= uy && y <= uy + 34) return { type:'upgrade', index:i }; }
  if (x >= 878 && x <= 1242 && y >= 340 && y <= 380) return { type:'fly' };
  return null;
}
export function drawWin(ctx, state, t) {
  const sc = scoreSortie(state), s = state.sortie;
  ctx.fillStyle = 'rgba(6,39,48,0.45)'; ctx.fillRect(0, 0, 1280, 480);
  panelBox(ctx, 330, 40, 620, 402, '');
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 38px Georgia';
  ctx.fillText('✉ POST DELIVERED!', 640, 102);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px Georgia';
  ctx.fillText(`${state.missionCache.name} · splash-landing graded`, 640, 128);
  // big grade seal
  ctx.fillStyle = '#c94f30'; ctx.beginPath(); ctx.arc(640, 196, 46, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(640, 196, 46, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,138,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(640, 196, 37, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px Georgia'; ctx.fillText(sc.grade, 640, 215);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 15px Georgia'; ctx.fillText(`SCORE ${sc.total} / 100`, 640, 262);
  const rows = [
    ['Arch gates', `${s.gatesHit}/${s.world.gates.length} threaded`, sc.gates],
    ['Canister drop', s.dropDist == null ? '—' : `${Math.round(s.dropDist)} m from ring centre`, sc.drop],
    ['Splash landing', s.landing ? `centre ${s.landing.centre} · sink ${s.landing.sink} · speed ${s.landing.speed}` : '—', sc.landing],
    ['Time', `${Math.round(s.elapsed)}s (par ${state.missionCache.par}s)`, sc.time],
    ['Hull', `${Math.max(0, Math.round(s.hull))} remaining`, sc.hull],
  ];
  rows.forEach(([label, detail, val], i) => {
    const y = 288 + i * 26;
    ctx.textAlign = 'left'; ctx.fillStyle = '#e8f6f2'; ctx.font = 'bold 16px Georgia';
    ctx.fillText(label, 380, y);
    ctx.fillStyle = '#9fd8dd'; ctx.font = '14px Georgia'; ctx.fillText(detail, 530, y);
    ctx.fillStyle = 'rgba(255,243,207,0.15)'; rr(ctx, 770, y - 13, 90, 12, 4); ctx.fill();
    ctx.fillStyle = val >= 80 ? '#7ee2c8' : val >= 55 ? '#ffb43c' : '#ff7a6a';
    rr(ctx, 770, y - 13, Math.max(4, val * 0.9), 12, 4); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'right';
    ctx.fillText(String(val), 905, y);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 18px Georgia';
  ctx.fillText(`+ ◎ ${sc.coins} coins for the hangar`, 640, 288 + 5 * 26 + 8);
  ctx.fillStyle = '#c8f2e8'; ctx.font = '15px Georgia';
  ctx.fillText('ENTER chart room · R fly it again', 640, 288 + 5 * 26 + 30);
}
export function drawLose(ctx, state, t) {
  const s = state.sortie;
  ctx.fillStyle = 'rgba(40,14,10,0.5)'; ctx.fillRect(0, 0, 1280, 480);
  panelBox(ctx, 340, 58, 600, 360, '');
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffb27a'; ctx.font = 'bold 38px Georgia';
  ctx.fillText('SORTIE LOST', 640, 132);
  ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 19px Georgia';
  wrapText(ctx, s.cause || 'The archipelago keeps the post today.', 640, 172, 520, 27);
  const rows = [
    ['Arches threaded', `${s.gatesHit} / ${s.world.gates.length}`],
    ['Canister', s.dropped ? (s.dropDist == null ? 'away…' : `${Math.round(s.dropDist)} m from the ring`) : 'still aboard'],
    ['Time aloft', `${Math.round(s.elapsed)}s`],
    ['Hull', `${Math.max(0, Math.round(s.hull))}`],
    ['Fuel', `${Math.round(s.fuel)}`],
  ];
  rows.forEach(([label, val], i) => {
    const y = 248 + i * 29;
    ctx.textAlign = 'left'; ctx.fillStyle = '#9fd8dd'; ctx.font = 'bold 16px Georgia';
    ctx.fillText(label, 430, y);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.fillText(val, 850, y);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('The mail must go through — R retry · ENTER chart room', 640, 248 + 5 * 29 + 14);
}
function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}
export function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(6,39,48,0.78)'; ctx.fillRect(0, 0, 1280, 480);
  panelBox(ctx, 290, 52, 700, 376, '');
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 32px Georgia';
  ctx.fillText(state.paused ? 'PAUSED — HELP' : 'HOW TO FLY THE POST', 640, 104);
  const lines = [
    '← → or A/D roll · ↑ climb · ↓ sink · drag mouse to steer',
    'W / S throttle · SPACE drop canister · F flaps · G floats',
    'C chase/cockpit camera · P pause · R restart · M mute · H help',
    '',
    '1  Thread every glowing cliff arch (centre = more points).',
    '2  Drop the canister on the ring by the jetty — mind the wind.',
    '3  Splash-land down the buoy lane: floats down, flaps down,',
    '    gentle sink, on the centreline, about 68 kt.',
    '',
    'Stall below ~58 kt. Fuel and hull are decisions, not decoration.',
    'Earn coins, fit hangar upgrades, chase the S grade.',
  ];
  ctx.font = '17.5px Georgia'; ctx.fillStyle = '#e8f6f2';
  lines.forEach((l, i) => ctx.fillText(l, 640, 146 + i * 27));
}
