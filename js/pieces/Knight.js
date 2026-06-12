import { Piece } from './Piece.js';

// конь — ходит буквой "Г" и перепрыгивает другие фигуры
export class Knight extends Piece {
  constructor(color) {
    super(color);
    this.type = 'knight';
    this.symbol = color === 'white' ? '♘' : '♞';
  }

  getMoves(board, from) {
    const deltas = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    const moves = [];
    for (const [dr, dc] of deltas) {
      const row = from.row + dr;
      const col = from.col + dc;
      if (!board.isInside(row, col)) continue;
      const target = board.getPiece(row, col);
      if (!target || this.isEnemy(target)) moves.push({ row, col });
    }
    return moves;
  }
}
