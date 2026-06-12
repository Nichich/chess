import { Pawn } from '../pieces/Pawn.js';
import { Rook } from '../pieces/Rook.js';
import { Knight } from '../pieces/Knight.js';
import { Bishop } from '../pieces/Bishop.js';
import { Queen } from '../pieces/Queen.js';
import { King } from '../pieces/King.js';

// доска 8x8. отвечает только за хранение фигур и за применение хода к клеткам.
// про шах, очередь хода и интерфейс она ничего не знает — это другие классы.
//
// координаты: row 0 — сверху (8-я горизонталь), row 7 — снизу (1-я).
// белые внизу (ряды 6-7), чёрные сверху (ряды 0-1).
export class Board {
  constructor(grid = null) {
    this.grid = grid || Board.createEmptyGrid();
  }

  static createEmptyGrid() {
    return Array.from({ length: 8 }, () => Array(8).fill(null));
  }

  // стартовая расстановка фигур
  static createInitial() {
    const board = new Board();
    const back = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook];

    for (let col = 0; col < 8; col++) {
      board.grid[0][col] = new back[col]('black');
      board.grid[1][col] = new Pawn('black');
      board.grid[6][col] = new Pawn('white');
      board.grid[7][col] = new back[col]('white');
    }
    return board;
  }

  isInside(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
  }

  getPiece(row, col) {
    return this.grid[row][col];
  }

  setPiece(row, col, piece) {
    this.grid[row][col] = piece;
  }

  // полная копия доски — на ней валидатор проверяет ходы, не ломая настоящую
  clone() {
    const grid = this.grid.map((rowArr) =>
      rowArr.map((piece) => (piece ? piece.clone() : null)),
    );
    return new Board(grid);
  }

  // найти короля нужного цвета (чтобы понять, под шахом ли он)
  findKing(color) {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.grid[row][col];
        if (piece && piece.type === 'king' && piece.color === color) {
          return { row, col };
        }
      }
    }
    return null;
  }

  // пройтись по всем фигурам на доске
  *pieces() {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.grid[row][col];
        if (piece) yield { piece, row, col };
      }
    }
  }

  // сделать ход на доске (включая рокировку, проход и превращение).
  // возвращает инфу о ходе — пригодится для подсветки, истории и взятия на проходе
  applyMove(move) {
    const { from, to, special } = move;
    const piece = this.getPiece(from.row, from.col);
    let captured = this.getPiece(to.row, to.col);

    // двигаем саму фигуру
    this.setPiece(to.row, to.col, piece);
    this.setPiece(from.row, from.col, null);

    // взятие на проходе — бьём пешку, которая стоит "позади" клетки хода
    if (special === 'enpassant') {
      captured = this.getPiece(from.row, to.col);
      this.setPiece(from.row, to.col, null);
    }

    // рокировка — дополнительно переставляем ладью
    if (special === 'castle-kingside') {
      const rook = this.getPiece(from.row, 7);
      this.setPiece(from.row, 5, rook);
      this.setPiece(from.row, 7, null);
      if (rook) rook.hasMoved = true;
    }
    if (special === 'castle-queenside') {
      const rook = this.getPiece(from.row, 0);
      this.setPiece(from.row, 3, rook);
      this.setPiece(from.row, 0, null);
      if (rook) rook.hasMoved = true;
    }

    // превращение пешки (по умолчанию в ферзя)
    if (special === 'promotion') {
      this.setPiece(to.row, to.col, new Queen(piece.color));
    }

    const doubleStep = piece.type === 'pawn' && Math.abs(to.row - from.row) === 2;
    if (piece) piece.hasMoved = true;

    return { from, to, piece, captured, special, doubleStep };
  }
}
