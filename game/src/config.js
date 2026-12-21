// Mission table, hangar upgrades and shared flight constants.
export const VIEW = { w: 1280, h: 480, horizon: 218, panelY: 348 };
export const MISSIONS = [
  { id:1, name:'Calm Dawn Circuit', goal:'Thread 3 arches, drop, splash-land', gates:3, wind:2, gust:0, fog:0, boats:2, fuel:100, par:95, note:'Glass sea, kind light' },
  { id:2, name:'Arch Slalom', goal:'Thread 6 tight cliff arches', gates:6, wind:4, gust:2, fog:0, boats:3, fuel:95, par:115, note:'Chalk gates, narrow hearts' },
  { id:3, name:'Crosswind Canister', goal:'Bullseye drop in a 14 kt crosswind', gates:3, wind:14, gust:5, fog:0, boats:3, fuel:90, par:100, note:'Aim upwind of the ring' },
  { id:4, name:'Low-Fuel Return', goal:'Bring her home on fumes', gates:4, wind:5, gust:2, fog:0, boats:2, fuel:42, par:90, note:'Throttle discipline pays' },
  { id:5, name:'Sea-Fog Post', goal:'Find the lane through morning fog', gates:4, wind:6, gust:3, fog:0.72, boats:4, fuel:90, par:120, note:'Trust the lit panel' },
  { id:6, name:'Regatta Traffic', goal:'Dodge the sail fleet, keep the lane', gates:4, wind:7, gust:3, fog:0, boats:11, fuel:92, par:110, note:'White sails everywhere' },
  { id:7, name:'Cliff-Gust Landing', goal:'Grease the lane in rotor gusts', gates:3, wind:11, gust:11, fog:0.15, boats:3, fuel:88, par:105, note:'Flaps down, floats down' },
  { id:8, name:'Solstice Time Trial', goal:'Every arch, fast drop, fast landing', gates:7, wind:8, gust:6, fog:0.1, boats:6, fuel:85, par:78, note:'Race the longest day' },
];
export const UPGRADES = [
  { id:'engine', name:'Sunward Engine', desc:'+top speed, +climb', costs:[80,160,280] },
  { id:'wing', name:'Long Wing', desc:'lower stall, kinder sink', costs:[70,150,260] },
  { id:'tank', name:'Brass Tank', desc:'+fuel every sortie', costs:[60,130,230] },
  { id:'hull', name:'Teak Hull', desc:'+hull, softer arrivals', costs:[70,150,270] },
  { id:'floats', name:'Step Floats', desc:'wider landing grade', costs:[65,140,240] },
  { id:'gyro', name:'Gyro Compass', desc:'steadier in gusts', costs:[75,155,265] },
];
export const GRADE_BANDS = [[92,'S'],[82,'A'],[70,'B'],[56,'C'],[0,'D']];
