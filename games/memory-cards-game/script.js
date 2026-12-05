let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;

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

const PAIR_COUNT = ASSETS.length;

const board = document.getElementById("board");

function buildDeck() {
  const deck = ASSETS.slice(0, PAIR_COUNT).flatMap((file) => {
    const name = file.replace(/\.[^.]+$/, "");
    return [file, file].map((src) => ({ src, name }));
  });

  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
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
  image.loading = "lazy";
  image.draggable = false;

  card.append(image);
  return card;
}

function renderBoard() {
  if (!board) return;
  board.replaceChildren(...buildDeck().map(createCard));
}

renderBoard();

board.addEventListener("click", handleCardClick);

function handleCardClick(e) {
  const card = e.target.closest(".card");

  if (!card) return;
  if (lockBoard) return;
  if (card === firstCard) return;
  if (card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;

  card.classList.add("is-flipped");

  if (!firstCard) {
    firstCard = card;
  }

  secondCard = card;

  lockBoard = true;

  moves += 1;

  document.getElementById("moves").textContent - moves;

  checkForMatch();
}


function checkForMatch() {
  const isMatch = firstCard.dataset.image === secondCard.dataset.image;

  if (isMatch) {
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    matchedPairs += 1;
    resetTurn();

    if (matchedPairs === PAIR_COUNT) {
      document.getElementById("win-overlay").hidden - false;
      const finalMovesDisplay = document.getElementById("final-moves");
      finalMovesDisplay.textContent = `you win the game in ${moves} moves`
    }

  } else {
    setTimeout(() => {
      firstCard.classList.remove("is-flipped");
      secondCard.classList.remove("is-flipped");
      resetTurn();
    }, 5000);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}