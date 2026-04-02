const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const speed = 140;

let snake;
let direction;
let nextDirection;
let food;
let score;
let timer = null;
let started = false;
let paused = false;
let gameOver = false;

function initGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { ...direction };
  food = placeFood();
  score = 0;
  started = false;
  paused = false;
  gameOver = false;
  clearTimer();
  updateScore();
  updateStatus("未开始");
  draw();
}

function clearTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function updateScore() {
  scoreEl.textContent = String(score);
}

function updateStatus(text) {
  statusEl.textContent = text;
}

function placeFood() {
  let nextFood;

  do {
    nextFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake && snake.some((segment) => segment.x === nextFood.x && segment.y === nextFood.y));

  return nextFood;
}

function startLoop() {
  clearTimer();
  timer = setInterval(step, speed);
}

function toggleGame() {
  if (gameOver) {
    initGame();
  }

  if (!started) {
    started = true;
    paused = false;
    updateStatus("进行中");
    startLoop();
    return;
  }

  paused = !paused;

  if (paused) {
    clearTimer();
    updateStatus("已暂停");
  } else {
    updateStatus("进行中");
    startLoop();
  }
}

function restartGame() {
  initGame();
}

function setDirection(x, y) {
  const isOpposite = direction.x === -x && direction.y === -y;

  if (!started && !gameOver) {
    started = true;
    paused = false;
    updateStatus("进行中");
    startLoop();
  }

  if (isOpposite || paused || gameOver) {
    return;
  }

  nextDirection = { x, y };
}

function step() {
  direction = { ...nextDirection };

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };
  const willEat = head.x === food.x && head.y === food.y;

  const hitWall =
    head.x < 0 ||
    head.x >= tileCount ||
    head.y < 0 ||
    head.y >= tileCount;

  const bodyToCheck = willEat ? snake : snake.slice(0, -1);
  const hitSelf = bodyToCheck.some((segment) => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    gameOver = true;
    clearTimer();
    updateStatus("游戏结束");
    draw();
    return;
  }

  snake.unshift(head);

  if (willEat) {
    score += 1;
    updateScore();
    food = placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function drawCell(x, y, color, radius = 6) {
  const px = x * gridSize;
  const py = y * gridSize;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(px + 1.5, py + 1.5, gridSize - 3, gridSize - 3, radius);
  ctx.fill();
}

function drawOverlay(text) {
  ctx.fillStyle = "rgba(47, 42, 36, 0.55)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 30px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  snake.forEach((segment, index) => {
    const color = index === 0 ? "#2d8f5a" : "#58b67f";
    drawCell(segment.x, segment.y, color, index === 0 ? 8 : 6);
  });

  drawCell(food.x, food.y, "#d94b4b", 10);

  if (!started) {
    drawOverlay("按方向键开始");
  } else if (paused) {
    drawOverlay("已暂停");
  } else if (gameOver) {
    drawOverlay("游戏结束");
  }
}

document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const map = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 }
  };

  const move = map[key];

  if (!move) {
    if (key === " ") {
      event.preventDefault();
      toggleGame();
    }
    return;
  }

  event.preventDefault();
  setDirection(move.x, move.y);
});

startBtn.addEventListener("click", toggleGame);
restartBtn.addEventListener("click", restartGame);

initGame();
