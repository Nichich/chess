// связывает клики игрока с игрой. сам правила не дублирует — всё спрашивает у Game,
// а потом просит рендер перерисоваться. хранит только что сейчас выбрано.
export class GameController {
  constructor(game, renderer, ui) {
    this.game = game;
    this.renderer = renderer;
    this.ui = ui;
    this.selected = null;     // выбранная фигура
    this.legalMoves = [];     // её ходы (для подсветки)

    this.renderer.onCellClick((pos) => this.handleClick(pos));
    if (this.ui.resetButton) {
      this.ui.resetButton.addEventListener('click', () => this.reset());
    }
  }

  handleClick({ row, col }) {
    if (this.game.isOver) return;
    const piece = this.game.board.getPiece(row, col);

    // 1) если фигура уже выбрана и кликнули по подсвеченной клетке — ходим
    if (this.selected) {
      const canMoveHere = this.legalMoves.some((m) => m.row === row && m.col === col);
      if (canMoveHere) {
        this.game.tryMove(this.selected, { row, col });
        this._clearSelection();
        this._refresh();
        return;
      }
    }

    // 2) кликнули по своей фигуре — выбираем её и показываем ходы
    if (piece && piece.color === this.game.currentTurn) {
      this.selected = { row, col };
      this.legalMoves = this.game.getLegalMoves(this.selected);
    } else {
      this._clearSelection();
    }
    this._refresh();
  }

  reset() {
    this.game.reset();
    this._clearSelection();
    this._refresh();
  }

  _clearSelection() {
    this.selected = null;
    this.legalMoves = [];
  }

  _refresh() {
    this.renderer.render(this.game, {
      selected: this.selected,
      legalMoves: this.legalMoves,
    });
    this._updateStatusPanel();
  }

  // обновляем текст справа: чей ход, шах/мат/пат, кого побили
  _updateStatusPanel() {
    const { game, ui } = this;
    const turnRu = game.currentTurn === 'white' ? 'Белые' : 'Чёрные';

    if (ui.turn) {
      ui.turn.textContent = turnRu;
      ui.turn.className = `panel__turn panel__turn--${game.currentTurn}`;
    }

    if (ui.status) {
      let text;
      switch (game.status) {
        case 'checkmate':
          text = `Мат! Победили ${game.winner === 'white' ? 'белые' : 'чёрные'} 🏆`;
          break;
        case 'stalemate':
          text = 'Пат — ничья 🤝';
          break;
        case 'check':
          text = `Шах! Ход: ${turnRu}`;
          break;
        default:
          text = `Ход: ${turnRu}`;
      }
      ui.status.textContent = text;
    }

    if (ui.capturedWhite) {
      ui.capturedWhite.textContent = game.capturedByWhite.map((p) => p.symbol).join(' ');
    }
    if (ui.capturedBlack) {
      ui.capturedBlack.textContent = game.capturedByBlack.map((p) => p.symbol).join(' ');
    }
  }

  // первый рендер при запуске
  start() {
    this._refresh();
  }
}
