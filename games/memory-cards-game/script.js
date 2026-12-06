const ASSETS = [
  "cat-cola.jpeg",
  "cat-shy.jpeg",
  "cat-matrix.jpeg",
  "cat-emoji.jpeg",
  "cat-gym.jpeg",
  "cat-mad.jpeg",
  "cat-thumb-up.jpeg",
  "cat-gigacat.jpeg",
  "cat-maxxingcute.jpeg",
  "cat-abuhaseba.jpeg",
];

const ASSET_PATH = "assets/";
const FLIP_BACK_DELAY = 1000;

const DIFFICULTY_PAIRS = {
  easy: 6,
  medium: 8,
  hard: ASSETS.length,
};

const board = document.getElementById("board");
const movesDisplay = document.getElementById("moves");
const bestScoreDisplay = document.getElementById("best-score");
const restartBtn = document.getElementById("restart-btn");
const difficultySelect = document.getElementById("difficulty");
const winOverlay = document.getElementById("win-overlay");
const finalMovesDisplay = document.getElementById("final-moves");
const playAgainBtn = document.getElementById("play-again-btn");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let pairCount = DIFFICULTY_PAIRS.medium;
let flipBackTimer = null;

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function bestScoreKey() {
  return `memory-cards-best-${difficultySelect.value}`;
}

function getBestScore() {
  const value = Number(localStorage.getItem(bestScoreKey()));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function updateBestScoreDisplay() {
  const best = getBestScore();
  bestScoreDisplay.textContent = best ?? "--";
}

function updateMovesDisplay() {
  movesDisplay.textContent = moves;
}


function buildDeck() {
  const chosen = shuffle([...ASSETS]).slice(0, pairCount);
  const deck = chosen.flatMap((file) => {
    const name = file.replace(/\.[^.]+$/, "");
    return [
      { src: file, name },
      { src: file, name },
    ];
  });
  return shuffle(deck);
}

function createCard({ src, name }, index) {
  const card = document.createElement("button");
  card.className = "card";
  card.type = "button";
  card.dataset.image = name;
  card.dataset.index = String(index);
  card.setAttribute("aria-label", "Hidden card");

  const image = document.createElement("img");
  image.className = "card-image";
  image.src = ASSET_PATH + src;
  image.alt = name.replace(/-/g, " ");
  image.draggable = false;

  card.append(image);
  return card;
}

function renderBoard() {
  board.dataset.difficulty = difficultySelect.value;
  board.replaceChildren(...buildDeck().map(createCard));
}

function startGame() {
  clearTimeout(flipBackTimer);
  pairCount = DIFFICULTY_PAIRS[difficultySelect.value] ?? DIFFICULTY_PAIRS.medium;
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;

  winOverlay.hidden = true;
  updateMovesDisplay();
  updateBestScoreDisplay();
  renderBoard();
}

function flipCard(card) {
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", card.querySelector("img").alt);
}

function unflipCard(card) {
  card.classList.remove("is-flipped");
  card.setAttribute("aria-label", "Hidden card");
}

function handleCardClick(e) {
  const card = e.target.closest(".card");

  if (!card || lockBoard) return;
  if (card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;

  flipCard(card);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  lockBoard = true;
  moves += 1;
  updateMovesDisplay();

  checkForMatch();
}

function checkForMatch() {
  const isMatch = firstCard.dataset.image === secondCard.dataset.image;

  if (isMatch) {
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    matchedPairs += 1;
    resetTurn();

    if (matchedPairs === pairCount) {
      handleWin();
    }
  } else {
    flipBackTimer = setTimeout(() => {
      unflipCard(firstCard);
      unflipCard(secondCard);
      resetTurn();
    }, FLIP_BACK_DELAY);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function handleWin() {
  const best = getBestScore();
  if (best === null || moves < best) {
    localStorage.setItem(bestScoreKey(), String(moves));
    updateBestScoreDisplay();
  }

  if (window.CodePlayScores) {
    CodePlayScores.submit("memory", { difficulty: difficultySelect.value, moves });
  }

  finalMovesDisplay.textContent = moves;
  winOverlay.hidden = false;
}

board.addEventListener("click", handleCardClick);
restartBtn.addEventListener("click", startGame);
playAgainBtn.addEventListener("click", startGame);
difficultySelect.addEventListener("change", startGame);

startGame();