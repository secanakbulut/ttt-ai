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

const cells = document.querySelectorAll(".cell");
const statusEl = document.getElementById("status");
const diffEl = document.getElementById("diff");
const resetBtn = document.getElementById("resetBtn");

cells.forEach(c => c.addEventListener("click", onCellClick));
resetBtn.addEventListener("click", newRound);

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
  setTimeout(aiMove, 220);
}

function aiMove() {
  const diff = diffEl.value;
  let move;
  if (diff === "easy") move = randomMove();
  else move = mediumMove();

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

function checkEnd() {
  const w = winnerOf(board);
  if (w) {
    over = true;
    statusEl.textContent = w === HUMAN ? "you win" : "ai wins";
    return true;
  }
  if (board.every(v => v !== "")) {
    over = true;
    statusEl.textContent = "draw";
    return true;
  }
  return false;
}

function renderBoard() {
  for (let i = 0; i < 9; i++) {
    const c = cells[i];
    c.textContent = board[i];
    c.classList.remove("x","o");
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
