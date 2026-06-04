import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HandRecord } from '@org/game-engine';
import { TileComponent } from './tile.component';

/**
 * The History view: smaller renditions of previous hands with their values,
 * the bet placed, and its outcome. Most recent first.
 */
@Component({
  selector: 'app-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileComponent],
  template: `
    <div class="history">
      <h3 class="history__title">History</h3>
      @if (rounds().length === 0) {
        <p class="history__empty">No hands played yet — place your first bet.</p>
      } @else {
        <ol class="history__list">
          @for (round of rounds(); track round.index) {
            <li class="history__round" [class.history__round--win]="round.outcome === 'win'">
              <div class="history__meta">
                <span class="history__num">#{{ round.index + 1 }}</span>
                <span class="history__bet">
                  {{ round.bet === 'higher' ? '▲ Higher' : '▼ Lower' }}
                </span>
                <span class="history__outcome" [class.win]="round.outcome === 'win'">
                  {{ round.outcome === 'win' ? 'Won' : 'Lost' }}
                </span>
              </div>
              <div class="history__tiles">
                @for (tile of round.tiles; track tile.id; let i = $index) {
                  <app-tile [tile]="tile" [value]="round.values[i]" size="sm" />
                }
                <span class="history__total">= {{ round.total }}</span>
              </div>
            </li>
          }
        </ol>
      }
    </div>
  `,
  styles: [
    `
      .history {
        display: flex;
        flex-direction: column;
        gap: var(--sp-3);
        height: 100%;
      }
      .history__title {
        font-size: 1.1rem;
        color: var(--c-gold-soft);
      }
      .history__empty {
        font-size: 0.85rem;
        color: var(--c-text-dim);
        font-style: italic;
      }
      .history__list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--sp-3);
        overflow-y: auto;
      }
      .history__round {
        padding: var(--sp-3);
        border-radius: var(--r-md);
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-left: 3px solid var(--c-loss);
        animation: round-in var(--dur) var(--ease) both;
      }
      .history__round--win {
        border-left-color: var(--c-win);
      }
      @keyframes round-in {
        from {
          opacity: 0;
          transform: translateX(12px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      .history__meta {
        display: flex;
        align-items: center;
        gap: var(--sp-3);
        margin-bottom: var(--sp-2);
        font-size: 0.72rem;
      }
      .history__num {
        color: var(--c-text-dim);
        font-weight: 700;
      }
      .history__bet {
        color: var(--c-text);
      }
      .history__outcome {
        margin-left: auto;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--c-crimson-soft);
      }
      .history__outcome.win {
        color: var(--c-jade);
      }
      .history__tiles {
        display: flex;
        align-items: center;
        gap: var(--sp-2);
      }
      .history__total {
        margin-left: var(--sp-2);
        font-family: var(--font-display);
        font-weight: 700;
        color: var(--c-gold-soft);
      }
    `,
  ],
})
export class HistoryComponent {
  readonly history = input.required<HandRecord[]>();
  /** Most-recent-first for display. */
  readonly rounds = computed(() => [...this.history()].reverse());
}
