import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Live counts for the draw & discard piles, plus reshuffle progress. */
@Component({
  selector: 'app-deck-counters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="counters">
      <div class="counter">
        <span class="counter__value">{{ draw() }}</span>
        <span class="counter__label">Draw pile</span>
      </div>
      <div class="counter">
        <span class="counter__value">{{ discard() }}</span>
        <span class="counter__label">Discard pile</span>
      </div>
      <div class="counter counter--reshuffle">
        <span class="counter__value">{{ reshuffles() }}<span class="counter__max">/{{ maxReshuffles() }}</span></span>
        <span class="counter__label">Reshuffles</span>
      </div>
    </div>
  `,
  styles: [
    `
      .counters {
        display: flex;
        gap: var(--sp-3);
      }
      .counter {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 84px;
        padding: var(--sp-3) var(--sp-4);
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-md);
        backdrop-filter: blur(4px);
      }
      .counter__value {
        font-family: var(--font-display);
        font-size: 1.6rem;
        font-weight: 700;
        line-height: 1;
        color: var(--c-text);
      }
      .counter__max {
        font-size: 0.9rem;
        color: var(--c-text-dim);
      }
      .counter--reshuffle .counter__value {
        color: var(--c-gold-soft);
      }
      .counter__label {
        margin-top: 4px;
        font-size: 0.62rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--c-text-dim);
      }
    `,
  ],
})
export class DeckCountersComponent {
  readonly draw = input.required<number>();
  readonly discard = input.required<number>();
  readonly reshuffles = input.required<number>();
  readonly maxReshuffles = input.required<number>();
}
