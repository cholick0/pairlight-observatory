# ✦ Pairlight Observatory — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cholick0/pairlight-observatory/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cholick0/pairlight-observatory/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two paintings of the same place hang side by side in the observatory — but the
twin has been quietly retouched. A sail changed colour, a cat slipped away, a
clock jumped. Find every difference before the lamplighter calls it a night.

Built for the [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
"best spot the difference game" bounty.

## How to play

Open `game/index.html` in any browser (it works offline, straight from disk).
Click **Start searching**, then click either picture wherever the two disagree.
A correct mark rings the difference in gold on **both** panels and ticks the
big "still hidden" counter down. A wrong click shakes the panel, costs
50 points and 5 seconds, and breaks your streak.

## The five scenes

1. **Harbor Dawn** — sailboats, a lighthouse, gulls and fish crates (8 differences)
2. **Market Lane** — awnings, spice sacks, lanterns and a market cat (9)
3. **Observatory Garden** — dome, telescope, moonflowers and an owl (8)
4. **Night Train Platform** — steam, carriages, signals and suitcases (9)
5. **Festival Rooftops** — kites, bunting, paper lanterns and rooftop cats (9)

Every scene is painted procedurally on canvas by one painter function that
draws both panels, so the twins match exactly except at the listed
differences: colour changes, missing or extra objects, moved objects, changed
numbers, words and patterns.

## Features

- Twin panels with gold found-markers on both sides and a big remaining counter
- Score with streak multiplier, +5s bonus per find, wrong-click penalties
- Limited hints (pulsing observatory lens) at a score cost
- Countdown timer, pause, restart, mute, level select with stars and unlocks
- Generated WebAudio chimes — no audio files
- Full keyboard play: a magnifier crosshair marks differences without a mouse
- Deterministic `?shot=1..4` scenes for screenshots

## Controls

| Input | Action |
|---|---|
| Click / tap | Mark a difference on either panel |
| Arrow keys / WASD | Move the magnifier (Shift = faster) |
| Tab | Switch magnifier between panels |
| Enter / Space | Mark at the magnifier |
| H | Hint |
| P / Esc | Pause |
| R | Restart level |
| M | Mute |

## Tech

Plain HTML + ES modules + canvas 2D. No libraries, no fonts, no network
requests. `main.ts` (Node 22) copies `game/` and `screenshots/` to the output
directory and writes the make.fun `dossier.json` via the vendored library in
`vendor/`.
