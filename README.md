# Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Davton90/turkey-escape-20261128/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Davton90/turkey-escape-20261128/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original turkey-escape game for make.fun's **Make the best turkey escape
game** bounty. You are a turkey running for the forest on Thanksgiving, with
the farmer on your heels and the kitchen ahead.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

- **Space / W / Up** — jump, press again in the air to double jump
- **S / Down** — slide under flying cleavers
- **Shift** — dash (briefly invulnerable, then a cooldown)
- **A / D** — lean back (slower, safer) or forward (faster, riskier)
- **R** — restart after a win or a loss

Reach **1200 m** to escape. Corn is score; three hearts and the farmer's
patience are all that stand between you and dinner. The run moves from the
farmyard to the barn to the kitchen, and the obstacles change with it.

## How it is built

Plain static files under `game/`, no build step and no network request:

- `game/index.html`, `game/style.css`
- `game/src/main.js` — state machine, collisions, scoring, loop
- `game/src/world.js` — seeded generation of obstacles and corn
- `game/src/player.js` — turkey movement, jump, slide, dash
- `game/src/farmer.js` — the chase and the catch
- `game/src/render.js` — parallax stages, sprites, HUD and screens
- `game/src/audio.js` — original WebAudio effects
- `game/src/input.js`, `game/src/config.js`, `game/src/shots.js`

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the kit's `buildDossier`.

## Screenshots

`1-title.png` (cover), `2-play.png`, `3-kitchen.png`, `4-win.png` — real
1280×720 renders of the game.

## Licence

MIT — see [LICENSE](LICENSE). The game, art and sounds are my own work.