// Board cells are numbered 0-8, left to right, top to bottom:
//   0 | 1 | 2
//   3 | 4 | 5
//   6 | 7 | 8
const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6],            // diagonals
];

const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("turn-display");
const restartBtn = document.getElementById("restart-btn");

const sounds = {
    bgm: document.getElementById("bgm"),
    select: document.getElementById("select"),
    win: document.getElementById("win"),
    draw: document.getElementById("draw"),
};
sounds.bgm.volume = 0.1;
sounds.select.volume = 0.2;
sounds.win.volume = 0.2;
sounds.draw.volume = 0.3;

let board;         // array of 9: "O", "X" or null
let currentPlayer; // "O" or "X"
let gameOver;

function startGame() {
    board = Array(9).fill(null);
    currentPlayer = "O";
    gameOver = false;
    cells.forEach((cell, i) => {
        cell.textContent = "";
        cell.disabled = false;
        cell.classList.remove("winning");
        cell.setAttribute("aria-label", cellLabel(i, "empty"));
    });
    statusText.textContent = `Player '${currentPlayer}' turn`;
    restartBtn.hidden = true;
}

function handleCellClick(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (gameOver || board[index]) return;

    playSound(sounds.select);
    board[index] = currentPlayer;
    cells[index].textContent = currentPlayer;
    cells[index].disabled = true;
    cells[index].setAttribute("aria-label", cellLabel(index, currentPlayer));

    const winningLine = findWinningLine();
    if (winningLine) {
        winningLine.forEach((i) => cells[i].classList.add("winning"));
        endGame(`Player '${currentPlayer}' win!!`, sounds.win);
    } else if (board.every(Boolean)) {
        endGame(".......Draw.......", sounds.draw);
    } else {
        currentPlayer = currentPlayer === "O" ? "X" : "O";
        statusText.textContent = `Player '${currentPlayer}' turn`;
    }
}

// e.g. "Row 2, column 3: X" — read out by screen readers.
function cellLabel(index, value) {
    return `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}: ${value}`;
}

function findWinningLine() {
    return WIN_LINES.find(
        ([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]
    );
}

function endGame(message, sound) {
    gameOver = true;
    statusText.textContent = message;
    cells.forEach((cell) => (cell.disabled = true));
    restartBtn.hidden = false;
    sounds.bgm.pause();
    playSound(sound);
}

// Browsers can refuse to play audio (e.g. before the user has clicked);
// catch that so it doesn't show up as an error in the console.
function playSound(audio) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
}

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
restartBtn.addEventListener("click", () => {
    startGame();
    playSound(sounds.bgm);
});
document.getElementById("play-bgm").addEventListener("click", () => sounds.bgm.play());
document.getElementById("pause-bgm").addEventListener("click", () => sounds.bgm.pause());

startGame();
