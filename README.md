# The Clockmaker's Last Hour — an escape room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/farcasteralpha/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/farcasteralpha/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Locked in a clockmaker's workshop at midnight. One room in a single
frame, one door, **three locks**, ten minutes to dawn:

- **Lock 1 · Keypad** — wind the grandfather clock with a crank earned
  from the room (desk drawer → screwdriver → vent → silver key → glass
  cabinet → crank) and it strikes **7:24**; the code is the time.
- **Lock 2 · Brass key** — count the book spines by colour (3 red,
  1 teal, 4 gold), turn the iron safe's combination dial to 3-1-4, and
  take the brass key sleeping inside.
- **Lock 3 · Symbol dials** — the tilted painting hides its clue in
  plain sight: *“night yields to star, star to dawn”* (☾ ★ ☀).

Inventory bar, lock checklist, countdown timer, three contextual hints
(−75 pts each), score, win screen at dawn and a lose screen when the
hour runs out. Mouse (click the room, panels and buttons) and keyboard
(Tab / arrows + Enter, H for hint, Esc to step back, digits on the
keypad). Synthesised WebAudio ticks, chimes and clunks — no assets, no
network.

Static files under `game/`, no build step. Open `game/index.html`
through any static server, or run `node serve.ts`. Screenshots are
staged deterministically with `?shot=room|keypad|safe|win`.

Built for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600).
