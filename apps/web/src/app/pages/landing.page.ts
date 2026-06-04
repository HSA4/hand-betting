import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LeaderboardEntry } from '@org/shared-types';
import { GameStateService } from '../core/game-state.service';
import { LeaderboardService } from '../core/leaderboard.service';

/** Entry point: start a new game and view the top-5 leaderboard. */
@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="landing">
      <section class="hero">
        <p class="hero__eyebrow">Mahjong · Hi-Lo</p>
        <h1 class="hero__title">Hand Betting Game</h1>
        <p class="hero__tagline">
          Read the tiles. Bet whether the next hand runs higher or lower. Dragons and
          Winds shift in value with every win and loss — push your luck before a tile
          breaks or the wall runs dry.
        </p>
        <button type="button" class="cta" (click)="startGame()">New Game</button>
      </section>

      <section class="board">
        <h2 class="board__title">Leaderboard</h2>
        @if (loading()) {
          <p class="board__note">Loading scores…</p>
        } @else if (entries().length === 0) {
          <p class="board__note">No scores yet. Be the first to make the wall.</p>
        } @else {
          <ol class="board__list">
            @for (entry of entries(); track entry.id; let i = $index) {
              <li class="row" [class.row--top]="i === 0">
                <span class="row__rank">{{ i + 1 }}</span>
                <span class="row__name">{{ entry.playerName }}</span>
                <span class="row__score">{{ entry.score }}</span>
              </li>
            }
          </ol>
        }
      </section>
    </main>
  `,
  styles: [
    `
      .landing {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 1.3fr 1fr;
        gap: var(--sp-8);
        align-items: center;
        max-width: 1080px;
        margin: 0 auto;
        padding: var(--sp-8) var(--sp-6);
      }
      @media (max-width: 820px) {
        .landing {
          grid-template-columns: 1fr;
          gap: var(--sp-6);
          padding: var(--sp-6) var(--sp-4);
        }
      }

      .hero__eyebrow {
        margin: 0 0 var(--sp-2);
        font-size: 0.75rem;
        letter-spacing: 0.32em;
        text-transform: uppercase;
        color: var(--c-gold);
      }
      .hero__title {
        font-size: clamp(2.6rem, 6vw, 4rem);
        line-height: 1.05;
        color: var(--c-ivory);
        text-shadow: 0 4px 24px rgba(0, 0, 0, 0.45);
      }
      .hero__tagline {
        margin: var(--sp-4) 0 var(--sp-6);
        max-width: 48ch;
        color: var(--c-text-dim);
        line-height: 1.6;
      }
      .cta {
        padding: var(--sp-4) var(--sp-8);
        font-size: 1.15rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        color: var(--c-ink);
        background: linear-gradient(140deg, var(--c-gold-soft), var(--c-gold));
        border: none;
        border-radius: var(--r-md);
        box-shadow: 0 12px 30px rgba(227, 179, 65, 0.35);
        transition: transform var(--dur) var(--ease), box-shadow var(--dur) var(--ease);
      }
      .cta:hover {
        transform: translateY(-3px);
        box-shadow: 0 16px 38px rgba(227, 179, 65, 0.5);
      }

      .board {
        padding: var(--sp-6);
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-lg);
        box-shadow: var(--shadow-panel);
        backdrop-filter: blur(8px);
      }
      .board__title {
        font-size: 1.4rem;
        color: var(--c-gold-soft);
        margin-bottom: var(--sp-4);
      }
      .board__note {
        color: var(--c-text-dim);
        font-style: italic;
      }
      .board__list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--sp-2);
      }
      .row {
        display: grid;
        grid-template-columns: 2rem 1fr auto;
        align-items: center;
        gap: var(--sp-3);
        padding: var(--sp-3) var(--sp-4);
        border-radius: var(--r-md);
        background: rgba(255, 255, 255, 0.04);
      }
      .row--top {
        background: linear-gradient(120deg, rgba(227, 179, 65, 0.22), rgba(227, 179, 65, 0.05));
        border: 1px solid rgba(227, 179, 65, 0.4);
      }
      .row__rank {
        font-family: var(--font-display);
        font-weight: 700;
        color: var(--c-text-dim);
      }
      .row--top .row__rank {
        color: var(--c-gold);
      }
      .row__name {
        font-weight: 600;
      }
      .row__score {
        font-family: var(--font-display);
        font-size: 1.2rem;
        font-weight: 700;
        color: var(--c-gold-soft);
      }
    `,
  ],
})
export class LandingPage {
  private readonly game = inject(GameStateService);
  private readonly leaderboard = inject(LeaderboardService);
  private readonly router = inject(Router);

  readonly entries = signal<LeaderboardEntry[]>([]);
  readonly loading = signal(true);

  constructor() {
    this.leaderboard.getTop().subscribe({
      next: (entries) => {
        this.entries.set(entries);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  startGame(): void {
    this.game.newGame();
    this.router.navigate(['/game']);
  }
}
