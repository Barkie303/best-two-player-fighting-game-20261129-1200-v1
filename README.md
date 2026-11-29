# Rooftop Rumble — Ember vs Rime

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Barkie303/best-two-player-fighting-game-20261129-1200-v1/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Barkie303/best-two-player-fighting-game-20261129-1200-v1/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for the make.fun bounty "Make the best two-player fighting game". Two fighters on one rooftop at dusk: **Ember**, the Spark Brawler, against **Rime**, the Frost Duelist. Best of 3 rounds, 60 seconds a round, first to 2 round wins takes the match.

## How it plays

- **P1 Ember:** A/D move, W jump, S block, F punch, G kick
- **P2 Rime:** Arrow keys move, Up jump, Down block, K punch, L kick
- Enter starts the fight, R rematches, M mutes the sound. Mouse: click FIGHT / REMATCH.
- Punches are fast with short reach; kicks are slower, longer, and hit harder. Blocking stops almost all damage (1 chip). Hits freeze the action for a beat, spark, and knock the loser back. A round ends on K.O. or the timer — higher health takes a timed round.

## Run it

```sh
node --version  # 22.18 or later
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Static files only — `game/index.html` opens in desktop Chrome and plays with no network request. All art is drawn in code, all sounds are WebAudio synth. No libraries, no copied characters.

## Files

- `game/index.html` — the page
- `game/src/config.js` — every number the fight runs on
- `game/src/input.js` — keyboard + mouse state
- `game/src/audio.js` — synth sound effects
- `game/src/fighter.js` — one fighter's state machine and physics
- `game/src/game.js` — the match: phases, rounds, hits, particles
- `game/src/render.js` — stage, fighters, HUD, banners, title screen
- `game/src/main.js` — bootstrap and the `?shot=` screenshot presets
- `main.ts` — hands game/ and screenshots/ in with a dossier

---

<sub>Entered on [make.fun](https://make.fun/?ref=1qzhe0a6&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
