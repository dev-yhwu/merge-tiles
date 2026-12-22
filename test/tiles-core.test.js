"use strict";
const test = require("node:test");
const assert = require("node:assert");
const C = require("../tiles-core.js");

test("slideRow compacts and merges once", () => {
  assert.deepStrictEqual(C.slideRow([2, 0, 2, 4]), { row: [4, 4, 0, 0], gained: 4 });
  // a tile made by a merge does not merge again in the same move
  assert.deepStrictEqual(C.slideRow([2, 2, 4, 0]), { row: [4, 4, 0, 0], gained: 4 });
  assert.deepStrictEqual(C.slideRow([4, 4, 4, 4]), { row: [8, 8, 0, 0], gained: 16 });
  assert.deepStrictEqual(C.slideRow([0, 0, 0, 0]), { row: [0, 0, 0, 0], gained: 0 });
});

test("move works in all four directions without mutating input", () => {
  const board = [
    2, 0, 0, 2,
    0, 0, 0, 0,
    0, 0, 0, 0,
    2, 0, 0, 0,
  ];
  const left = C.move(board, "left");
  assert.strictEqual(left.board[0], 4);
  assert.strictEqual(left.board[12], 2);
  assert.strictEqual(left.gained, 4);
  assert.strictEqual(left.moved, true);
  assert.strictEqual(board[0], 2); // untouched

  const right = C.move(board, "right");
  assert.strictEqual(right.board[3], 4);
  assert.strictEqual(right.board[15], 2);

  const up = C.move(board, "up");
  assert.strictEqual(up.board[0], 4); // column 0: 2 over 2 merges
  assert.strictEqual(up.board[3], 2);

  const down = C.move(board, "down");
  assert.strictEqual(down.board[12], 4);
  assert.strictEqual(down.board[15], 2);
});

test("a move that changes nothing reports moved=false", () => {
  const board = [2, 4, 8, 16, ...new Array(12).fill(0)];
  const res = C.move(board, "left");
  assert.strictEqual(res.moved, false);
  assert.strictEqual(res.gained, 0);
});

test("spawn fills an empty cell with 2 or 4, full board unchanged", () => {
  const seq = [0, 0.95]; // first empty cell, roll >= 0.9 -> 4
  const rng = () => seq.shift();
  const board = C.spawn(C.emptyBoard(), rng);
  assert.strictEqual(board[0], 4);
  assert.strictEqual(C.emptyCells(board).length, 15);

  const full = new Array(16).fill(2);
  assert.deepStrictEqual(C.spawn(full, () => 0), full);
});

test("newGame starts with exactly two tiles", () => {
  let n = 0;
  const rng = () => (n++ * 0.37) % 1;
  const board = C.newGame(rng);
  assert.strictEqual(board.filter((v) => v !== 0).length, 2);
});

test("win and game-over detection", () => {
  assert.strictEqual(C.hasWon([2048, ...new Array(15).fill(0)]), true);
  assert.strictEqual(C.hasWon(C.emptyBoard()), false);

  const dead = [
    2, 4, 2, 4,
    4, 2, 4, 2,
    2, 4, 2, 4,
    4, 2, 4, 2,
  ];
  assert.strictEqual(C.isGameOver(dead), true);
  const alive = dead.slice(); alive[1] = 2; // neighbour match exists
  assert.strictEqual(C.isGameOver(alive), false);
  assert.strictEqual(C.isGameOver(C.emptyBoard()), false);
});
