// Лёгкие smoke-тесты движка без зависимостей (node test/engine.test.js).
import { Game } from '../js/core/Game.js';
import { MoveValidator } from '../js/core/MoveValidator.js';
import { Board } from '../js/core/Board.js';

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; }
  else { failed++; console.error('  ✗ FAIL:', msg); }
}

const files = 'abcdefgh';
const sq = (s) => ({ row: 8 - Number(s[1]), col: files.indexOf(s[0]) });
function move(game, from, to) {
  const rec = game.tryMove(sq(from), sq(to));
  assert(rec !== null, `ход ${from}->${to} должен быть легальным`);
  return rec;
}

// 1) Стартовая позиция: 32 фигуры, ход белых.
{
  const g = new Game();
  let count = 0;
  for (const _ of g.board.pieces()) count++;
  assert(count === 32, 'на старте 32 фигуры');
  assert(g.currentTurn === 'white', 'первыми ходят белые');
}

// 2) Дурацкий мат (Fool's mate) — мат в 2 хода.
{
  const g = new Game();
  move(g, 'f2', 'f3');
  move(g, 'e7', 'e5');
  move(g, 'g2', 'g4');
  move(g, 'd8', 'h4'); // ферзь ставит мат
  assert(g.status === 'checkmate', 'должен быть мат');
  assert(g.winner === 'black', 'выигрывают чёрные');
}

// 3) Нельзя ходить чужой фигурой и нельзя оставлять короля под шахом.
{
  const g = new Game();
  assert(g.tryMove(sq('e7'), sq('e5')) === null, 'белые не могут ходить чёрными');
}

// 4) Короткая рокировка белых.
{
  const g = new Game();
  move(g, 'e2', 'e4'); move(g, 'e7', 'e5');
  move(g, 'g1', 'f3'); move(g, 'b8', 'c6');
  move(g, 'f1', 'c4'); move(g, 'f8', 'c5');
  const rec = move(g, 'e1', 'g1'); // рокировка
  assert(rec.special === 'castle-kingside', 'это рокировка');
  assert(g.board.getPiece(sq('f1').row, sq('f1').col)?.type === 'rook', 'ладья встала на f1');
  assert(g.board.getPiece(sq('g1').row, sq('g1').col)?.type === 'king', 'король на g1');
}

// 5) Взятие на проходе.
{
  const g = new Game();
  move(g, 'e2', 'e4'); move(g, 'a7', 'a6');
  move(g, 'e4', 'e5'); move(g, 'd7', 'd5'); // чёрная пешка прыгнула рядом
  const rec = move(g, 'e5', 'd6');           // взятие на проходе
  assert(rec.special === 'enpassant', 'взятие на проходе сработало');
  assert(g.board.getPiece(sq('d5').row, sq('d5').col) === null, 'побитая пешка убрана');
}

// 6) Превращение пешки в ферзя.
{
  const b = Board.createEmptyGrid();
  const board = new Board(b);
  // вручную ставим белую пешку на a7 и королей.
  const g = new Game();
  g.board = board;
  const { Pawn } = await import('../js/pieces/Pawn.js');
  const { King } = await import('../js/pieces/King.js');
  board.setPiece(1, 0, new Pawn('white')); // a7
  board.setPiece(7, 4, new King('white'));
  board.setPiece(0, 7, new King('black'));
  g.currentTurn = 'white';
  const rec = g.tryMove({ row: 1, col: 0 }, { row: 0, col: 0 });
  assert(rec && rec.special === 'promotion', 'ход-превращение');
  assert(board.getPiece(0, 0)?.type === 'queen', 'пешка стала ферзём');
}

// 7) Шах распознаётся.
{
  const g = new Game();
  move(g, 'e2', 'e4'); move(g, 'f7', 'f6');
  move(g, 'd1', 'h5'); // шах королю чёрных
  assert(g.status === 'check', 'должен быть шах');
}

console.log(`\nИтог: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
