import { Piece } from './Piece.js';

// король — ходит на одну клетку в любую сторону, плюс рокировка.
// здесь только "геометрия" хода. то что нельзя вставать под шах и проходить
// рокировкой через битое поле — проверяется отдельно в валидаторе
export class King extends Piece {
  constructor(color) {
    super(color);
    this.type = 'king';
    this.symbol = color === 'white' ? '♔' : '♚';
  }

  getMoves(board, from, state = {}) {
    const moves = [];
    const deltas = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1],
    ];
    for (const [dr, dc] of deltas) {
      const row = from.row + dr;
      const col = from.col + dc;
      if (!board.isInside(row, col)) continue;
      const target = board.getPiece(row, col);
      if (!target || this.isEnemy(target)) moves.push({ row, col });
    }

    // рокировка. помечаем спец-меткой, легальность дальше проверит валидатор
    if (!this.hasMoved) {
      // короткая — ладья справа (col 7)
      if (this.canCastle(board, from, board.getPiece(from.row, 7), [5, 6])) {
        moves.push({ row: from.row, col: 6, special: 'castle-kingside' });
      }
      // длинная — ладья слева (col 0)
      if (this.canCastle(board, from, board.getPiece(from.row, 0), [1, 2, 3])) {
        moves.push({ row: from.row, col: 2, special: 'castle-queenside' });
      }
    }

    return moves;
  }

  // ладья на месте, ещё не ходила, и между королём и ладьёй пусто
  canCastle(board, from, rook, emptyCols) {
    if (!rook || rook.type !== 'rook' || rook.color !== this.color || rook.hasMoved) {
      return false;
    }
    return emptyCols.every((col) => !board.getPiece(from.row, col));
  }
}
