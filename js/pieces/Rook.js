import { Piece, slide } from './Piece.js';

// ладья — ходит по прямым линиям
export class Rook extends Piece {
  constructor(color) {
    super(color);
    this.type = 'rook';
    this.symbol = color === 'white' ? '♖' : '♜';
  }

  getMoves(board, from) {
    return slide(board, from, this, [
      [-1, 0], [1, 0], [0, -1], [0, 1],
    ]);
  }
}
