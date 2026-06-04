import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Bet } from '@org/game-engine';

/** The two primary betting actions for the next hand. */
@Component({
  selector: 'app-bet-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bets">
      <button
        type="button"
        class="bet bet--higher"
        [disabled]="disabled()"
        (click)="place.emit('higher')"
      >
        <span class="bet__arrow">▲</span>
        <span class="bet__label">Bet Higher</span>
      </button>
      <button
        type="button"
        class="bet bet--lower"
        [disabled]="disabled()"
        (click)="place.emit('lower')"
      >
        <span class="bet__arrow">▼</span>
        <span class="bet__label">Bet Lower</span>
      </button>
    </div>
  `,
  styles: [
    `
      .bets {
        display: flex;
        gap: var(--sp-4);
      }
      .bet {
        display: flex;
        align-items: center;
        gap: var(--sp-3);
        padding: var(--sp-4) var(--sp-6);
        font-size: 1.05rem;
        font-weight: 700;
        letter-spacing: 0.02em;
        color: var(--c-ink);
        border: none;
        border-radius: var(--r-md);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.3);
        transition: transform var(--dur-fast) var(--ease), box-shadow var(--dur-fast) var(--ease),
          filter var(--dur-fast) var(--ease);
      }
      .bet__arrow {
        font-size: 1.2rem;
      }
      .bet--higher {
        background: linear-gradient(150deg, var(--c-jade), var(--c-jade-deep));
      }
      .bet--lower {
        background: linear-gradient(150deg, var(--c-crimson-soft), var(--c-crimson));
        color: #fff;
      }
      .bet:hover:not(:disabled) {
        transform: translateY(-3px);
        filter: brightness(1.06);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.38);
      }
      .bet:active:not(:disabled) {
        transform: translateY(0);
      }
      .bet:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ],
})
export class BetControlsComponent {
  readonly disabled = input(false);
  readonly place = output<Bet>();
}
