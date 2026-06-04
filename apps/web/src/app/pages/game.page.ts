import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DEFAULT_CONFIG } from '@org/game-engine';
import { BetControlsComponent } from '../components/bet-controls.component';
import { DeckCountersComponent } from '../components/deck-counters.component';
import { HandComponent } from '../components/hand.component';
import { HistoryComponent } from '../components/history.component';
import { GameStateService } from '../core/game-state.service';

/** The gameplay screen: current hand, betting, deck state, and history. */
@Component({
  selector: 'app-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HandComponent, BetControlsComponent, DeckCountersComponent, HistoryComponent],
  template: `
    <main class="game">
      <header class="topbar">
        <button type="button" class="exit" (click)="exit()">← Exit</button>
        <h1 class="topbar__title">Hand Betting Game</h1>
        <div class="score">
          <span class="score__label">Score</span>
          <span class="score__value">{{ game.score() }}</span>
        </div>
      </header>

      <section class="table">
        <div class="table__feedback">
          @if (game.lastOutcome(); as outcome) {
            <div class="flash" [class.flash--win]="outcome === 'win'" [attr.data-round]="game.history().length">
              {{ outcome === 'win' ? 'Correct — you read it right!' : 'Missed it.' }}
              <span class="flash__bet">You bet {{ game.lastBet() }}</span>
            </div>
          } @else {
            <div class="flash flash--idle">Place your bet on the next hand.</div>
          }
        </div>

        <app-hand [tiles]="game.currentHand()" [total]="game.currentTotal()" />

        <app-bet-controls [disabled]="game.isGameOver()" (place)="onBet($event)" />

        <app-deck-counters
          [draw]="game.drawCount()"
          [discard]="game.discardCount()"
          [reshuffles]="game.reshuffleCount()"
          [maxReshuffles]="maxReshuffles"
        />
      </section>

      <aside class="sidebar">
        <app-history [history]="game.history()" />
      </aside>
    </main>
  `,
  styles: [
    `
      .game {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 1fr 340px;
        grid-template-rows: auto 1fr;
        grid-template-areas:
          'top top'
          'table side';
        gap: var(--sp-5);
        max-width: 1200px;
        margin: 0 auto;
        padding: var(--sp-5) var(--sp-6);
      }
      @media (max-width: 900px) {
        .game {
          grid-template-columns: 1fr;
          grid-template-areas:
            'top'
            'table'
            'side';
        }
      }

      .topbar {
        grid-area: top;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: var(--sp-3);
        border-bottom: 1px solid var(--c-border);
      }
      .topbar__title {
        font-size: 1.3rem;
        color: var(--c-ivory);
      }
      .exit {
        padding: var(--sp-2) var(--sp-4);
        font-size: 0.9rem;
        color: var(--c-text);
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-md);
        transition: background var(--dur-fast) var(--ease);
      }
      .exit:hover {
        background: var(--c-surface-strong);
      }
      .score {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
      }
      .score__label {
        font-size: 0.62rem;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--c-text-dim);
      }
      .score__value {
        font-family: var(--font-display);
        font-size: 1.8rem;
        font-weight: 700;
        line-height: 1;
        color: var(--c-gold-soft);
      }

      .table {
        grid-area: table;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: var(--sp-6);
        padding: var(--sp-6);
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-lg);
        box-shadow: var(--shadow-panel);
      }
      .table__feedback {
        min-height: 2.4rem;
      }
      .flash {
        padding: var(--sp-2) var(--sp-5);
        border-radius: 999px;
        font-weight: 600;
        background: rgba(214, 69, 61, 0.18);
        border: 1px solid rgba(214, 69, 61, 0.4);
        color: var(--c-crimson-soft);
        animation: flash-in var(--dur) var(--ease) both;
      }
      .flash--win {
        background: rgba(54, 194, 160, 0.16);
        border-color: rgba(54, 194, 160, 0.4);
        color: var(--c-jade);
      }
      .flash--idle {
        background: var(--c-surface);
        border-color: var(--c-border);
        color: var(--c-text-dim);
        font-weight: 500;
      }
      .flash__bet {
        margin-left: var(--sp-2);
        opacity: 0.8;
        text-transform: capitalize;
      }
      @keyframes flash-in {
        from {
          opacity: 0;
          transform: translateY(-6px) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      .sidebar {
        grid-area: side;
        padding: var(--sp-5);
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-lg);
        box-shadow: var(--shadow-panel);
        max-height: calc(100vh - 120px);
        overflow: hidden;
      }
    `,
  ],
})
export class GamePage {
  protected readonly game = inject(GameStateService);
  private readonly router = inject(Router);
  protected readonly maxReshuffles = DEFAULT_CONFIG.maxReshuffles;

  constructor() {
    // Direct navigation / refresh loses the in-memory game — return home.
    if (!this.game.isActive()) {
      this.router.navigate(['/']);
    }

    // When the game ends, advance to the summary screen.
    effect(() => {
      if (this.game.isGameOver()) {
        this.router.navigate(['/summary']);
      }
    });
  }

  onBet(bet: 'higher' | 'lower'): void {
    if (bet === 'higher') {
      this.game.betHigher();
    } else {
      this.game.betLower();
    }
  }

  exit(): void {
    this.game.reset();
    this.router.navigate(['/']);
  }
}
