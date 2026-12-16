# Second Glance

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/shieui/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/shieui/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference tour through five hand-drawn-in-code scenes: a night
market, a harbor at dawn, a forest camp, a tram street and a lantern garden.
Each picture has a lying twin — 8 to 12 differences hide in the copy, from a
vanished pickle jar to a tram that changed its route number, an owl that
closed its eyes and a koi that turned white.

Click a difference on either picture to mark it with a ring and a chime that
climbs with your combo streak. A wrong click shakes the panel and costs
5 seconds. The countdown bar turns red as time runs short, hints (three per
scene, with a cooldown) ring the neighbourhood of one hidden difference, and
clearing a scene earns up to three stars for accuracy, speed and unspent
hints. Keyboard play is supported: arrow keys aim a crosshair, Enter marks,
Tab swaps panels, H hints, P pauses, R restarts.

## Run it

The game is static files with no build step and no network requests. Serve
the `game/` folder with any static HTTP server and open `index.html`:

```sh
python3 -m http.server --directory game 8000
# then visit http://localhost:8000/
```

All art is drawn with canvas vector shapes and all sound is synthesized with
WebAudio — there are no image or audio assets. Scene definitions and their
difference lists live in `game/src/scenes.js`; rendering, input, audio and
hit-testing each have their own module under `game/src/`.

`node main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` using the
vendored make.fun dossier builder in `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
