const symbols = ["🐶", "🐱", "🦊", "🐸", "🐼", "🦁", "🐵", "🐙", "🐰", "🐨", "🐯", "🐧"];
const difficultySettings = {
  easy: { pairs: 6, columns: 3, seconds: 90 },
  medium: { pairs: 8, columns: 4, seconds: 70 },
  hard: { pairs: 12, columns: 4, seconds: 50 }
};
const board = document.getElementById("board");
const movesText = document.getElementById("moves");
const scoreText = document.getElementById("score");
const timeText = document.getElementById("time");
const message = document.getElementById("message");
const difficultySelect = document.getElementById("difficulty");
const menuScreen = document.getElementById("menu-screen");
const gameScreen = document.getElementById("game-screen");
const resultScreen = document.getElementById("result-screen");
const resultKicker = document.getElementById("result-kicker");
const resultTitle = document.getElementById("result-title");
const resultDetails = document.getElementById("result-details");

let firstCard = null;
let lockBoard = false;
let moves = 0;
let score = 0;
let matches = 0;
let timeRemaining = 0;
let timerInterval = null;
let mismatchTimeout = null;
let resultTimeout = null;
let gameOver = false;

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes + ":" + String(remainingSeconds).padStart(2, "0");
}

function stopTimers() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (mismatchTimeout !== null) {
    clearTimeout(mismatchTimeout);
    mismatchTimeout = null;
  }
  if (resultTimeout !== null) {
    clearTimeout(resultTimeout);
    resultTimeout = null;
  }
}

function endGame(won) {
  stopTimers();
  gameOver = true;
  board.querySelectorAll(".card").forEach((card) => {
    if (!won) {
      card.classList.add("flipped");
    }
    card.disabled = true;
  });
  resultKicker.textContent = won ? "All pairs matched" : "Time ran out";
  resultTitle.textContent = won ? "You Win!" : "Game Over";
  resultDetails.textContent = won
    ? "You won in " + moves + " moves with a score of " + score + "!"
    : "You scored " + score + " points and found " + matches + " of "
      + difficultySettings[difficultySelect.value].pairs + " pairs.";
  const showResultScreen = () => {
    gameScreen.hidden = true;
    resultScreen.hidden = false;
    resultTimeout = null;
  };

  if (won) {
    showResultScreen();
  } else {
    resultTimeout = setTimeout(showResultScreen, 2000);
  }
}

function startGame() {
  const difficulty = difficultySettings[difficultySelect.value];
  stopTimers();
  board.innerHTML = "";
  board.style.setProperty("--columns", difficulty.columns);
  message.textContent = "";
  firstCard = null;
  lockBoard = false;
  moves = 0;
  score = 0;
  matches = 0;
  gameOver = false;
  timeRemaining = difficulty.seconds;
  movesText.textContent = moves;
  scoreText.textContent = score;
  timeText.textContent = formatTime(timeRemaining);

  const gameSymbols = symbols.slice(0, difficulty.pairs);
  shuffle([...gameSymbols, ...gameSymbols]).forEach((symbol) => {
    const card = document.createElement("button");
    card.className = "card";
    card.dataset.symbol = symbol;
    card.innerHTML = '<span class="face">' + symbol + "</span>";
    card.addEventListener("click", () => flipCard(card));
    board.appendChild(card);
  });

  timerInterval = setInterval(() => {
    timeRemaining--;
    timeText.textContent = formatTime(timeRemaining);
    if (timeRemaining <= 0) {
      timeRemaining = 0;
      timeText.textContent = formatTime(timeRemaining);
      endGame(false);
    }
  }, 1000);
}

function flipCard(card) {
  if (gameOver || lockBoard) return;
  if (card === firstCard) return;
  if (card.classList.contains("matched")) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  moves++;
  movesText.textContent = moves;

  if (firstCard.dataset.symbol === card.dataset.symbol) {
    firstCard.classList.add("flash-correct");
    card.classList.add("flash-correct");
    firstCard.classList.add("matched");
    card.classList.add("matched");
    matches++;
    score += 125;
    scoreText.textContent = score;
    firstCard = null;
    if (matches === difficultySettings[difficultySelect.value].pairs) {
      endGame(true);
    }
  } else {
    firstCard.classList.add("flash-wrong");
    card.classList.add("flash-wrong");
    lockBoard = true;
    score = Math.max(0, score - 5);
    scoreText.textContent = score;
    mismatchTimeout = setTimeout(() => {
      firstCard.classList.remove("flipped");
      card.classList.remove("flipped");
      firstCard.classList.remove("flash-wrong");
      card.classList.remove("flash-wrong");
      firstCard = null;
      lockBoard = false;
      mismatchTimeout = null;
    }, 800);
  }
}

document.getElementById("start-game").addEventListener("click", () => {
  startGame();
  menuScreen.hidden = true;
  resultScreen.hidden = true;
  gameScreen.hidden = false;
});

document.getElementById("restart").addEventListener("click", startGame);
document.getElementById("play-again").addEventListener("click", () => {
  startGame();
  resultScreen.hidden = true;
  gameScreen.hidden = false;
});
document.getElementById("result-menu").addEventListener("click", () => {
  resultScreen.hidden = true;
  menuScreen.hidden = false;
});
document.getElementById("back-to-menu").addEventListener("click", () => {
  stopTimers();
  gameOver = true;
  gameScreen.hidden = true;
  resultScreen.hidden = true;
  menuScreen.hidden = false;
});