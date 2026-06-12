import { Board } from './Board.js';
import { MoveValidator } from './MoveValidator.js';

// игра целиком: доска, чей ход, история, побитые фигуры, шах/мат/пат.
// сама правила движения фигур не считает — для этого есть фигуры и валидатор,
// Game просто всё это связывает.
export class Game {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = Board.createInitial();
    this.currentTurn = 'white';
    this.lastMove = null;
    this.status = 'active'; // active | check | checkmate | stalemate
    this.winner = null;
    this.capturedByWhite = [];
    this.capturedByBlack = [];
    this.history = [];
  }

  get state() {
    return { lastMove: this.lastMove };
  }

  // ходы выбранной фигуры — для подсветки на доске
  getLegalMoves(from) {
    const piece = this.board.getPiece(from.row, from.col);
    if (!piece || piece.color !== this.currentTurn || this.isOver) return [];
    return MoveValidator.getLegalMoves(this.board, from, this.state);
  }

  get isOver() {
    return this.status === 'checkmate' || this.status === 'stalemate';
  }

  // попытка сходить from -> to. вернёт инфу о ходе или null, если так нельзя
  tryMove(from, to) {
    if (this.isOver) return null;
    const piece = this.board.getPiece(from.row, from.col);
    if (!piece || piece.color !== this.currentTurn) return null;

    const legal = MoveValidator.getLegalMoves(this.board, from, this.state);
    const chosen = legal.find((m) => m.row === to.row && m.col === to.col);
    if (!chosen) return null;

    const record = this.board.applyMove({
      from,
      to: { row: chosen.row, col: chosen.col },
      special: chosen.special,
    });

    // запоминаем побитую фигуру
    if (record.captured) {
      if (record.captured.color === 'black') this.capturedByWhite.push(record.captured);
      else this.capturedByBlack.push(record.captured);
    }

    this.lastMove = record;
    this.history.push(record);

    // передаём ход сопернику и смотрим, что с позицией
    this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';
    this._updateStatus();

    return record;
  }

  // пересчитать статус после хода: шах / мат / пат / обычная игра
  _updateStatus() {
    const color = this.currentTurn;
    const inCheck = MoveValidator.isInCheck(this.board, color);
    const hasMoves = this._hasAnyLegalMove(color);

    if (inCheck && !hasMoves) {
      this.status = 'checkmate'; // шах и ходить некуда — мат
      this.winner = color === 'white' ? 'black' : 'white';
    } else if (!inCheck && !hasMoves) {
      this.status = 'stalemate'; // ходить некуда, но шаха нет — пат (ничья)
      this.winner = null;
    } else if (inCheck) {
      this.status = 'check';
    } else {
      this.status = 'active';
    }
  }

  // есть ли вообще хоть один ход у игрока (нужно для мата и пата)
  _hasAnyLegalMove(color) {
    for (const { piece, row, col } of this.board.pieces()) {
      if (piece.color !== color) continue;
      const moves = MoveValidator.getLegalMoves(this.board, { row, col }, this.state);
      if (moves.length > 0) return true;
    }
    return false;
  }
}
