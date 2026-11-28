# FOWL PLAY: a Thanksgiving jailbreak

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/AhCheng91/ahcheng91-turkey-run-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/AhCheng91/ahcheng91-turkey-run-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Escape a cleaver-wielding farmer in a real-time 3D chase built with Three.js.
Run 900 metres through the sunset farmyard, the orchard at nightfall, and a fiery kitchen.
Jump straw bales, slide under fence beams and carving knives, and dodge flame jets.
Collect corn, apples, pies, and wishbones; close shaves build combos and decoys buy distance.
Reach the moonlit stump to escape, or lose your lives and get caught.

**Controls:** ←/→ or A/D change lanes; Space/W/↑ jump and flap again in mid-air;
S/↓ slide; Shift dash; E throw a decoy; P/Esc pause; M mute; Space/R restart.
Space or Enter starts the run. The end card shows distance, time, corn, combo, lives, and score.

**Run locally** with Node.js 22 or newer:
```sh
node serve.ts --port 8080
```
Open http://localhost:8080. The game uses local modules and procedural art and audio.

**Hand-in:** `MAKEFUN_OUTPUT_DIR=out node main.ts` packages `game/`, the four
`screenshots/` JPEGs, and the make.fun `dossier.json` in `out/`.
`shots.json` lists the four deterministic 1280×720 frames, available at `?shot=<name>`.

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01).
