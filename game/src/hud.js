// Huge SPD / ALT / HDG readout, title block and objective banner.
import { rr } from './terrain.js';
import { objectiveText } from './missions.js';
export function drawHud(ctx, state, t) {
  const s = state.sortie; if (!s) return;
  // title, top-left, clear of the aircraft
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(7,51,61,0.62)'; rr(ctx, 18, 14, 392, 74, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.85)'; ctx.lineWidth = 2; rr(ctx, 18, 14, 392, 74, 12); ctx.stroke();
  ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 37px Georgia';
  ctx.fillText('SOLSTICE POST', 34, 52);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('✉  DELIVER THE DAWN POST', 36, 78);
  // huge flight numbers, top-right
  const boxes = [
    ['SPD', `${Math.round(s.speed)}`, 'KT'], ['ALT', `${Math.max(0, Math.round(s.alt))}`, 'FT'],
    ['HDG', `${String(Math.round(s.heading)).padStart(3, '0')}°`, ''],
  ];
  boxes.forEach(([label, value, unit], i) => {
    const x = 782 + i * 162, y = 14;
    ctx.fillStyle = 'rgba(7,51,61,0.72)'; rr(ctx, x, y, 150, 74, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(126,226,200,0.9)'; ctx.lineWidth = 2.4; rr(ctx, x, y, 150, 74, 12); ctx.stroke();
    ctx.fillStyle = '#9fd8dd'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left';
    ctx.fillText(label, x + 13, y + 24);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 40px Georgia';
    ctx.fillText(value, x + 12, y + 64);
    if (unit) { ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 15px Georgia';
      ctx.fillText(unit, x + 112, y + 64); }
  });
  // objective banner, centred under the HUD row
  const obj = objectiveText(state);
  ctx.font = 'bold 18px Georgia';
  const w = ctx.measureText(obj).width + 42;
  ctx.fillStyle = 'rgba(125,42,26,0.88)'; rr(ctx, 640 - w / 2, 98, w, 34, 10); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; rr(ctx, 640 - w / 2, 98, w, 34, 10); ctx.stroke();
  ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.fillText(obj, 640, 121);
  // wind + clock + coins, left under title
  const m = state.missionCache;
  ctx.textAlign = 'left'; ctx.font = 'bold 15px Georgia';
  ctx.fillStyle = 'rgba(7,51,61,0.62)'; rr(ctx, 18, 98, 300, 34, 10); ctx.fill();
  ctx.fillStyle = '#c8f2e8';
  const mm = String(Math.floor(s.elapsed / 60)), ss = String(Math.floor(s.elapsed % 60)).padStart(2, '0');
  ctx.fillText(`WIND ${m.wind} KT →   ⏱ ${mm}:${ss}   ◎ ${state.coins}`, 32, 120);
  if (state.message && state.msgT > 0) {
    ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    const mw = ctx.measureText(state.message).width + 44;
    ctx.fillStyle = 'rgba(7,51,61,0.82)'; rr(ctx, 640 - mw / 2, 306, mw, 36, 10); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(state.message, 640, 330);
  }
  if (s.stall) {
    ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = Math.sin(t * 10) > 0 ? '#ff4a3c' : '#fff2c8';
    ctx.fillText('⚠ STALL — NOSE DOWN, THROTTLE UP', 640, 168);
  }
}
