import { gameState } from "./state.js";

const portraitBar = document.getElementById("portrait-bar");
const leftContainer = document.getElementById("left-characters");
const rightContainer = document.getElementById("right-characters");
const idleLanternEl = document.getElementById("idle-lantern");
const timeLeftEl = document.getElementById("time-left");
const moveCountEl = document.getElementById("move-count");
const statusEl = document.getElementById("status-message");
const goBtn = document.getElementById("go-btn");

const overlayEl = document.getElementById("game-overlay");
const overlayCardEl = overlayEl.querySelector(".overlay-card");
const overlayTitleEl = document.getElementById("overlay-title");
const overlayDescEl = document.getElementById("overlay-desc");
const overlayRestartBtn = document.getElementById("overlay-restart-btn");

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

// Her karakterin kendi rengiyle uyumlu atkı tonları
const SCARF_COLORS = {
  1: "#d8b4fe", // Ceyda - Açık lila atkı
  2: "#fbcfe8", // Sena - Pudra pembe atkı
  3: "#fca5a5", // Reyhan - Sıcak mercan/kırmızı atkı
  4: "#6ee7b7", // Merve - Mint yeşili atkı
  5: "#fbbf24"  // Kedy - Hardal/sarı atkı
};

export function createSpriteElement(char, { selected = false, hasTorch = false } = {}) {
  const wrap = document.createElement("div");
  wrap.className = `sprite-char ${selected ? "selected-sprite" : ""}`;

  const scarfColor = SCARF_COLORS[char.id] || "#fef08a";
  const isCat = char.id === 5;

  let bodySvg = "";

  if (isCat) {
    // Kedy için atkılı, patili ve kuyruklu sevimli kedi gövdesi
    const catTorchSvg = hasTorch
      ? `
        <path d="M18 18 Q6 18 -2 15" stroke="#f8fafc" stroke-width="5.5" stroke-linecap="round" fill="none" />
        <circle cx="-3" cy="15" r="3" fill="#fed7aa" />
        <g transform="translate(-18, 9)" style="filter: drop-shadow(0 0 8px #facc15);">
          <circle cx="10" cy="14" r="12" fill="rgba(250, 204, 21, 0.38)" />
          <path d="M6 6 Q10 0 14 6" stroke="#eab308" stroke-width="2" fill="none" />
          <ellipse cx="10" cy="14" rx="5.5" ry="6.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5" />
          <rect x="5" y="20" width="10" height="3.5" rx="1.5" fill="#854d0e" />
        </g>
      `
      : "";

    bodySvg = `
      <!-- Kuyruk -->
      <path d="M36 32 Q48 26 45 16" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" fill="none" />
      <!-- Kedi Gövdesi -->
      <ellipse cx="26" cy="24" rx="14" ry="15" fill="#f8fafc" stroke="#1e293b" stroke-width="1.5" />
      <path d="M16 14 Q26 10 36 14 Q34 22 26 23 Q18 22 16 14 Z" fill="#f59e0b" opacity="0.85" />
      <!-- Atkı -->
      <rect x="14" y="6" width="24" height="7" rx="3.5" fill="${scarfColor}" stroke="#78350f" stroke-width="1.2" />
      <path d="M29 11 L34 24 L27 24 L25 11 Z" fill="${scarfColor}" stroke="#78350f" stroke-width="1.2" />
      ${catTorchSvg}
      <!-- Ön / Arka Patiler -->
      <g class="leg-left">
        <line x1="20" y1="34" x2="18" y2="49" stroke="#f8fafc" stroke-width="6" stroke-linecap="round" />
        <ellipse cx="17" cy="51" rx="5" ry="3.2" fill="#f59e0b" stroke="#1e293b" stroke-width="1.2" />
      </g>
      <g class="leg-right">
        <line x1="32" y1="34" x2="34" y2="49" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round" />
        <ellipse cx="35" cy="51" rx="5" ry="3.2" fill="#f59e0b" stroke="#1e293b" stroke-width="1.2" />
      </g>
    `;
  } else {
    // İnsan karakterler için şişme mont, atkı, eldiven ve kışlık bot
    const leftArmSvg = hasTorch
      ? `
        <path d="M15 15 Q4 17 -4 14" stroke="${char.color}" stroke-width="7.5" stroke-linecap="round" fill="none" />
        <circle cx="-5" cy="14" r="3.8" fill="#1e293b" />
        <g transform="translate(-20, 8)" style="filter: drop-shadow(0 0 8px #facc15);">
          <circle cx="10" cy="14" r="12" fill="rgba(250, 204, 21, 0.38)" />
          <path d="M6 6 Q10 0 14 6" stroke="#eab308" stroke-width="2" fill="none" />
          <ellipse cx="10" cy="14" rx="5.5" ry="6.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5" />
          <rect x="5" y="20" width="10" height="3.5" rx="1.5" fill="#854d0e" />
        </g>
      `
      : `
        <path d="M14 14 Q6 23 9 32" stroke="${char.color}" stroke-width="7.5" stroke-linecap="round" fill="none" />
        <circle cx="9" cy="33" r="3.6" fill="#1e293b" />
      `;

    bodySvg = `
      <!-- Sol Kol (Mont Kolu + Eldiven) -->
      ${leftArmSvg}
      <!-- Sağ Kol (Mont Kolu + Eldiven) -->
      <path d="M38 14 Q46 23 43 32" stroke="${char.color}" stroke-width="7.5" stroke-linecap="round" fill="none" />
      <circle cx="43" cy="33" r="3.6" fill="#1e293b" />
      <!-- Şişme Mont Gövdesi -->
      <path d="M13 10 Q26 6 39 10 L42 35 Q26 39 10 35 Z" fill="${char.color}" stroke="#0f172a" stroke-width="1.6" />
      <!-- Şişme Mont Yatay Dikişleri -->
      <path d="M13 18 Q26 20 39 18" stroke="rgba(15, 23, 42, 0.32)" stroke-width="1.4" fill="none" />
      <path d="M12 26 Q26 28 40 26" stroke="rgba(15, 23, 42, 0.32)" stroke-width="1.4" fill="none" />
      <!-- Orta Fermuar -->
      <line x1="26" y1="12" x2="26" y2="36" stroke="rgba(15, 23, 42, 0.55)" stroke-width="1.6" />
      <!-- Atkı (Kendi Rengiyle Uyumlu) -->
      <rect x="14" y="5" width="24" height="7.5" rx="3.8" fill="${scarfColor}" stroke="#0f172a" stroke-width="1.3" />
      <path d="M28 11 L33 25 L26 25 L24 11 Z" fill="${scarfColor}" stroke="#0f172a" stroke-width="1.3" />
      <!-- Sol Bacak ve Kışlık Bot -->
      <g class="leg-left">
        <line x1="20" y1="35" x2="19" y2="50" stroke="#1e293b" stroke-width="6.5" stroke-linecap="round" />
        <rect x="12" y="48" width="11" height="6" rx="2.5" fill="#451a03" stroke="#0f172a" stroke-width="1.2" />
      </g>
      <!-- Sağ Bacak ve Kışlık Bot -->
      <g class="leg-right">
        <line x1="32" y1="35" x2="33" y2="50" stroke="#334155" stroke-width="6.5" stroke-linecap="round" />
        <rect x="29" y="48" width="11" height="6" rx="2.5" fill="#451a03" stroke="#0f172a" stroke-width="1.2" />
      </g>
    `;
  }

  wrap.innerHTML = `
    <div class="sprite-head-wrap">
      <img src="${char.avatar}" alt="${char.name}" class="sprite-head-img"
           onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
      <div class="sprite-head-fallback" style="display:none;">${char.icon}</div>
    </div>
    <svg class="sprite-body" viewBox="0 0 52 58">
      ${bodySvg}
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

  // Oyun Bitti (Kazandınız / Kaybettiniz) Ekranını Güncelle
  if (gameState.status === "won") {
    overlayEl.classList.remove("hidden");
    overlayCardEl.className = "overlay-card win";
    overlayTitleEl.textContent = "KAZANDINIZ! 🎉";
    overlayDescEl.textContent = `Herkes ${30 - gameState.timeLeft} saniyede ve ${gameState.moves} hamlede karşıya geçti!`;
    overlayRestartBtn.textContent = "Tekrar Oyna";
  } else if (gameState.status === "lost") {
    overlayEl.classList.remove("hidden");
    overlayCardEl.className = "overlay-card lose";
    overlayTitleEl.textContent = "KAYBETTİNİZ!";
    overlayDescEl.textContent = "Süre doldu, fener söndü! 🕯️";
    overlayRestartBtn.textContent = "Tekrar Dene";
  } else {
    overlayEl.classList.add("hidden");
  }
}