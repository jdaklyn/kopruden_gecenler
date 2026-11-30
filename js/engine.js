import { gameState } from "./state.js";

export function toggleCharacter(id) {
  if (gameState.status !== "playing") return;

  const character = gameState.characters.find((c) => c.id === id);

  if (!character || character.side !== gameState.torchSide) return;

  if (gameState.selectedIds.includes(id)) {
    gameState.selectedIds = gameState.selectedIds.filter((item) => item !== id);
    return;
  }

  if (gameState.selectedIds.length < 2) {
    gameState.selectedIds.push(id);
  }
}

export function crossBridge() {
  if (gameState.status !== "playing" || gameState.selectedIds.length === 0) {
    return;
  }

  const selectedChars = gameState.characters.filter((c) =>
    gameState.selectedIds.includes(c.id)
  );

  const stepCost = Math.max(...selectedChars.map((c) => c.time));

  gameState.timeLeft -= stepCost;
  gameState.moves += 1;

  const targetSide = gameState.torchSide === "right" ? "left" : "right";
  selectedChars.forEach((c) => {
    c.side = targetSide;
  });
  gameState.torchSide = targetSide;

  gameState.selectedIds = [];

  checkGameOver();
}

function checkGameOver() {
  const everyoneOnLeft = gameState.characters.every((c) => c.side === "left");

  if (gameState.timeLeft < 0) {
    gameState.status = "lost";
  } else if (everyoneOnLeft) {
    gameState.status = "won";
  } else if (gameState.timeLeft === 0) {
    gameState.status = "lost";
  }
}