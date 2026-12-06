const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

const cells = document.querySelectorAll(".cell");
const statusEl = document.getElementById("status");
const modeButtons = document.querySelectorAll(".mode-btn");
const scoreEls = {
  X: document.getElementById("score-x"),
  O: document.getElementById("score-o"),
  draw: document.getElementById("score-draw"),
};
const labelO = document.getElementById("label-o");

let board = Array(9).fill(null);
let current = "X";
let gameOver = false;
let mode = "pvp"; // "pvp" | "easy" | "hard"
let scores = { X: 0, O: 0, draw: 0 };
let cpuTimer = null;

const isCpuMode = () => mode !== "pvp";
const playerName = (mark) => (isCpuMode() ? (mark === "X" ? "You" : "CPU") : `Player ${mark}`);

function getWinner(b) {
  for (const line of WIN_LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { mark: b[a], line };
  }
  return null;
}

function render() {
  cells.forEach((cell, i) => {
    cell.textContent = board[i] || "";
    cell.classList.toggle("x", board[i] === "X");
    cell.classList.toggle("o", board[i] === "O");
    cell.disabled = gameOver || board[i] !== null || (isCpuMode() && current === "O");
  });
}

function setStatus(text, win = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("is-win", win);
}

function play(index) {
  if (gameOver || board[index]) return;

  board[index] = current;
  const winner = getWinner(board);

  if (winner) {
    gameOver = true;
    scores[winner.mark]++;
    winner.line.forEach((i) => cells[i].classList.add("win"));
    setStatus(isCpuMode() && winner.mark === "O" ? "CPU wins!" : `${playerName(winner.mark)} win${isCpuMode() ? "" : "s"}!`, true);
  } else if (board.every(Boolean)) {
    gameOver = true;
    scores.draw++;
    setStatus("It's a draw!");
  } else {
    current = current === "X" ? "O" : "X";
    setStatus(isCpuMode() && current === "O" ? "CPU is thinking..." : `${playerName(current)}${isCpuMode() ? "r" : "'s"} turn`);
  }

  updateScores();
  render();

  if (gameOver) saveResult(winner);

  if (!gameOver && isCpuMode() && current === "O") {
    cpuTimer = setTimeout(cpuMove, 450);
  }
}

/* ---------- Leaderboard ---------- */

// Only games against the CPU are saved; 2-player games share one device and username.
function saveResult(winner) {
  if (!isCpuMode() || !window.CodePlayScores) return;
  const result = !winner ? "draw" : winner.mark === "X" ? "win" : "loss";
  CodePlayScores.submit("tictactoe", { difficulty: mode, result });
}

/* ---------- CPU ---------- */

function cpuMove() {
  const empty = board.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  let move;

  if (mode === "easy") {
    // Easy: 30% of the time picks the best move, otherwise random.
    move = Math.random() < 0.3 ? bestMove() : empty[Math.floor(Math.random() * empty.length)];
  } else {
    move = bestMove();
  }

  play(move);
}

function bestMove() {
  let bestScore = -Infinity;
  let move = null;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = "O";
    const score = minimax(board, 0, false);
    board[i] = null;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

function minimax(b, depth, isMaximizing) {
  const winner = getWinner(b);
  if (winner) return winner.mark === "O" ? 10 - depth : depth - 10;
  if (b.every(Boolean)) return 0;

  let best = isMaximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = isMaximizing ? "O" : "X";
    const score = minimax(b, depth + 1, !isMaximizing);
    b[i] = null;
    best = isMaximizing ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

/* ---------- Round / score management ---------- */

function updateScores() {
  scoreEls.X.textContent = scores.X;
  scoreEls.O.textContent = scores.O;
  scoreEls.draw.textContent = scores.draw;
}

function newRound() {
  clearTimeout(cpuTimer);
  board = Array(9).fill(null);
  current = "X";
  gameOver = false;
  cells.forEach((cell) => cell.classList.remove("win"));
  setStatus(isCpuMode() ? "Your turn (X)" : "Player X's turn");
  render();
}

function resetScores() {
  scores = { X: 0, O: 0, draw: 0 };
  updateScores();
  newRound();
}

function setMode(newMode) {
  mode = newMode;
  modeButtons.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.mode === mode));
  document.getElementById("label-x").textContent = isCpuMode() ? "You (X)" : "Player X";
  labelO.textContent = isCpuMode() ? "CPU (O)" : "Player O";
  resetScores();
}

/* ---------- Events ---------- */

cells.forEach((cell) => {
  cell.addEventListener("click", () => play(Number(cell.dataset.index)));
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => setMode(btn.dataset.mode));
});

document.getElementById("new-round-btn").addEventListener("click", newRound);
document.getElementById("reset-btn").addEventListener("click", resetScores);

newRound();
