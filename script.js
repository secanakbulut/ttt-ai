// ttt-ai
// human is X, ai is O. X moves first.

const HUMAN = "X";
const AI = "O";

const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

let board = Array(9).fill("");
let turn = HUMAN;
let over = false;
let tally = loadTally();

const cells = document.querySelectorAll(".cell");
const statusEl = document.getElementById("status");
const diffEl = document.getElementById("diff");
const resetBtn = document.getElementById("resetBtn");
const clearBtn = document.getElementById("clearBtn");

cells.forEach(c => c.addEventListener("click", onCellClick));
resetBtn.addEventListener("click", newRound);
clearBtn.addEventListener("click", clearTally);

renderTally();
renderBoard();

function onCellClick(e) {
  if (over || turn !== HUMAN) return;
  const i = +e.currentTarget.dataset.i;
  if (board[i] !== "") return;
  board[i] = HUMAN;
  renderBoard();
  if (checkEnd()) return;
  turn = AI;
  statusEl.textContent = "thinking...";
  statusEl.classList.add("thinking");
  // tiny delay so it feels like the ai is doing something
  const wait = diffEl.value === "hard" ? 350 : 220;
  setTimeout(aiMove, wait);
}

function aiMove() {
  const diff = diffEl.value;
  let move;
  if (diff === "easy") move = randomMove();
  else if (diff === "medium") move = mediumMove();
  else move = bestMove();

  if (move != null) {
    board[move] = AI;
  }
  renderBoard();
  statusEl.classList.remove("thinking");
  if (checkEnd()) return;
  turn = HUMAN;
  statusEl.textContent = "your move";
}

function randomMove() {
  const open = board.map((v,i) => v === "" ? i : -1).filter(i => i >= 0);
  if (!open.length) return null;
  return open[Math.floor(Math.random() * open.length)];
}

// medium: take a win if there is one, block a human win, else random
function mediumMove() {
  for (const i of openCells()) {
    const b = board.slice();
    b[i] = AI;
    if (winnerOf(b) === AI) return i;
  }
  for (const i of openCells()) {
    const b = board.slice();
    b[i] = HUMAN;
    if (winnerOf(b) === HUMAN) return i;
  }
  return randomMove();
}

// minimax. score = +10 - depth for AI win, -10 + depth for human win, 0 for draw.
// shallower wins are preferred for the maximizing side, slower losses for the minimizing side.
function bestMove() {
  let bestScore = -Infinity;
  let move = null;
  for (const i of openCells()) {
    const b = board.slice();
    b[i] = AI;
    const score = minimax(b, 0, false);
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

function minimax(b, depth, isMax) {
  const w = winnerOf(b);
  if (w === AI) return 10 - depth;
  if (w === HUMAN) return -10 + depth;
  if (b.every(v => v !== "")) return 0;

  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (b[i] === "") {
        b[i] = AI;
        best = Math.max(best, minimax(b, depth + 1, false));
        b[i] = "";
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (b[i] === "") {
        b[i] = HUMAN;
        best = Math.min(best, minimax(b, depth + 1, true));
        b[i] = "";
      }
    }
    return best;
  }
}

function openCells() {
  const out = [];
  for (let i = 0; i < 9; i++) if (board[i] === "") out.push(i);
  return out;
}

function winnerOf(b) {
  for (const [a,b1,c] of LINES) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  return null;
}

function winningLine(b) {
  for (const line of LINES) {
    const [a,b1,c] = line;
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return line;
  }
  return null;
}

function checkEnd() {
  const w = winnerOf(board);
  if (w) {
    over = true;
    const line = winningLine(board);
    if (line) line.forEach(i => cells[i].classList.add("win"));
    if (w === HUMAN) {
      statusEl.textContent = "you win";
      tally.wins++;
    } else {
      statusEl.textContent = "ai wins";
      tally.losses++;
    }
    saveTally();
    renderTally();
    return true;
  }
  if (board.every(v => v !== "")) {
    over = true;
    statusEl.textContent = "draw";
    tally.draws++;
    saveTally();
    renderTally();
    return true;
  }
  return false;
}

function renderBoard() {
  for (let i = 0; i < 9; i++) {
    const c = cells[i];
    c.textContent = board[i];
    c.classList.remove("x","o","win");
    if (board[i] === "X") c.classList.add("x");
    else if (board[i] === "O") c.classList.add("o");
    c.disabled = board[i] !== "" || over || turn !== HUMAN;
  }
}

function newRound() {
  board = Array(9).fill("");
  turn = HUMAN;
  over = false;
  statusEl.textContent = "your move";
  statusEl.classList.remove("thinking");
  renderBoard();
}

function renderTally() {
  document.getElementById("wins").textContent = tally.wins;
  document.getElementById("losses").textContent = tally.losses;
  document.getElementById("draws").textContent = tally.draws;
}

function loadTally() {
  try {
    const raw = localStorage.getItem("ttt-ai-tally");
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { wins: 0, losses: 0, draws: 0 };
}

function saveTally() {
  try {
    localStorage.setItem("ttt-ai-tally", JSON.stringify(tally));
  } catch (e) {}
}

function clearTally() {
  tally = { wins: 0, losses: 0, draws: 0 };
  saveTally();
  renderTally();
}
