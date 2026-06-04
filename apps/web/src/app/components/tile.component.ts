import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tile } from '@org/game-engine';

/**
 * A single Mahjong tile. Presentational only — it renders whatever tile and
 * value it's given. Non-number tiles are marked with a gold "dynamic" accent
 * since their value scales over the course of a game.
 */
@Component({
  selector: 'app-tile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="tile"
      [class.tile--sm]="size() === 'sm'"
      [class.tile--dynamic]="isDynamic()"
      [class.tile--dragon]="tile().category === 'dragon'"
      [class.tile--wind]="tile().category === 'wind'"
      [attr.aria-label]="tile().label + ', value ' + value()"
    >
      <span class="tile__value">{{ value() }}</span>
      <span class="tile__glyph">{{ tile().glyph }}</span>
      <span class="tile__label">{{ tile().label }}</span>
      @if (isDynamic()) {
        <span class="tile__spark" aria-hidden="true"></span>
      }
    </div>
  `,
  styles: [
    `
      .tile {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        width: 96px;
        height: 132px;
        padding: var(--sp-2);
        border-radius: var(--r-md);
        background: linear-gradient(160deg, var(--c-ivory), var(--c-ivory-shade));
        color: var(--c-ink);
        box-shadow: var(--shadow-tile);
        border: 1px solid rgba(0, 0, 0, 0.08);
        user-select: none;
        transition: transform var(--dur) var(--ease), box-shadow var(--dur) var(--ease);
      }
      .tile:hover {
        transform: translateY(-4px);
      }

      .tile--sm {
        width: 54px;
        height: 74px;
        padding: 4px;
        border-radius: var(--r-sm);
      }

      .tile__value {
        align-self: flex-start;
        font-weight: 800;
        font-size: 1.1rem;
        line-height: 1;
        color: var(--c-jade-deep);
      }
      .tile--sm .tile__value {
        font-size: 0.8rem;
      }

      .tile__glyph {
        font-size: 3.4rem;
        line-height: 1;
        margin-top: -0.2rem;
      }
      .tile--sm .tile__glyph {
        font-size: 1.9rem;
      }
      .tile--dragon .tile__glyph {
        color: var(--c-crimson);
      }

      .tile__label {
        font-size: 0.62rem;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: var(--c-ink-soft);
        text-align: center;
        white-space: nowrap;
      }
      .tile--sm .tile__label {
        display: none;
      }

      /* Dynamic (non-number) tiles get a warm gold frame + value colour. */
      .tile--dynamic {
        border-color: rgba(227, 179, 65, 0.7);
        box-shadow: var(--shadow-tile), 0 0 0 1px rgba(227, 179, 65, 0.4);
      }
      .tile--dynamic .tile__value {
        color: #b9842a;
      }
      .tile__spark {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: radial-gradient(circle, var(--c-gold-soft), var(--c-gold));
        box-shadow: 0 0 8px var(--c-gold);
      }
      .tile--sm .tile__spark {
        width: 5px;
        height: 5px;
        top: 3px;
        right: 3px;
      }
    `,
  ],
})
export class TileComponent {
  readonly tile = input.required<Tile>();
  readonly value = input.required<number>();
  readonly size = input<'lg' | 'sm'>('lg');

  readonly isDynamic = computed(() => this.tile().category !== 'number');
}
