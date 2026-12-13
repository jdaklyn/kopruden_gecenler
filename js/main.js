import { gameState, resetState } from "./state.js";
import { toggleCharacter, crossBridge } from "./engine.js";
import { render, createSpriteElement } from "./ui.js";
import {
  toggleMute,
  playSelect,
  playFootstep,
  playLanternOut,
  playFall,
  playSplash,
  playWin,
  playLose
} from "./sound.js";

const stageEl = document.querySelector(".stage");
const goBtn = document.getElementById("go-btn");
const restartBtn = document.getElementById("restart-btn");
const soundBtn = document.getElementById("sound-btn");
const overlayRestartBtn = document.getElementById("overlay-restart-btn");
const bridgeWalkers = document.getElementById("bridge-walkers");
const timeLeftEl = document.getElementById("time-left");

let fallenIds = [];

function handleCharacterClick(id) {
  if (gameState.isCrossing) return;
  playSelect();
  toggleCharacter(id);
  render(handleCharacterClick, fallenIds);
}

function animateCrossing() {
  if (gameState.isCrossing || gameState.selectedIds.length === 0) return;

  const selectedChars = gameState.characters.filter((c) =>
    gameState.selectedIds.includes(c.id)
  );
  const stepCost = Math.max(...selectedChars.map((c) => c.time));

  // Bu hamle sonunda süre dolup kaybedecek mi kontrol et
  const remainingTime = gameState.timeLeft - stepCost;
  const targetSide = gameState.torchSide === "right" ? "left" : "right";
  const everyoneWillBeLeft = gameState.characters.every((c) =>
    gameState.selectedIds.includes(c.id) ? targetSide === "left" : c.side === "left"
  );
  const willLose = remainingTime < 0 || (remainingTime === 0 && !everyoneWillBeLeft);

  const msPerGameSecond = 320;
  const walkSeconds = willLose ? Math.max(1, gameState.timeLeft) : stepCost;
  const walkDurationMs = walkSeconds * msPerGameSecond;

  gameState.isCrossing = true;
  render(handleCharacterClick, gameState.selectedIds);

  const group = document.createElement("div");
  const goingRightToLeft = gameState.torchSide === "right";
  group.className = `walker-group walking ${goingRightToLeft ? "" : "face-right"}`;

  selectedChars.forEach((char, index) => {
    const sprite = createSpriteElement(char, { hasTorch: index === 0 });
    group.appendChild(sprite);
  });

  const startNum = goingRightToLeft ? 78 : 2;
  const fullEndNum = goingRightToLeft ? 2 : 78;

  // Kaybedecekse köprünün ortasında bir yerde dursun
  let endNum = fullEndNum;
  if (willLose) {
    const ratio = Math.max(0.32, Math.min(0.68, gameState.timeLeft / stepCost));
    endNum = startNum + (fullEndNum - startNum) * ratio;
  }

  group.style.left = `${startNum}%`;
  group.style.transitionDuration = `${walkDurationMs}ms`;
  group.style.setProperty("--walk-duration", `${walkDurationMs}ms`);

  bridgeWalkers.innerHTML = "";
  bridgeWalkers.appendChild(group);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      group.style.left = `${endNum}%`;
    });
  });

  // Köprü boyunca ayak sesleri (yürüme animasyonuyla senkronize)
  let stepCount = 0;
  playFootstep(stepCount++);
  const stepInterval = setInterval(() => {
    playFootstep(stepCount++);
  }, 260);

  let visualTime = gameState.timeLeft;
  const tickInterval = setInterval(() => {
    visualTime = Math.max(0, visualTime - 1);
    timeLeftEl.textContent = `${visualTime} sn`;
  }, msPerGameSecond);

  setTimeout(() => {
    clearInterval(tickInterval);
    clearInterval(stepInterval);

    if (willLose) {
      // 1. Aşama: Fener sönsün, sahne kararsın ve karakterler kısa bir an sendelesin
      timeLeftEl.textContent = "0 sn";
      group.classList.remove("walking");
      stageEl.classList.add("lights-out");
      group.classList.add("hesitating");
      playLanternOut();

      // 2. Aşama: Sendelemeden sonra suya düşsünler
      setTimeout(() => {
        group.classList.remove("hesitating");
        group.classList.add("falling");
        playFall();

        // 3. Aşama: Suya değme anında sıçrama halkası + ses
        setTimeout(() => {
          const splash = document.createElement("div");
          splash.className = "water-splash";
          splash.style.left = `${endNum + 5}%`;
          bridgeWalkers.appendChild(splash);
          playSplash();
        }, 580);

        // 4. Aşama: Kaybetme ekranı + ses
        setTimeout(() => {
          fallenIds = [...gameState.selectedIds];
          bridgeWalkers.innerHTML = "";
          gameState.isCrossing = false;
          crossBridge();
          render(handleCharacterClick, fallenIds);
          playLose();
        }, 980);
      }, 650);
    } else {
      bridgeWalkers.innerHTML = "";
      gameState.isCrossing = false;
      crossBridge();
      render(handleCharacterClick, fallenIds);

      if (gameState.status === "won") {
        playWin();
      }
    }
  }, walkDurationMs);
}

function handleRestart() {
  if (gameState.isCrossing) return;
  fallenIds = [];
  stageEl.classList.remove("lights-out");
  bridgeWalkers.innerHTML = "";
  resetState();
  render(handleCharacterClick, fallenIds);
}

soundBtn.addEventListener("click", () => {
  const muted = toggleMute();
  soundBtn.textContent = muted ? "Ses: Kapalı" : "Ses: Açık";
});

goBtn.addEventListener("click", animateCrossing);
restartBtn.addEventListener("click", handleRestart);
overlayRestartBtn.addEventListener("click", handleRestart);

resetState();
render(handleCharacterClick, fallenIds);