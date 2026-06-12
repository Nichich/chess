// рисует доску в html. отвечает только за картинку, в правила игры не лезет.
// при желании этот класс можно заменить на отрисовку через canvas, а логику не трогать.
//
// классы построены по БЭМ:
//   board                       — блок
//   board__cell                 — клетка
//   board__cell--light/--dark   — цвет клетки
//   board__cell--selected/...   — состояние (выбрана, ход, шах и тд)
//   board__piece                — фигура
export class BoardRenderer {
  constructor(rootEl) {
    this.root = rootEl;
    this.cells = []; // ссылки на клетки [row][col], чтобы не искать в DOM каждый раз
    this.clickHandler = null;
    this._build();
  }

  // один раз строим сетку 8x8, дальше только обновляем
  _build() {
    this.root.classList.add('board');
    this.root.innerHTML = '';
    this.cells = [];

    for (let row = 0; row < 8; row++) {
      const rowCells = [];
      for (let col = 0; col < 8; col++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'board__cell';
        cell.classList.add((row + col) % 2 === 0 ? 'board__cell--light' : 'board__cell--dark');
        cell.dataset.row = String(row);
        cell.dataset.col = String(col);
        cell.setAttribute('aria-label', BoardRenderer.toAlgebraic(row, col));

        cell.addEventListener('click', () => {
          if (this.clickHandler) this.clickHandler({ row, col });
        });

        this.root.appendChild(cell);
        rowCells.push(cell);
      }
      this.cells.push(rowCells);
    }
  }

  // сюда контроллер передаёт, что делать по клику на клетку
  onCellClick(handler) {
    this.clickHandler = handler;
  }

  // перерисовать доску под текущее состояние игры
  render(game, view = { selected: null, legalMoves: [] }) {
    const legalSet = new Set(view.legalMoves.map((m) => `${m.row},${m.col}`));
    const checkKing = game.status === 'check' || game.status === 'checkmate'
      ? game.board.findKing(game.currentTurn)
      : null;
    const last = game.lastMove;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const cell = this.cells[row][col];
        const piece = game.board.getPiece(row, col);

        // сбрасываем состояния (цвет клетки оставляем)
        cell.classList.remove(
          'board__cell--selected',
          'board__cell--move',
          'board__cell--capture',
          'board__cell--check',
          'board__cell--last',
        );
        cell.innerHTML = '';

        // подсветка последнего хода (откуда и куда)
        if (last && ((last.from.row === row && last.from.col === col) ||
                     (last.to.row === row && last.to.col === col))) {
          cell.classList.add('board__cell--last');
        }

        if (view.selected && view.selected.row === row && view.selected.col === col) {
          cell.classList.add('board__cell--selected');
        }

        // точка — куда можно пойти, кольцо — кого можно побить
        if (legalSet.has(`${row},${col}`)) {
          cell.classList.add(piece ? 'board__cell--capture' : 'board__cell--move');
        }

        if (checkKing && checkKing.row === row && checkKing.col === col) {
          cell.classList.add('board__cell--check');
        }

        if (piece) {
          const span = document.createElement('span');
          span.className = `board__piece board__piece--${piece.color}`;
          span.textContent = piece.symbol;
          cell.appendChild(span);
        }
      }
    }
  }

  // (row,col) -> шахматная нотация, например (7,0) -> "a1"
  static toAlgebraic(row, col) {
    const files = 'abcdefgh';
    return `${files[col]}${8 - row}`;
  }
}
