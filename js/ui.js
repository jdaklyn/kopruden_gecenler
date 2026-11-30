import { gameState } from "./state.js";

const portraitBar = document.getElementById("portrait-bar");
const leftContainer = document.getElementById("left-characters");
const rightContainer = document.getElementById("right-characters");
const idleLanternEl = document.getElementById("idle-lantern");
const timeLeftEl = document.getElementById("time-left");
const moveCountEl = document.getElementById("move-count");
const statusEl = document.getElementById("status-message");
const goBtn = document.getElementById("go-btn");

// Nostaljik Gaz Lambası SVG'si
const LANTERN_SVG = `
  <svg viewBox="0 0 32 42" width="100%" height="100%">
    <circle cx="16" cy="24" r="14" fill="rgba(250, 204, 21, 0.35)" />
    <path d="M10 12 Q16 3 22 12" stroke="#eab308" stroke-width="2.5" fill="none" />
    <rect x="9" y="12" width="14" height="4" rx="2" fill="#ca8a04" />
    <ellipse cx="16" cy="24" rx="7.5" ry="9" fill="#fef08a" stroke="#ca8a04" stroke-width="2" />
    <ellipse cx="16" cy="24" rx="3" ry="5" fill="#ffffff" />
    <rect x="8" y="32" width="16" height="5" rx="2" fill="#854d0e" />
  </svg>
`;

idleLanternEl.innerHTML = LANTERN_SVG;

export function createSpriteElement(char, { selected = false, hasTorch = false } = {}) {
  const wrap = document.createElement("div");
  wrap.className = `sprite-char ${selected ? "selected-sprite" : ""}`;

  // Öndeki karakter meşale/fener taşıyorsa sol kolu öne uzanır ve elinde fener parlar
  const leftArmSvg = hasTorch
    ? `
      <path d="M16 14 Q4 16 -4 14" stroke="${char.color}" stroke-width="6" stroke-linecap="round" fill="none" />
      <circle cx="-5" cy="14" r="3.5" fill="#fed7aa" />
      <g transform="translate(-20, 8)" style="filter: drop-shadow(0 0 8px #facc15);">
        <circle cx="10" cy="14" r="12" fill="rgba(250, 204, 21, 0.38)" />
        <path d="M6 6 Q10 0 14 6" stroke="#eab308" stroke-width="2" fill="none" />
        <ellipse cx="10" cy="14" rx="5.5" ry="6.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5" />
        <rect x="5" y="20" width="10" height="3.5" rx="1.5" fill="#854d0e" />
      </g>
    `
    : `
      <path d="M16 13 Q7 22 10 31" stroke="${char.color}" stroke-width="6" stroke-linecap="round" fill="none" />
      <circle cx="10" cy="32" r="3.2" fill="#fed7aa" />
    `;

  wrap.innerHTML = `
    <div class="sprite-head-wrap">
      <img src="${char.avatar}" alt="${char.name}" class="sprite-head-img"
           onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
      <div class="sprite-head-fallback" style="display:none;">${char.icon}</div>
    </div>
    <svg class="sprite-body" viewBox="0 0 52 58">
      <!-- Boyun -->
      <rect x="22" y="0" width="8" height="8" rx="3" fill="#fed7aa" />
      <!-- Sol Kol (Fenerli veya Normal) -->
      ${leftArmSvg}
      <!-- Sağ Kol -->
      <path d="M36 13 Q45 22 42 31" stroke="${char.color}" stroke-width="6" stroke-linecap="round" fill="none" />
      <circle cx="42" cy="32" r="3.2" fill="#fed7aa" />
      <!-- Sevimli Gövde / Kazak -->
      <path d="M15 9 Q26 5 37 9 L39 33 Q26 37 13 33 Z" fill="${char.color}" stroke="#1e1b4b" stroke-width="1.5" />
      <!-- Yaka Detayı -->
      <path d="M21 8 Q26 13 31 8" stroke="#fef9c3" stroke-width="2" fill="none" />
      <!-- Sol Bacak ve Ayakkabı -->
      <g class="leg-left">
        <line x1="21" y1="33" x2="19" y2="51" stroke="#1e293b" stroke-width="6" stroke-linecap="round" />
        <ellipse cx="17" cy="53" rx="6" ry="3.5" fill="#f8fafc" stroke="#1e293b" stroke-width="1.2" />
      </g>
      <!-- Sağ Bacak ve Ayakkabı -->
      <g class="leg-right">
        <line x1="31" y1="33" x2="33" y2="51" stroke="#334155" stroke-width="6" stroke-linecap="round" />
        <ellipse cx="35" cy="53" rx="6" ry="3.5" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.2" />
      </g>
    </svg>
  `;
  return wrap;
}

export function render(onCharacterClick, hiddenIds = []) {
  portraitBar.innerHTML = "";
  leftContainer.innerHTML = "";
  rightContainer.innerHTML = "";

  // Köprü başında bekleyen fenerin konumunu güncelle (yürürken gizle, elde taşınıyor)
  idleLanternEl.className = `idle-lantern ${gameState.torchSide} ${gameState.isCrossing ? "hidden" : ""}`;

  gameState.characters.forEach((char) => {
    const isSelected = gameState.selectedIds.includes(char.id);
    const isClickable =
      !gameState.isCrossing &&
      gameState.status === "playing" &&
      char.side === gameState.torchSide;

    const btn = document.createElement("button");
    btn.className = `portrait-btn ${isSelected ? "selected" : ""} ${!isClickable ? "disabled" : ""}`;
    btn.innerHTML = `
      <img src="${char.avatar}" class="portrait-thumb"
           onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
      <div class="portrait-fallback" style="display:none;">${char.icon}</div>
      <div class="portrait-info">
        <span class="p-name">${char.name}</span>
        <span class="p-time">${char.time} sn</span>
      </div>
    `;
    if (isClickable) {
      btn.addEventListener("click", () => onCharacterClick(char.id));
    }
    portraitBar.appendChild(btn);

    if (hiddenIds.includes(char.id)) return;

    const sprite = createSpriteElement(char, { selected: isSelected });
    if (isClickable) {
      sprite.addEventListener("click", () => onCharacterClick(char.id));
    }

    if (char.side === "left") {
      leftContainer.appendChild(sprite);
    } else {
      rightContainer.appendChild(sprite);
    }
  });

  timeLeftEl.textContent = `${Math.max(0, gameState.timeLeft)} sn`;
  moveCountEl.textContent = gameState.moves;

  goBtn.disabled =
    gameState.isCrossing ||
    gameState.status !== "playing" ||
    gameState.selectedIds.length === 0;

  statusEl.className = "status-message";
  if (gameState.status === "won") {
    statusEl.textContent = `Tebrikler! Herkes ${30 - gameState.timeLeft} saniyede karşıya geçti! 🎉`;
    statusEl.classList.add("win");
  } else if (gameState.status === "lost") {
    statusEl.textContent = "Süre doldu, fener söndü! Tekrar dene. 🕯️";
    statusEl.classList.add("lose");
  } else if (gameState.isCrossing) {
    statusEl.textContent = "Köprüden geçiliyor...";
  } else if (gameState.selectedIds.length === 0) {
    statusEl.textContent = "Karşıya geçecek 1 veya 2 kişi seç.";
  } else {
    const selectedChars = gameState.characters.filter((c) =>
      gameState.selectedIds.includes(c.id)
    );
    const stepCost = Math.max(...selectedChars.map((c) => c.time));
    statusEl.textContent = `Bu geçiş ${stepCost} saniye sürecek. Hazırsan GO!`;
  }
}