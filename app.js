// Pong PWA Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const playerScoreDisplay = document.getElementById('playerScore');
const aiScoreDisplay = document.getElementById('aiScore');

// Game state
let gameRunning = false;
let playerScore = 0;
let aiScore = 0;

// Game objects
const ball = {
    x: 0,
    y: 0,
    radius: 10,
    speed: 5,
    dx: 0,
    dy: 0,
    reset: function() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.dx = (Math.random() > 0.5 ? 1 : -1) * this.speed;
        this.dy = (Math.random() * 2 - 1) * this.speed;
    }
};

const paddleHeight = 100;
const paddleWidth = 15;
const paddleSpeed = 8;

const playerPaddle = {
    x: 0,
    y: 0,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0
};

const aiPaddle = {
    x: 0,
    y: 0,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0
};

// Touch controls
let touchY = 0;
let isTouching = false;

// Initialize
function init() {
    // Set canvas size to full viewport
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Touch events for mobile
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
    
    // Mouse events for desktop
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', startGame);
    
    // Start screen click
    startScreen.addEventListener('click', startGame);
    
    // Initialize game objects
    ball.reset();
    playerPaddle.y = canvas.height / 2 - paddleHeight / 2;
    aiPaddle.y = canvas.height / 2 - paddleHeight / 2;
    
    // Position paddles
    playerPaddle.x = 20;
    aiPaddle.x = canvas.width - 20 - paddleWidth;
    
    // Start game loop
    requestAnimationFrame(gameLoop);
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Reposition paddles
    playerPaddle.x = 20;
    aiPaddle.x = canvas.width - 20 - paddleWidth;
    
    // Reset ball if game is running
    if (gameRunning) {
        ball.reset();
    }
}

function handleTouchStart(e) {
    e.preventDefault();
    isTouching = true;
    touchY = e.touches[0].clientY;
    
    // If on start screen, start the game
    if (!gameRunning) {
        startGame();
    }
}

function handleTouchMove(e) {
    e.preventDefault();
    if (!isTouching) return;
    
    const newY = e.touches[0].clientY;
    const delta = newY - touchY;
    touchY = newY;
    
    // Move player paddle
    playerPaddle.y += delta * 0.5;
    
    // Keep paddle in bounds
    if (playerPaddle.y < 0) playerPaddle.y = 0;
    if (playerPaddle.y + playerPaddle.height > canvas.height) {
        playerPaddle.y = canvas.height - playerPaddle.height;
    }
}

function handleTouchEnd(e) {
    e.preventDefault();
    isTouching = false;
}

function handleMouseMove(e) {
    if (!gameRunning) return;
    
    // Move player paddle with mouse
    playerPaddle.y = e.clientY - paddleHeight / 2;
    
    // Keep paddle in bounds
    if (playerPaddle.y < 0) playerPaddle.y = 0;
    if (playerPaddle.y + playerPaddle.height > canvas.height) {
        playerPaddle.y = canvas.height - playerPaddle.height;
    }
}

function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    startScreen.style.display = 'none';
    ball.reset();
    playerScore = 0;
    aiScore = 0;
    updateScore();
}

function updateScore() {
    playerScoreDisplay.textContent = playerScore;
    aiScoreDisplay.textContent = aiScore;
}

function gameLoop() {
    if (!gameRunning) {
        requestAnimationFrame(gameLoop);
        return;
    }
    
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw center line
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    
    // Update ball
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // Ball collision with top and bottom
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy = -ball.dy;
    }
    
    // Ball collision with paddles
    if (ball.x - ball.radius < playerPaddle.x + playerPaddle.width &&
        ball.y > playerPaddle.y &&
        ball.y < playerPaddle.y + playerPaddle.height) {
        ball.dx = -ball.dx * 1.05; // Speed up slightly on hit
        ball.dy += (ball.y - (playerPaddle.y + paddleHeight / 2)) * 0.1; // Add angle based on hit position
    }
    
    if (ball.x + ball.radius > aiPaddle.x &&
        ball.y > aiPaddle.y &&
        ball.y < aiPaddle.y + aiPaddle.height) {
        ball.dx = -ball.dx * 1.05;
        ball.dy += (ball.y - (aiPaddle.y + paddleHeight / 2)) * 0.1;
    }
    
    // Ball out of bounds
    if (ball.x - ball.radius < 0) {
        // AI scores
        aiScore++;
        updateScore();
        ball.reset();
    }
    
    if (ball.x + ball.radius > canvas.width) {
        // Player scores
        playerScore++;
        updateScore();
        ball.reset();
    }
    
    // AI paddle movement (simple tracking)
    const aiTargetY = ball.y - aiPaddle.height / 2;
    aiPaddle.y += (aiTargetY - aiPaddle.y) * 0.1;
    
    // Keep AI paddle in bounds
    if (aiPaddle.y < 0) aiPaddle.y = 0;
    if (aiPaddle.y + aiPaddle.height > canvas.height) {
        aiPaddle.y = canvas.height - aiPaddle.height;
    }
    
    // Draw paddles
    ctx.fillStyle = '#fff';
    ctx.fillRect(playerPaddle.x, playerPaddle.y, playerPaddle.width, playerPaddle.height);
    ctx.fillRect(aiPaddle.x, aiPaddle.y, aiPaddle.width, aiPaddle.height);
    
    // Draw ball
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    
    requestAnimationFrame(gameLoop);
}

// Start the game when loaded
window.addEventListener('load', init);
