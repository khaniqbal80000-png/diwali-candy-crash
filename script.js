// [script.js फ़ाइल की शुरुआत में]

// 🎇 CANDY LIST को दिवाली थीम से बदलें 🎇
const CANDIES = ['🪔', '💥', '🎁', '🥻', '🕯️', '🍬'];
// '🪔' = दीया, '💥' = पटाखा, '🎁' = उपहार, '🥻' = पोशाक/साड़ी, '🕯️' = मोमबत्ती, '🍬' = मिठाई

const BOARD_ROWS = 8;
const BOARD_COLS = 8;

// Event Level Configuration (दिवाली के लिए उच्च स्कोर लक्ष्य)
const LEVELS = [
    { level: 1, scoreGoal: 600, moveGoal: 20 },   // दिवाली लेवल 1
    { level: 2, scoreGoal: 1500, moveGoal: 25 },  // दिवाली लेवल 2
    { level: 3, scoreGoal: 3000, moveGoal: 30 },  // दिवाली लेवल 3
    { level: 4, scoreGoal: 5000, moveGoal: 30 }   // और भी चुनौती
];

// (बाकी कोड समान रहेगा)
// --- Game Setup ---
const candies = ['🍒', '🍋', '🍇', '🍊', '🍓', '🍎'];
const board_rows = 8;
const board_clos = 8;

// Level Configuration 
const levels = [
    { level: 1, scoreGoal: 500, moveGoal: 20 },
    { level: 2, scoreGoal: 1200, moveGoal: 25 },
    { level: 3, scoreGoal: 2500, moveGoal: 30 },
    { level: 4, scoreGoal: 4500, moveGoal: 30 }
];

// DOM Elements
const gameBoard = document.getElementById('game-board');
const scoreDisplay = document.getElementById('score');
const scoreGoalDisplay = document.getElementById('score-goal');
const movesDisplay = document.getElementById('moves');
const levelDisplay = document.getElementById('level-display');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const levelUpScreen = document.getElementById('level-up-screen');
const finalScoreDisplay = document.getElementById('final-score');
const finalLevelDisplay = document.getElementById('final-level');
const nextLevelBtn = document.getElementById('next-level-btn');

// Level Map वैरिएबल्स हटा दिए गए हैं

// Sound Setup (उदाहरण URLs)
const matchSound = new Audio('match.wav'); 
const gameOverSound = new Audio('gameover.wav');
const levelUpSound = new Audio('levelup.wav');

// Game State
let board = [];
let score = 0;
let currentLevelIndex = 0;
let moves = 0;
let selectedCandy = null;
let isSwapping = false;
let isGameRunning = false;
let currentGoal = LEVELS[currentLevelIndex];

// Set CSS variables
gameBoard.style.setProperty('--grid-rows', BOARD_ROWS);
gameBoard.style.setProperty('--grid-cols', BOARD_COLS);

// --- Sound Functions ---
function playSound(audioObject) {
    if (audioObject && audioObject.readyState >= 2) { 
        audioObject.currentTime = 0;
        audioObject.play().catch(e => console.error("Sound play error:", e));
    }
}

// --- Game Initialization ---
function createRandomCandy() {
    return CANDIES[Math.floor(Math.random() * CANDIES.length)];
}

function initializeBoard() {
    for (let r = 0; r < BOARD_ROWS; r++) {
        board[r] = [];
        for (let c = 0; c < BOARD_COLS; c++) {
            let candy;
            do {
                candy = createRandomCandy();
            } while (
                (c >= 2 && board[r][c - 1] === candy && board[r][c - 2] === candy) ||
                (r >= 2 && board[r - 1][c] === candy && board[r - 2][c] === candy)
            );
            board[r][c] = candy;
        }
    }
}

function drawBoard() {
    gameBoard.innerHTML = '';
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            const candyDiv = document.createElement('div');
            candyDiv.classList.add('candy');
            candyDiv.textContent = board[r][c];
            candyDiv.dataset.row = r;
            candyDiv.dataset.col = c;
            candyDiv.addEventListener('click', handleCandyClick);
            gameBoard.appendChild(candyDiv);
        }
    }
    updateStatus();
}

// --- Game Logic ---
function updateStatus() {
    currentGoal = LEVELS[currentLevelIndex];
    levelDisplay.textContent = currentGoal.level;
    scoreDisplay.textContent = score;
    scoreGoalDisplay.textContent = currentGoal.scoreGoal;
    movesDisplay.textContent = moves;

    scoreDisplay.style.color = score >= currentGoal.scoreGoal ? '#00FF00' : '#FFFF00';
    
    // Level Map/Progress Bar लॉजिक हटा दिया गया है
}

function handleCandyClick(event) {
    if (!isGameRunning || isSwapping) return;

    const clickedCandyDiv = event.target.closest('.candy'); 
    if (!clickedCandyDiv) return;

    const row = parseInt(clickedCandyDiv.dataset.row);
    const col = parseInt(clickedCandyDiv.dataset.col);

    if (selectedCandy) {
        const sRow = selectedCandy.row;
        const sCol = selectedCandy.col;

        selectedCandy.div.classList.remove('selected');
        
        if (
            (Math.abs(sRow - row) === 1 && sCol === col) || 
            (Math.abs(sCol - col) === 1 && sRow === row)   
        ) {
            isSwapping = true;
            swapCandies(sRow, sCol, row, col);
        } else {
            selectedCandy = { row, col, div: clickedCandyDiv };
            clickedCandyDiv.classList.add('selected');
        }
        
    } else {
        selectedCandy = { row, col, div: clickedCandyDiv };
        clickedCandyDiv.classList.add('selected');
    }
}

function swapCandies(r1, c1, r2, c2) {
    const tempValue = board[r1][c1];
    board[r1][c1] = board[r2][c2];
    board[r2][c2] = tempValue;
    drawBoard(); 

    setTimeout(() => {
        if (findAndClearMatches()) {
            moves--;
            processBoardAfterMatch();
        } else {
            const tempBack = board[r1][c1];
            board[r1][c1] = board[r2][c2];
            board[r2][c2] = tempBack;
            drawBoard(); 
            isSwapping = false;
        }
        selectedCandy = null; 
        updateStatus();
        checkGameStatus();
    }, 200); 
}

function findAndClearMatches() {
    let matchesFound = false;
    const matchedCandies = new Set(); 

    // Horizontal checks
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS - 2; c++) {
            const candy = board[r][c];
            if (candy && candy === board[r][c + 1] && candy === board[r][c + 2]) {
                matchesFound = true;
                matchedCandies.add(`${r}-${c}`);
                matchedCandies.add(`${r}-${c + 1}`);
                matchedCandies.add(`${r}-${c + 2}`);
                let k = c + 3;
                while (k < BOARD_COLS && board[r][k] === candy) {
                    matchedCandies.add(`${r}-${k}`); k++;
                }
            }
        }
    }
    // Vertical checks
    for (let c = 0; c < BOARD_COLS; c++) {
        for (let r = 0; r < BOARD_ROWS - 2; r++) {
            const candy = board[r][c];
            if (candy && candy === board[r + 1][c] && candy === board[r + 2][c]) {
                matchesFound = true;
                matchedCandies.add(`${r}-${c}`);
                matchedCandies.add(`${r + 1}-${c}`);
                matchedCandies.add(`${r + 2}-${c}`);
                let k = r + 3;
                while (k < BOARD_ROWS && board[k][c] === candy) {
                    matchedCandies.add(`${r}-${k}`); k++;
                }
            }
        }
    }

    if (matchesFound) {
        playSound(matchSound);
        score += matchedCandies.size * 10 * currentGoal.level;
        matchedCandies.forEach(coord => {
            const [r, c] = coord.split('-').map(Number);
            board[r][c] = null;
        });
    }
    return matchesFound;
}

function processBoardAfterMatch() {
    // 1. Candies fall down
    for (let c = 0; c < BOARD_COLS; c++) {
        let emptySpaces = 0;
        for (let r = BOARD_ROWS - 1; r >= 0; r--) {
            if (board[r][c] === null) {
                emptySpaces++;
            } else if (emptySpaces > 0) {
                board[r + emptySpaces][c] = board[r][c];
                board[r][c] = null;
            }
        }
    }
    // 2. Fill empty spaces
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            if (board[r][c] === null) {
                board[r][c] = createRandomCandy();
            }
        }
    }
    drawBoard();

    // Cascading effect: Check for new matches after fall
    setTimeout(() => {
        if (findAndClearMatches()) {
            processBoardAfterMatch();
        } else {
            isSwapping = false;
        }
        updateStatus();
        checkGameStatus();
    }, 400);
}

// --- Level and Game Status Checks ---

function checkGameStatus() {
    if (score >= currentGoal.scoreGoal) {
        if (currentLevelIndex < LEVELS.length - 1) {
            isGameRunning = false;
            playSound(levelUpSound);
            levelUpScreen.style.display = 'flex';
        } else {
            gameOver(true); 
        }
    } else if (moves <= 0 && !findAndClearMatches()) {
        gameOver(false);
    }
}

function nextLevel() {
    if (currentLevelIndex < LEVELS.length - 1) {
        currentLevelIndex++;
        moves = LEVELS[currentLevelIndex].moveGoal;
        levelUpScreen.style.display = 'none';
        startGame(false);
    }
}

function gameOver(isWin) {
    isGameRunning = false;
    playSound(gameOverSound);
    finalScoreDisplay.textContent = score;
    finalLevelDisplay.textContent = currentGoal.level;
    gameOverScreen.querySelector('h2').textContent = isWin ? 'YOU WON THE GAME! 🏆' : 'GAME OVER! 😔';
    gameOverScreen.style.display = 'flex';
}

// --- Main Game Control ---

function startGame(resetAll = true) {
    if (resetAll) {
        score = 0;
        currentLevelIndex = 0;
    }
    currentGoal = LEVELS[currentLevelIndex];
    moves = currentGoal.moveGoal;

    selectedCandy = null;
    isSwapping = false;
    isGameRunning = true;
    
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    levelUpScreen.style.display = 'none';

    initializeBoard();
    drawBoard();
    updateStatus();

    // ********** SOUND FIX: Audio Unlocking **********
    try {
        matchSound.volume = 0; 
        gameOverSound.volume = 0;
        levelUpSound.volume = 0;
        
        matchSound.play().then(() => {
            matchSound.volume = 1; 
            gameOverSound.volume = 1;
            levelUpSound.volume = 1;
        });

    } catch (e) {
        console.error("Audio unlocking failed:", e);
    }
    // *************************************************

    nextLevelBtn.onclick = nextLevel;
}

// Initial display of the start screen
document.addEventListener('DOMContentLoaded', () => {
    startScreen.style.display = 'flex';
});