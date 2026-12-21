// Archipelago layout: islands, arch gates, sail traffic, drop ring, buoy lane.
import { makeRng, rngRange } from './random.js';
export function buildWorld(mission, seed = 7) {
  const rng = makeRng(seed * 1009 + mission.id * 131);
  const gates = [];
  for (let i = 0; i < mission.gates; i++) {
    gates.push({ z: 900 + i * 850, x: Math.round(rngRange(rng, -130, 130)), y: Math.round(rngRange(rng, 150, 330)),
      r: mission.id === 2 ? 78 : 96, kind: i % 3 === 2 ? 'balloon' : 'arch', done: false, score: 0 });
  }
  const dropZ = 900 + mission.gates * 850 + 700;
  const laneZ = dropZ + 1500;
  const boats = [];
  for (let i = 0; i < mission.boats; i++) boats.push({
    z: rngRange(rng, 500, laneZ + 600), x: rngRange(rng, -420, 420),
    drift: rngRange(rng, -7, 7), hue: Math.floor(rngRange(rng, 0, 4)), sail: rngRange(rng, 0.8, 1.25) });
  const islands = [];
  for (let i = 0; i < 16; i++) islands.push({
    z: i * 720 + rngRange(rng, -160, 160), side: i % 2 ? 1 : -1,
    x: rngRange(rng, 330, 620), w: rngRange(rng, 190, 360), h: rngRange(rng, 55, 130),
    village: rng() > 0.35, lighthouse: i % 5 === 3, seed: Math.floor(rngRange(rng, 1, 9999)) });
  const balloons = [];
  for (let i = 0; i < 7; i++) balloons.push({ z: 700 + i * 1050, x: rngRange(rng, -460, 460), y: rngRange(rng, 300, 460), hue: i % 4 });
  return { gates, boats, islands, balloons, drop: { z: dropZ, x: 90, r: 85 }, lane: { z0: laneZ, z1: laneZ + 1500, x: 0, half: 62 } };
}
export function nextGate(world) { return world.gates.find((g) => !g.done) || null; }
