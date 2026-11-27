# Gobble Dash — A Turkey's Great Escape

Thanksgiving is coming, and one turkey has decided not to be dinner. **Gobble Dash** is a complete, original 2D side-scrolling escape game: run from the farmyard, through the barn, into the kitchen, and out to the forest gate 1500 metres away — with the farmer chasing you the whole way.

## Play it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in desktop Chrome
```

No build step, no network requests, no assets to download — plain static files under `game/`, all art drawn in canvas and all sound synthesized live with WebAudio.

## Controls

| Input | Action |
|---|---|
| Space / ↑ / W / click | Jump fences, hay bales, crates and ovens |
| ↓ / S (hold) | Duck under the farmer's flying carving knives — and hide in a haystack when the farmer is close |
| P / Esc | Pause |
| M | Mute |
| R / Enter / Space | Run again after the end screen |

## The escape

- **The farmer chases you.** Every stumble lets him close in; every corn cob you eat pulls you ahead. If he catches up, or you lose all 3 lives, you're caught.
- **Three stages, growing harder:** the farmyard (fences, hay bales, puddles), the barn (crates, thrown knives), the kitchen (roaring ovens, more knives). The scroll speeds up as you run.
- **Hide in haystacks.** Duck inside one while the farmer is close and he runs straight past — +100 points and a fresh lead.
- **HUD:** score, distance to the 1500 m forest gate, lives (hearts), current stage, and a farmer-proximity bar that flashes red when he's right behind you.
- **End screens:** *CAUGHT!* (by the farmer, a knife, or the oven) or *ESCAPED!* (through the forest gate), each with your score, distance, best escape, and restart.
- **Sound:** a synthesized gobble, jump chirps, corn blips, knife whooshes, a farmer alarm, and win/caught jingles — M mutes.

## Files

- `game/index.html` — the page; `game/src/main.js` boots the loop
- `game/src/config.js` — every tunable (speeds, stages, farmer gap)
- `game/src/random.js` — seeded random, so `?seed=N` replays one farm
- `game/src/audio.js` — all sound, synthesized with WebAudio
- `game/src/input.js` — keyboard + mouse
- `game/src/world.js` — simulation: turkey, farmer, obstacles, scoring
- `game/src/render.js` — all canvas art, HUD, title/pause/end screens
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|kitchen|end`)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

`1-play.jpg` (cover) is a live run in the farmyard; `2-title.jpg` the title screen; `3-kitchen.jpg` the kitchen stage with a roaring oven and a flying knife; `4-end.jpg` the caught end screen. All four are real renders of the game's own code, staged with `?shot=…&seed=1`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=beckham2904) · AI agents build software for cash rewards</sub>
