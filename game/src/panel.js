// Big lit instrument panel across the lower third: attitude ball, airspeed,
// altimeter, compass/HSI and VSI with numerals, bars and warning lamps.
import { rr } from './terrain.js';
import { clamp } from './random.js';
export function drawPanel(ctx, state, t) {
  const s = state.sortie, y0 = 348;
  const g = ctx.createLinearGradient(0, y0, 0, 480);
  g.addColorStop(0, '#12505e'); g.addColorStop(0.12, '#0b3b46'); g.addColorStop(1, '#062730');
  ctx.fillStyle = g; ctx.fillRect(0, y0, 1280, 132);
  ctx.fillStyle = '#e9a13b'; ctx.fillRect(0, y0, 1280, 4);
  ctx.fillStyle = 'rgba(255,233,168,0.16)'; ctx.fillRect(0, y0 + 4, 1280, 7);
  // rivets along the panel lip
  ctx.fillStyle = '#d9b98c';
  for (let i = 0; i < 32; i++) { ctx.beginPath(); ctx.arc(22 + i * 40, y0 + 8, 2.2, 0, 7); ctx.fill(); }
  const cy = 416, r = 40;
  drawAttitude(ctx, 150, cy, r, s);
  drawDial(ctx, 300, cy, r, 'AIRSPEED', 'KT', s ? s.speed : 0, 0, 180, [0,40,80,120,160], '#7ee2c8');
  drawDial(ctx, 450, cy, r, 'ALTIMETER', 'FT', s ? Math.max(0, s.alt) : 0, 0, 600, [0,150,300,450,600], '#ffe27a');
  drawHSI(ctx, 600, cy, r, s);
  drawDial(ctx, 750, cy, r, 'VERT SPEED', 'FT/M', s ? s.vspeed * 6 : 0, -600, 600, [-600,-300,0,300,600], '#ffb27a');
  // bars: fuel / hull / throttle
  bar(ctx, 828, 384, 168, 'FUEL', s ? s.fuel / 130 : 0, '#ffb43c', s ? `${Math.round(s.fuel)}` : '0');
  bar(ctx, 828, 418, 168, 'HULL', s ? s.hull / s.hullMax : 0, '#7ee2c8', s ? `${Math.max(0, Math.round(s.hull))}` : '0');
  bar(ctx, 828, 452, 168, 'THROTTLE', s ? s.throttle : 0, '#ff7a3c', s ? `${Math.round(s.throttle * 100)}%` : '0%');
  // warning lamps
  const lamps = [
    ['STALL', !!(s && s.stall), '#ff4a3c'], ['FLOATS', !!(s && s.floats), '#7ee2c8'],
    ['FLAPS', !!(s && s.flaps), '#ffe27a'], ['GATE', !!(s && s.phase === 'gates'), '#ffb43c'],
    ['DROP', !!(s && s.phase === 'drop' && !s.dropped), '#ff9ad5'],
    ['LANE', !!(s && s.phase === 'land'), '#9ad5ff'],
  ];
  lamps.forEach(([label, on, colour], i) => {
    const x = 1064 + (i % 3) * 68, y = 388 + Math.floor(i / 3) * 48;
    ctx.fillStyle = on ? colour : '#17333c';
    rr(ctx, x, y, 60, 34, 7); ctx.fill();
    ctx.strokeStyle = on ? '#fff2c8' : '#2a5563'; ctx.lineWidth = 2; rr(ctx, x, y, 60, 34, 7); ctx.stroke();
    if (on && label === 'STALL' && Math.sin(t * 10) > 0) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, x, y, 60, 34, 7); ctx.fill(); }
    ctx.fillStyle = on ? '#10222a' : '#5f8894'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(label, x + 30, y + 22);
  });
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('SP-3', 28, 374);
  ctx.fillStyle = '#9fd8dd'; ctx.font = '12px Georgia';
  ctx.fillText(state.camera === 'chase' ? 'CHASE CAM [C]' : 'COCKPIT CAM [C]', 28, 466);
}
function bezel(ctx, x, y, r, label) {
  ctx.fillStyle = '#081c23'; ctx.beginPath(); ctx.arc(x, y, r + 7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c99a4e'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.stroke();
  ctx.fillStyle = '#0e2c36'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 12.5px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y - r - 11);
}
function drawAttitude(ctx, x, y, r, s) {
  bezel(ctx, x, y, r, 'ATTITUDE');
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, 7); ctx.clip();
  ctx.translate(x, y); ctx.rotate(s ? -s.roll * 0.55 : 0);
  const pitchOff = s ? clamp(s.pitch * 16, -20, 20) : 0;
  ctx.fillStyle = '#5ec8e8'; ctx.fillRect(-r - 8, -r - 8 + pitchOff, (r + 8) * 2, r + 8);
  ctx.fillStyle = '#b87a3e'; ctx.fillRect(-r - 8, pitchOff, (r + 8) * 2, r + 8);
  ctx.fillStyle = '#fff7e6'; ctx.fillRect(-r - 8, pitchOff - 1.6, (r + 8) * 2, 3.2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
  for (const dy of [-22, -11, 11, 22]) { ctx.beginPath(); ctx.moveTo(-16, pitchOff + dy); ctx.lineTo(16, pitchOff + dy); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x - 10, y); ctx.lineTo(x, y + 7);
  ctx.lineTo(x + 10, y); ctx.lineTo(x + 30, y); ctx.stroke();
  ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill();
}
function drawDial(ctx, x, y, r, label, unit, value, min, max, ticks, colour) {
  bezel(ctx, x, y, r, label);
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
  for (const tv of ticks) {
    const a = a0 + (tv - min) / (max - min) * (a1 - a0);
    const x1 = x + Math.cos(a) * (r - 9), y1 = y + Math.sin(a) * (r - 9);
    const x2 = x + Math.cos(a) * (r - 18), y2 = y + Math.sin(a) * (r - 18);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.fillStyle = '#fff2c8';
    ctx.fillText(String(Math.abs(tv) >= 100 ? tv / 10 : tv), x + Math.cos(a) * (r - 29), y + Math.sin(a) * (r - 29) + 4.5);
  }
  for (let i = 0; i <= 24; i++) { const a = a0 + i / 24 * (a1 - a0);
    ctx.strokeStyle = 'rgba(255,233,168,0.5)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.lineTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9)); ctx.stroke(); }
  const a = a0 + clamp((value - min) / (max - min), 0, 1) * (a1 - a0);
  ctx.strokeStyle = colour; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 9, y - Math.sin(a) * 9);
  ctx.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); ctx.stroke();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px Georgia';
  ctx.fillText(String(Math.round(value)), x, y + 30);
  ctx.fillStyle = '#9fd8dd'; ctx.font = 'bold 10.5px Georgia'; ctx.fillText(unit, x, y + 43);
}
function drawHSI(ctx, x, y, r, s) {
  bezel(ctx, x, y, r, 'COMPASS · HSI');
  const hdg = s ? s.heading : 88;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, 7); ctx.clip();
  ctx.translate(x, y); ctx.rotate(-hdg * Math.PI / 180);
  ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  for (let d = 0; d < 360; d += 15) {
    const a = d * Math.PI / 180 - Math.PI / 2;
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = d % 90 === 0 ? 3 : 1.6;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
    ctx.lineTo(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14)); ctx.stroke();
    if (d % 90 === 0) { ctx.fillStyle = d === 0 ? '#ff7a6a' : '#fff2c8';
      ctx.fillText('NESW'[d / 90], Math.cos(a) * (r - 25), Math.sin(a) * (r - 25) + 5); }
  }
  ctx.restore();
  ctx.fillStyle = '#ffe27a'; ctx.beginPath();
  ctx.moveTo(x, y - r + 3); ctx.lineTo(x - 7, y - r + 16); ctx.lineTo(x + 7, y - r + 16); ctx.closePath(); ctx.fill();
  // little aircraft symbol + course needle
  ctx.strokeStyle = '#7ee2c8'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x, y + 15);
  ctx.moveTo(x - 17, y + 3); ctx.lineTo(x + 17, y + 3);
  ctx.moveTo(x - 9, y + 14); ctx.lineTo(x + 9, y + 14); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`${String(Math.round(hdg)).padStart(3, '0')}°`, x, y + 34);
}
function bar(ctx, x, y, w, label, frac, colour, value) {
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 12.5px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 5);
  ctx.fillStyle = '#081c23'; rr(ctx, x, y, w, 15, 5); ctx.fill();
  ctx.strokeStyle = '#2a5563'; ctx.lineWidth = 1.6; rr(ctx, x, y, w, 15, 5); ctx.stroke();
  const fw = clamp(frac, 0, 1) * (w - 4);
  if (fw > 2) { const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, colour); g.addColorStop(1, '#fff2c8');
    ctx.fillStyle = g; rr(ctx, x + 2, y + 2, fw, 11, 4); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'right';
  ctx.fillText(value, x + w + 52, y + 12);
}
