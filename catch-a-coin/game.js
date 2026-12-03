// ====== 1. Referensi Elemen DOM ======
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const timerStat = document.getElementById("timerStat");
const startScreen = document.getElementById("startScreen");
const endScreen = document.getElementById("endScreen");
const endTitle = document.getElementById("endTitle");
const endMessage = document.getElementById("endMessage");

// ====== 2. Konfigurasi & State Game ======
const GAME_CONFIG = {
  targetScore: 10,
  duration: 60,
  safeSpawnDistance: 100,
  spawnMargin: 35
};

const keys = {};
let gameState = "START"; // START | PLAYING | WIN | GAME_OVER
let score = 0;
let timeLeft = GAME_CONFIG.duration;
let lastFrame = 0;
let particles = [];
let floatingTexts = [];
let playerFlashUntil = 0;

const player = { x: 400, y: 225, radius: 17, speed: 260 };
const coin = { x: 200, y: 150, radius: 12 };

// ====== 3. Audio Feedback (Web Audio API) ======
let audioContext = null;

function playTone(frequency, duration, type = "sine", volume = 0.12) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    audioContext = audioContext || new AudioCtx();
    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch {
    // Abaikan jika browser memblokir autoplay audio sebelum interaksi
  }
}

function playCoinSound() {
  playTone(880, 0.12, "sine", 0.13);
  setTimeout(() => playTone(1320, 0.16, "sine", 0.10), 75);
}

function playEndSound(isWin) {
  if (isWin) {
    playTone(523, 0.18);
    setTimeout(() => playTone(659, 0.18), 150);
    setTimeout(() => playTone(784, 0.3), 300);
  } else {
    playTone(330, 0.25, "triangle");
    setTimeout(() => playTone(220, 0.4, "triangle"), 220);
  }
}

// ====== 4. Inisialisasi & Kontrol Siklus Game ======
function resetGame() {
  score = 0;
  timeLeft = GAME_CONFIG.duration;
  player.x = canvas.width / 2;
  player.y = canvas.height / 2;
  particles = [];
  floatingTexts = [];
  playerFlashUntil = 0;
  placeCoin();
  updateHUD();
}

function startGame() {
  resetGame();
  gameState = "PLAYING";
  startScreen.classList.add("hidden");
  endScreen.classList.add("hidden");
  lastFrame = performance.now();
}

function placeCoin() {
  const margin = GAME_CONFIG.spawnMargin;
  let attempts = 0;

  do {
    coin.x = margin + Math.random() * (canvas.width - margin * 2);
    coin.y = margin + Math.random() * (canvas.height - margin * 2);
    attempts++;
  } while (
    Math.hypot(coin.x - player.x, coin.y - player.y) < GAME_CONFIG.safeSpawnDistance &&
    attempts < 50
  );
}

function updateHUD() {
  const displayTime = Math.max(0, Math.ceil(timeLeft));
  scoreText.textContent = `${score} / ${GAME_CONFIG.targetScore}`;
  timerText.textContent = displayTime;
  timerStat.classList.toggle("warning", gameState === "PLAYING" && displayTime <= 10);
}

// ====== 5. Input Keyboard ======
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }

  // Shortcut mulai / ulang game lewat keyboard
  if ((key === "enter" || key === " ") && gameState !== "PLAYING") {
    startGame();
    return;
  }

  if (key === "r" && gameState === "PLAYING") {
    startGame();
    return;
  }

  keys[key] = true;
});

window.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  for (const key in keys) keys[key] = false;
});

// ====== 6. Logika Update Gameplay ======
function updatePlayerMovement(deltaTime) {
  let dx = 0;
  let dy = 0;

  if (keys["arrowleft"] || keys["a"]) dx -= 1;
  if (keys["arrowright"] || keys["d"]) dx += 1;
  if (keys["arrowup"] || keys["w"]) dy -= 1;
  if (keys["arrowdown"] || keys["s"]) dy += 1;

  // Normalisasi vektor agar kecepatan diagonal konsisten
  const length = Math.hypot(dx, dy);
  if (length > 0) {
    dx /= length;
    dy /= length;
  }

  player.x += dx * player.speed * deltaTime;
  player.y += dy * player.speed * deltaTime;

  // Batasi player di dalam area canvas
  player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));
}

function checkCoinCollision(now) {
  const distance = Math.hypot(player.x - coin.x, player.y - coin.y);
  if (distance >= player.radius + coin.radius) return;

  score += 1;
  playerFlashUntil = now + 180;
  createParticles(coin.x, coin.y);
  createFloatingText(coin.x, coin.y - 12, "+1");
  playCoinSound();
  placeCoin();
  updateHUD();

  if (score >= GAME_CONFIG.targetScore) {
    finishGame(true);
  }
}

function updateTimer(deltaTime) {
  timeLeft -= deltaTime;
  if (timeLeft <= 0) {
    timeLeft = 0;
    updateHUD();
    finishGame(false);
    return;
  }
  updateHUD();
}

function updateEffects(deltaTime) {
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.x += p.vx * deltaTime;
    p.y += p.vy * deltaTime;
    p.life -= deltaTime;
  }

  floatingTexts = floatingTexts.filter((t) => t.life > 0);
  for (const t of floatingTexts) {
    t.y -= 36 * deltaTime;
    t.life -= deltaTime;
  }
}

function update(deltaTime, now) {
  updatePlayerMovement(deltaTime);
  checkCoinCollision(now);
  if (gameState === "PLAYING") {
    updateTimer(deltaTime);
  }
}

// ====== 7. Efek & Rendering Canvas ======
function createParticles(x, y) {
  for (let i = 0; i < 12; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 150;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45,
      maxLife: 0.45
    });
  }
}

function createFloatingText(x, y, text) {
  floatingTexts.push({ x, y, text, life: 0.6, maxLife: 0.6 });
}

function drawBackground() {
  ctx.fillStyle = "#101d32";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(130, 165, 210, 0.10)";
  ctx.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y <= canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawCoin(now) {
  const pulse = 1 + Math.sin(now / 130) * 0.10;
  ctx.save();
  ctx.translate(coin.x, coin.y);
  ctx.scale(pulse, pulse);

  ctx.shadowColor = "#ffd166";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#fff0b3";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, coin.radius - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlayer(now) {
  const flashing = now < playerFlashUntil;
  ctx.save();
  ctx.shadowColor = flashing ? "#ffffff" : "#4dd9ff";
  ctx.shadowBlur = flashing ? 28 : 16;
  ctx.fillStyle = flashing ? "#ffffff" : "#4dd9ff";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#12304b";
  ctx.beginPath();
  ctx.arc(player.x - 5, player.y - 3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(player.x + 5, player.y - 3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEffects() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  for (const t of floatingTexts) {
    ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
    ctx.fillStyle = "#fff0b3";
    ctx.fillText(t.text, t.x, t.y);
  }

  ctx.globalAlpha = 1;
}

function draw(now) {
  drawBackground();
  drawCoin(now);
  drawPlayer(now);
  drawEffects();
}

// ====== 8. Kondisi Menang / Game Over ======
function finishGame(isWin) {
  if (gameState !== "PLAYING") return;

  gameState = isWin ? "WIN" : "GAME_OVER";
  updateHUD();
  playEndSound(isWin);

  endTitle.textContent = isWin ? "🎉 YOU WIN!" : "⏰ GAME OVER";
  endMessage.textContent = isWin
    ? `Keren! Kamu berhasil mengumpulkan ${score} coin dengan sisa waktu ${Math.ceil(timeLeft)} detik.`
    : `Waktu habis! Score akhir kamu: ${score} / ${GAME_CONFIG.targetScore} coin.`;
  endScreen.classList.remove("hidden");
}

// ====== 9. Game Loop Utama ======
function gameLoop(timestamp) {
  const deltaTime = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.05) : 0;
  lastFrame = timestamp;

  if (gameState === "PLAYING") {
    update(deltaTime, timestamp);
  }
  updateEffects(deltaTime);
  draw(timestamp);

  requestAnimationFrame(gameLoop);
}

// ====== 10. Event Listener Tombol ======
["startButton", "restartButton", "playAgainButton"].forEach((id) => {
  document.getElementById(id).addEventListener("click", (event) => {
    event.currentTarget.blur();
    startGame();
  });
});

resetGame();
requestAnimationFrame(gameLoop);