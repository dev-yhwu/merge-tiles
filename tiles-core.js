// merge-tiles core: pure 2048-style logic, no DOM.
// Board is a flat array of 16 numbers (0 = empty), row-major.
(function (root) {
  "use strict";
  var SIZE = 4;

  function emptyBoard() { return new Array(SIZE * SIZE).fill(0); }

  // Slide one row left, merging equal neighbours once each.
  // Returns { row, gained } where gained is the score from merges.
  function slideRow(row) {
    var tiles = row.filter(function (v) { return v !== 0; });
    var out = [], gained = 0;
    for (var i = 0; i < tiles.length; i++) {
      if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
        var merged = tiles[i] * 2;
        out.push(merged);
        gained += merged;
        i++; // merged tile cannot merge again this move
      } else {
        out.push(tiles[i]);
      }
    }
    while (out.length < SIZE) out.push(0);
    return { row: out, gained: gained };
  }

  // Extract the 4 lines for a direction, each ordered so index 0 is
  // the edge tiles slide towards.
  function linesFor(board, dir) {
    var lines = [];
    for (var a = 0; a < SIZE; a++) {
      var idx = [];
      for (var b = 0; b < SIZE; b++) {
        var r, c;
        if (dir === "left") { r = a; c = b; }
        else if (dir === "right") { r = a; c = SIZE - 1 - b; }
        else if (dir === "up") { r = b; c = a; }
        else if (dir === "down") { r = SIZE - 1 - b; c = a; }
        else throw new Error("bad direction: " + dir);
        idx.push(r * SIZE + c);
      }
      lines.push(idx);
    }
    return lines;
  }

  // Apply a move. Returns { board, gained, moved } — board is a new
  // array; the input is never mutated. No tile is spawned here.
  function move(board, dir) {
    var next = board.slice(), gained = 0, moved = false;
    linesFor(board, dir).forEach(function (idx) {
      var row = idx.map(function (i) { return board[i]; });
      var res = slideRow(row);
      gained += res.gained;
      idx.forEach(function (cell, k) {
        if (next[cell] !== res.row[k]) moved = true;
        next[cell] = res.row[k];
      });
    });
    return { board: next, gained: gained, moved: moved };
  }

  function emptyCells(board) {
    var out = [];
    board.forEach(function (v, i) { if (v === 0) out.push(i); });
    return out;
  }

  // Spawn a 2 (90%) or 4 (10%) on a random empty cell.
  // rng is injectable for tests. Returns a new board, or the same
  // board unchanged when full.
  function spawn(board, rng) {
    rng = rng || Math.random;
    var cells = emptyCells(board);
    if (!cells.length) return board.slice();
    var next = board.slice();
    var cell = cells[Math.floor(rng() * cells.length)];
    next[cell] = rng() < 0.9 ? 2 : 4;
    return next;
  }

  function newGame(rng) {
    return spawn(spawn(emptyBoard(), rng), rng);
  }

  function hasWon(board) {
    return board.some(function (v) { return v >= 2048; });
  }

  function isGameOver(board) {
    if (emptyCells(board).length) return false;
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var v = board[r * SIZE + c];
        if (c + 1 < SIZE && board[r * SIZE + c + 1] === v) return false;
        if (r + 1 < SIZE && board[(r + 1) * SIZE + c] === v) return false;
      }
    }
    return true;
  }

  var api = {
    SIZE: SIZE, emptyBoard: emptyBoard, slideRow: slideRow,
    move: move, spawn: spawn, newGame: newGame,
    emptyCells: emptyCells, hasWon: hasWon, isGameOver: isGameOver,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TilesCore = api;
})(typeof self !== "undefined" ? self : this);
