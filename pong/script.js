// Get canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddleWidth = 10;
const paddleHeight = 100;
const ballSize = 8;
const maxScore = 10;

// Player paddle (left)
const player = {
    x: 20,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 6
};

// Computer paddle (right)
const computer = {
    x: canvas.width - 30,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 5
};

// Ball
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    dx: 5,
    dy: 5,
    size: ballSize,
    maxSpeed: 8
};

// Score
let playerScore = 0;
let computerScore = 0;
let gameOver = false;
let winner = '';

// Input handling
const keys = {};
let mouseY = canvas.height / 2;

// Keyboard events
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse tracking
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Update player position
function updatePlayer() {
    // Mouse control
    if (mouseY >= 0 && mouseY <= canvas.height) {
        const targetY = mouseY - paddleHeight / 2;
        if (targetY > player.y) {
            player.y = Math.min(player.y + player.speed, canvas.height - paddleHeight);
        } else if (targetY < player.y) {
            player.y = Math.max(player.y - player.speed, 0);
        }
    }

    // Arrow keys control (overrides mouse if used)
    if (keys['ArrowUp'] || keys['w'] || keys['W']) {
        player.y = Math.max(player.y - player.speed, 0);
    }
    if (keys['ArrowDown'] || keys['s'] || keys['S']) {
        player.y = Math.min(player.y + player.speed, canvas.height - paddleHeight);
    }

    // Boundary collision
    if (player.y < 0) player.y = 0;
    if (player.y > canvas.height - paddleHeight) {
        player.y = canvas.height - paddleHeight;
    }
}

// Update computer AI
function updateComputer() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y;
    const difficulty = 0.8; // Lower = easier, Higher = harder

    // Move towards ball
    if (computerCenter < ballCenter - 35) {
        computer.y = Math.min(computer.y + computer.speed * difficulty, canvas.height - paddleHeight);
    } else if (computerCenter > ballCenter + 35) {
        computer.y = Math.max(computer.y - computer.speed * difficulty, 0);
    }

    // Boundary collision
    if (computer.y < 0) computer.y = 0;
    if (computer.y > canvas.height - paddleHeight) {
        computer.y = canvas.height - paddleHeight;
    }
}

// Update ball position
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Top and bottom wall collision
    if (ball.y - ball.size < 0 || ball.y + ball.size > canvas.height) {
        ball.dy = -ball.dy;
        ball.y = Math.max(ball.size, Math.min(canvas.height - ball.size, ball.y));
    }

    // Paddle collision - Player
    if (
        ball.x - ball.size < player.x + player.width &&
        ball.y > player.y &&
        ball.y < player.y + player.height
    ) {
        ball.dx = -ball.dx;
        ball.x = player.x + player.width + ball.size;

        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (player.y + player.height / 2);
        ball.dy += deltaY * 0.05;

        // Increase speed slightly
        ball.dx *= 1.05;
        ball.dx = Math.min(Math.abs(ball.dx), ball.maxSpeed) * Math.sign(ball.dx);
        ball.dy = Math.min(Math.abs(ball.dy), ball.maxSpeed) * Math.sign(ball.dy);
    }

    // Paddle collision - Computer
    if (
        ball.x + ball.size > computer.x &&
        ball.y > computer.y &&
        ball.y < computer.y + computer.height
    ) {
        ball.dx = -ball.dx;
        ball.x = computer.x - ball.size;

        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (computer.y + computer.height / 2);
        ball.dy += deltaY * 0.05;

        // Increase speed slightly
        ball.dx *= 1.05;
        ball.dx = Math.min(Math.abs(ball.dx), ball.maxSpeed) * Math.sign(ball.dx);
        ball.dy = Math.min(Math.abs(ball.dy), ball.maxSpeed) * Math.sign(ball.dy);
    }

    // Left wall - Computer scores
    if (ball.x - ball.size < 0) {
        computerScore++;
        resetBall();
        checkWinner();
    }

    // Right wall - Player scores
    if (ball.x + ball.size > canvas.width) {
        playerScore++;
        resetBall();
        checkWinner();
    }
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.dy = (Math.random() > 0.5 ? 1 : -1) * 3;
    updateScore();
}

// Check for winner
function checkWinner() {
    if (playerScore >= maxScore) {
        gameOver = true;
        winner = 'Player';
        document.getElementById('gameStatus').textContent = '🎉 Player Wins! Refresh to play again.';
    } else if (computerScore >= maxScore) {
        gameOver = true;
        winner = 'Computer';
        document.getElementById('gameStatus').textContent = '💻 Computer Wins! Refresh to play again.';
    }
}

// Update score display
function updateScore() {
    document.getElementById('playerScore').textContent = playerScore;
    document.getElementById('computerScore').textContent = computerScore;
}

// Draw paddle
function drawPaddle(paddle) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

// Draw ball
function drawBall() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
    ctx.fill();
}

// Draw center line
function drawCenterLine() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Draw game
function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    drawCenterLine();

    // Draw paddles and ball
    drawPaddle(player);
    drawPaddle(computer);
    drawBall();
}

// Game loop
function gameLoop() {
    if (!gameOver) {
        updatePlayer();
        updateComputer();
        updateBall();
    }

    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
updateScore();
gameLoop();
