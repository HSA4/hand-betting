/**
 * Core domain types for the Hand Betting Game.
 *
 * These are framework-agnostic — no Angular, no Nest. They describe tiles,
 * hands, and the full game state so the same model can run on the client or,
 * in future, on a server-authoritative backend.
 */

/** High-level tile category. Only non-number tiles have dynamic values. */
export type TileCategory = 'number' | 'wind' | 'dragon';

/** The three Mahjong number suits. */
export type NumberSuit = 'dots' | 'bamboo' | 'characters';

/**
 * A tile instance in play. `kind` is the *identity* shared by every copy
 * (e.g. `dragon-red`, `dots-5`); dynamic value scaling is tracked per kind.
 */
export interface Tile {
  /** Unique instance id (stable, deterministic — not random). */
  id: string;
  category: TileCategory;
  /** Identity key shared across copies — drives value lookup & scaling. */
  kind: string;
  /** Human-readable label, e.g. "Red Dragon", "5 Dots". */
  label: string;
  /** Unicode Mahjong glyph for display. */
  glyph: string;
  /** Face value for number tiles (1–9); `null` for non-number tiles. */
  face: number | null;
}

/** Evolving values of every non-number tile kind, keyed by `kind`. */
export type HonorValues = Record<string, number>;

/** The player's two possible actions for the next hand. */
export type Bet = 'higher' | 'lower';

/** Resolution of a placed bet. */
export type Outcome = 'win' | 'loss';

export type GameStatus = 'playing' | 'gameover';

export type GameOverReason = 'tile-bound' | 'draw-pile-exhausted';

/** A completed hand, retained for the History view. */
export interface HandRecord {
  index: number;
  tiles: Tile[];
  /** Value of each tile at the moment this hand was current. */
  values: number[];
  total: number;
  /** The bet the player placed while this hand was current. */
  bet: Bet;
  /** Outcome of that bet. */
  outcome: Outcome;
}

/**
 * The complete, serializable game state. Engine functions take a state and
 * return a new state — no mutation, fully deterministic given `rngSeed`.
 */
export interface GameState {
  status: GameStatus;
  gameOverReason: GameOverReason | null;
  /** Seed advanced on every shuffle — makes the whole game reproducible. */
  rngSeed: number;
  honorValues: HonorValues;
  drawPile: Tile[];
  discardPile: Tile[];
  currentHand: Tile[];
  /** Per-tile values of the current hand (honor tiles reflect current scaling). */
  currentValues: number[];
  currentTotal: number;
  history: HandRecord[];
  score: number;
  /** How many times the draw pile has been exhausted & reshuffled. */
  reshuffleCount: number;
  lastBet: Bet | null;
  lastOutcome: Outcome | null;
}
