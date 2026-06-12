import { Piece, slide } from './Piece.js';

// слон — ходит по диагоналям
export class Bishop extends Piece {
  constructor(color) {
    super(color);
    this.type = 'bishop';
    this.symbol = color === 'white' ? '♗' : '♝';
  }

  getMoves(board, from) {
    return slide(board, from, this, [
      [-1, -1], [-1, 1], [1, -1], [1, 1],
    ]);
  }
}
