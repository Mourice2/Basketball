let canvas = document.getElementById('court');
let ctx = canvas && canvas.getContext && canvas.getContext('2d');

// Debug: confirm the script is loaded
console.log('game.js loaded');
const W = 680;
const H = 400;

// =====================
// ASSETS & STATE
// =====================
let imagesLoaded = 0;
const totalImages = 2;

const ballImg = new Image();
// path is relative to the HTML page (Html/index.html), so go up one level to reach /images
ballImg.src = "../images/ball.png"; // was "images/ball.png"
ballImg.onload = () => imagesLoaded++;
ballImg.onerror = () => { console.warn('ball image failed to load:', ballImg.src); imagesLoaded++; };

const playerImg = new Image();
playerImg.src = "../images/player.png"; // point to images folder; create a file if you have one
playerImg.onload = () => imagesLoaded++;
playerImg.onerror = () => { console.warn('player image failed to load:', playerImg.src); imagesLoaded++; };

let player = { 
  x: 340,
  y: 200,
  speed: 4,
  size: 40,
  hasBall: true
};

let ball = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  isMoving: false,
  size: 36
};

let playerScore = 0;
let computerScore = 0;

// =====================
// LOGIC FUNCTIONS
// =====================

function update() {
  // 1. Move Player
  if (keys["w"] && player.y > 30) player.y -= player.speed;
  if (keys["s"] && player.y < H - 30) player.y += player.speed;
  if (keys["a"] && player.x > 30) player.x -= player.speed;
  if (keys["d"] && player.x < W - 30) player.x += player.speed;

  // 2. Ball Physics
  if (player.hasBall) {
    ball.x = player.x + 15;
    ball.y = player.y;
    
    // Shoot Logic (Spacebar)
    if (keys[" "]) {
      player.hasBall = false;
      ball.isMoving = true;
      ball.vx = 7; // Shoot right
      ball.vy = (H/2 - ball.y) * 0.05; // Slight aim toward hoop height
    }
  } else {
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Check for Score (Right Hoop)
    if (ball.x > W - 70 && ball.x < W - 40 && Math.abs(ball.y - H/2) < 20) {
      playerScore++;
      resetBall();
    }

    // Reset if out of bounds
    if (ball.x > W || ball.x < 0 || ball.y > H || ball.y < 0) {
      resetBall();
    }
  }
}

function resetBall() {
  player.hasBall = true;
  ball.isMoving = false;
  ball.vx = 0;
  ball.vy = 0;
  updateScoreboard();
}

// =====================
// DRAW FUNCTIONS
// =====================

function drawCourt() {
  // Floor
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(0, 0, W, H);

  // Hardwood plank lines
  ctx.strokeStyle = '#7a3e10';
  ctx.lineWidth = 0.5;
  for (let y = 0; y < H; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // All court markings share this style
  ctx.strokeStyle = '#f0c060';
  ctx.lineWidth = 2;

  // Boundary
  ctx.strokeRect(20, 15, W - 40, H - 30);

  // Half-court line
  ctx.beginPath();
  ctx.moveTo(W / 2, 15);
  ctx.lineTo(W / 2, H - 15);
  ctx.stroke();

  // Center circle
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 50, 0, Math.PI * 2);
  ctx.stroke();

  // Left paint (key)
  ctx.strokeRect(20, H / 2 - 55, 110, 110);

  // Left free-throw arc
  ctx.beginPath();
  ctx.arc(130, H / 2, 55, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  // Right paint (key)
  ctx.strokeRect(W - 130, H / 2 - 55, 110, 110);

  // Right free-throw arc
  ctx.beginPath();
  ctx.arc(W - 130, H / 2, 55, Math.PI / 2, -Math.PI / 2);
  ctx.stroke();

  // Left 3-point arc
  ctx.beginPath();
  ctx.arc(55, H / 2, 160, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();

  // Right 3-point arc
  ctx.beginPath();
  ctx.arc(W - 55, H / 2, 160, Math.PI * 0.55, Math.PI * 1.45);
  ctx.stroke();
}

function drawHoop(x, y, side) {
  // Backboard
  ctx.fillStyle = '#ffffff';
  let boardX = side === 'left' ? x - 6 : x + 2;
  ctx.fillRect(boardX, y - 30, 4, 60);

  // Rim
  ctx.strokeStyle = '#ff3300';
  ctx.lineWidth = 3;
  let rimX = side === 'left' ? x + 4 : x - 18;
  ctx.strokeRect(rimX, y - 8, 14, 14);

  // Net lines
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(rimX + 1 + i * 3, y + 6);
    ctx.lineTo(rimX + 2 + i * 3, y + 20);
    ctx.stroke();
  }

  // Net bottom connector
  ctx.beginPath();
  ctx.moveTo(rimX + 2, y + 20);
  ctx.lineTo(rimX + 14, y + 20);
  ctx.stroke();
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  drawCourt();
  drawHoop(55, H / 2, 'left');
  drawHoop(W - 55, H / 2, 'right');

  // Draw Player
  // Draw Player only if image available
  if (playerImg && playerImg.complete && playerImg.naturalWidth !== 0) {
    ctx.drawImage(playerImg, player.x - 20, player.y - 20, 40, 40);
  }

  // Draw Ball (use ball.size for both image and fallback)
  const bs = ball.size;
  if (ballImg && ballImg.complete && ballImg.naturalWidth !== 0) {
    ctx.drawImage(ballImg, ball.x - bs/2, ball.y - bs/2, bs, bs);
  } else {
    ctx.fillStyle = '#ffcc33';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, bs/2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// =====================
// CORE ENGINE
// =====================
let keys = {};

function wireControllerButtons() {
  // Buttons that emulate keys have data-key attributes
  document.querySelectorAll('[data-key]').forEach(btn => {
    const key = btn.getAttribute('data-key');
    btn.addEventListener('touchstart', e => { e.preventDefault(); keys[key] = true; });
    btn.addEventListener('touchend', e => { e.preventDefault(); keys[key] = false; });
    btn.addEventListener('mousedown', e => { e.preventDefault(); keys[key] = true; });
    btn.addEventListener('mouseup', e => { e.preventDefault(); keys[key] = false; });
    // For accessibility/click
    btn.addEventListener('click', e => { e.preventDefault(); /* toggle briefly */ keys[key] = true; setTimeout(()=> keys[key]=false, 120); });
  });

  // Start/Select can be wired to actions if needed
  document.querySelectorAll('[data-action]').forEach(btn => {
    const action = btn.getAttribute('data-action');
    btn.addEventListener('click', () => {
      if (action === 'start') { /* placeholder */ }
      if (action === 'select') { /* placeholder */ }
    });
  });
}

window.addEventListener('keydown', e => keys[e.key] = true);
window.addEventListener('keyup', e => keys[e.key] = false);

function gameLoop() {
  // Only start once images are ready
  if (imagesLoaded >= totalImages) {
    update();
    draw();
  } else {
    // Loading Screen
    ctx.fillStyle = "white";
    ctx.font = '16px sans-serif';
    ctx.clearRect(0,0,W,H);
    ctx.fillText("Loading Assets...", W/2 - 30, H/2);
  }
  requestAnimationFrame(gameLoop);
}

function updateScoreboard() {
  const pScore = document.getElementById('playerScore');
  const cScore = document.getElementById('computerScore');
  if(pScore) pScore.textContent = `Player Score: ${playerScore}`;
  if(cScore) cScore.textContent = `Computer Score: ${computerScore}`;
}

// Ensure DOM is ready before querying elements and starting the loop
document.addEventListener('DOMContentLoaded', () => {
  // Re-acquire canvas in case it wasn't present earlier
  canvas = document.getElementById('court');
  ctx = canvas && canvas.getContext && canvas.getContext('2d');

  // Safety: if no canvas, abort
  if (!canvas || !ctx) {
    console.warn('Canvas or context not available');
    return;
  }

  // Wire on-screen controller
  wireControllerButtons();

  // Initial scoreboard render
  updateScoreboard();

  // Start main loop
  requestAnimationFrame(gameLoop);
});