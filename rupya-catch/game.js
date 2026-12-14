"use strict";
/* ============================================================
   Rupya Catch — Coin Catch Game
   Coins pakdo (+10), sunehra coin (+50), bomb se bacho (-1 life)
   60 second round, 3 lives, level badhne par speed badhti hai.
   ============================================================ */

// ---------------- Language (Hindi / English) ----------------
const STRINGS = {
  hi: {
    tagline: "Coins pakdo, bomb se bacho!",
    score: "Score", best: "Best", time: "Time", lives: "Life", level: "Level",
    howTitle: "Kaise khelein?",
    how1: "🪙 Coin pakdo = +10 point",
    how2: "⭐ Sunehra coin = +50 point",
    how3: "💣 Bomb pakda = 1 life gayi!",
    how4: "👆 Finger / mouse ghumao, ya ← → dabao",
    how5: "⏱️ 60 second me sabse zyada score banao",
    play: "▶ Khelo!",
    paused: "Ruka hua hai",
    resume: "▶ Phir shuru karo",
    gameOver: "Game Khatm!",
    yourScore: "Tumhara score",
    newBest: "🏆 Naya Best Score!",
    reward: "🎁 Extra life ke liye ad dekho (demo)",
    rewardUsed: "🎁 Extra life mil gayi!",
    playAgain: "↻ Phir khelo",
    share: "📤 Score share karo",
    pause: "⏸ Ruko",
    restart: "↻ Restart",
    adHere: "Ad yahan aayega / Your ad here",
    privacy: "Privacy Policy",
    interTitle: "Yahan full-screen ad aayega",
    interSub: "Real ad AdSense / AdMob approval ke baad dikhega",
    rewardTitle: "Demo ad chal raha hai…",
    rewardSub: "Khatm hote hi +1 life aur +20 second milenge",
    closeAd: "✕ Ad band karo",
    copied: "Score copy ho gaya! Kahin bhi paste karke share karo.",
    shareText: function (s) { return "Maine Rupya Catch me " + s + " score banaya! 🪙 Tum kitna bana sakte ho?"; }
  },
  en: {
    tagline: "Catch the coins, avoid the bombs!",
    score: "Score", best: "Best", time: "Time", lives: "Lives", level: "Level",
    howTitle: "How to play?",
    how1: "🪙 Catch a coin = +10 points",
    how2: "⭐ Gold coin = +50 points",
    how3: "💣 Catch a bomb = lose 1 life!",
    how4: "👆 Move finger / mouse, or press ← →",
    how5: "⏱️ Score as much as you can in 60 seconds",
    play: "▶ Play!",
    paused: "Paused",
    resume: "▶ Resume",
    gameOver: "Game Over!",
    yourScore: "Your score",
    newBest: "🏆 New Best Score!",
    reward: "🎁 Watch ad for extra life (demo)",
    rewardUsed: "🎁 Extra life used!",
    playAgain: "↻ Play again",
    share: "📤 Share score",
    pause: "⏸ Pause",
    restart: "↻ Restart",
    adHere: "Your ad here / Ad yahan aayega",
    privacy: "Privacy Policy",
    interTitle: "A full-screen ad will appear here",
    interSub: "Real ads show after AdSense / AdMob approval",
    rewardTitle: "Demo ad is playing…",
    rewardSub: "When it ends you get +1 life and +20 seconds",
    closeAd: "✕ Close ad",
    copied: "Score copied! Paste it anywhere to share.",
    shareText: function (s) { return "I scored " + s + " in Rupya Catch! 🪙 Can you beat it?"; }
  }
};

let lang = localStorage.getItem("rupyaCatchLang") || "hi";
if (lang !== "hi" && lang !== "en") lang = "hi";

function t(key) { return STRINGS[lang][key] || key; }

function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    const key = el.getAttribute("data-i18n");
    if (STRINGS[lang][key]) el.textContent = STRINGS[lang][key];
  });
  document.getElementById("langBtn").textContent = lang === "hi" ? "EN" : "हिंदी";
  updateRewardButton();
}

// ---------------- DOM ----------------
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const W = canvas.width;   // 420
const H = canvas.height;  // 600

const el = {
  score: document.getElementById("scoreVal"),
  best: document.getElementById("bestVal"),
  time: document.getElementById("timeVal"),
  lives: document.getElementById("livesVal"),
  level: document.getElementById("levelVal"),
  startPanel: document.getElementById("startPanel"),
  pausePanel: document.getElementById("pausePanel"),
  overPanel: document.getElementById("overPanel"),
  finalScore: document.getElementById("finalScore"),
  newBest: document.getElementById("newBest"),
  rewardBtn: document.getElementById("rewardBtn"),
  shareMsg: document.getElementById("shareMsg"),
  interstitial: document.getElementById("interstitial"),
  interCloseBtn: document.getElementById("interCloseBtn"),
  rewarded: document.getElementById("rewarded"),
  rewardCount: document.getElementById("rewardCount"),
  muteBtn: document.getElementById("muteBtn")
};

// ---------------- Game state ----------------
const ROUND_SECONDS = 60;
let state = "ready"; // ready | playing | paused | over
let score = 0;
let best = parseInt(localStorage.getItem("rupyaCatchBest") || "0", 10) || 0;
let lives = 3;
let timeLeft = ROUND_SECONDS;
let level = 1;
let items = [];        // falling coins / bombs
let popups = [];       // "+10" floating text
let spawnTimer = 0;
let elapsed = 0;       // seconds played this round (for level-ups)
let rewardUsed = false;
let shake = 0;         // screen shake after bomb
let lastTs = null;
let rafId = null;

const basket = { x: W / 2, w: 96, h: 52, y: H - 78, targetX: W / 2 };
const keys = { left: false, right: false };

// ---------------- Sound (WebAudio, no files) ----------------
let audioCtx = null;
let muted = localStorage.getItem("rupyaCatchMuted") === "1";

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}

function beep(freq, dur, type, vol, slideTo) {
  if (muted || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
  gain.gain.setValueAtTime(vol || 0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

const sfx = {
  coin: function () { beep(950, 0.12, "sine", 0.16, 1400); },
  gold: function () { beep(1200, 0.14, "triangle", 0.18, 1800); setTimeout(function () { beep(1800, 0.16, "triangle", 0.15); }, 70); },
  bomb: function () { beep(220, 0.35, "sawtooth", 0.2, 55); },
  miss: function () { beep(320, 0.1, "sine", 0.06, 240); },
  over: function () { beep(660, 0.18, "triangle", 0.16); setTimeout(function () { beep(520, 0.18, "triangle", 0.16); }, 160); setTimeout(function () { beep(390, 0.3, "triangle", 0.16); }, 320); },
  life: function () { beep(740, 0.15, "triangle", 0.17, 1180); }
};

function updateMuteButton() { el.muteBtn.textContent = muted ? "🔇" : "🔊"; }

// ---------------- HUD ----------------
function updateHud() {
  el.score.textContent = score;
  el.best.textContent = best;
  el.time.textContent = Math.max(0, Math.ceil(timeLeft));
  el.time.style.color = timeLeft <= 10 && state === "playing" ? "#FF8A8A" : "";
  let hearts = "";
  for (let i = 0; i < Math.max(0, lives); i++) hearts += "❤️";
  el.lives.textContent = hearts || "💔";
  el.level.textContent = level;
}

function updateRewardButton() {
  if (!el.rewardBtn) return;
  el.rewardBtn.disabled = rewardUsed;
  el.rewardBtn.textContent = rewardUsed ? t("rewardUsed") : t("reward");
}

// ---------------- Items ----------------
function spawnItem() {
  const r = Math.random();
  let type = "coin";
  if (r < 0.10) type = "gold";        // 10% gold coin
  else if (r < 0.30) type = "bomb";   // 20% bomb
  const radius = type === "gold" ? 20 : 19;
  items.push({
    type: type,
    x: radius + Math.random() * (W - radius * 2),
    y: -30,
    r: radius,
    vy: 175 + level * 32 + Math.random() * 70, // px per second, faster each level
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 4
  });
}

function addPopup(x, y, text, color) {
  popups.push({ x: x, y: y, text: text, color: color, life: 0.85 });
}

// ---------------- Drawing ----------------
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#16395C");
  g.addColorStop(0.55, "#102A43");
  g.addColorStop(1, "#0B4A3A");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // soft city skyline silhouettes
  ctx.fillStyle = "rgba(255,248,231,0.07)";
  const buildings = [ [0,150,52],[58,210,44],[108,120,60],[174,240,40],[220,160,56],[282,220,46],[334,135,52],[392,190,40] ];
  buildings.forEach(function (b) { ctx.fillRect(b[0], H - 92 - b[1], b[2], b[1]); });

  // ground
  ctx.fillStyle = "#0E7C61";
  ctx.fillRect(0, H - 26, W, 26);
  ctx.fillStyle = "rgba(255,248,231,0.25)";
  ctx.fillRect(0, H - 26, W, 3);
}

function drawCoin(item) {
  const squash = Math.abs(Math.cos(item.spin)) * 0.55 + 0.45; // coin flip effect
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.scale(squash, 1);
  const g = ctx.createRadialGradient(-item.r * 0.35, -item.r * 0.35, item.r * 0.15, 0, 0, item.r);
  if (item.type === "gold") {
    g.addColorStop(0, "#FFF6C9"); g.addColorStop(0.55, "#FFD23F"); g.addColorStop(1, "#E09A00");
  } else {
    g.addColorStop(0, "#FFE9A8"); g.addColorStop(0.6, "#F4B400"); g.addColorStop(1, "#C98A00");
  }
  ctx.beginPath();
  ctx.arc(0, 0, item.r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = item.type === "gold" ? "#FFF3C4" : "#FFE1A0";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, item.r * 0.72, 0, Math.PI * 2);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgba(122,82,0,0.55)";
  ctx.stroke();
  ctx.fillStyle = "#7A5200";
  ctx.font = "900 " + Math.round(item.r * 1.05) + "px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(item.type === "gold" ? "★" : "₹", 0, 1);
  ctx.restore();
}

function drawBomb(item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  // fuse spark
  ctx.strokeStyle = "#C9A227";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -item.r + 2);
  ctx.quadraticCurveTo(8, -item.r - 10, 15, -item.r - 8);
  ctx.stroke();
  ctx.fillStyle = "#FFB020";
  ctx.beginPath();
  ctx.arc(16, -item.r - 8, 4.5 + Math.sin(performance.now() / 60) * 1.4, 0, Math.PI * 2);
  ctx.fill();
  // body
  const g = ctx.createRadialGradient(-7, -7, 4, 0, 0, item.r);
  g.addColorStop(0, "#5A6672"); g.addColorStop(0.5, "#232A31"); g.addColorStop(1, "#0B0F13");
  ctx.beginPath();
  ctx.arc(0, 0, item.r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = "#FF5A5A";
  ctx.font = "900 " + Math.round(item.r * 0.95) + "px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", 0, 1);
  ctx.restore();
}

function drawBasket() {
  const x = basket.x - basket.w / 2;
  const y = basket.y;
  ctx.save();
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(basket.x, H - 22, basket.w * 0.52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // body (trapezoid wallet/basket)
  const g = ctx.createLinearGradient(0, y, 0, y + basket.h);
  g.addColorStop(0, "#B07A3F");
  g.addColorStop(1, "#7C4F22");
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + basket.w, y);
  ctx.lineTo(x + basket.w - 14, y + basket.h);
  ctx.quadraticCurveTo(basket.x, y + basket.h + 6, x + 14, y + basket.h);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  // rim
  ctx.fillStyle = "#8D5A2B";
  roundRect(x - 4, y - 9, basket.w + 8, 16, 8);
  ctx.fill();
  ctx.fillStyle = "#F4B400";
  roundRect(x - 4, y - 9, basket.w + 8, 5, 3);
  ctx.fill();
  // weave lines
  ctx.strokeStyle = "rgba(70,42,14,0.55)";
  ctx.lineWidth = 3;
  [0.42, 0.68].forEach(function (f) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + basket.h * f);
    ctx.lineTo(x + basket.w - 8, y + basket.h * f);
    ctx.stroke();
  });
  // rupee mark
  ctx.fillStyle = "#FFE9A8";
  ctx.font = "900 22px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("₹", basket.x, y + basket.h * 0.56);
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function draw() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }
  drawBackground();
  items.forEach(function (item) {
    if (item.type === "bomb") drawBomb(item); else drawCoin(item);
  });
  drawBasket();
  popups.forEach(function (p) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.85));
    ctx.fillStyle = p.color;
    ctx.font = "900 24px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.text, p.x, p.y);
    ctx.globalAlpha = 1;
  });
  ctx.restore();
}

// ---------------- Game flow ----------------
function resetRound() {
  score = 0;
  lives = 3;
  timeLeft = ROUND_SECONDS;
  level = 1;
  elapsed = 0;
  items = [];
  popups = [];
  spawnTimer = 0.25;
  rewardUsed = false;
  shake = 0;
  basket.x = W / 2;
  basket.targetX = W / 2;
  updateHud();
  updateRewardButton();
}

function startGame() {
  ensureAudio();
  resetRound();
  state = "playing";
  el.startPanel.classList.add("hidden");
  el.pausePanel.classList.add("hidden");
  el.overPanel.classList.add("hidden");
  el.shareMsg.textContent = "";
  lastTs = null;
  if (!rafId) rafId = requestAnimationFrame(loop);
  updateHud();
}

function pauseGame() {
  if (state !== "playing") return;
  state = "paused";
  el.pausePanel.classList.remove("hidden");
}

function resumeGame() {
  if (state !== "paused") return;
  ensureAudio();
  state = "playing";
  el.pausePanel.classList.add("hidden");
  lastTs = null;
}

function endGame() {
  state = "over";
  sfx.over();
  const isNewBest = score > best;
  if (isNewBest) {
    best = score;
    localStorage.setItem("rupyaCatchBest", String(best));
  }
  el.finalScore.textContent = score;
  el.newBest.classList.toggle("hidden", !isNewBest);
  updateRewardButton();
  el.overPanel.classList.remove("hidden");
  updateHud();
  draw();
}

function continueWithReward() {
  // Rewarded demo ad ke baad: +1 life, +20 second, game continue.
  rewardUsed = true;
  lives += 1;
  timeLeft += 20;
  items = items.filter(function (i) { return i.type !== "bomb"; });
  state = "playing";
  el.overPanel.classList.add("hidden");
  lastTs = null;
  sfx.life();
  updateHud();
  updateRewardButton();
  if (!rafId) rafId = requestAnimationFrame(loop);
}

// ---------------- Main loop ----------------
function loop(ts) {
  rafId = requestAnimationFrame(loop);
  if (lastTs === null) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (dt > 0.05) dt = 0.05; // tab switch / lag guard

  if (state === "playing") {
    elapsed += dt;
    timeLeft -= dt;
    level = 1 + Math.floor(elapsed / 15); // har 15 second me level up

    // basket movement: keyboard + smooth follow finger/mouse
    const keySpeed = 460;
    if (keys.left) basket.targetX -= keySpeed * dt;
    if (keys.right) basket.targetX += keySpeed * dt;
    basket.targetX = Math.max(basket.w / 2, Math.min(W - basket.w / 2, basket.targetX));
    basket.x += (basket.targetX - basket.x) * Math.min(1, dt * 18);
    basket.x = Math.max(basket.w / 2, Math.min(W - basket.w / 2, basket.x));

    // spawn
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      spawnTimer = Math.max(0.34, 0.78 - level * 0.07) * (0.75 + Math.random() * 0.5);
    }

    // items fall + catch check
    const catchY = basket.y + 6;
    items = items.filter(function (item) {
      item.y += item.vy * dt;
      item.spin += item.spinSpeed * dt;
      const caught =
        item.y + item.r >= catchY &&
        item.y - item.r <= basket.y + basket.h &&
        Math.abs(item.x - basket.x) <= basket.w / 2 + item.r * 0.35;
      if (caught) {
        if (item.type === "bomb") {
          lives -= 1;
          shake = 14;
          addPopup(item.x, basket.y - 18, "-1 ❤️", "#FF8A8A");
          sfx.bomb();
          updateHud();
          if (lives <= 0) { endGame(); }
        } else if (item.type === "gold") {
          score += 50;
          addPopup(item.x, basket.y - 18, "+50", "#FFD23F");
          sfx.gold();
          updateHud();
        } else {
          score += 10;
          addPopup(item.x, basket.y - 18, "+10", "#7CF2C8");
          sfx.coin();
          updateHud();
        }
        return false;
      }
      if (item.y - item.r > H) {
        if (item.type !== "bomb") sfx.miss(); // coin miss = koi penalty nahi, sirf sound
        return false;
      }
      return true;
    });

    popups = popups.filter(function (p) {
      p.y -= 55 * dt;
      p.life -= dt;
      return p.life > 0;
    });

    if (shake > 0) shake = Math.max(0, shake - dt * 42);

    if (state === "playing" && timeLeft <= 0) {
      timeLeft = 0;
      endGame();
    }
    updateHud();
  }

  draw();
}

// ---------------- Input: touch / mouse / keyboard ----------------
function pointerToGameX(clientX) {
  const rect = canvas.getBoundingClientRect();
  return (clientX - rect.left) / rect.width * W;
}

canvas.addEventListener("pointerdown", function (e) {
  ensureAudio();
  basket.targetX = pointerToGameX(e.clientX);
});
canvas.addEventListener("pointermove", function (e) {
  if (e.pointerType === "mouse" || e.buttons > 0) {
    basket.targetX = pointerToGameX(e.clientX);
  }
});

window.addEventListener("keydown", function (e) {
  if (e.key === "ArrowLeft") { keys.left = true; e.preventDefault(); }
  if (e.key === "ArrowRight") { keys.right = true; e.preventDefault(); }
  if (e.key === " " || e.key === "Enter") {
    if (state === "ready") startGame();
    else if (state === "paused") resumeGame();
  }
  if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }
});
window.addEventListener("keyup", function (e) {
  if (e.key === "ArrowLeft") keys.left = false;
  if (e.key === "ArrowRight") keys.right = false;
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden && state === "playing") pauseGame();
});

// ---------------- Ads: placeholders + optional real AdSense banner ----------------
function initAds() {
  const cfg = window.ADS_CONFIG || {};
  // Real banner sirf tab load hoga jab Publisher ID + Slot ID dono bhare hon.
  // Khaali hai to demo placeholder hi dikhega — koi fake ad network nahi.
  if (cfg.ADSENSE_CLIENT_ID && cfg.BANNER_SLOT_ID) {
    const banner = document.getElementById("adBanner");
    banner.innerHTML = "";
    banner.style.border = "none";
    banner.style.background = "transparent";
    const ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "inline-block";
    ins.style.width = "320px";
    ins.style.height = "50px";
    ins.setAttribute("data-ad-client", cfg.ADSENSE_CLIENT_ID);
    ins.setAttribute("data-ad-slot", cfg.BANNER_SLOT_ID);
    banner.appendChild(ins);
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      encodeURIComponent(cfg.ADSENSE_CLIENT_ID);
    script.crossOrigin = "anonymous";
    script.onload = function () {
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ad load fail = game chalega */ }
    };
    document.head.appendChild(script);
  }
}

// Interstitial demo: rounds ke beech, 3 second countdown, phir Skip/Close.
let interTimer = null;
function showInterstitial(onClose) {
  let count = 3;
  el.interstitial.classList.remove("hidden");
  el.interCloseBtn.disabled = true;
  el.interCloseBtn.textContent = count + "…";
  clearInterval(interTimer);
  interTimer = setInterval(function () {
    count -= 1;
    if (count > 0) {
      el.interCloseBtn.textContent = count + "…";
    } else {
      clearInterval(interTimer);
      el.interCloseBtn.disabled = false;
      el.interCloseBtn.textContent = t("closeAd");
    }
  }, 1000);
  el.interCloseBtn.onclick = function () {
    clearInterval(interTimer);
    el.interstitial.classList.add("hidden");
    if (onClose) onClose();
  };
}

// Rewarded demo: 3 second countdown, phir extra life.
let rewardTimer = null;
function showRewarded() {
  if (rewardUsed || state !== "over") return;
  let count = 3;
  el.rewarded.classList.remove("hidden");
  el.rewardCount.textContent = count;
  clearInterval(rewardTimer);
  rewardTimer = setInterval(function () {
    count -= 1;
    if (count > 0) {
      el.rewardCount.textContent = count;
    } else {
      clearInterval(rewardTimer);
      el.rewarded.classList.add("hidden");
      continueWithReward();
    }
  }, 1000);
}

// ---------------- Buttons ----------------
document.getElementById("startBtn").addEventListener("click", startGame);
document.getElementById("resumeBtn").addEventListener("click", resumeGame);
document.getElementById("pauseBtn").addEventListener("click", function () {
  if (state === "playing") pauseGame();
  else if (state === "paused") resumeGame();
});
document.getElementById("restartBtn").addEventListener("click", function () {
  ensureAudio();
  startGame();
});
document.getElementById("againBtn").addEventListener("click", function () {
  // Naya round shuru hone se pehle interstitial demo ad (rounds ke beech).
  ensureAudio();
  el.overPanel.classList.add("hidden");
  showInterstitial(function () { startGame(); });
});
el.rewardBtn.addEventListener("click", function () {
  ensureAudio();
  showRewarded();
});
document.getElementById("shareBtn").addEventListener("click", async function () {
  const text = STRINGS[lang].shareText(score);
  const shareData = { title: "Rupya Catch", text: text, url: location.href };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text + " " + location.href);
      el.shareMsg.textContent = t("copied");
    } else {
      el.shareMsg.textContent = text;
    }
  } catch (e) {
    // user ne share cancel kiya — kuch mat karo
  }
});
document.getElementById("langBtn").addEventListener("click", function () {
  lang = lang === "hi" ? "en" : "hi";
  localStorage.setItem("rupyaCatchLang", lang);
  applyLanguage();
});
el.muteBtn.addEventListener("click", function () {
  muted = !muted;
  localStorage.setItem("rupyaCatchMuted", muted ? "1" : "0");
  updateMuteButton();
  if (!muted) { ensureAudio(); sfx.coin(); }
});

// ---------------- Init ----------------
applyLanguage();
updateMuteButton();
resetRound();
initAds();
draw();
rafId = requestAnimationFrame(loop);
