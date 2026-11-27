# ahcheng91-turkey-run-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/AhCheng91/ahcheng91-turkey-run-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/AhCheng91/ahcheng91-turkey-run-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**FOWL PLAY: a Thanksgiving jailbreak.** A side-scrolling escape game in one canvas:
the turkey runs from the farmer through the farmyard, the orchard and the kitchen,
jumping hay bales and geese, dashing under carving knives, ducking pots and flame
jets, collecting corn and the odd wishbone, with score, distance and lives on the HUD
and a caught or escaped end screen with a restart. Every picture and sound is drawn
or synthesised by the game's own code: no assets, no build step, no network request.

## Run it

```sh
node serve.ts --port 8080 && open http://localhost:8080
```

Then hand it in with `MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
