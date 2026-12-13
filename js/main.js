import { gameState, resetState } from "./state.js";
import { toggleCharacter, crossBridge } from "./engine.js";
import { render, createSpriteElement } from "./ui.js";

const goBtn = document.getElementById("go-btn");
const restartBtn = document.getElementById("restart-btn");
const overlayRestartBtn = document.getElementById("overlay-restart-btn");
const bridgeWalkers = document.getElementById("bridge-walkers");
const timeLeftEl = document.getElementById("time-left");

function handleCharacterClick(id) {
  if (gameState.isCrossing) return;
  toggleCharacter(id);
  render(handleCharacterClick);
}

function animateCrossing() {
  if (gameState.isCrossing || gameState.selectedIds.length === 0) return;

  const selectedChars = gameState.characters.filter((c) =>
    gameState.selectedIds.includes(c.id)
  );
  const stepCost = Math.max(...selectedChars.map((c) => c.time));

  const msPerGameSecond = 320;
  const totalDurationMs = stepCost * msPerGameSecond;

  gameState.isCrossing = true;
  render(handleCharacterClick, gameState.selectedIds);

  const group = document.createElement("div");
  const goingRightToLeft = gameState.torchSide === "right";
  group.className = `walker-group walking ${goingRightToLeft ? "" : "face-right"}`;

  selectedChars.forEach((char, index) => {
    // Öndeki ilk karakter elinde fener taşısın
    const sprite = createSpriteElement(char, { hasTorch: index === 0 });
    group.appendChild(sprite);
  });

  const startPos = goingRightToLeft ? "78%" : "2%";
  const endPos = goingRightToLeft ? "2%" : "78%";

  group.style.left = startPos;
  group.style.transitionDuration = `${totalDurationMs}ms`;
  group.style.setProperty("--walk-duration", `${totalDurationMs}ms`);

  bridgeWalkers.innerHTML = "";
  bridgeWalkers.appendChild(group);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      group.style.left = endPos;
    });
  });

  let visualTime = gameState.timeLeft;
  const tickInterval = setInterval(() => {
    visualTime = Math.max(0, visualTime - 1);
    timeLeftEl.textContent = `${visualTime} sn`;
  }, msPerGameSecond);

  setTimeout(() => {
    clearInterval(tickInterval);
    bridgeWalkers.innerHTML = "";
    gameState.isCrossing = false;
    crossBridge();
    render(handleCharacterClick);
  }, totalDurationMs);
}

function handleRestart() {
  if (gameState.isCrossing) return;
  bridgeWalkers.innerHTML = "";
  resetState();
  render(handleCharacterClick);
}

goBtn.addEventListener("click", animateCrossing);
restartBtn.addEventListener("click", handleRestart);
overlayRestartBtn.addEventListener("click", handleRestart);

resetState();
render(handleCharacterClick);