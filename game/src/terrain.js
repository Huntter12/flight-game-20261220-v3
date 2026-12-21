// Golden-morning archipelago: sky, glittering sea, chalk cliffs, villages,
// lighthouse, sailboats, balloons, cliff arches, target ring and buoy lane.
import { makeRng, rngRange, clamp } from './random.js';
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function drawSkySea(ctx, state, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, '#ffe3a1'); sky.addColorStop(0.45, '#ffd08a'); sky.addColorStop(0.8, '#bfe8dd'); sky.addColorStop(1, '#8fd8cf');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 232);
  // sun with rays, top right
  const sx = 1120, sy = 62;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 150);
  glow.addColorStop(0, 'rgba(255,250,205,0.95)'); glow.addColorStop(0.35, 'rgba(255,214,120,0.55)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - 160, sy - 160, 320, 320);
  ctx.strokeStyle = 'rgba(255,190,80,0.5)'; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * 0.02;
    ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 38, sy + Math.sin(a) * 38);
    ctx.lineTo(sx + Math.cos(a) * (58 + (i % 2) * 16), sy + Math.sin(a) * (58 + (i % 2) * 16)); ctx.stroke(); }
  ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffdf8e'; ctx.beginPath(); ctx.arc(sx, sy, 27, 0, 7); ctx.fill();
  drawClouds(ctx, t);
  // distant island silhouettes on the horizon
  ctx.fillStyle = 'rgba(46,116,112,0.55)';
  for (const [x, w, h] of [[-40,300,34],[250,220,24],[560,340,30],[900,260,22],[1130,300,36]]) {
    ctx.beginPath(); ctx.moveTo(x, 224); ctx.quadraticCurveTo(x + w * 0.35, 224 - h, x + w * 0.62, 224 - h * 0.55);
    ctx.quadraticCurveTo(x + w * 0.85, 224 - h * 0.8, x + w, 224); ctx.closePath(); ctx.fill();
  }
  const sea = ctx.createLinearGradient(0, 218, 0, 360);
  sea.addColorStop(0, '#57c8bd'); sea.addColorStop(0.4, '#1fa8a4'); sea.addColorStop(1, '#0b7d8c');
  ctx.fillStyle = sea; ctx.fillRect(0, 218, 1280, 142);
  // sun glitter path + whitecaps (seeded, scrolling with distance)
  const rng = makeRng(99);
  const zoff = state.sortie ? state.sortie.z : 0;
  for (let i = 0; i < 150; i++) {
    const y = 224 + rng() * 126, spread = 30 + (y - 218) * 1.5;
    const x = 1120 + (rng() - 0.5) * spread * 2 - (y - 218) * 1.1;
    ctx.strokeStyle = `rgba(255,240,180,${0.25 + rng() * 0.55})`; ctx.lineWidth = 1 + rng() * 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 + rng() * 26, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 90; i++) {
    const y = 226 + ((rng() * 130 + zoff * 0.05) % 130), x = rng() * 1280;
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 9, y - 3, x + 20, y); ctx.stroke();
  }
}
function drawClouds(ctx, t) {
  const clouds = [[150,52,1.1],[420,34,0.8],[700,58,1.25],[960,30,0.7],[80,118,0.65],[1240,120,0.9],[560,96,0.55]];
  for (const [cx, cy, s] of clouds) {
    const x = cx + Math.sin(t * 0.05 + cx) * 8;
    for (const [dx, dy, r, c] of [[-46,8,30,'rgba(255,214,170,0.85)'],[0,-8,42,'rgba(255,246,225,0.95)'],[48,6,32,'rgba(255,226,185,0.9)'],[12,12,36,'rgba(255,205,160,0.7)']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + dx * s, cy + dy * s, r * s, r * 0.52 * s, 0, 0, 7); ctx.fill();
    }
  }
}
export function drawIsland(ctx, x, baseY, w, h, seed, village, lighthouse) {
  const rng = makeRng(seed);
  // shadow / shallows
  ctx.fillStyle = 'rgba(9,90,95,0.35)'; ctx.beginPath(); ctx.ellipse(x, baseY + 8, w * 0.58, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(140,235,215,0.5)'; ctx.beginPath(); ctx.ellipse(x, baseY + 4, w * 0.52, 9, 0, 0, 7); ctx.fill();
  // white chalk cliff body with strata
  const cliff = ctx.createLinearGradient(x - w / 2, baseY - h, x + w / 2, baseY);
  cliff.addColorStop(0, '#fff7e6'); cliff.addColorStop(0.55, '#f3e2c2'); cliff.addColorStop(1, '#d9b98c');
  ctx.fillStyle = cliff; ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY); ctx.lineTo(x - w * 0.38, baseY - h * 0.72);
  ctx.quadraticCurveTo(x - w * 0.2, baseY - h, x + w * 0.05, baseY - h * 0.96);
  ctx.quadraticCurveTo(x + w * 0.34, baseY - h * 0.9, x + w * 0.42, baseY - h * 0.55);
  ctx.lineTo(x + w / 2, baseY); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(170,125,80,0.45)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { const y = baseY - h * i / 5.4;
    ctx.beginPath(); ctx.moveTo(x - w * 0.44 + i * 6, y);
    ctx.quadraticCurveTo(x, y - 7, x + w * 0.45 - i * 5, y + 2); ctx.stroke(); }
  // green-gold cap
  ctx.fillStyle = '#7fae4e'; ctx.beginPath();
  ctx.moveTo(x - w * 0.4, baseY - h * 0.74);
  ctx.quadraticCurveTo(x - w * 0.18, baseY - h * 1.02, x + w * 0.06, baseY - h * 0.98);
  ctx.quadraticCurveTo(x + w * 0.32, baseY - h * 0.92, x + w * 0.43, baseY - h * 0.58);
  ctx.quadraticCurveTo(x, baseY - h * 0.72, x - w * 0.4, baseY - h * 0.74); ctx.fill();
  ctx.fillStyle = '#a8c95e';
  for (let i = 0; i < 26; i++) { const gx = x + rngRange(rng, -w * 0.36, w * 0.36);
    ctx.beginPath(); ctx.arc(gx, baseY - h * rngRange(rng, 0.78, 0.97), rngRange(rng, 2, 5), 0, 7); ctx.fill(); }
  // pine trees
  for (let i = 0; i < 7; i++) { const tx = x + rngRange(rng, -w * 0.38, w * 0.38), ty = baseY - h * rngRange(rng, 0.8, 0.95), th = rngRange(rng, 14, 26);
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty - th * 0.4); ctx.stroke();
    ctx.fillStyle = '#2e6b3e'; ctx.beginPath(); ctx.moveTo(tx - th * 0.32, ty - th * 0.3);
    ctx.lineTo(tx, ty - th); ctx.lineTo(tx + th * 0.32, ty - th * 0.3); ctx.closePath(); ctx.fill(); }
  if (village) drawVillage(ctx, x, baseY - h * 0.8, w, rng);
  if (lighthouse) drawLighthouse(ctx, x + w * 0.3, baseY - h * 0.72, h * 0.85);
  // foam at waterline
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, baseY + 2, w * 0.52, 8, 0, 0.15, Math.PI - 0.15); ctx.stroke();
}
function drawVillage(ctx, cx, topY, w, rng) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const hx = cx - w * 0.34 + i * (w * 0.68 / n) + rngRange(rng, -4, 4);
    const hw = rngRange(rng, 20, 34), hh = rngRange(rng, 15, 27), hy = topY + rngRange(rng, -4, 16);
    ctx.fillStyle = ['#fff3da','#ffe7c4','#fdf8ec','#f7ddba'][i % 4];
    ctx.fillRect(hx, hy - hh, hw, hh);
    ctx.fillStyle = ['#c94f30','#b8432a','#d96a3a','#a83c26'][i % 4];
    ctx.beginPath(); ctx.moveTo(hx - 3, hy - hh); ctx.lineTo(hx + hw / 2, hy - hh - hw * 0.42);
    ctx.lineTo(hx + hw + 3, hy - hh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#274b5a';
    ctx.fillRect(hx + hw * 0.18, hy - hh * 0.62, 5, 7); ctx.fillRect(hx + hw * 0.62, hy - hh * 0.62, 5, 7);
    ctx.fillStyle = '#7a4a28'; ctx.fillRect(hx + hw * 0.42, hy - hh * 0.42, 6, hh * 0.42);
  }
}
function drawLighthouse(ctx, x, baseY, h) {
  const w = 26;
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f6ead2' : '#c9402e';
    const y0 = baseY - h * i / 5, y1 = baseY - h * (i + 1) / 5, taper = i * 1.6;
    ctx.beginPath(); ctx.moveTo(x - w / 2 + taper, y0); ctx.lineTo(x + w / 2 - taper, y0);
    ctx.lineTo(x + w / 2 - taper - 1.6, y1); ctx.lineTo(x - w / 2 + taper + 1.6, y1); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#173f4d'; ctx.fillRect(x - 11, baseY - h - 16, 22, 16);
  ctx.fillStyle = '#ffe27a'; ctx.fillRect(x - 7, baseY - h - 13, 14, 10);
  ctx.fillStyle = '#c9402e'; ctx.beginPath(); ctx.moveTo(x - 14, baseY - h - 16);
  ctx.lineTo(x, baseY - h - 30); ctx.lineTo(x + 14, baseY - h - 16); ctx.closePath(); ctx.fill();
  const beam = ctx.createLinearGradient(x, baseY - h - 8, x - 150, baseY - h + 26);
  beam.addColorStop(0, 'rgba(255,226,122,0.5)'); beam.addColorStop(1, 'rgba(255,226,122,0)');
  ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(x - 6, baseY - h - 12);
  ctx.lineTo(x - 155, baseY - h + 34); ctx.lineTo(x - 150, baseY - h - 6); ctx.closePath(); ctx.fill();
}
export function drawSailboat(ctx, x, y, s, hue, t) {
  const sails = ['#ffffff','#ffe3a1','#ffd2c2','#d8f2e8'];
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(x - 8 * s, y + 6 * s); ctx.quadraticCurveTo(x - 44 * s, y + 12 * s, x - 78 * s, y + 16 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8 * s, y + 6 * s); ctx.quadraticCurveTo(x - 30 * s, y + 16 * s, x - 66 * s, y + 24 * s); ctx.stroke();
  ctx.fillStyle = ['#8a4a2a','#274b5a','#a83c26','#2e6b5e'][hue % 4];
  ctx.beginPath(); ctx.moveTo(x - 24 * s, y); ctx.lineTo(x + 26 * s, y); ctx.lineTo(x + 16 * s, y + 9 * s);
  ctx.lineTo(x - 14 * s, y + 9 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 52 * s); ctx.stroke();
  ctx.fillStyle = sails[hue % 4];
  ctx.beginPath(); ctx.moveTo(x + 2 * s, y - 50 * s); ctx.quadraticCurveTo(x + 30 * s, y - 26 * s, x + 3 * s, y - 4 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath(); ctx.moveTo(x - 2 * s, y - 44 * s); ctx.quadraticCurveTo(x - 24 * s, y - 22 * s, x - 3 * s, y - 4 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9402e'; ctx.beginPath(); ctx.moveTo(x, y - 52 * s);
  ctx.lineTo(x + 13 * s + Math.sin(t * 6 + x) * 2, y - 48 * s); ctx.lineTo(x, y - 44 * s); ctx.closePath(); ctx.fill();
}
export function drawBalloon(ctx, x, y, s, hue) {
  const cols = [['#c9402e','#f6ead2'],['#1f8a8c','#ffe3a1'],['#e9a13b','#c9402e'],['#3a6ea8','#f6ead2']][hue % 4];
  for (let i = -2; i <= 2; i++) { ctx.fillStyle = i % 2 ? cols[0] : cols[1];
    ctx.beginPath(); ctx.ellipse(x + i * 13 * s, y, 15 * s, 30 * s, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(90,58,32,0.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - 14 * s, y + 24 * s); ctx.lineTo(x - 8 * s, y + 44 * s);
  ctx.moveTo(x + 14 * s, y + 24 * s); ctx.lineTo(x + 8 * s, y + 44 * s); ctx.stroke();
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(x - 10 * s, y + 44 * s, 20 * s, 14 * s);
  ctx.strokeStyle = '#6b4a2a'; ctx.strokeRect(x - 10 * s, y + 44 * s, 20 * s, 14 * s);
}
export function drawArchGate(ctx, x, y, r, active, done, t, dim = false) {
  // chalk arch: two pillars + lintel arc, one glowing heart ring.
  // Distant gates render as a faint chalk silhouette only (dim), so the
  // active arch is the single dominant frame ahead — no stacked rings.
  ctx.save();
  if (dim) ctx.globalAlpha = 0.16;
  else if (done && !active) ctx.globalAlpha = 0.55;
  const pw = Math.max(10, r * 0.22);
  for (const side of [-1, 1]) {
    const px = x + side * r;
    const g = ctx.createLinearGradient(px - pw, y, px + pw, y);
    g.addColorStop(0, '#e8d3ac'); g.addColorStop(0.5, '#fff7e6'); g.addColorStop(1, '#cfa878');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(px - pw, y + r * 1.25); ctx.lineTo(px - pw * 0.7, y - r * 0.55);
    ctx.lineTo(px + pw * 0.7, y - r * 0.55); ctx.lineTo(px + pw, y + r * 1.25); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(170,125,80,0.5)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { const yy = y + r * (0.9 - i * 0.42);
      ctx.beginPath(); ctx.moveTo(px - pw * 0.9, yy); ctx.lineTo(px + pw * 0.9, yy - 3); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(px, y + r * 1.27, pw * 1.7, 5, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#f3e2c2'; ctx.lineWidth = pw * 1.15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - r * 0.1, r, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
  ctx.strokeStyle = '#7fae4e'; ctx.lineWidth = pw * 0.4;
  ctx.beginPath(); ctx.arc(x, y - r * 0.1 - pw * 0.42, r, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
  if (active || done) {
    const pulse = active ? 0.8 + Math.sin(t * 5) * 0.2 : 0.9;
    ctx.strokeStyle = done ? 'rgba(90,220,140,0.95)' : `rgba(255,190,60,${pulse})`;
    ctx.lineWidth = active ? 7 : 4;
    // upper semicircle only: the full circle's lower arc would tangle
    // with the target ring and buoy lane on the water below
    ctx.beginPath(); ctx.arc(x, y, r * 0.82, Math.PI, Math.PI * 2); ctx.stroke();
  }
  if (active) { ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    const tw = ctx.measureText('▼ ARCH').width + 20;
    ctx.fillStyle = 'rgba(7,51,61,0.78)';
    rr(ctx, x - tw / 2, y - r - pw * 1.15 - 22, tw, 24, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText('▼ ARCH', x, y - r - pw * 1.15 - 5); }
  ctx.restore();
}
export function drawTargetRing(ctx, x, y, rx, t, label = true) {
  // One large, clean target: soft halo, a single thick amber ring, one thin
  // white inner ring and a bright centre — legible even at thumbnail size.
  const pulse = 1 + Math.sin(t * 4) * 0.03, ry = rx * 0.34;
  ctx.fillStyle = 'rgba(255,180,60,0.14)';
  ctx.beginPath(); ctx.ellipse(x, y, rx * pulse, ry * pulse, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,60,0.4)'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.ellipse(x, y, rx * 1.04 * pulse, ry * 1.04 * pulse, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffb43c'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.ellipse(x, y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(x, y, rx * 0.7 * pulse, ry * 0.7 * pulse, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#fff7d8'; ctx.beginPath(); ctx.ellipse(x, y, 10, 4.6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ff7a3c'; ctx.lineWidth = 2.5; ctx.stroke();
  if (label) { ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(7,51,61,0.82)'; const tw = ctx.measureText('POST DROP ▼').width + 20;
    rr(ctx, x - tw / 2, y - ry - 38, tw, 26, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText('POST DROP ▼', x, y - ry - 20); }
}
export function drawBuoyLane(ctx, cx, topY, botY, topHalf, botHalf, t) {
  // converging water lane: two clean rows of orange/white buoys, no centreline
  for (let i = 0; i < 4; i++) {
    const k = i / 3, y = topY + (botY - topY) * k, half = topHalf + (botHalf - topHalf) * k, s = 0.5 + k * 0.85;
    for (const side of [-1, 1]) {
      const x = cx + side * half, bob = Math.sin(t * 3 + i * 1.4 + side) * 2;
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x, y + 7 * s, 15 * s, 4 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e85d26'; ctx.beginPath(); ctx.moveTo(x - 9 * s, y + 6 * s + bob);
      ctx.lineTo(x, y - 15 * s + bob); ctx.lineTo(x + 9 * s, y + 6 * s + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff7e6'; ctx.fillRect(x - 5.5 * s, y - 4 * s + bob, 11 * s, 4.5 * s);
      ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(x, y - 16 * s + bob, 3.4 * s, 0, 7); ctx.fill();
    }
  }
}
export function fogOverlay(ctx, amount) {
  if (amount <= 0.02) return;
  const g = ctx.createLinearGradient(0, 90, 0, 360);
  g.addColorStop(0, `rgba(245,250,246,${amount * 0.55})`);
  g.addColorStop(0.6, `rgba(240,248,244,${amount * 0.85})`);
  g.addColorStop(1, `rgba(235,246,242,${amount * 0.45})`);
  ctx.fillStyle = g; ctx.fillRect(0, 60, 1280, 300);
}
export { clamp };
