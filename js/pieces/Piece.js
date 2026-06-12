// базовый класс фигуры. от него наследуются все остальные — конь, ладья, ферзь и тд
// (это и есть наследование + полиморфизм из ООП)
// каждая фигура сама решает как ходить, переопределяя getMoves
export class Piece {
  constructor(color) {
    // нельзя создать просто "фигуру", только что-то конкретное
    if (new.target === Piece) {
      throw new Error('Piece — абстрактный класс, его нельзя создавать напрямую');
    }
    this.color = color;
    this.hasMoved = false; // нужно для рокировки и двойного хода пешки
    this.type = 'piece';
    this.symbol = '?';
  }

  // какие ходы доступны фигуре. шах тут НЕ проверяем — это работа валидатора
  getMoves(board, from, state) {
    throw new Error(`getMoves не реализован в ${this.constructor.name}`);
  }

  // копия фигуры — чтобы прикинуть ход на временной доске, не трогая настоящую
  clone() {
    const copy = new this.constructor(this.color);
    copy.hasMoved = this.hasMoved;
    return copy;
  }

  isEnemy(other) {
    return other && other.color !== this.color;
  }

  isAlly(other) {
    return other && other.color === this.color;
  }
}

// общий помощник для "скользящих" фигур: слон, ладья, ферзь
// идём по заданным направлениям, пока не упрёмся в край доски или в фигуру
export function slide(board, from, piece, directions) {
  const moves = [];
  for (const [dr, dc] of directions) {
    let row = from.row + dr;
    let col = from.col + dc;
    while (board.isInside(row, col)) {
      const target = board.getPiece(row, col);
      if (!target) {
        moves.push({ row, col });
      } else {
        if (piece.isEnemy(target)) moves.push({ row, col }); // можем побить
        break; // дальше за фигурой ходить нельзя
      }
      row += dr;
      col += dc;
    }
  }
  return moves;
}
