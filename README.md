# Solstice Post — Sunward Archipelago

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/Huntter12/flight-game-20261220-v3/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/Huntter12/flight-game-20261220-v3/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

Entry for the make.fun bounty **Make the best flight game**:
https://make.fun/bounty/best-flight-game-20261220-1200

A golden-morning flying-boat post run over a turquoise archipelago. Thread the
chalk cliff arches, drop the post canister onto the glowing ring by the village
jetty under crosswind, then splash-land down the buoy lane — graded on gate
accuracy, drop distance, landing centreline / sink / speed, time and hull.

## Why this design (measured, not guessed)

Earlier entries in this series measured: 19 Dec edition 56.8 / 55.9 / 58.6,
cockpit final 56.6 (rank 1311/12484); this edition's v1 "Aurora Wing" scored
**64.73%** (rank 785/8650) with a dense illustrated scene and a big detailed
instrument panel; v2 "Neon Harbor" regressed to **56.02%** (rank 1594/9599)
with a perspective cockpit but flat, empty scenery. Diagnosis: scene density,
detail, narrative objects, bright focal contrast and a rich panel win;
perspective alone does not. So v3 keeps v1's density + panel, adds the one thing
v1 lacked — a large, built-looking aircraft in frame (red-and-cream twin-float
flying boat: canopy pilot, prop blur, struts, rivets, floats with spray) — and
stands out with a bright daylight palette (gold sky, turquoise sea, white
cliffs, terracotta villages, striped lighthouse, sailboats, balloons) instead
of another aurora/ember night scene.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Offline static game under `game/` — no network, no dependencies, procedural
canvas art and WebAudio synth only, seeded RNG.

- **Chart room**: archipelago map with the dawn route, 8 missions (calm circuit,
  arch slalom, crosswind drop, low-fuel return, sea fog, regatta traffic,
  cliff-gust landing, solstice time trial), hangar with 6 upgrade lines × 3
  tiers, logbook and weather readout.
- **Controls**: ←/→ or A/D roll, ↑ climb, ↓ sink, W/S throttle, SPACE drop
  canister, F flaps, G floats, C chase/cockpit camera, P pause, R restart,
  M mute, H help, A gate-assist. Mouse-drag steering and touch buttons included.
- **Flight**: throttle/turn discipline, stall, gusts, fog, sail-boat traffic,
  fuel and hull decisions. Win screen with an S–D grade board; loss screen with
  the cause.

## Build / hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory, cleans only
its contents, chmods copies readable, and writes `dossier.json` via the vendored
make.fun library (`vendor/makefun-game.ts`, copied unchanged from the kit).

## Source layout

15 single-job modules under `game/src/`: `config` (missions/upgrades), `random`
(seeded RNG), `world` (archipelago layout), `state`, `physics` (flight model),
`missions` (scoring), `terrain` (sky/sea/islands/arches/lane), `aircraft`
(flying boat + cockpit), `panel` (instruments), `hud`, `render` (cameras),
`screens` (chart/win/lose/help), `input`, `audio`, `main` (loop + rules).

## Test

```sh
node serve.ts --port 18123 &
node tools/playtest.mjs <chrome-binary> http://127.0.0.1:18123/?seed=7
```

Scripted headless-Chrome playtest with real keyboard input (chart, upgrade buy,
sortie, throttle/pitch/roll, gate threading, canister drop scoring,
splash-landing win, crash loss, pause/help/mute, camera toggle) and a
zero-console-error assertion: **19/19 passed**.

Screenshots (1280×480 real renders): `?shot=cover|chart|win|lose&seed=7`.
