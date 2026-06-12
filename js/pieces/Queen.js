import { Piece, slide } from './Piece.js';

// ферзь — это ладья и слон в одном, ходит во все стороны
export class Queen extends Piece {
  constructor(color) {
    super(color);
    this.type = 'queen';
    this.symbol = color === 'white' ? '♕' : '♛';
  }

  getMoves(board, from) {
    return slide(board, from, this, [
      [-1, 0], [1, 0], [0, -1], [0, 1],
      [-1, -1], [-1, 1], [1, -1], [1, 1],
    ]);
  }
}
