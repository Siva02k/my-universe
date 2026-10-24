/**
 * ========================================================
 * EXACT LOCK & PASSWORD BEHAVIOR - MY UNIVERSE
 * ========================================================
 */

// 1. CONFIGURABLE PASSWORD CONSTANT (Easy to change)
const CORRECT_PASSWORD = "4010";

// State tracking
let wrongAttemptCount = 0;
let isUnlocking = false;
let audioContext = null;
let isMusicPlaying = false;
let bgmIntervalId = null;

// DOM Elements
const lockScreen = document.getElementById("lockScreen");
const mainWebsite = document.getElementById("mainWebsite");
const sorryPopup = document.getElementById("sorryPopup");
const sorryModalCard = document.getElementById("sorryModalCard");
const openHeartBtn = document.getElementById("openHeartBtn");
const unlockBtn = document.getElementById("unlockBtn");
const lockMessage = document.getElementById("lockMessage");
const heartLockWidget = document.getElementById("heartLockWidget");
const iconLocked = document.getElementById("iconLocked");
const iconUnlocked = document.getElementById("iconUnlocked");
const pinInputGroup = document.getElementById("pinInputGroup");
const digitInputs = [
  document.getElementById("digit-0"),
  document.getElementById("digit-1"),
  document.getElementById("digit-2"),
  document.getElementById("digit-3")
];
const lockCanvas = document.getElementById("lockCanvas");
const particlesOverlay = document.getElementById("particlesOverlay");
const restartLockBtn = document.getElementById("restartLockBtn");
const footerRestartBtn = document.getElementById("footerRestartBtn");
const musicToggleBtn = document.getElementById("musicToggleBtn");
const musicIcon = document.getElementById("musicIcon");

// ========================================================
// SOUND SYNTHESIZER (Web Audio API - No external files needed)
// ========================================================
function initAudio() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioContext = new AudioCtx();
    }
  }
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playTone(freq, type = "sine", duration = 0.25, volume = 0.15) {
  try {
    initAudio();
    if (!audioContext) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioContext.currentTime);
    
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioContext.destination);
    
    osc.start();
    osc.stop(audioContext.currentTime + duration);
  } catch (e) {
    // Audio errors silently ignored if user blocked sound
  }
}

function playDigitChime(index) {
  const notes = [523.25, 587.33, 659.25, 783.99]; // C5, D5, E5, G5
  playTone(notes[index % notes.length], "sine", 0.15, 0.12);
}

function playWrongSound() {
  playTone(220, "triangle", 0.35, 0.2);
}

function playSuccessMelody() {
  const chord = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  chord.forEach((freq, i) => {
    setTimeout(() => {
      playTone(freq, "sine", 0.45, 0.18);
    }, i * 90);
  });
}

function playUnlockChime() {
  const arpeggio = [659.25, 783.99, 987.77, 1318.51, 1567.98];
  arpeggio.forEach((freq, i) => {
    setTimeout(() => {
      playTone(freq, "sine", 0.6, 0.2);
    }, i * 110);
  });
}

// Romantic Background Music Synthesizer
const romanticNotes = [
  261.63, 329.63, 392.00, 493.88, 523.25, 392.00, 329.63, 293.66,
  261.63, 349.23, 440.00, 523.25, 440.00, 349.23, 329.63, 293.66
];
let bgmNoteIndex = 0;

function toggleMusic() {
  initAudio();
  if (isMusicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
}

function startMusic() {
  isMusicPlaying = true;
  musicIcon.textContent = "💖 🎶";
  if (bgmIntervalId) clearInterval(bgmIntervalId);
  bgmIntervalId = setInterval(() => {
    if (!isMusicPlaying) return;
    const note = romanticNotes[bgmNoteIndex % romanticNotes.length];
    playTone(note, "sine", 0.65, 0.08);
    bgmNoteIndex++;
  }, 420);
}

function stopMusic() {
  isMusicPlaying = false;
  musicIcon.textContent = "🎵";
  if (bgmIntervalId) {
    clearInterval(bgmIntervalId);
    bgmIntervalId = null;
  }
}

// ========================================================
// AMBIENT PARTICLES & FLOATING HEARTS CANVAS
// ========================================================
function initAmbientCanvas() {
  if (!lockCanvas) return;
  const ctx = lockCanvas.getContext("2d");
  let width = (lockCanvas.width = window.innerWidth);
  let height = (lockCanvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = lockCanvas.width = window.innerWidth;
    height = lockCanvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = 45;

  class HeartParticle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 30;
      this.size = Math.random() * 14 + 10;
      this.speedY = Math.random() * 0.9 + 0.35;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.alpha = Math.random() * 0.45 + 0.2;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.02;
      this.color = Math.random() > 0.4 ? "#ff3366" : "#ff7597";
    }

    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      this.rotation += this.rotSpeed;

      if (this.y < -40 || this.x < -30 || this.x > width + 30) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;

      // Draw SVG Heart Path
      const s = this.size / 15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-5 * s, -8 * s, -14 * s, -2 * s, -14 * s, 6 * s);
      ctx.bezierCurveTo(-14 * s, 13 * s, -7 * s, 19 * s, 0, 24 * s);
      ctx.bezierCurveTo(7 * s, 19 * s, 14 * s, 13 * s, 14 * s, 6 * s);
      ctx.bezierCurveTo(14 * s, -2 * s, 5 * s, -8 * s, 0, 0);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  // Twinkling stars
  const stars = [];
  for (let i = 0; i < 60; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.8,
      alpha: Math.random() * 0.7 + 0.2,
      flickerSpeed: Math.random() * 0.03 + 0.01
    });
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new HeartParticle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw stars
    stars.forEach(s => {
      s.alpha += s.flickerSpeed;
      if (s.alpha > 0.8 || s.alpha < 0.2) s.flickerSpeed = -s.flickerSpeed;
      ctx.fillStyle = `rgba(255, 230, 240, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw floating hearts
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(animate);
  }

  animate();
}

// ========================================================
// 4-DIGIT PIN INPUT BEHAVIOR
// ========================================================
function setupPinInputs() {
  digitInputs.forEach((input, index) => {
    // Focus first input automatically on load
    if (index === 0) {
      setTimeout(() => input.focus(), 300);
    }

    // Input event (digit entry)
    input.addEventListener("input", (e) => {
      initAudio();
      const val = e.target.value.replace(/[^0-9]/g, "");
      e.target.value = val ? val.slice(-1) : "";

      if (e.target.value) {
        input.classList.add("filled");
        playDigitChime(index);
        createDigitSparkle(input);

        // Auto move to next input if available
        if (index < digitInputs.length - 1) {
          digitInputs[index + 1].focus();
        } else {
          // All 4 digits entered, automatically check password
          checkPasswordAttempt();
        }
      } else {
        input.classList.remove("filled");
      }
    });

    // Keydown navigation (Backspace, Arrow keys, Enter)
    input.addEventListener("keydown", (e) => {
      initAudio();
      if (e.key === "Backspace") {
        if (!input.value && index > 0) {
          e.preventDefault();
          digitInputs[index - 1].focus();
          digitInputs[index - 1].value = "";
          digitInputs[index - 1].classList.remove("filled");
        }
      } else if (e.key === "ArrowLeft" && index > 0) {
        digitInputs[index - 1].focus();
      } else if (e.key === "ArrowRight" && index < digitInputs.length - 1) {
        digitInputs[index + 1].focus();
      } else if (e.key === "Enter") {
        e.preventDefault();
        checkPasswordAttempt();
      }
    });

    // Paste support (support pasting "4010" into any box)
    input.addEventListener("paste", (e) => {
      e.preventDefault();
      initAudio();
      const pasted = (e.clipboardData || window.clipboardData).getData("text");
      const digits = pasted.replace(/[^0-9]/g, "").slice(0, 4);

      if (digits.length > 0) {
        for (let i = 0; i < 4; i++) {
          if (i < digits.length) {
            digitInputs[i].value = digits[i];
            digitInputs[i].classList.add("filled");
          } else {
            digitInputs[i].value = "";
            digitInputs[i].classList.remove("filled");
          }
        }

        if (digits.length >= 4) {
          digitInputs[3].focus();
          checkPasswordAttempt();
        } else {
          digitInputs[digits.length].focus();
        }
      }
    });
  });

  // Unlock button click
  unlockBtn.addEventListener("click", () => {
    initAudio();
    checkPasswordAttempt();
  });
}

function createDigitSparkle(element) {
  const rect = element.getBoundingClientRect();
  const sparkle = document.createElement("span");
  sparkle.textContent = "✨";
  sparkle.style.position = "fixed";
  sparkle.style.left = `${rect.left + rect.width / 2}px`;
  sparkle.style.top = `${rect.top - 12}px`;
  sparkle.style.pointerEvents = "none";
  sparkle.style.fontSize = "16px";
  sparkle.style.zIndex = "10010";
  sparkle.style.transition = "transform 0.6s ease-out, opacity 0.6s ease-out";
  sparkle.style.transform = "translate(-50%, 0) scale(1)";
  sparkle.style.opacity = "1";

  document.body.appendChild(sparkle);
  requestAnimationFrame(() => {
    sparkle.style.transform = "translate(-50%, -24px) scale(1.4)";
    sparkle.style.opacity = "0";
  });
  setTimeout(() => sparkle.remove(), 650);
}

// ========================================================
// PASSWORD VALIDATION LOGIC
// ========================================================
function getEnteredPassword() {
  return digitInputs.map(input => input.value).join("");
}

function checkPasswordAttempt() {
  if (isUnlocking) return;

  const entered = getEnteredPassword();

  // If user clicks unlock with incomplete input
  if (entered.length < 4) {
    showErrorMessage("4 digit-ayum enter pannunga... ❤️");
    triggerShakeAnimation();
    return;
  }

  if (entered === CORRECT_PASSWORD) {
    handlePasswordSuccess();
  } else {
    handlePasswordFailure();
  }
}

// ========================================================
// 4. WRONG PASSWORD BEHAVIOR
// ========================================================
function handlePasswordFailure() {
  wrongAttemptCount++;
  playWrongSound();

  // 1 & 2. Trigger gentle shake on heart lock & 4 input boxes
  triggerShakeAnimation();

  // 3. Clear all four digits
  digitInputs.forEach(input => {
    input.value = "";
    input.classList.remove("filled");
    input.classList.add("error");
    setTimeout(() => input.classList.remove("error"), 600);
  });

  // 4. Automatically focus the first input
  setTimeout(() => {
    digitInputs[0].focus();
  }, 250);

  // 5. Emotional error messages based on attempts
  let message = "";
  if (wrongAttemptCount === 1) {
    message = "Konjam yosichu paaru... 🥺❤️";
  } else if (wrongAttemptCount === 2) {
    message = "Almost... unakku therinja answer dhaane? 🤭";
  } else if (wrongAttemptCount === 3) {
    message = "En heart password marandhutiya? 😭❤️";
  } else {
    message = "Try again... naan inga dhaan wait panren. ❤️";
  }

  showErrorMessage(message);
}

function triggerShakeAnimation() {
  heartLockWidget.classList.remove("shake");
  pinInputGroup.classList.remove("shake");
  void heartLockWidget.offsetWidth; // Force reflow
  void pinInputGroup.offsetWidth;

  heartLockWidget.classList.add("shake");
  pinInputGroup.classList.add("shake");

  setTimeout(() => {
    heartLockWidget.classList.remove("shake");
    pinInputGroup.classList.remove("shake");
  }, 650);
}

function showErrorMessage(text) {
  lockMessage.textContent = text;
  lockMessage.className = "lock-message-box show-error";
}

// ========================================================
// 5. CORRECT PASSWORD BEHAVIOR (CINEMATIC UNLOCK FLOW)
// ========================================================
function handlePasswordSuccess() {
  isUnlocking = true;
  playSuccessMelody();

  // Disable inputs while unlocking
  digitInputs.forEach(input => input.blur());

  // Step 1: Input success
  digitInputs.forEach(input => {
    input.classList.add("glow-success");
  });
  lockMessage.textContent = "Correct... ❤️";
  lockMessage.className = "lock-message-box show-success";

  // Step 2: Heart reaction
  setTimeout(() => {
    heartLockWidget.classList.add("pulse-glow");
    emitLockHeartParticles(16);
  }, 350);

  // Step 3: Unlock animation (Shackle opens, 🔒 transforms to ❤️)
  setTimeout(() => {
    playUnlockChime();
    heartLockWidget.classList.add("unlocked");

    // Transform lock icon to glowing heart
    iconLocked.classList.add("hidden");
    iconUnlocked.classList.remove("hidden");

    // Heart burst from center of lock
    const rect = heartLockWidget.getBoundingClientRect();
    createHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
  }, 750);

  // Step 4: Screen transition (~1.3s after unlock)
  setTimeout(() => {
    // Fade lock screen out & scale slightly down
    lockScreen.classList.add("fade-out");

    // Fade main website in
    mainWebsite.classList.remove("hidden");
    void mainWebsite.offsetWidth;
    mainWebsite.classList.add("visible");
    mainWebsite.setAttribute("aria-hidden", "false");

    // Re-enable page scrolling
    document.documentElement.classList.remove("lock-active");
    document.body.classList.remove("lock-active");

    // After fade out completes, hide lock screen completely from DOM flow
    setTimeout(() => {
      lockScreen.style.display = "none";
      
      // Step 6: Trigger automatic emotional popup with 350ms delay
      setTimeout(() => {
        showSorryPopup();
      }, 350);
    }, 800);
  }, 1900);
}

function emitLockHeartParticles(count = 12) {
  const rect = heartLockWidget.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  createHeartBurst(centerX, centerY, count);
}

// ========================================================
// 6 & 7. AUTOMATIC POPUP & POPUP BUTTON BEHAVIOR
// ========================================================
function showSorryPopup() {
  sorryPopup.classList.remove("hidden");
  void sorryPopup.offsetWidth;
  sorryPopup.classList.add("active");
}

function setupSorryPopupAction() {
  openHeartBtn.addEventListener("click", () => {
    initAudio();
    playSuccessMelody();

    // 1. Button briefly scales down
    openHeartBtn.classList.add("clicked-scale");

    // 2. Heart-burst animation (15-20 small hearts floating upward)
    const rect = openHeartBtn.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;
    createHeartBurst(btnCenterX, btnCenterY, 20);

    // 3. Popup fades & scales down
    setTimeout(() => {
      sorryModalCard.classList.add("closing");
      sorryPopup.classList.remove("active");

      setTimeout(() => {
        sorryPopup.classList.add("hidden");
        sorryModalCard.classList.remove("closing");

        // 4. Smoothly scroll/focus to the hero section
        const heroSection = document.getElementById("heroSection");
        if (heroSection) {
          heroSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 450);
    }, 250);
  });
}

// ========================================================
// HEART BURST ANIMATION GENERATOR (Floating Upward Hearts)
// ========================================================
function createHeartBurst(originX, originY, count = 18) {
  const heartSymbols = ["❤️", "💖", "💕", "✨", "💓", "💗"];
  
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-burst-heart";
    heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
    
    // Random angle and distance
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 90 + 30;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - (Math.random() * 80 + 40); // bias upwards
    const scale = (Math.random() * 0.7 + 0.9).toFixed(2);
    const rot = (Math.random() * 60 - 30).toFixed(0) + "deg";

    heart.style.left = `${originX}px`;
    heart.style.top = `${originY}px`;
    heart.style.fontSize = `${Math.random() * 12 + 16}px`;
    heart.style.setProperty("--tx", `${tx}px`);
    heart.style.setProperty("--ty", `${ty}px`);
    heart.style.setProperty("--scale", scale);
    heart.style.setProperty("--rot", rot);

    particlesOverlay.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 1850);
  }
}

// ========================================================
// RESTART / RELIVE LOCK SCREEN EXPERIENCE
// ========================================================
function resetToLockScreen() {
  isUnlocking = false;
  wrongAttemptCount = 0;

  // Clear inputs
  digitInputs.forEach(input => {
    input.value = "";
    input.classList.remove("filled", "glow-success", "error");
  });

  lockMessage.textContent = "";
  lockMessage.className = "lock-message-box";

  // Reset lock widget visuals
  heartLockWidget.classList.remove("pulse-glow", "unlocked", "shake");
  iconLocked.classList.remove("hidden");
  iconUnlocked.classList.add("hidden");

  // Reset body lock state
  document.documentElement.classList.add("lock-active");
  document.body.classList.add("lock-active");
  window.scrollTo(0, 0);

  // Hide popup if open
  sorryPopup.classList.add("hidden");
  sorryPopup.classList.remove("active");

  // Fade out main website
  mainWebsite.classList.remove("visible");
  mainWebsite.classList.add("hidden");
  mainWebsite.setAttribute("aria-hidden", "true");

  // Show lock screen
  lockScreen.style.display = "flex";
  void lockScreen.offsetWidth;
  lockScreen.classList.remove("fade-out");

  setTimeout(() => {
    digitInputs[0].focus();
  }, 400);
}

// ========================================================
// MAIN WEBSITE INTERACTIONS (Memories, Promises, Sorry, Game)
// ========================================================
function setupMainWebsiteInteractions() {
  // Navigation restart buttons
  if (restartLockBtn) {
    restartLockBtn.addEventListener("click", resetToLockScreen);
  }
  if (footerRestartBtn) {
    footerRestartBtn.addEventListener("click", resetToLockScreen);
  }

  // Romantic music toggle
  if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", toggleMusic);
  }

  // Hero send love pulse
  const sendLovePulseBtn = document.getElementById("sendLovePulseBtn");
  if (sendLovePulseBtn) {
    sendLovePulseBtn.addEventListener("click", (e) => {
      initAudio();
      playSuccessMelody();
      const rect = sendLovePulseBtn.getBoundingClientRect();
      createHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
    });
  }

  // Memories like buttons
  const memoryReactBtns = document.querySelectorAll(".heart-react-btn");
  memoryReactBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      initAudio();
      playTone(659.25, "sine", 0.2, 0.15);
      const rect = btn.getBoundingClientRect();
      createHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
    });
  });

  // Sorry section forgiveness buttons
  const forgiveYesBtn = document.getElementById("forgiveYesBtn");
  const forgiveNoBtn = document.getElementById("forgiveNoBtn");
  const forgiveMessage = document.getElementById("forgiveMessage");

  if (forgiveYesBtn) {
    forgiveYesBtn.addEventListener("click", () => {
      initAudio();
      playUnlockChime();
      forgiveMessage.textContent = "Thank you thanga pulla! Unna naan eppavum kannula vachi paathupen! ❤️✨";
      forgiveMessage.classList.remove("hidden");
      const rect = forgiveYesBtn.getBoundingClientRect();
      createHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
    });
  }

  if (forgiveNoBtn) {
    forgiveNoBtn.addEventListener("click", () => {
      initAudio();
      playTone(330, "triangle", 0.3, 0.15);
      forgiveMessage.textContent = "Aiyo! Apdi solladha d... En idhayam thudikka marandhirum! Mannichiru please 🥺❤️";
      forgiveMessage.classList.remove("hidden");
    });
  }

  // Love Catching Mini Game
  setupLoveGame();
}

// ========================================================
// LOVE GAME LOGIC (Catch Falling Hearts)
// ========================================================
function setupLoveGame() {
  const arena = document.getElementById("gameArena");
  const startBtn = document.getElementById("startGameBtn");
  const startOverlay = document.getElementById("gameStartOverlay");
  const scoreEl = document.getElementById("gameScore");
  const fillEl = document.getElementById("gameMeterFill");
  const percentEl = document.getElementById("gameMeterPercent");
  const winBanner = document.getElementById("gameWinBanner");

  if (!arena || !startBtn) return;

  let score = 0;
  let gameInterval = null;
  let isGameActive = false;

  startBtn.addEventListener("click", () => {
    initAudio();
    startGame();
  });

  function startGame() {
    score = 0;
    updateHud();
    isGameActive = true;
    startOverlay.classList.add("hidden");
    winBanner.classList.add("hidden");

    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(spawnFallingHeart, 850);
  }

  function spawnFallingHeart() {
    if (!isGameActive) return;

    const heart = document.createElement("div");
    heart.className = "falling-heart-target";
    const symbols = ["💖", "❤️", "💕", "💘", "💓"];
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    const arenaWidth = arena.clientWidth - 50;
    const posX = Math.random() * arenaWidth + 10;
    const speed = (Math.random() * 1.5 + 2.5).toFixed(1);

    heart.style.left = `${posX}px`;
    heart.style.setProperty("--speed", `${speed}s`);

    heart.addEventListener("pointerdown", () => {
      initAudio();
      playTone(523.25 + score * 30, "sine", 0.18, 0.15);
      score += 10;
      updateHud();
      createHeartBurst(posX + arena.getBoundingClientRect().left + 20, 200, 10);
      heart.remove();

      if (score >= 100) {
        winGame();
      }
    });

    arena.appendChild(heart);

    setTimeout(() => {
      if (heart.parentNode) {
        heart.remove();
      }
    }, speed * 1000);
  }

  function updateHud() {
    scoreEl.textContent = score;
    const clampedScore = Math.min(score, 100);
    fillEl.style.width = `${clampedScore}%`;
    percentEl.textContent = `${clampedScore}%`;
  }

  function winGame() {
    isGameActive = false;
    clearInterval(gameInterval);
    playUnlockChime();
    winBanner.classList.remove("hidden");
    const rect = arena.getBoundingClientRect();
    createHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 35);
  }
}

// ========================================================
// INITIALIZATION
// ========================================================
window.addEventListener("DOMContentLoaded", () => {
  initAmbientCanvas();
  setupPinInputs();
  setupSorryPopupAction();
  setupMainWebsiteInteractions();
});
