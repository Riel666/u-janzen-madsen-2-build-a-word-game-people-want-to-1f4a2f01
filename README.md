# Wordlink — Chain Reaction

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Riel666/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Riel666/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)


A 90-second word sprint for make.fun's **best word game** bounty — one small,
complete, original word game that runs in desktop Chrome from its own files,
with no install and no network.

## The twist

Build words from 7 letter tiles. Every new word must **share at least one
letter with the last word** — shared letters score double, and the chain
multiplier grows with every linked word. A word that shares nothing is
rejected: the chain is the game.

## Play

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome (or `node serve.ts`, then http://localhost:8080):

- **Click tiles or type letters** to build a word (each tile once per word)
- **Enter** scores the word, **Backspace** undoes a letter, **N** draws a
  new tile for 3 seconds of the clock (the way out when no word links),
  **R** restarts

The HUD shows the score, the chain length and multiplier, the 90-second
timer, the words already played, and which rack letters link to the last
word (gold outline). When the clock hits zero the results screen shows the
final score, the best chain and the words played.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — round length, letter values, palette
- `game/src/words.js` — the game's own dictionary (a word is valid exactly
  when it is in this list)
- `game/src/world.js` — the round state and the chain rules
- `game/src/render.js` — canvas drawing: tiles, word bar, timer, HUD
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — WebAudio clicks and chimes (no audio files)
- `game/src/shots.js` — staged screenshot scenes (`?shot=start|play|end`)
- `game/src/main.js` — the loop and the screens
- `main.ts` — the make.fun hand-in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json`
- `screenshots/` — three real renders of the game in headless Chromium

## License

MIT — see `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?ref=nrw7bbqr&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
