import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TileView } from '../core/game-state.service';
import { TileComponent } from './tile.component';

/**
 * The current hand: a row of tiles and the hand's total value. Tiles animate
 * in with a slight stagger; because each draw produces new tile ids, the
 * entrance animation re-runs every round.
 */
@Component({
  selector: 'app-hand',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TileComponent],
  template: `
    <div class="hand">
      <div class="hand__tiles">
        @for (item of tiles(); track item.tile.id; let i = $index) {
          <div class="hand__slot" [style.animation-delay.ms]="i * 70">
            <app-tile [tile]="item.tile" [value]="item.value" />
          </div>
        }
      </div>
      <div class="hand__total">
        <span class="hand__total-label">Hand total</span>
        <span class="hand__total-value">{{ total() }}</span>
      </div>
    </div>
  `,
  styles: [
    `
      .hand {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--sp-5);
      }
      .hand__tiles {
        display: flex;
        gap: var(--sp-4);
        flex-wrap: wrap;
        justify-content: center;
        min-height: 132px;
      }
      .hand__slot {
        animation: tile-in var(--dur-slow) var(--ease) both;
      }
      @keyframes tile-in {
        from {
          opacity: 0;
          transform: translateY(18px) rotateX(35deg) scale(0.9);
        }
        to {
          opacity: 1;
          transform: translateY(0) rotateX(0) scale(1);
        }
      }

      .hand__total {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .hand__total-label {
        font-size: 0.7rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--c-text-dim);
      }
      .hand__total-value {
        font-family: var(--font-display);
        font-size: 2.8rem;
        font-weight: 700;
        line-height: 1;
        color: var(--c-gold-soft);
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
      }
    `,
  ],
})
export class HandComponent {
  readonly tiles = input.required<TileView[]>();
  readonly total = input.required<number>();
}
