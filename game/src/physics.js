// Flight model: throttle, pitch, roll, stall, gusts, fuel and the canister.
import { clamp } from './random.js';
export function stallSpeed(state) { return 58 - state.tiers.wing * 4 - (state.sortie.flaps ? 9 : 0); }
export function stepFlight(state, axes, dt, input) {
  const s = state.sortie, m = state.missionCache, t = state.tiers;
  s.elapsed += dt;
  if (input.down('KeyW','Equal')) s.throttle = clamp(s.throttle + dt * 0.55, 0, 1);
  if (input.down('KeyS','Minus')) s.throttle = clamp(s.throttle - dt * 0.55, 0, 1);
  const gust = Math.sin(s.elapsed * 1.7 + s.gustPhase) * m.gust * (1 - t.gyro * 0.16);
  s.roll += (axes.roll * 0.85 - s.roll) * Math.min(1, dt * 5);
  s.pitch += (axes.pitch - s.pitch) * Math.min(1, dt * 4);
  const maxSpeed = 138 + t.engine * 11 - (s.flaps ? 16 : 0) - (s.floats ? 9 : 0);
  const target = s.fuel > 0 ? 34 + s.throttle * (maxSpeed - 34) : 38;
  s.speed += (target - s.speed) * Math.min(1, dt * 0.55) - s.pitch * dt * 9;
  s.speed = clamp(s.speed, 28, 185);
  s.stall = s.speed < stallSpeed(state);
  const lift = s.pitch * (46 + t.engine * 4) + (s.flaps ? 9 : 0);
  const sink = s.stall ? -95 : -14 + (s.speed - 80) * 0.16;
  s.vspeed += ((lift + sink + gust * 2.2) - s.vspeed) * Math.min(1, dt * 2.6);
  s.alt += s.vspeed * dt;
  s.heading = (88 + s.roll * 34 + 360) % 360;
  const cross = m.wind * 1.15 + gust;
  s.x += (s.roll * (64 + s.speed * 0.55) + cross * 0.55) * dt;
  s.x = clamp(s.x, -560, 560);
  s.z += s.speed * 4.6 * dt;
  s.fuel = Math.max(0, s.fuel - dt * (0.32 + s.throttle * 0.95));
  s.spray = Math.max(0, s.spray - dt * 2);
  for (const b of s.world.boats) { b.x += b.drift * dt; if (Math.abs(b.x) > 520) b.drift *= -1; }
  if (s.canister && !s.canister.landed) {
    const c = s.canister;
    c.vy -= 150 * dt; c.y += c.vy * dt; c.x += (m.wind * 2.4 + c.vx) * dt; c.z += c.vz * dt; c.vz *= (1 - dt * 0.7);
    if (c.y <= 0) { c.y = 0; c.landed = true; }
  }
  return { gust, cross };
}
export function dropCanister(state) {
  const s = state.sortie;
  if (s.dropped) return false;
  s.dropped = true;
  s.canister = { x:s.x, y:s.alt, z:s.z, vx:s.roll * 22, vy:s.vspeed * 0.4, vz:s.speed * 2.4, landed:false };
  return true;
}
