import { computed, Injectable, signal } from '@angular/core';
import {
  Bet,
  createInitialState,
  GameState,
  placeBet,
  Tile,
} from '@org/game-engine';

/** A tile paired with its current value, ready for display. */
export interface TileView {
  tile: Tile;
  value: number;
}

/**
 * Owns the live game state for the UI.
 *
 * All gameplay logic is delegated to the pure `@org/game-engine` — this service
 * only adapts that engine to Angular signals and seeds new games. Components
 * stay presentational: they read these computed signals and call the actions.
 */
@Injectable({ providedIn: 'root' })
export class GameStateService {
  private readonly _state = signal<GameState | null>(null);

  /** Raw engine state (null before the first game starts). */
  readonly state = this._state.asReadonly();

  readonly isActive = computed(() => this._state() !== null);
  readonly status = computed(() => this._state()?.status ?? 'playing');
  readonly isGameOver = computed(() => this.status() === 'gameover');
  readonly score = computed(() => this._state()?.score ?? 0);

  /** Current hand tiles paired with their (possibly scaled) values. */
  readonly currentHand = computed<TileView[]>(() => {
    const s = this._state();
    if (!s) return [];
    return s.currentHand.map((tile, i) => ({ tile, value: s.currentValues[i] }));
  });

  readonly currentTotal = computed(() => this._state()?.currentTotal ?? 0);
  readonly history = computed(() => this._state()?.history ?? []);
  readonly drawCount = computed(() => this._state()?.drawPile.length ?? 0);
  readonly discardCount = computed(() => this._state()?.discardPile.length ?? 0);
  readonly reshuffleCount = computed(() => this._state()?.reshuffleCount ?? 0);
  readonly lastOutcome = computed(() => this._state()?.lastOutcome ?? null);
  readonly lastBet = computed(() => this._state()?.lastBet ?? null);
  readonly gameOverReason = computed(() => this._state()?.gameOverReason ?? null);

  /** Start a fresh game. Seeded from the clock so each game differs. */
  newGame(): void {
    const seed = (Date.now() & 0x7fffffff) || 1;
    this._state.set(createInitialState(seed));
  }

  betHigher(): void {
    this.bet('higher');
  }

  betLower(): void {
    this.bet('lower');
  }

  private bet(bet: Bet): void {
    const s = this._state();
    if (!s || s.status !== 'playing') return;
    this._state.set(placeBet(s, bet));
  }

  /** Discard the current game (e.g. on exit to the landing page). */
  reset(): void {
    this._state.set(null);
  }
}
