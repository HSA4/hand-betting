import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SCORE_LIMITS } from '@org/shared-types';
import { GameStateService } from '../core/game-state.service';
import { LeaderboardService } from '../core/leaderboard.service';

/** End-of-game screen: final score, reason, and leaderboard submission. */
@Component({
  selector: 'app-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <main class="summary">
      <div class="card">
        <p class="card__eyebrow">Game Over</p>
        <h1 class="card__reason">{{ reasonText() }}</h1>

        <div class="final">
          <span class="final__label">Final Score</span>
          <span class="final__value">{{ game.score() }}</span>
        </div>

        @if (saved()) {
          <p class="saved">✓ Saved to the leaderboard as <strong>{{ name() }}</strong></p>
        } @else {
          <form class="save" (ngSubmit)="save()">
            <input
              class="save__input"
              type="text"
              name="playerName"
              placeholder="Your name"
              autocomplete="off"
              [maxlength]="nameMax"
              [ngModel]="nameModel()"
              (ngModelChange)="nameModel.set($event)"
              [disabled]="submitting()"
            />
            <button class="save__btn" type="submit" [disabled]="!canSave()">
              {{ submitting() ? 'Saving…' : 'Save Score' }}
            </button>
          </form>
          @if (error()) {
            <p class="error">Couldn't save your score. Please try again.</p>
          }
        }

        <div class="actions">
          <button type="button" class="action action--primary" (click)="playAgain()">Play Again</button>
          <button type="button" class="action" (click)="toLanding()">Leaderboard</button>
        </div>
      </div>
    </main>
  `,
  styles: [
    `
      .summary {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: var(--sp-6);
      }
      .card {
        width: min(440px, 100%);
        padding: var(--sp-8) var(--sp-6);
        text-align: center;
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-lg);
        box-shadow: var(--shadow-panel);
        backdrop-filter: blur(8px);
        animation: card-in var(--dur-slow) var(--ease) both;
      }
      @keyframes card-in {
        from {
          opacity: 0;
          transform: translateY(16px) scale(0.97);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      .card__eyebrow {
        margin: 0;
        font-size: 0.75rem;
        letter-spacing: 0.3em;
        text-transform: uppercase;
        color: var(--c-gold);
      }
      .card__reason {
        margin: var(--sp-2) 0 var(--sp-6);
        font-size: 1.5rem;
        color: var(--c-ivory);
      }
      .final {
        display: flex;
        flex-direction: column;
        gap: var(--sp-2);
        margin-bottom: var(--sp-6);
      }
      .final__label {
        font-size: 0.7rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--c-text-dim);
      }
      .final__value {
        font-family: var(--font-display);
        font-size: 4rem;
        font-weight: 700;
        line-height: 1;
        color: var(--c-gold-soft);
        text-shadow: 0 4px 20px rgba(0, 0, 0, 0.45);
      }
      .save {
        display: flex;
        gap: var(--sp-2);
        margin-bottom: var(--sp-4);
      }
      .save__input {
        flex: 1;
        padding: var(--sp-3) var(--sp-4);
        font-size: 1rem;
        color: var(--c-text);
        background: rgba(0, 0, 0, 0.25);
        border: 1px solid var(--c-border);
        border-radius: var(--r-md);
      }
      .save__input::placeholder {
        color: var(--c-text-dim);
      }
      .save__btn {
        padding: var(--sp-3) var(--sp-5);
        font-weight: 700;
        color: var(--c-ink);
        background: linear-gradient(140deg, var(--c-gold-soft), var(--c-gold));
        border: none;
        border-radius: var(--r-md);
        transition: filter var(--dur-fast) var(--ease);
      }
      .save__btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .save__btn:hover:not(:disabled) {
        filter: brightness(1.06);
      }
      .saved {
        margin-bottom: var(--sp-4);
        color: var(--c-jade);
      }
      .error {
        margin: calc(-1 * var(--sp-2)) 0 var(--sp-4);
        color: var(--c-crimson-soft);
        font-size: 0.85rem;
      }
      .actions {
        display: flex;
        gap: var(--sp-3);
        justify-content: center;
      }
      .action {
        padding: var(--sp-3) var(--sp-5);
        font-weight: 600;
        color: var(--c-text);
        background: var(--c-surface-strong);
        border: 1px solid var(--c-border);
        border-radius: var(--r-md);
        transition: background var(--dur-fast) var(--ease), transform var(--dur-fast) var(--ease);
      }
      .action:hover {
        transform: translateY(-2px);
        background: rgba(255, 255, 255, 0.16);
      }
      .action--primary {
        color: var(--c-ink);
        background: linear-gradient(140deg, var(--c-jade), var(--c-jade-deep));
        border: none;
      }
    `,
  ],
})
export class SummaryPage {
  protected readonly game = inject(GameStateService);
  private readonly leaderboard = inject(LeaderboardService);
  private readonly router = inject(Router);

  protected readonly nameMax = SCORE_LIMITS.nameMaxLength;
  protected readonly nameModel = signal('');
  protected readonly name = computed(() => this.nameModel().trim());
  protected readonly submitting = signal(false);
  protected readonly saved = signal(false);
  protected readonly error = signal(false);

  protected readonly canSave = computed(
    () => this.name().length >= SCORE_LIMITS.nameMinLength && !this.submitting() && !this.saved()
  );

  constructor() {
    // Only reachable after a finished game; otherwise send the player home.
    if (!this.game.isGameOver()) {
      this.router.navigate(['/']);
    }
  }

  protected reasonText(): string {
    return this.game.gameOverReason() === 'tile-bound'
      ? 'A tile hit its limit'
      : 'The wall ran dry';
  }

  save(): void {
    if (!this.canSave()) return;
    this.submitting.set(true);
    this.error.set(false);
    this.leaderboard.submit({ playerName: this.name(), score: this.game.score() }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.saved.set(true);
      },
      error: () => {
        this.submitting.set(false);
        this.error.set(true);
      },
    });
  }

  playAgain(): void {
    this.game.newGame();
    this.router.navigate(['/game']);
  }

  toLanding(): void {
    this.game.reset();
    this.router.navigate(['/']);
  }
}
