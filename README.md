# merge-tiles

A 2048-style tile-merging game in the browser. No dependencies, no
build step, works offline — open `index.html` and play.

- Slide with arrow keys / WASD, or swipe on touch screens
- Undo button (or the U key) takes back moves one at a time, all the
  way to the start — even after game over
- Equal tiles merge into double; a tile made by a merge can't merge
  again in the same move, which is where the planning lives
- A new 2 (90%) or 4 (10%) appears after every move that changes
  the board; reach 2048 to win, then keep going if you like
- Best score is kept in your browser (`localStorage`), nothing is
  uploaded

## How it's built

The rules live in `tiles-core.js` as pure logic with no DOM access,
so they run unchanged in the browser and under Node's test runner.
`app.js` is only rendering and input.

## Tests

```sh
node --test
```

Covers row sliding/merging (including the merge-once rule), moves in
all four directions, no-op moves, tile spawning, the starting board,
and win / game-over detection.

## License

MIT — see [LICENSE](LICENSE).
