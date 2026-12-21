// The red-and-cream twin-float flying boat, drawn large and built-looking:
// canopy pilot, prop blur, wing struts, rivet lines, floats with spray.
import { makeRng } from './random.js';
export function drawFlyingBoat(ctx, x, y, scale, roll, pitch, t, opts = {}) {
  const { throttle = 0.6, flaps = false, floats = true, spray = 0 } = opts;
  ctx.save(); ctx.translate(x, y); ctx.rotate(roll * 0.32 - pitch * 0.055); ctx.scale(scale, scale);
  // soft shadow on the sea far below
  ctx.fillStyle = 'rgba(6,70,80,0.28)';
  ctx.beginPath(); ctx.ellipse(6, 118, 190, 17, 0, 0, 7); ctx.fill();
  // far float + struts (behind hull)
  drawFloat(ctx, -6, 86, 0.86, '#b8432a');
  ctx.strokeStyle = '#5a3a28'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-70, 34); ctx.lineTo(-52, 78); ctx.moveTo(70, 36); ctx.lineTo(58, 78);
  ctx.moveTo(-70, 34); ctx.lineTo(58, 78); ctx.moveTo(70, 36); ctx.lineTo(-52, 78); ctx.stroke();
  // tail fin with sun marking
  const fin = ctx.createLinearGradient(-215, -95, -150, 10);
  fin.addColorStop(0, '#d94f30'); fin.addColorStop(1, '#a83220');
  ctx.fillStyle = fin; ctx.beginPath();
  ctx.moveTo(-208, 6); ctx.quadraticCurveTo(-222, -70, -196, -96);
  ctx.quadraticCurveTo(-168, -104, -156, -78); ctx.lineTo(-140, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(-182, -58, 17, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3.4;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(-182 + Math.cos(a) * 21, -58 + Math.sin(a) * 21);
    ctx.lineTo(-182 + Math.cos(a) * 29, -58 + Math.sin(a) * 29); ctx.stroke(); }
  ctx.fillStyle = '#fff7e6'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('SP-3', -183, -28);
  // tailplane
  ctx.fillStyle = '#c9402e'; ctx.beginPath();
  ctx.moveTo(-216, 2); ctx.lineTo(-128, -8); ctx.lineTo(-118, 6); ctx.lineTo(-202, 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6ead2'; ctx.fillRect(-216, 0, 26, 9);
  // boat hull / fuselage with shaded cream paint
  const hull = ctx.createLinearGradient(0, -58, 0, 52);
  hull.addColorStop(0, '#fffaf0'); hull.addColorStop(0.42, '#fbeed2');
  hull.addColorStop(0.78, '#eecfa0'); hull.addColorStop(1, '#c99a63');
  ctx.fillStyle = hull; ctx.beginPath();
  ctx.moveTo(-206, -2);
  ctx.quadraticCurveTo(-150, -34, -70, -44);
  ctx.quadraticCurveTo(30, -54, 118, -40);
  ctx.quadraticCurveTo(188, -28, 206, 2);
  ctx.quadraticCurveTo(196, 30, 138, 40);
  ctx.lineTo(28, 47); ctx.lineTo(6, 34); ctx.lineTo(-84, 40);
  ctx.quadraticCurveTo(-168, 34, -206, -2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(122,74,40,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
  // red cheatline + rivets + panel lines + portholes
  ctx.fillStyle = '#c9402e'; ctx.beginPath();
  ctx.moveTo(-200, 8); ctx.quadraticCurveTo(0, -8, 202, 6);
  ctx.lineTo(196, 22); ctx.quadraticCurveTo(0, 8, -192, 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.95)';
  for (let i = 0; i < 26; i++) { const rx = -188 + i * 15.2, ry = 13 - Math.sin(i / 25 * Math.PI) * 6;
    ctx.beginPath(); ctx.arc(rx, ry, 1.9, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(150,105,60,0.5)'; ctx.lineWidth = 1.6;
  for (const px of [-150, -96, 44, 96, 148]) {
    ctx.beginPath(); ctx.moveTo(px, -38 + Math.abs(px) * 0.06); ctx.quadraticCurveTo(px + 5, 0, px, 38); ctx.stroke(); }
  for (const px of [-128, -92, 58, 92]) {
    ctx.fillStyle = '#173f4d'; ctx.beginPath(); ctx.arc(px, -18, 10.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fd8dd'; ctx.beginPath(); ctx.arc(px - 3, -21, 5.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b98a52'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(px, -18, 10.5, 0, 7); ctx.stroke(); }
  ctx.fillStyle = '#7a3a20'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('SOLSTICE POST', -62, 36);
  
  // mail sacks visible aft
  for (const [mx, my] of [[-142, -30], [-118, -36]]) {
    ctx.fillStyle = '#c9a35e'; ctx.beginPath(); ctx.ellipse(mx, my, 15, 12, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx - 8, my - 9); ctx.lineTo(mx + 8, my + 8); ctx.stroke();
    ctx.fillStyle = '#c9402e'; ctx.beginPath(); ctx.arc(mx, my, 4.4, 0, 7); ctx.fill(); }
  // high wing with red tips, ribs and struts
  const wing = ctx.createLinearGradient(0, -118, 0, -82);
  wing.addColorStop(0, '#fffaf0'); wing.addColorStop(1, '#ecd3a4');
  ctx.fillStyle = wing; ctx.beginPath();
  ctx.moveTo(-196, -88); ctx.quadraticCurveTo(0, -116, 196, -92);
  ctx.lineTo(188, -72); ctx.quadraticCurveTo(0, -94, -186, -70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(150,105,60,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#c9402e';
  ctx.beginPath(); ctx.moveTo(-196, -88); ctx.lineTo(-150, -94); ctx.lineTo(-148, -73); ctx.lineTo(-186, -70); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(196, -92); ctx.lineTo(150, -97); ctx.lineTo(150, -76); ctx.lineTo(188, -72); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(170,125,80,0.45)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 17; i++) { const wx = -176 + i * 22;
    ctx.beginPath(); ctx.moveTo(wx, -96 + Math.abs(wx) * 0.03); ctx.lineTo(wx + 4, -76 + Math.abs(wx) * 0.02); ctx.stroke(); }
  if (flaps) { ctx.fillStyle = '#d96a3a'; ctx.fillRect(-120, -68, 240, 9); }
  ctx.strokeStyle = '#5a3a28'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-120, -78); ctx.lineTo(-58, -34); ctx.moveTo(120, -80); ctx.lineTo(66, -36);
  ctx.moveTo(-40, -86); ctx.lineTo(-30, -46); ctx.moveTo(52, -88); ctx.lineTo(58, -46); ctx.stroke();
  // canopy with pilot silhouette and fluttering scarf
  const glass = ctx.createLinearGradient(0, -86, 0, -34);
  glass.addColorStop(0, 'rgba(190,240,240,0.92)'); glass.addColorStop(1, 'rgba(70,150,165,0.88)');
  ctx.fillStyle = glass; ctx.beginPath();
  ctx.moveTo(-34, -42); ctx.quadraticCurveTo(-22, -84, 26, -88);
  ctx.quadraticCurveTo(74, -86, 92, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#26343c'; // pilot head + shoulders
  ctx.beginPath(); ctx.arc(30, -62, 14, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(30, -40, 21, 12, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.arc(30, -68, 14.5, Math.PI * 0.95, Math.PI * 2.02); ctx.fill(); // leather cap
  ctx.fillStyle = '#e8f6f2'; ctx.fillRect(34, -66, 13, 6); // goggles glint
  ctx.strokeStyle = '#c9402e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, -50);
  ctx.quadraticCurveTo(-16, -52 + Math.sin(t * 9) * 5, -46, -42 + Math.sin(t * 11) * 7); ctx.stroke();
  ctx.strokeStyle = '#7a4a28'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-34, -42); ctx.quadraticCurveTo(-22, -84, 26, -88);
  ctx.quadraticCurveTo(74, -86, 92, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, -88); ctx.lineTo(30, -43); ctx.moveTo(64, -82); ctx.lineTo(70, -43); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(2, -72, 20, 7, -0.5, 0, 7); ctx.fill();
  // engine nacelle + spinning prop blur at the nose
  const nac = ctx.createLinearGradient(120, -46, 215, 30);
  nac.addColorStop(0, '#e85d3a'); nac.addColorStop(1, '#a83220');
  ctx.fillStyle = nac; ctx.beginPath(); ctx.ellipse(168, -8, 52, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#173f4d';
  for (let i = 0; i < 5; i++) ctx.fillRect(150 + i * 11, 12, 6, 13);
  ctx.fillStyle = 'rgba(255,233,168,0.9)'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('★', 168, -18);
  const blur = 0.30 + throttle * 0.30;
  ctx.fillStyle = `rgba(60,44,34,${blur})`;
  ctx.beginPath(); ctx.ellipse(224, -8, 16, 92, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = `rgba(90,64,44,${blur + 0.18})`; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { const a = t * (14 + throttle * 26) + i * Math.PI * 2 / 3;
    ctx.beginPath(); ctx.moveTo(222, -8);
    ctx.lineTo(222 + Math.cos(a) * 7, -8 + Math.sin(a) * 82); ctx.stroke(); }
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.ellipse(224, -8, 11, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a1e'; ctx.beginPath(); ctx.arc(228, -8, 5, 0, 7); ctx.fill();
  // exhaust puffs
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i / 4) % 1;
    ctx.beginPath(); ctx.arc(150 - k * 70, 26 + k * 14, 4 + k * 9, 0, 7); ctx.fill(); }
  // near float (front) with step and spray
  ctx.strokeStyle = '#4a2e1e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-84, 38); ctx.lineTo(-66, 92); ctx.moveTo(88, 38); ctx.lineTo(72, 92);
  ctx.moveTo(-84, 38); ctx.lineTo(72, 92); ctx.moveTo(88, 38); ctx.lineTo(-66, 92); ctx.stroke();
  drawFloat(ctx, 4, 104, 1, '#d94f30');
  if (floats) { ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(112, 96, 5, 0, 7); ctx.fill(); }
  const rng = makeRng(4242);
  const drops = spray > 0.05 ? 70 : 22;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < drops; i++) {
    const k = rng(), sx = -130 + k * 260, sy = 112 + rng() * 16 - Math.sin(k * Math.PI) * (10 + spray * 26);
    ctx.beginPath(); ctx.arc(sx, sy, 1.4 + rng() * 2.6, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawFloat(ctx, x, y, s, colour) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, -14, 0, 16);
  g.addColorStop(0, '#fff3da'); g.addColorStop(0.45, colour); g.addColorStop(1, '#7e2a1a');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(-138, 2); ctx.quadraticCurveTo(-90, -15, 40, -13);
  ctx.quadraticCurveTo(128, -10, 148, 2); ctx.quadraticCurveTo(120, 15, 30, 16);
  ctx.lineTo(-6, 16); ctx.lineTo(-16, 8); ctx.lineTo(-110, 12);
  ctx.quadraticCurveTo(-134, 10, -138, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,24,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-118 + i * 21, 3, 1.7, 0, 7); ctx.fill(); }
  ctx.restore();
}
export function drawCockpitFrame(ctx, state, t) {
  // over-nose cockpit: cowling, windscreen posts, wing roots
  const s = state.sortie;
  ctx.fillStyle = '#a83220'; ctx.beginPath();
  ctx.moveTo(430, 360); ctx.quadraticCurveTo(640, 268, 850, 360); ctx.lineTo(850, 380); ctx.lineTo(430, 380); ctx.closePath(); ctx.fill();
  const cg = ctx.createLinearGradient(0, 270, 0, 380);
  cg.addColorStop(0, 'rgba(255,180,110,0.85)'); cg.addColorStop(1, 'rgba(120,40,24,0.1)');
  ctx.fillStyle = cg; ctx.beginPath();
  ctx.moveTo(470, 360); ctx.quadraticCurveTo(640, 282, 810, 360); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(50,36,28,0.30)';
  ctx.beginPath(); ctx.ellipse(640, 292, 15, 78, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(640, 300, 11, 0, 7); ctx.fill();
  ctx.strokeStyle = '#173f4d'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(96, 360); ctx.lineTo(300, 96); ctx.moveTo(1184, 360); ctx.lineTo(980, 96);
  ctx.moveTo(300, 96); ctx.quadraticCurveTo(640, 40, 980, 96); ctx.stroke();
  ctx.fillStyle = '#f6ead2';
  ctx.beginPath(); ctx.moveTo(0, 318); ctx.lineTo(300, 288); ctx.lineTo(320, 322); ctx.lineTo(0, 356); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 318); ctx.lineTo(980, 288); ctx.lineTo(960, 322); ctx.lineTo(1280, 356); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9402e'; ctx.fillRect(0, 318, 52, 34); ctx.fillRect(1228, 318, 52, 34);
  if (s && s.spray > 0.05) { ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 40; i++) { const a = i * 2.39;
      ctx.beginPath(); ctx.arc(640 + Math.cos(a) * (90 + i * 7), 350 - Math.abs(Math.sin(a)) * 46, 2.6, 0, 7); ctx.fill(); } }
}
