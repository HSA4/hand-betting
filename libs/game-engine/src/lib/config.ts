/**
 * Central, tunable game configuration.
 *
 * Every gameplay rule that could reasonably be tweaked into a new variant lives
 * here as data — the engine reads these values rather than hard-coding them.
 * Adding a new variant (different hand size, value bounds, scoring) is a config
 * change, not a logic rewrite. This is the core of the "feature-ready" design.
 */
export interface GameConfig {
  /** Number of tiles dealt per hand. */
  handSize: number;
  /** Starting value for every non-number (Dragon/Wind) tile. */
  honorBaseValue: number;
  /** Lower value bound — a non-number tile reaching this ends the game. */
  tileLowerBound: number;
  /** Upper value bound — a non-number tile reaching this ends the game. */
  tileUpperBound: number;
  /** Inclusive face-value range for number tiles. */
  numberMin: number;
  numberMax: number;
  /** Copies of each distinct tile kind per deck. */
  tileCopies: number;
  /** Game ends when the draw pile is exhausted this many times. */
  maxReshuffles: number;
  /** Points awarded per correct bet. */
  pointsPerWin: number;
  /** If true, an equal next-hand total counts as a loss. */
  tieCountsAsLoss: boolean;
  /** Value change applied to a non-number tile in a winning hand. */
  winningTileDelta: number;
  /** Value change applied to a non-number tile in a losing hand. */
  losingTileDelta: number;
}

export const DEFAULT_CONFIG: GameConfig = {
  handSize: 3,
  honorBaseValue: 5,
  tileLowerBound: 0,
  tileUpperBound: 10,
  numberMin: 1,
  numberMax: 9,
  // One copy of each kind keeps the deck small (34 tiles) so reshuffles and
  // dynamic value drift are reachable within a short play session / demo.
  tileCopies: 1,
  maxReshuffles: 3,
  pointsPerWin: 1,
  tieCountsAsLoss: true,
  winningTileDelta: 1,
  losingTileDelta: -1,
};
