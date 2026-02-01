let canvas, ctx;
let currentGame = null;
let gameLoop = null;
let gameState = 'menu';
let keys = {};

const stats = {
    totalScore: parseInt(localStorage.getItem('totalScore')) || 0,
    gamesPlayed: parseInt(localStorage.getItem('gamesPlayed')) || 0,
    shooterHigh: parseInt(localStorage.getItem('shooterHigh')) || 0,
    snakeHigh: parseInt(localStorage.getItem('snakeHigh')) || 0,
    breakoutHigh: parseInt(localStorage.getItem('breakoutHigh')) || 0,
    memoryHigh: parseInt(localStorage.getItem('memoryHigh')) || 999,
    racingHigh: parseInt(localStorage.getItem('racingHigh')) || 0,
    pongHigh: parseInt(localStorage.getItem('pongHigh')) || 0
};

function updateStats() {
    document.getElementById('totalScore').textContent = stats.totalScore;
    document.getElementById('gamesPlayed').textContent = stats.gamesPlayed;
    document.getElementById('shooterHigh').textContent = stats.shooterHigh;
    document.getElementById('snakeHigh').textContent = stats.snakeHigh;
    document.getElementById('breakoutHigh').textContent = stats.breakoutHigh;
    document.getElementById('memoryHigh').textContent = stats.memoryHigh === 999 ? 0 : stats.memoryHigh;
    document.getElementById('racingHigh').textContent = stats.racingHigh;
    document.getElementById('pongHigh').textContent = stats.pongHigh;
}

updateStats();

function startGame(gameName) {
    document.getElementById('menuContainer').classList.add('hidden');
    document.getElementById('gameContainer').classList.remove('hidden');
    
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    currentGame = gameName;
    gameState = 'playing';
    
    const titles = {
        shooter: '🚀 Space Shooter',
        snake: '🐍 Neon Snake',
        breakout: '🎯 Cyber Breakout',
        memory: '🧠 Memory Matrix',
        racing: '🏎️ Speed Racer',
        pong: '🏓 Quantum Pong'
    };
    
    document.getElementById('currentGameTitle').textContent = titles[gameName];
    
    if (gameName === 'shooter') initShooter();
    else if (gameName === 'snake') initSnake();
    else if (gameName === 'breakout') initBreakout();
    else if (gameName === 'memory') initMemory();
    else if (gameName === 'racing') initRacing();
    else if (gameName === 'pong') initPong();
}

function returnToMenu() {
    if (gameLoop) {
        cancelAnimationFrame(gameLoop);
        gameLoop = null;
    }
    currentGame = null;
    gameState = 'menu';
    keys = {};
    document.getElementById('gameContainer').classList.add('hidden');
    document.getElementById('menuContainer').classList.remove('hidden');
    updateStats();
}

function saveScore(game, score) {
    const key = game + 'High';
    if (game === 'memory') {
        if (stats[key] === 999 || score < stats[key]) {
            stats[key] = score;
        }
    } else {
        if (score > stats[key]) {
            stats[key] = score;
        }
    }
    stats.totalScore += Math.floor(score);
    stats.gamesPlayed++;
    
    localStorage.setItem(key, stats[key]);
    localStorage.setItem('totalScore', stats.totalScore);
    localStorage.setItem('gamesPlayed', stats.gamesPlayed);
}

function initShooter() {
    let player, enemies, bullets, particles, score, lives;
    
    class Player {
        constructor() {
            this.width = 40;
            this.height = 50;
            this.x = canvas.width / 2 - this.width / 2;
            this.y = canvas.height - 100;
            this.speed = 7;
            this.lastShot = 0;
        }
        
        draw() {
            ctx.fillStyle = '#64ffda';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#64ffda';
            ctx.beginPath();
            ctx.moveTo(this.x + this.width / 2, this.y);
            ctx.lineTo(this.x, this.y + this.height);
            ctx.lineTo(this.x + this.width / 2, this.y + this.height - 15);
            ctx.lineTo(this.x + this.width, this.y + this.height);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        
        update() {
            if (keys['ArrowLeft'] && this.x > 0) this.x -= this.speed;
            if (keys['ArrowRight'] && this.x < canvas.width - this.width) this.x += this.speed;
            
            const now = Date.now();
            if (keys[' '] && now - this.lastShot > 200) {
                bullets.push(new Bullet(this.x + this.width / 2, this.y));
                this.lastShot = now;
            }
        }
    }
    
    class Enemy {
        constructor() {
            this.width = 40;
            this.height = 40;
            this.x = Math.random() * (canvas.width - this.width);
            this.y = -this.height;
            this.speed = 2 + Math.random() * 2;
            this.color = ['#667eea', '#ff6b6b', '#ffd93d'][Math.floor(Math.random() * 3)];
        }
        
        draw() {
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        
        update() {
            this.y += this.speed;
        }
    }
    
    class Bullet {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.width = 4;
            this.height = 15;
            this.speed = 10;
        }
        
        draw() {
            ctx.fillStyle = '#64ffda';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#64ffda';
            ctx.fillRect(this.x - this.width / 2, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
        
        update() {
            this.y -= this.speed;
        }
    }
    
    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 5;
            this.speedY = (Math.random() - 0.5) * 5;
            this.color = color;
            this.life = 1;
        }
        
        draw() {
            ctx.globalAlpha = this.life;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= 0.02;
        }
    }
    
    function reset() {
        player = new Player();
        enemies = [];
        bullets = [];
        particles = [];
        score = 0;
        lives = 3;
        gameState = 'playing';
    }
    
    function spawnEnemy() {
        if (Math.random() < 0.02 && enemies.length < 10) {
            enemies.push(new Enemy());
        }
    }
    
    function checkCollisions() {
        for (let bi = bullets.length - 1; bi >= 0; bi--) {
            const bullet = bullets[bi];
            for (let ei = enemies.length - 1; ei >= 0; ei--) {
                const enemy = enemies[ei];
                if (bullet.x > enemy.x && bullet.x < enemy.x + enemy.width &&
                    bullet.y > enemy.y && bullet.y < enemy.y + enemy.height) {
                    for (let i = 0; i < 15; i++) {
                        particles.push(new Particle(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.color));
                    }
                    enemies.splice(ei, 1);
                    bullets.splice(bi, 1);
                    score += 100;
                    break;
                }
            }
        }
        
        for (let ei = enemies.length - 1; ei >= 0; ei--) {
            const enemy = enemies[ei];
            if (enemy.y > canvas.height) {
                enemies.splice(ei, 1);
                lives--;
                if (lives <= 0) endGame();
            } else if (enemy.x < player.x + player.width && enemy.x + enemy.width > player.x &&
                enemy.y < player.y + player.height && enemy.y + enemy.height > player.y) {
                enemies.splice(ei, 1);
                lives--;
                if (lives <= 0) endGame();
            }
        }
    }
    
    function endGame() {
        gameState = 'gameover';
        saveScore('shooter', score);
        setTimeout(() => {
            if (confirm(`Game Over! Score: ${score}\n\nNochmal spielen?`)) {
                reset();
                animate();
            } else {
                returnToMenu();
            }
        }, 100);
    }
    
    function animate() {
        if (gameState !== 'playing') return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        player.update();
        player.draw();
        
        spawnEnemy();
        
        enemies.forEach(enemy => {
            enemy.update();
            enemy.draw();
        });
        
        bullets.forEach((bullet, i) => {
            bullet.update();
            bullet.draw();
            if (bullet.y < 0) bullets.splice(i, 1);
        });
        
        particles.forEach((particle, i) => {
            particle.update();
            particle.draw();
            if (particle.life <= 0) particles.splice(i, 1);
        });
        
        checkCollisions();
        
        document.getElementById('gameScore').textContent = score;
        document.getElementById('gameExtraInfo').innerHTML = `Lives: ${'❤️'.repeat(Math.max(0, lives))}`;
        
        gameLoop = requestAnimationFrame(animate);
    }
    
    reset();
    animate();
}

function initSnake() {
    let snake, food, direction, nextDirection, score, speed;
    const gridSize = 20;
    let lastTime = 0;
    let snakeKeyHandler;
    
    function reset() {
        snake = [{x: 10, y: 10}];
        direction = {x: 1, y: 0};
        nextDirection = {x: 1, y: 0};
        score = 0;
        speed = 150;
        spawnFood();
        gameState = 'playing';
    }
    
    function spawnFood() {
        const gridW = Math.floor(canvas.width / gridSize);
        const gridH = Math.floor(canvas.height / gridSize);
        let valid = false;
        while (!valid) {
            food = {
                x: Math.floor(Math.random() * gridW),
                y: Math.floor(Math.random() * gridH)
            };
            valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
        }
    }
    
    function update(currentTime) {
        if (currentTime - lastTime < speed) return false;
        lastTime = currentTime;
        
        direction = nextDirection;
        
        const head = {
            x: snake[0].x + direction.x,
            y: snake[0].y + direction.y
        };
        
        const gridW = Math.floor(canvas.width / gridSize);
        const gridH = Math.floor(canvas.height / gridSize);
        
        if (head.x < 0 || head.x >= gridW || head.y < 0 || head.y >= gridH) {
            return endGame();
        }
        
        for (let segment of snake) {
            if (head.x === segment.x && head.y === segment.y) {
                return endGame();
            }
        }
        
        snake.unshift(head);
        
        if (head.x === food.x && head.y === food.y) {
            score += 10;
            speed = Math.max(50, speed - 2);
            spawnFood();
        } else {
            snake.pop();
        }
        
        return true;
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#64ffda';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#64ffda';
        snake.forEach((segment, i) => {
            const alpha = 1 - (i / snake.length) * 0.5;
            ctx.globalAlpha = alpha;
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        });
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = '#ff6b6b';
        ctx.shadowBlur = 25;
        ctx.shadowColor = '#ff6b6b';
        ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
        ctx.shadowBlur = 0;
        
        document.getElementById('gameScore').textContent = score;
        document.getElementById('gameExtraInfo').innerHTML = `Length: ${snake.length}`;
    }
    
    function endGame() {
        gameState = 'gameover';
        saveScore('snake', score);
        document.removeEventListener('keydown', snakeKeyHandler);
        setTimeout(() => {
            if (confirm(`Game Over! Score: ${score}\n\nNochmal spielen?`)) {
                reset();
                animate(0);
            } else {
                returnToMenu();
            }
        }, 100);
        return false;
    }
    
    function animate(currentTime) {
        if (gameState !== 'playing') return;
        
        if (update(currentTime)) {
            draw();
        }
        
        gameLoop = requestAnimationFrame(animate);
    }
    
    snakeKeyHandler = (e) => {
        if (e.key === 'ArrowUp' && direction.y === 0) {
            nextDirection = {x: 0, y: -1};
            e.preventDefault();
        }
        if (e.key === 'ArrowDown' && direction.y === 0) {
            nextDirection = {x: 0, y: 1};
            e.preventDefault();
        }
        if (e.key === 'ArrowLeft' && direction.x === 0) {
            nextDirection = {x: -1, y: 0};
            e.preventDefault();
        }
        if (e.key === 'ArrowRight' && direction.x === 0) {
            nextDirection = {x: 1, y: 0};
            e.preventDefault();
        }
    };
    
    document.addEventListener('keydown', snakeKeyHandler);
    
    reset();
    animate(0);
}

function initBreakout() {
    let paddle, ball, bricks, score, lives;
    
    class Paddle {
        constructor() {
            this.width = 120;
            this.height = 15;
            this.x = canvas.width / 2 - this.width / 2;
            this.y = canvas.height - 40;
            this.speed = 8;
        }
        
        draw() {
            ctx.fillStyle = '#64ffda';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#64ffda';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
        
        update() {
            if (keys['ArrowLeft'] && this.x > 0) this.x -= this.speed;
            if (keys['ArrowRight'] && this.x < canvas.width - this.width) this.x += this.speed;
        }
    }
    
    class Ball {
        constructor() {
            this.radius = 8;
            this.x = canvas.width / 2;
            this.y = canvas.height / 2;
            this.dx = 4;
            this.dy = -4;
        }
        
        draw() {
            ctx.fillStyle = '#fff';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#fff';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        
        update() {
            this.x += this.dx;
            this.y += this.dy;
            
            if (this.x - this.radius < 0 || this.x + this.radius > canvas.width) {
                this.dx *= -1;
            }
            if (this.y - this.radius < 0) {
                this.dy *= -1;
            }
            
            if (this.y + this.radius > paddle.y &&
                this.x > paddle.x && this.x < paddle.x + paddle.width &&
                this.dy > 0) {
                this.dy *= -1;
                this.dx += (this.x - (paddle.x + paddle.width / 2)) * 0.1;
            }
            
            if (this.y > canvas.height) {
                lives--;
                if (lives <= 0) {
                    endGame();
                } else {
                    this.x = canvas.width / 2;
                    this.y = canvas.height / 2;
                    this.dx = 4;
                    this.dy = -4;
                }
            }
        }
    }
    
    class Brick {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.width = 70;
            this.height = 25;
            this.color = color;
            this.alive = true;
        }
        
        draw() {
            if (!this.alive) return;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
    }
    
    function createBricks() {
        bricks = [];
        const colors = ['#667eea', '#764ba2', '#ff6b6b', '#ffd93d', '#64ffda'];
        const rows = 5;
        const cols = Math.floor((canvas.width - 20) / 75);
        
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                bricks.push(new Brick(c * 75 + 10, r * 30 + 40, colors[r]));
            }
        }
    }
    
    function checkBrickCollision() {
        for (let i = bricks.length - 1; i >= 0; i--) {
            const brick = bricks[i];
            if (!brick.alive) continue;
            
            if (ball.x + ball.radius > brick.x && ball.x - ball.radius < brick.x + brick.width &&
                ball.y + ball.radius > brick.y && ball.y - ball.radius < brick.y + brick.height) {
                brick.alive = false;
                ball.dy *= -1;
                score += 10;
                
                if (bricks.every(b => !b.alive)) {
                    createBricks();
                }
                break;
            }
        }
    }
    
    function reset() {
        paddle = new Paddle();
        ball = new Ball();
        createBricks();
        score = 0;
        lives = 3;
        gameState = 'playing';
    }
    
    function endGame() {
        gameState = 'gameover';
        saveScore('breakout', score);
        setTimeout(() => {
            if (confirm(`Game Over! Score: ${score}\n\nNochmal spielen?`)) {
                reset();
                animate();
            } else {
                returnToMenu();
            }
        }, 100);
    }
    
    function animate() {
        if (gameState !== 'playing') return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        paddle.update();
        paddle.draw();
        
        ball.update();
        ball.draw();
        
        checkBrickCollision();
        
        bricks.forEach(brick => brick.draw());
        
        document.getElementById('gameScore').textContent = score;
        document.getElementById('gameExtraInfo').innerHTML = `Lives: ${'❤️'.repeat(Math.max(0, lives))}`;
        
        gameLoop = requestAnimationFrame(animate);
    }
    
    reset();
    animate();
}

function initMemory() {
    let cards = [];
    let flippedCards = [];
    let moves = 0;
    let matchedPairs = 0;
    const totalPairs = 8;
    let canClick = true;
    
    const symbols = ['🚀', '🎮', '⭐', '🎯', '💎', '🔥', '⚡', '🌟'];
    const cardSize = Math.min(80, Math.floor(canvas.width / 5));
    const gap = 15;
    
    function reset() {
        cards = [];
        flippedCards = [];
        moves = 0;
        matchedPairs = 0;
        canClick = true;
        gameState = 'playing';
        
        const deck = [...symbols, ...symbols];
        deck.sort(() => Math.random() - 0.5);
        
        const cols = 4;
        const rows = 4;
        const startX = (canvas.width - (cols * cardSize + (cols - 1) * gap)) / 2;
        const startY = (canvas.height - (rows * cardSize + (rows - 1) * gap)) / 2;
        
        for (let i = 0; i < deck.length; i++) {
            const row = Math.floor(i / cols);
            const col = i % cols;
            cards.push({
                x: startX + col * (cardSize + gap),
                y: startY + row * (cardSize + gap),
                symbol: deck[i],
                flipped: false,
                matched: false
            });
        }
        
        draw();
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        cards.forEach(card => {
            if (card.matched) {
                ctx.fillStyle = 'rgba(100, 255, 218, 0.3)';
            } else if (card.flipped) {
                ctx.fillStyle = '#667eea';
            } else {
                ctx.fillStyle = '#1a1e47';
            }
            
            ctx.shadowBlur = card.flipped || card.matched ? 15 : 0;
            ctx.shadowColor = '#667eea';
            ctx.fillRect(card.x, card.y, cardSize, cardSize);
            ctx.shadowBlur = 0;
            
            ctx.strokeStyle = '#667eea';
            ctx.lineWidth = 2;
            ctx.strokeRect(card.x, card.y, cardSize, cardSize);
            
            if (card.flipped || card.matched) {
                ctx.font = `${cardSize * 0.5}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#fff';
                ctx.fillText(card.symbol, card.x + cardSize / 2, card.y + cardSize / 2);
            }
        });
        
        document.getElementById('gameScore').textContent = moves;
        document.getElementById('gameExtraInfo').innerHTML = `Pairs: ${matchedPairs}/${totalPairs}`;
    }
    
    function handleClick(e) {
        if (!canClick || gameState !== 'playing' || flippedCards.length >= 2) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        for (let card of cards) {
            if (x > card.x && x < card.x + cardSize &&
                y > card.y && y < card.y + cardSize &&
                !card.flipped && !card.matched) {
                
                card.flipped = true;
                flippedCards.push(card);
                
                if (flippedCards.length === 2) {
                    moves++;
                    canClick = false;
                    setTimeout(checkMatch, 800);
                }
                
                draw();
                break;
            }
        }
    }
    
    function checkMatch() {
        const [card1, card2] = flippedCards;
        
        if (card1.symbol === card2.symbol) {
            card1.matched = true;
            card2.matched = true;
            matchedPairs++;
            
            if (matchedPairs === totalPairs) {
                endGame();
            }
        } else {
            card1.flipped = false;
            card2.flipped = false;
        }
        
        flippedCards = [];
        canClick = true;
        draw();
    }
    
    function endGame() {
        gameState = 'gameover';
        saveScore('memory', moves);
        canvas.removeEventListener('click', handleClick);
        setTimeout(() => {
            if (confirm(`Gewonnen in ${moves} Zügen!\n\nNochmal spielen?`)) {
                reset();
            } else {
                returnToMenu();
            }
        }, 500);
    }
    
    canvas.addEventListener('click', handleClick);
    
    reset();
}

function initRacing() {
    let car, obstacles, score, gameSpeed;
    
    class Car {
        constructor() {
            this.width = 40;
            this.height = 60;
            this.x = canvas.width / 2 - this.width / 2;
            this.y = canvas.height - 120;
            this.speed = 8;
        }
        
        draw() {
            ctx.fillStyle = '#64ffda';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#64ffda';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.fillStyle = '#fff';
            ctx.fillRect(this.x + 5, this.y + 10, 10, 15);
            ctx.fillRect(this.x + 25, this.y + 10, 10, 15);
            ctx.shadowBlur = 0;
        }
        
        update() {
            if (keys['ArrowLeft'] && this.x > 50) this.x -= this.speed;
            if (keys['ArrowRight'] && this.x < canvas.width - this.width - 50) this.x += this.speed;
        }
    }
    
    class Obstacle {
        constructor() {
            this.width = 40;
            this.height = 60;
            const laneWidth = (canvas.width - 100) / 3;
            const lanes = [50 + laneWidth / 2, 50 + laneWidth * 1.5, 50 + laneWidth * 2.5];
            this.x = lanes[Math.floor(Math.random() * lanes.length)] - this.width / 2;
            this.y = -this.height;
            this.color = ['#ff6b6b', '#ffd93d', '#667eea'][Math.floor(Math.random() * 3)];
        }
        
        draw() {
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
        
        update() {
            this.y += gameSpeed;
        }
    }
    
    function reset() {
        car = new Car();
        obstacles = [];
        score = 0;
        gameSpeed = 5;
        gameState = 'playing';
    }
    
    function drawRoad() {
        ctx.fillStyle = 'rgba(100, 126, 234, 0.1)';
        ctx.fillRect(50, 0, canvas.width - 100, canvas.height);
        
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 3;
        ctx.setLineDash([20, 15]);
        
        const laneWidth = (canvas.width - 100) / 3;
        for (let i = 1; i < 3; i++) {
            const x = 50 + laneWidth * i;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        ctx.setLineDash([]);
    }
    
    function spawnObstacle() {
        if (Math.random() < 0.02) {
            obstacles.push(new Obstacle());
        }
    }
    
    function checkCollisions() {
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            if (obs.y > canvas.height) {
                obstacles.splice(i, 1);
                score += 10;
                gameSpeed += 0.05;
            } else if (car.x < obs.x + obs.width && car.x + car.width > obs.x &&
                car.y < obs.y + obs.height && car.y + car.height > obs.y) {
                endGame();
            }
        }
    }
    
    function endGame() {
        gameState = 'gameover';
        saveScore('racing', score);
        setTimeout(() => {
            if (confirm(`Game Over! Score: ${score}\n\nNochmal spielen?`)) {
                reset();
                animate();
            } else {
                returnToMenu();
            }
        }, 100);
    }
    
    function animate() {
        if (gameState !== 'playing') return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        drawRoad();
        
        car.update();
        car.draw();
        
        spawnObstacle();
        
        obstacles.forEach(obs => {
            obs.update();
            obs.draw();
        });
        
        checkCollisions();
        
        document.getElementById('gameScore').textContent = score;
        document.getElementById('gameExtraInfo').innerHTML = `Speed: ${Math.floor(gameSpeed)}`;
        
        gameLoop = requestAnimationFrame(animate);
    }
    
    reset();
    animate();
}

function initPong() {
    let paddle1, paddle2, ball, score1, score2;
    
    class Paddle {
        constructor(x) {
            this.width = 15;
            this.height = 100;
            this.x = x;
            this.y = canvas.height / 2 - this.height / 2;
            this.speed = 6;
        }
        
        draw() {
            ctx.fillStyle = '#64ffda';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#64ffda';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }
    }
    
    class Ball {
        constructor() {
            this.size = 12;
            this.x = canvas.width / 2;
            this.y = canvas.height / 2;
            this.dx = 5;
            this.dy = 5;
        }
        
        draw() {
            ctx.fillStyle = '#fff';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#fff';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        
        update() {
            this.x += this.dx;
            this.y += this.dy;
            
            if (this.y - this.size < 0 || this.y + this.size > canvas.height) {
                this.dy *= -1;
            }
            
            if (this.x - this.size < paddle1.x + paddle1.width &&
                this.y > paddle1.y && this.y < paddle1.y + paddle1.height &&
                this.dx < 0) {
                this.dx = Math.abs(this.dx);
                this.dy += (this.y - (paddle1.y + paddle1.height / 2)) * 0.1;
            }
            
            if (this.x + this.size > paddle2.x &&
                this.y > paddle2.y && this.y < paddle2.y + paddle2.height &&
                this.dx > 0) {
                this.dx = -Math.abs(this.dx);
                this.dy += (this.y - (paddle2.y + paddle2.height / 2)) * 0.1;
            }
            
            if (this.x < 0) {
                score2++;
                this.reset();
            }
            if (this.x > canvas.width) {
                score1++;
                this.reset();
            }
            
            if (score1 >= 10 || score2 >= 10) {
                endGame();
            }
        }
        
        reset() {
            this.x = canvas.width / 2;
            this.y = canvas.height / 2;
            this.dx *= -1;
        }
    }
    
    function reset() {
        paddle1 = new Paddle(30);
        paddle2 = new Paddle(canvas.width - 45);
        ball = new Ball();
        score1 = 0;
        score2 = 0;
        gameState = 'playing';
    }
    
    function updateAI() {
        const center = paddle2.y + paddle2.height / 2;
        if (ball.y < center - 10) {
            paddle2.y -= paddle2.speed * 0.7;
        } else if (ball.y > center + 10) {
            paddle2.y += paddle2.speed * 0.7;
        }
        paddle2.y = Math.max(0, Math.min(canvas.height - paddle2.height, paddle2.y));
    }
    
    function endGame() {
        gameState = 'gameover';
        const winner = score1 > score2 ? 'Du' : 'AI';
        saveScore('pong', score1);
        setTimeout(() => {
            if (confirm(`${winner} gewonnen! ${score1}:${score2}\n\nNochmal spielen?`)) {
                reset();
                animate();
            } else {
                returnToMenu();
            }
        }, 100);
    }
    
    function animate() {
        if (gameState !== 'playing') return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        ctx.setLineDash([10, 10]);
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);
        
        if (keys['ArrowUp'] && paddle1.y > 0) paddle1.y -= paddle1.speed;
        if (keys['ArrowDown'] && paddle1.y < canvas.height - paddle1.height) paddle1.y += paddle1.speed;
        
        updateAI();
        
        paddle1.draw();
        paddle2.draw();
        
        ball.update();
        ball.draw();
        
        document.getElementById('gameScore').textContent = `${score1} : ${score2}`;
        document.getElementById('gameExtraInfo').innerHTML = 'First to 10 wins!';
        
        gameLoop = requestAnimationFrame(animate);
    }
    
    reset();
    animate();
}

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ' || e.key.startsWith('Arrow')) {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

window.addEventListener('resize', () => {
    if (currentGame && canvas) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
});
