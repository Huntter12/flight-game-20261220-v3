// Game state: pilot purse, hangar tiers, logbook and one sortie in flight.
import { MISSIONS, UPGRADES } from './config.js';
import { buildWorld } from './world.js';
export function createState() {
  const tiers = {}; UPGRADES.forEach((u) => { tiers[u.id] = 0; });
  return { screen:'chart', missionIndex:0, coins:240, tiers, selectedUpgrade:0, assist:true,
    camera:'chase', paused:false, help:false, log:[], best:{}, sortie:null, message:'', msgT:0, time:0 };
}
export function missionOf(state) { return MISSIONS[state.missionIndex]; }
export function buyUpgrade(state, index = state.selectedUpgrade) {
  const up = UPGRADES[index]; if (!up) return false;
  const tier = state.tiers[up.id];
  if (tier >= 3 || state.coins < up.costs[tier]) return false;
  state.coins -= up.costs[tier]; state.tiers[up.id] = tier + 1;
  state.message = `${up.name} tier ${tier + 1} fitted`; state.msgT = 3;
  return true;
}
export function startSortie(state, seed = 7) {
  const m = missionOf(state), t = state.tiers;
  state.sortie = {
    world: buildWorld(m, seed), z:0, x:-40, alt:260, speed:96, heading:88, vspeed:0,
    throttle:0.62, roll:0, pitch:0, fuel:Math.min(130, m.fuel + t.tank * 14), hull:100 + t.hull * 12,
    hullMax:100 + t.hull * 12, flaps:false, floats:false, phase:'gates', gateScore:0, gatesHit:0,
    dropScore:null, dropDist:null, canister:null, dropped:false, elapsed:0, stall:false,
    gustPhase:seed, landing:null, cause:'', spray:0, warnT:0,
  };
  state.screen = 'fly'; state.paused = false; state.help = false;
  state.message = m.goal; state.msgT = 4;
  return state.sortie;
}
export function finishSortie(state, won, cause = '') {
  const s = state.sortie; s.cause = cause;
  state.screen = won ? 'win' : 'lose';
  const entry = { mission: missionOf(state).name, won, cause, time: Math.round(s.elapsed) };
  state.log.unshift(entry); state.log = state.log.slice(0, 6);
}
