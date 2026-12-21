// Scene renderer: chase and cockpit cameras over the archipelago.
import { drawSkySea, drawIsland, drawSailboat, drawBalloon, drawArchGate, drawTargetRing, drawBuoyLane, fogOverlay } from './terrain.js';
import { drawFlyingBoat, drawCockpitFrame } from './aircraft.js';
import { drawPanel } from './panel.js';
import { drawHud } from './hud.js';
import { clamp } from './random.js';
export function project(state, objX, objZ, objAlt = 0) {
  const s = state.sortie, dz = objZ - s.z;
  const k = 1250 / (Math.max(0, dz) + 780);
  return { dz, k, x: 800 + (objX - s.x * 0.55) * k, y: 300 - (objAlt - s.alt) * k * 0.72 - Math.max(0, dz) * 0.012 };
}
export function drawScene(ctx, state, t) {
  const s = state.sortie, m = state.missionCache;
  drawSkySea(ctx, state, t);
  const par = s ? (s.z * 0.012) % 60 : 0;
  // hero islands framing the course: village left, lighthouse right
  drawIsland(ctx, 138 - par * 0.4, 306, 370, 128, 1234, true, false);
  drawIsland(ctx, 1146 + par * 0.3, 298, 350, 112, 777, true, true);
  drawIsland(ctx, 640, 252, 250, 62, 5150, true, false);
  if (s) {
    const w = s.world;
    const sorted = [...w.islands].sort((a, b) => b.z - a.z);
    for (const isl of sorted) {
      const p = project(state, isl.side * isl.x, isl.z);
      if (p.dz < -300 || p.dz > 4200 || p.x < -260 || p.x > 1540) continue;
      const sc = clamp(p.k, 0.18, 1.15);
      drawIsland(ctx, p.x, 252 + (1 - sc) * 40 + sc * 62, isl.w * sc, isl.h * sc, isl.seed, isl.village, isl.lighthouse);
    }
    for (const b of w.balloons) {
      const p = project(state, b.x, b.z, b.y);
      if (p.dz < -200 || p.dz > 3800) continue;
      drawBalloon(ctx, p.x, p.y, clamp(p.k, 0.25, 1.1), b.hue);
    }
    // gates far to near; balloon gates get balloons on the ring
    const gates = [...w.gates].sort((a, b) => b.z - a.z);
    for (const gate of gates) {
      const p = project(state, gate.x, gate.z, gate.y);
      if (p.dz < -50 || p.dz > 1900) continue; // passed gates leave the frame
      const r = clamp(gate.r * p.k * 1.2, 16, 112);
      const active = !gate.done && w.gates.find((g) => !g.done) === gate;
      const dim = !active && !gate.done;
      if (gate.kind === 'balloon') {
        ctx.save(); if (dim) ctx.globalAlpha = 0.2;
        drawBalloon(ctx, p.x - r, p.y - r * 0.4, clamp(r / 90, 0.4, 1.2), 1);
        drawBalloon(ctx, p.x + r, p.y - r * 0.4, clamp(r / 90, 0.4, 1.2), 2);
        ctx.restore();
      }
      drawArchGate(ctx, p.x, p.y, r, active, gate.done, t, dim);
    }
    for (const boat of w.boats) {
      const p = project(state, boat.x, boat.z);
      if (p.dz < -200 || p.dz > 3600 || p.x < -120 || p.x > 1400) continue;
      drawSailboat(ctx, p.x, 268 + clamp(p.k, 0.15, 1.2) * 62, clamp(p.k * 1.25, 0.22, 1.5) * boat.sail, boat.hue, t);
    }
    // destination always in view ahead: one large glowing ring dead ahead,
    // framed by the active arch, with the buoy lane converging on its centre
    const rp = project(state, w.drop.x, w.drop.z);
    const ringX = clamp(rp.x + 90, 860, 1040), ringRx = clamp(118 * rp.k + 52, 78, 120), ringY = 294;
    drawBuoyLane(ctx, ringX, ringY + 14, 344, ringRx * 0.58, ringRx * 1.28, t);
    drawTargetRing(ctx, ringX, ringY, ringRx, t, true);
    if (s.canister && !s.canister.landed) {
      const c = s.canister, p = project(state, c.x, c.z, c.y);
      ctx.fillStyle = '#c9a35e'; ctx.beginPath(); ctx.ellipse(clamp(p.x, 60, 1220), clamp(p.y, 60, 345), 15, 11, 0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c9402e'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(clamp(p.x, 60, 1220), clamp(p.y, 60, 345) - 26);
      ctx.lineTo(clamp(p.x, 60, 1220) - 17, clamp(p.y, 60, 345) - 12); ctx.lineTo(clamp(p.x, 60, 1220) + 17, clamp(p.y, 60, 345) - 12); ctx.closePath(); ctx.fill();
    }
    if (state.assist && s.phase === 'gates') {
      const gate = w.gates.find((g) => !g.done);
      if (gate) { const p = project(state, gate.x, gate.z, gate.y);
        ctx.strokeStyle = 'rgba(255,190,60,0.65)'; ctx.lineWidth = 3; ctx.setLineDash([7, 8]);
        ctx.beginPath(); ctx.moveTo(560, 238); ctx.lineTo(clamp(p.x, 80, 1200), clamp(p.y, 90, 330)); ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  // a few near sailboats for foreground life
  drawSailboat(ctx, 205, 322, 0.95, 0, t);
  drawSailboat(ctx, 1218, 330, 1.1, 2, t);
  drawBalloon(ctx, 1052, 128, 0.72, 0);
  drawBalloon(ctx, 66, 150, 0.55, 3);
  if (state.camera === 'cockpit' && s) drawCockpitFrame(ctx, state, t);
  else if (s) {
    const ax = 452 + s.roll * 42 + clamp(s.x, -200, 200) * 0.08;
    const ay = clamp(238 - (s.alt - 260) * 0.1, 208, 272);
    drawFlyingBoat(ctx, ax, ay, 0.88, s.roll, s.pitch, t,
      { throttle: s.throttle, flaps: s.flaps, floats: s.floats, spray: s.spray });
  }
  if (m && m.fog) fogOverlay(ctx, m.fog);
  drawPanel(ctx, state, t);
  drawHud(ctx, state, t);
}
