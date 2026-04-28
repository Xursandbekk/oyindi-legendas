const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const gameOverModal = document.getElementById("gameOverModal");
const finalScoreElement = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

// O'yin sozlamalari
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let score = 0;
let highScore = localStorage.getItem("snakeHighScore") || 0;
highScoreElement.textContent = highScore;

// Iloncha
let snake = [
    { x: 10, y: 10 }
];

// Oziq-ovqat
let food = {
    x: Math.floor(Math.random() * tileCount),
    y: Math.floor(Math.random() * tileCount)
};

// Harakat yo'nalishi (boshlang'ich - to'xtab turibdi)
let velocityX = 0;
let velocityY = 0;

let gameLoop;
let isGameOver = false;

// O'yinni boshlash funksiyasi
function startGame() {
    isGameOver = false;
    snake = [{ x: 10, y: 10 }];
    score = 0;
    velocityX = 0;
    velocityY = 0;
    scoreElement.textContent = score;
    gameOverModal.classList.add("hidden");
    spawnFood();
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(drawGame, 1000 / 10); // Sekundiga 10 kadr (tezlik)
}

// Asosiy o'yin sikli
function drawGame() {
    moveSnake();
    
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    checkFoodCollision();
    
    // Ekranni tozalash
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawFood();
    drawSnake();
}

// Ilonchani chizish
function drawSnake() {
    for (let i = 0; i < snake.length; i++) {
        // Boshini boshqacha rangda qilish
        ctx.fillStyle = i === 0 ? "#4ade80" : "#22c55e";
        
        // Kvadrat ichida ozgina joy tashlash (chiroyli ko'rinishi uchun)
        ctx.fillRect(snake[i].x * gridSize + 1, snake[i].y * gridSize + 1, gridSize - 2, gridSize - 2);
    }
}

// Ovqatni chizish
function drawFood() {
    ctx.fillStyle = "#ef4444"; // Qizil olma
    ctx.beginPath();
    // Ovqatni aylana shaklida chizish
    ctx.arc(
        food.x * gridSize + gridSize / 2, 
        food.y * gridSize + gridSize / 2, 
        gridSize / 2 - 2, 
        0, 
        2 * Math.PI
    );
    ctx.fill();
}

// Ilonchani siljitish
function moveSnake() {
    // Agar harakatlanmayotgan bo'lsa, hech narsa qilmaslik
    if (velocityX === 0 && velocityY === 0) return;
    
    // Yangi bosh
    const newHead = {
        x: snake[0].x + velocityX,
        y: snake[0].y + velocityY
    };
    
    // Boshni massivning boshiga qo'shish
    snake.unshift(newHead);
    
    // Oxirgi qismini o'chirish (ovqat yeganini tekshirguncha)
    snake.pop();
}

// Ovqat yeganini tekshirish
function checkFoodCollision() {
    if (snake[0].x === food.x && snake[0].y === food.y) {
        // Ochkoni oshirish
        score += 10;
        scoreElement.textContent = score;
        
        // Ilonchani uzaytirish (oxirgi qismini qaytarish)
        const tail = { ...snake[snake.length - 1] };
        snake.push(tail);
        
        spawnFood();
    }
}

// Yangi ovqat yaratish
function spawnFood() {
    let newFoodPos;
    let onSnake;
    
    // Ovqat ilonchaning ustida paydo bo'lmasligini ta'minlash
    do {
        onSnake = false;
        newFoodPos = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        for (let segment of snake) {
            if (segment.x === newFoodPos.x && segment.y === newFoodPos.y) {
                onSnake = true;
                break;
            }
        }
    } while (onSnake);
    
    food = newFoodPos;
}

// Devorga yoki o'ziga urilishni tekshirish
function checkCollision() {
    const head = snake[0];
    
    // Devorga urilish
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }
    
    // O'ziga urilish (bosh qismi boshqa qismlariga tegib qolsa)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// O'yin tugashi
function gameOver() {
    isGameOver = true;
    clearInterval(gameLoop);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("snakeHighScore", highScore);
        highScoreElement.textContent = highScore;
    }
    
    finalScoreElement.textContent = score;
    gameOverModal.classList.remove("hidden");
}

// Klaviatura boshqaruvi
document.addEventListener("keydown", (e) => {
    // Qaysi tugma bosilganini aniqlash
    if (e.key === "ArrowUp" && velocityY !== 1) {
        velocityX = 0;
        velocityY = -1;
    } else if (e.key === "ArrowDown" && velocityY !== -1) {
        velocityX = 0;
        velocityY = 1;
    } else if (e.key === "ArrowLeft" && velocityX !== 1) {
        velocityX = -1;
        velocityY = 0;
    } else if (e.key === "ArrowRight" && velocityX !== -1) {
        velocityX = 1;
        velocityY = 0;
    }
});

// Mobil telefonlar uchun tugmalar
document.getElementById("upBtn").addEventListener("click", () => {
    if (velocityY !== 1) { velocityX = 0; velocityY = -1; }
});
document.getElementById("downBtn").addEventListener("click", () => {
    if (velocityY !== -1) { velocityX = 0; velocityY = 1; }
});
document.getElementById("leftBtn").addEventListener("click", () => {
    if (velocityX !== 1) { velocityX = -1; velocityY = 0; }
});
document.getElementById("rightBtn").addEventListener("click", () => {
    if (velocityX !== -1) { velocityX = 1; velocityY = 0; }
});

// Qayta o'ynash tugmasi
restartBtn.addEventListener("click", startGame);

// Dastlabki ekranni chizib qo'yish
ctx.fillStyle = "#000000";
ctx.fillRect(0, 0, canvas.width, canvas.height);
drawSnake();
drawFood();

// O'yin darhol boshlanmasligi uchun kutib turadi, klaviatura yoki tugma bosilsa boshlanadi
startGame();
