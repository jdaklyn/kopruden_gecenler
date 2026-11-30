const INITIAL_CHARACTERS = [
  { id: 1, name: "Ceyda", icon: "👩", avatar: "assets/1.png", color: "#a855f7", time: 1, side: "right" },
  { id: 2, name: "Sena", icon: "👩", avatar: "assets/2.png", color: "#ec4899", time: 3, side: "right" },
  { id: 3, name: "Reyhan", icon: "👩", avatar: "assets/3.png", color: "#ef4444", time: 6, side: "right" },
  { id: 4, name: "Merve", icon: "👩", avatar: "assets/4.png", color: "#10b981", time: 8, side: "right" },
  { id: 5, name: "Kedy", icon: "🐱", avatar: "assets/5.png", color: "#f59e0b", time: 12, side: "right" }
];

export const gameState = {
  characters: [],
  torchSide: "right",
  selectedIds: [],
  timeLeft: 30,
  moves: 0,
  status: "playing",
  isCrossing: false
};

export function resetState() {
  gameState.characters = INITIAL_CHARACTERS.map((char) => ({ ...char }));
  gameState.torchSide = "right";
  gameState.selectedIds = [];
  gameState.timeLeft = 30;
  gameState.moves = 0;
  gameState.status = "playing";
  gameState.isCrossing = false;
}