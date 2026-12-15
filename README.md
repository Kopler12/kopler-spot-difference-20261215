# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Kopler12/kopler-spot-difference-20261215/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Kopler12/kopler-spot-difference-20261215/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Two lantern-lit pictures hang side by side — and they are *almost* identical.
Somewhere between the original and its twin, small things have quietly
changed: a moon shrinks to a crescent, a rooftop cat vanishes, a sign is
repainted, a sail gains stripes. Your job is to hunt every change down before
the clock runs out.

## How to play

- **Click a difference on either picture** to mark it. A pulsing green ring
  with a check badge locks onto it in both panels, sparkles burst, and a toast
  tells you exactly what changed ("The middle lantern turned teal +125").
- The big counter always shows **"X of Y found / Z remaining"**, with a row of
  progress dots under the stage.
- **Wrong clicks cost 5 seconds** and 50 points, shake the panel and stamp a
  red cross where you clicked. Clicking an already-found difference is free.
- **Combo streaks** pay more: consecutive finds are worth 100, 125, 150, …
- **Hints (💡 button or `H`)** — three per level. A golden dashed ring circles
  one unfound difference for a few seconds, for −75 points.
- Clear a level to bank a **time bonus** (10 points per second left) and earn
  a 1–3 star rating based on speed and accuracy, then move on automatically.
- `P` / `Esc` pauses, `R` restarts the level. If the timer hits zero, you can
  retry the same level with your score restored to where the level began.

## Levels

1. **Night Market** — 7 differences, 2:00. Lantern strings, noodle and
   lantern stalls, a pagoda silhouette, a cat on the roof.
2. **Harbor Dawn** — 10 differences, 2:30. A smiling sun, a striped-sail
   boat, a lighthouse beacon, gulls, crates and a fish-market sign.
3. **Garden Festival** — 12 differences, 3:00. Rainbow, kite, apple tree,
   fountain, picnic blanket, a spotted dog and tulips.

Differences are fair but sneaky: colour swaps, things appearing or vanishing,
repainted signs, a window going dark, a pattern changing. Every scene is
drawn procedurally on canvas from one shared drawing routine — the twin is
the same code with the differences switched on — so the two panels can never
differ anywhere except at the intended spots.

## Tech

Plain HTML/CSS/ES modules, no libraries, no network, no assets: everything
you see is canvas shapes and everything you hear is a tiny WebAudio synth
(chimes that rise in pitch with your combo, a low buzz for mistakes, a
fanfare on level clear). Code is split by job under `game/src/`:
`scenes.js` (the three procedural scenes and their difference metadata),
`render.js` (markers, hint ring, particles), `game.js` (rules and state),
`audio.js` (sound), `main.js` (DOM, clock, input).

Deterministic screenshot states are built in: open
`game/index.html?shot=cover`, `?shot=play`, `?shot=level2` or `?shot=win`
to see a fixed mid-hunt moment of each stage.

Run the entry build with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

which copies `game/` and `screenshots/` to the output folder and writes
`dossier.json` via the vendored make.fun library in `vendor/makefun-game.ts`.
