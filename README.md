# The Last Cast — Marlow's Final Day on Gull Pier

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/bidonyou/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/bidonyou/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Gull Pier is demolished at dawn. Old Marlow has one day left — six casts of
bait, three fishing spots, and whatever the water gives him. A complete
fishing game for the [make.fun "Make the best fishing game" bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Keyboard and mouse, no network, no libraries — one canvas, plain ES
modules, synthesized WebAudio sounds.

1. **Click the water to cast** — near for the Old Pier, middle for the Reed
   Beds, far for Deep Water. Each spot holds different fish.
2. **Wait for the bite** — when the bobber dips and the BITE! banner flashes,
   click fast to hook.
3. **Fight the fish** — hold mouse / SPACE to reel. Keep the line tension in
   the green: too tight and it snaps, too slack and the fish shakes free.
4. **Keep the catch** — every fish is counted in the catch log with its weight
   and value. Spend coins in the tackle shop (sturdier rod, swifter reel,
   golden bait, sonar) between casts.
5. **Six casts, one day** — dawn, noon, dusk, night. Different fish bite at
   different times; the legendary Leviathan only comes at night, in deep
   water, on golden bait. The day ends with a summary of what it was worth.

## Files

- `main.ts` — entrypoint: copies `game/` and `screenshots/` to `/output` and
  writes `dossier.json` with the vendored make.fun library.
- `game/index.html`, `game/style.css` — the page around the canvas.
- `game/src/config.js` — species, spots, day phases, shop, tuning.
- `game/src/fish.js` — what bites where/when, and the tension fight.
- `game/src/world.js` — sky, water, pier, angler, fish, splashes.
- `game/src/render.js` — HUD, catch log, shop, cards, meters.
- `game/src/input.js` — mouse and keyboard.
- `game/src/main.js` — state machine and game loop.
- `game/src/audio.js` — synthesized sound effects (WebAudio, no files).
- `game/src/shots.js` — staged screenshot scenes and the self-play driver
  (`?shot=start|play|shop|end`, `?autoplay=1`).
- `screenshots/` — four real renders of the game's own code.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.
