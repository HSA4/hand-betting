/**
 * Pure scoring & rule helpers. No state, no side effects — each function maps
 * inputs to a value, which keeps them trivially testable and recomposable.
 */
import { DEFAULT_CONFIG, GameConfig } from './config';
import { isHonorTile, tileValue } from './tiles';
import { Bet, HonorValues, Outcome, Tile } from './types';

/** Sum the values of a set of tiles given the current honor values. */
export function handTotal(tiles: Tile[], honorValues: HonorValues): number {
  return tiles.reduce((sum, t) => sum + tileValue(t, honorValues), 0);
}

/**
 * Resolve a bet: did the new hand's total move the way the player predicted?
 * A tie is a loss when `tieCountsAsLoss` is set (the default).
 */
export function resolveOutcome(
  previousTotal: number,
  newTotal: number,
  bet: Bet,
  config: GameConfig = DEFAULT_CONFIG
): Outcome {
  if (newTotal === previousTotal) {
    return config.tieCountsAsLoss ? 'loss' : 'win';
  }
  const wentHigher = newTotal > previousTotal;
  const correct = bet === 'higher' ? wentHigher : !wentHigher;
  return correct ? 'win' : 'loss';
}

/**
 * Apply dynamic value scaling: every non-number tile *kind* present in the
 * resolved hand shifts by the win/loss delta. Returns a new map (no mutation).
 * Duplicate copies of a kind shift it once.
 */
export function applyHonorDeltas(
  honorValues: HonorValues,
  handTiles: Tile[],
  outcome: Outcome,
  config: GameConfig = DEFAULT_CONFIG
): HonorValues {
  const delta = outcome === 'win' ? config.winningTileDelta : config.losingTileDelta;
  const next = { ...honorValues };
  const seen = new Set<string>();
  for (const tile of handTiles) {
    if (!isHonorTile(tile) || seen.has(tile.kind)) continue;
    seen.add(tile.kind);
    next[tile.kind] = next[tile.kind] + delta;
  }
  return next;
}

/** True when any honor tile has reached either game-ending bound (0 or 10). */
export function tileBoundReached(honorValues: HonorValues, config: GameConfig = DEFAULT_CONFIG): boolean {
  return Object.values(honorValues).some((v) => v <= config.tileLowerBound || v >= config.tileUpperBound);
}
