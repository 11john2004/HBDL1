const canvas = document.getElementById("sparkCanvas");
const ctx = canvas.getContext("2d");
const popupDeck = document.getElementById("popupDeck");
const confettiLayer = document.getElementById("confettiLayer");
const terminalText = document.getElementById("terminalText");
const chaosToggle = document.getElementById("chaosToggle");
const attitudeButton = document.getElementById("attitudeButton");
const musicToggle = document.getElementById("musicToggle");

const roasts = [
  "Too much attitude detected.",
  "Lewd behavior has exceeded legal limits.",
  "System error: Lewd behavior.",
  "Sarcasm levels unstable.",
  "Threat found: 23 years of elite bad decisions."
];

const terminalLines = [
  "> running birthday diagnostics...",
  "> name: Lira",
  "> age: 23",
  "> Hobbies: Mag lu2, ",
  "> verdict: irreplaceable, unfortunately loved"
];

let width = 0;
let height = 0;
let sparks = [];
let audioContext;
let musicNodes = [];
let musicOn = false;
let animationId;

function sparkCount() {
  return window.innerWidth < 720 ? 18 : 45;
}

function resizeCanvas() {
  width = canvas.width = window.innerWidth * window.devicePixelRatio;
  height = canvas.height = window.innerHeight * window.devicePixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}

function makeSpark() {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 1.1,
    vy: Math.random() * -1.5 - 0.4,
    life: Math.random() * 70 + 35,
    maxLife: Math.random() * 70 + 65,
    hue: Math.random() > 0.55 ? 354 : 184
  };
}

function drawSparks() {
  ctx.clearRect(0, 0, width, height);
  ctx.globalCompositeOperation = "lighter";

  sparks.forEach((spark, index) => {
    spark.x += spark.vx * window.devicePixelRatio;
    spark.y += spark.vy * window.devicePixelRatio;
    spark.life -= 1;

    const alpha = Math.max(spark.life / spark.maxLife, 0);
    ctx.beginPath();
    ctx.fillStyle = `hsla(${spark.hue}, 100%, 58%, ${alpha})`;
    ctx.shadowBlur = 10;
    ctx.shadowColor = spark.hue === 354 ? "#ff174c" : "#18f5ff";
    ctx.arc(spark.x, spark.y, 1.2 * window.devicePixelRatio, 0, Math.PI * 2);
    ctx.fill();

    if (spark.life <= 0 || spark.y < -20) {
      sparks[index] = makeSpark();
      sparks[index].y = height + 20;
    }
  });

  animationId = requestAnimationFrame(drawSparks);
}

function spawnPopup(message = roasts[Math.floor(Math.random() * roasts.length)]) {
  const popup = document.createElement("div");
  popup.className = "fake-popup";
  popup.innerHTML = `<strong>ERROR 23</strong><span>${message}</span>`;
  popupDeck.prepend(popup);
  setTimeout(() => popup.remove(), 3600);
}

function spawnConfetti(amount = 18) {
  const symbols = ["!", "X", "23", "!!", "BAD", "LOL"];
  for (let i = 0; i < amount; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    piece.style.left = `${Math.random() * 88 + 6}vw`;
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 80}px`);
    piece.style.animationDuration = `${Math.random() * 1.4 + 2.2}s`;
    piece.style.fontSize = `${Math.random() * 12 + 11}px`;
    piece.style.color = ["#ff174c", "#18f5ff", "#d9deea", "#cbff2e"][Math.floor(Math.random() * 4)];
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 3900);
  }
}

function typeTerminal() {
  let line = 0;
  let char = 0;

  function tick() {
    const visible = terminalLines
      .slice(0, line)
      .concat(terminalLines[line]?.slice(0, char) || [])
      .join("<br>");
    terminalText.innerHTML = visible;

    if (line >= terminalLines.length) return;
    char += 1;

    if (char > terminalLines[line].length) {
      line += 1;
      char = 0;
      setTimeout(tick, 240);
      return;
    }

    setTimeout(tick, 18 + Math.random() * 22);
  }

  tick();
}

function startMusic() {
  audioContext = audioContext || new AudioContext();
  const master = audioContext.createGain();
  const bass = audioContext.createOscillator();
  const filter = audioContext.createBiquadFilter();

  master.gain.value = 0.025;
  bass.type = "sawtooth";
  bass.frequency.value = 55;
  filter.type = "lowpass";
  filter.frequency.value = 420;

  bass.connect(filter);
  filter.connect(master);
  master.connect(audioContext.destination);
  bass.start();

  musicNodes = [bass, master];
  musicOn = true;
  musicToggle.classList.add("active");
}

function stopMusic() {
  musicNodes.forEach((node) => {
    if (typeof node.stop === "function") node.stop();
    if (typeof node.disconnect === "function") node.disconnect();
  });
  musicNodes = [];
  musicOn = false;
  musicToggle.classList.remove("active");
}

function summonChaos() {
  spawnPopup();
  spawnConfetti(window.innerWidth < 720 ? 10 : 18);
}

resizeCanvas();
sparks = Array.from({ length: sparkCount() }, makeSpark);
drawSparks();
typeTerminal();

window.addEventListener("resize", () => {
  resizeCanvas();
  sparks = Array.from({ length: sparkCount() }, makeSpark);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && animationId) {
    cancelAnimationFrame(animationId);
    return;
  }
  if (!document.hidden) drawSparks();
});

chaosToggle.addEventListener("click", summonChaos);
attitudeButton.addEventListener("click", () => {
  spawnPopup("Too much attitude detected.");
  spawnConfetti(window.innerWidth < 720 ? 8 : 14);
});
musicToggle.addEventListener("click", () => {
  if (!musicOn) {
    startMusic();
    return;
  }
  stopMusic();
});

setTimeout(() => spawnConfetti(window.innerWidth < 720 ? 6 : 12), 700);
setTimeout(() => spawnPopup("Middle finger up for adulthood."), 1300);
