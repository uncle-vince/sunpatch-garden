[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/uncle-vince/sunpatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/uncle-vince/sunpatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpatch Garden

An original gardening game for the make.fun best-gardening-game bounty.
Tend twelve soil beds across a 28-day season: plant tomato, carrot and
pumpkin seeds, water them through five growth stages with the watering can,
and harvest mature crops into your basket. Gather 12 crops before the season
ends to win.

## Play

Open `game/index.html` through any static file server (or run
`node serve.ts` and visit http://localhost:8080). The game is plain static
files with no build step and makes no network requests.

- Click a bed, or move with the arrow keys and press Enter
- `1` hand tool (plant / harvest), `2` watering can (water)
- `Z` / `X` / `C` choose tomato / carrot / pumpkin seeds
- `B` buy a seed of the selected crop, `N` next day, `R` restart

The screen always shows the beds with crops at several growth stages, the
tool in hand (watering can included), the seed pouch and harvest basket
inventories, and the season calendar with the current day marked.

## Hand in

`node main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored kit library. The screenshots are real
renders of this game's own code, taken in a browser from its `?shot=` scenes
(see `game/src/shots.js` and `shots.json`).

## License

MIT - see LICENSE.
