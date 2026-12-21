// Scoring: gate accuracy, drop distance, landing grade, time and hull.
import { GRADE_BANDS } from './config.js';
import { clamp } from './random.js';
export function gatePoints(dist, radius) {
  if (dist > radius) return 0;
  return Math.round(100 - (dist / radius) * 55);
}
export function dropPoints(dist, radius) {
  return Math.round(clamp(100 - Math.max(0, dist - 12) * (88 / radius), 4, 100));
}
export function landingGrade(sortie, tiers) {
  const lane = sortie.world.lane;
  const centre = clamp(100 - Math.abs(sortie.x - lane.x) * (1.05 - tiers.floats * 0.12), 0, 100);
  const sink = clamp(100 - Math.max(0, -sortie.vspeed - 28) * 1.5, 0, 100);
  const speed = clamp(100 - Math.abs(sortie.speed - 68) * 1.7, 0, 100);
  const total = Math.round(centre * 0.4 + sink * 0.35 + speed * 0.25);
  return { centre: Math.round(centre), sink: Math.round(sink), speed: Math.round(speed), total };
}
export function scoreSortie(state) {
  const s = state.sortie, m = state.missionCache;
  const gates = s.world.gates.length ? Math.round(s.gateScore / s.world.gates.length) : 100;
  const drop = s.dropScore ?? 0;
  const landing = s.landing ? s.landing.total : 0;
  const time = Math.round(clamp(112 - Math.max(0, s.elapsed - m.par) * 0.8, 35, 100));
  const hull = Math.round(clamp(s.hull / s.hullMax * 100, 0, 100));
  const total = Math.round(gates * 0.3 + drop * 0.25 + landing * 0.25 + time * 0.1 + hull * 0.1);
  const grade = GRADE_BANDS.find(([min]) => total >= min)[1];
  const coins = Math.round(total * 2.2 + s.gatesHit * 18);
  return { gates, drop, landing, time, hull, total, grade, coins };
}
export function objectiveText(state) {
  const s = state.sortie; if (!s) return '';
  if (s.phase === 'gates') {
    const left = s.world.gates.filter((g) => !g.done).length;
    return `THREAD THE ARCHES  ${s.gatesHit}/${s.world.gates.length}  ·  ${left} AHEAD`;
  }
  if (s.phase === 'drop') return s.dropped ? 'CANISTER AWAY — LINE UP THE BUOY LANE' : 'DROP THE POST CANISTER  [SPACE]  ON THE GLOWING RING';
  return 'SPLASH-LAND THE BUOY LANE  ·  FLOATS DOWN [G]  ·  FLAPS [F]';
}
