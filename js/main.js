import { Game } from './core/Game.js';
import { BoardRenderer } from './ui/BoardRenderer.js';
import { GameController } from './ui/GameController.js';

// точка входа. тут собираем все части вместе и запускаем игру
document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  const renderer = new BoardRenderer(document.getElementById('board'));

  const ui = {
    status: document.getElementById('status'),
    turn: document.getElementById('turn'),
    capturedWhite: document.getElementById('captured-white'),
    capturedBlack: document.getElementById('captured-black'),
    resetButton: document.getElementById('reset'),
  };

  const controller = new GameController(game, renderer, ui);
  controller.start();
});
