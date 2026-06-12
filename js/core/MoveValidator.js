// валидатор ходов. его задача — отсеять ходы, после которых свой король остаётся
// под боем. фигуры генерируют ходы, доска их применяет, а проверка на шах — тут.
export class MoveValidator {
  // бьёт ли кто-то цвета byColor по клетке (row,col)?
  // считаем напрямую по типам фигур — так корректно учитываем, что пешка
  // бьёт только по диагонали, а не как ходит вперёд.
  static isSquareAttacked(board, row, col, byColor) {
    // пешки
    const dir = byColor === 'white' ? -1 : 1;
    for (const dc of [-1, 1]) {
      const r = row - dir;
      const c = col + dc;
      if (board.isInside(r, c)) {
        const p = board.getPiece(r, c);
        if (p && p.color === byColor && p.type === 'pawn') return true;
      }
    }

    // конь
    const knightDeltas = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of knightDeltas) {
      const r = row + dr;
      const c = col + dc;
      if (board.isInside(r, c)) {
        const p = board.getPiece(r, c);
        if (p && p.color === byColor && p.type === 'knight') return true;
      }
    }

    // вражеский король рядом
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = row + dr;
        const c = col + dc;
        if (board.isInside(r, c)) {
          const p = board.getPiece(r, c);
          if (p && p.color === byColor && p.type === 'king') return true;
        }
      }
    }

    // дальнобойные: ладья/ферзь по прямым, слон/ферзь по диагоналям
    const straight = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const diagonal = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    if (MoveValidator._slidingHits(board, row, col, byColor, straight, ['rook', 'queen'])) {
      return true;
    }
    if (MoveValidator._slidingHits(board, row, col, byColor, diagonal, ['bishop', 'queen'])) {
      return true;
    }
    return false;
  }

  // идём по направлениям до первой фигуры — она и решает, бьют клетку или нет
  static _slidingHits(board, row, col, byColor, directions, types) {
    for (const [dr, dc] of directions) {
      let r = row + dr;
      let c = col + dc;
      while (board.isInside(r, c)) {
        const p = board.getPiece(r, c);
        if (p) {
          if (p.color === byColor && types.includes(p.type)) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }
    return false;
  }

  // король под шахом?
  static isInCheck(board, color) {
    const king = board.findKing(color);
    if (!king) return false;
    const enemy = color === 'white' ? 'black' : 'white';
    return MoveValidator.isSquareAttacked(board, king.row, king.col, enemy);
  }

  // настоящие (легальные) ходы фигуры: берём её ходы и выкидываем те,
  // после которых наш король оказался бы под шахом
  static getLegalMoves(board, from, state = {}) {
    const piece = board.getPiece(from.row, from.col);
    if (!piece) return [];

    const enemy = piece.color === 'white' ? 'black' : 'white';
    const pseudo = piece.getMoves(board, from, state);
    const legal = [];

    for (const move of pseudo) {
      // для рокировки: король не должен быть под шахом и не должен
      // проезжать через битую клетку
      if (move.special === 'castle-kingside' || move.special === 'castle-queenside') {
        if (MoveValidator.isInCheck(board, piece.color)) continue;
        const passCol = move.special === 'castle-kingside' ? 5 : 3;
        if (MoveValidator.isSquareAttacked(board, from.row, passCol, enemy)) continue;
      }

      // проверяем ход на копии доски
      const sim = board.clone();
      sim.applyMove({ from, to: { row: move.row, col: move.col }, special: move.special });
      if (!MoveValidator.isInCheck(sim, piece.color)) {
        legal.push(move);
      }
    }
    return legal;
  }
}
