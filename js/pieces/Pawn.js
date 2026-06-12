import { Piece } from './Piece.js';

// пешка — самая муторная фигура.
// умеет: ходить вперёд (на 1, а с начала на 2), бить по диагонали,
// бить на проходе (en passant) и превращаться в ферзя на последней линии
export class Pawn extends Piece {
  constructor(color) {
    super(color);
    this.type = 'pawn';
    this.symbol = color === 'white' ? '♙' : '♟';
  }

  getMoves(board, from, state = {}) {
    const moves = [];
    const dir = this.color === 'white' ? -1 : 1; // белые идут вверх, чёрные вниз
    const startRow = this.color === 'white' ? 6 : 1;
    const promoRow = this.color === 'white' ? 0 : 7; // линия превращения

    // если ход ведёт на последнюю линию — помечаем как превращение
    const addMove = (row, col) => {
      if (row === promoRow) moves.push({ row, col, special: 'promotion' });
      else moves.push({ row, col });
    };

    // ход вперёд на одну клетку
    const oneRow = from.row + dir;
    if (board.isInside(oneRow, from.col) && !board.getPiece(oneRow, from.col)) {
      addMove(oneRow, from.col);

      // и на две, если пешка ещё не ходила
      const twoRow = from.row + dir * 2;
      if (from.row === startRow && !board.getPiece(twoRow, from.col)) {
        moves.push({ row: twoRow, col: from.col });
      }
    }

    // взятие по диагонали
    for (const dc of [-1, 1]) {
      const row = from.row + dir;
      const col = from.col + dc;
      if (!board.isInside(row, col)) continue;
      const target = board.getPiece(row, col);
      if (target && this.isEnemy(target)) addMove(row, col);
    }

    // взятие на проходе: если соперник только что прыгнул пешкой на 2 клетки
    // и встал рядом с нами — можем побить её "вдогонку"
    const last = state.lastMove;
    if (last && last.piece && last.piece.type === 'pawn' && last.doubleStep) {
      if (last.to.row === from.row && Math.abs(last.to.col - from.col) === 1) {
        moves.push({ row: from.row + dir, col: last.to.col, special: 'enpassant' });
      }
    }

    return moves;
  }
}
