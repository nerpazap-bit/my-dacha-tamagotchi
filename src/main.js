import { createGame } from "./game.js";

const hint = document.querySelector("#hint");
const status = document.querySelector("#status");
const game = createGame("game", (message) => { hint.textContent = message; });

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => game.events.emit("player-action", button.dataset.action));
});

window.addEventListener("online", () => { status.textContent = "На связи"; });
window.addEventListener("offline", () => { status.textContent = "Офлайн"; });
