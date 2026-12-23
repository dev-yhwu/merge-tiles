"use strict";
(function () {
  var C = window.TilesCore;
  var boardEl = document.getElementById("board");
  var scoreEl = document.getElementById("score");
  var bestEl = document.getElementById("best");
  var statusEl = document.getElementById("status");
  var board, score, over, won, history;

  var best = Number(localStorage.getItem("merge-tiles-best") || 0);
  bestEl.textContent = best;

  function render() {
    boardEl.innerHTML = "";
    board.forEach(function (v) {
      var cell = document.createElement("div");
      cell.className = "cell" + (v ? " v" + (v > 2048 ? "super" : v) : "") +
        (v >= 1024 ? " small" : "");
      cell.textContent = v || "";
      boardEl.appendChild(cell);
    });
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem("merge-tiles-best", String(best));
    }
  }

  function start() {
    board = C.newGame();
    score = 0; over = false; won = false; history = [];
    statusEl.textContent = "";
    render();
  }

  function play(dir) {
    if (over) return;
    var res = C.move(board, dir);
    if (!res.moved) return;
    history.push({ board: board.slice(), score: score, won: won });
    board = C.spawn(res.board);
    score += res.gained;
    if (!won && C.hasWon(board)) {
      won = true;
      statusEl.textContent = "2048 reached. Keep going, or start a new game.";
    }
    if (C.isGameOver(board)) {
      over = true;
      statusEl.textContent = "No moves left — game over at " + score + ".";
    }
    render();
  }

  function undo() {
    var prev = history.pop();
    if (!prev) return;
    board = prev.board; score = prev.score; won = prev.won;
    over = false;
    statusEl.textContent = "";
    render();
  }

  var keys = {
    ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
    a: "left", d: "right", w: "up", s: "down",
    A: "left", D: "right", W: "up", S: "down",
  };
  document.addEventListener("keydown", function (e) {
    if (e.key === "u" || e.key === "U") { undo(); return; }
    var dir = keys[e.key];
    if (!dir) return;
    e.preventDefault();
    play(dir);
  });

  var touchX = null, touchY = null;
  boardEl.addEventListener("touchstart", function (e) {
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
  }, { passive: true });
  boardEl.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    touchX = touchY = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left")
                                     : (dy > 0 ? "down" : "up"));
  }, { passive: true });

  document.getElementById("new").addEventListener("click", start);
  document.getElementById("undo").addEventListener("click", undo);
  start();
})();
