/**
 * The game engine: pure state transitions for the Hand Betting Game.
 *
 * `createInitialState` and `placeBet` are the only entry points the UI needs.
 * Both are pure — given the same state + input they always produce the same
 * next state (the RNG seed lives inside the state). Nothing here imports a
 * framework, so the engine is reusable on client or server.
 */
import { DEFAULT_CONFIG, GameConfig } from './config';
import { shuffle } from './rng';
import { applyHonorDeltas, handTotal, resolveOutcome, tileBoundReached } from './rules';
import { createDeck, createInitialHonorValues, tileValue } from './tiles';
import { Bet, GameState, HandRecord, Tile } from './types';

/** Map each tile in a hand to its current value. */
function valuesOf(tiles: Tile[], honorValues: GameState['honorValues']): number[] {
  return tiles.map((t) => tileValue(t, honorValues));
}

/** Build a fresh game: shuffled deck, base honor values, first hand dealt. */
export function createInitialState(seed = 1, config: GameConfig = DEFAULT_CONFIG): GameState {
  const honorValues = createInitialHonorValues(config);
  const { items: drawPile, seed: nextSeed } = shuffle(createDeck(config), seed);

  const currentHand = drawPile.slice(0, config.handSize);
  const remaining = drawPile.slice(config.handSize);
  const currentValues = valuesOf(currentHand, honorValues);

  return {
    status: 'playing',
    gameOverReason: null,
    rngSeed: nextSeed,
    honorValues,
    drawPile: remaining,
    discardPile: [],
    currentHand,
    currentValues,
    currentTotal: currentValues.reduce((a, b) => a + b, 0),
    history: [],
    score: 0,
    reshuffleCount: 0,
    lastBet: null,
    lastOutcome: null,
  };
}

/**
 * Place a bet ("higher"/"lower") on the next hand and advance the game:
 *
 *  1. Ensure the draw pile can deal a hand — reshuffle if not. The 3rd
 *     exhaustion ends the game instead of reshuffling.
 *  2. Reveal the next hand and compare its total to the current total.
 *  3. Award a point on a correct bet; shift the new hand's honor tiles ±1.
 *  4. Retire the old hand to history & the discard pile.
 *  5. End the game if any honor tile hit a bound (0 or 10).
 *
 * A no-op once the game is over.
 */
export function placeBet(state: GameState, bet: Bet, config: GameConfig = DEFAULT_CONFIG): GameState {
  if (state.status !== 'playing') return state;

  let drawPile = state.drawPile;
  let discardPile = state.discardPile;
  let reshuffleCount = state.reshuffleCount;
  let rngSeed = state.rngSeed;

  // 1. Reshuffle when the draw pile can't fill a hand.
  if (drawPile.length < config.handSize) {
    const nextCount = reshuffleCount + 1;
    if (nextCount >= config.maxReshuffles) {
      // The draw pile has run out for the final time — end the game.
      return {
        ...state,
        status: 'gameover',
        gameOverReason: 'draw-pile-exhausted',
        reshuffleCount: nextCount,
        lastBet: bet,
        lastOutcome: null,
      };
    }
    const combined = [...discardPile, ...createDeck(config)];
    const reshuffled = shuffle(combined, rngSeed);
    drawPile = reshuffled.items;
    discardPile = [];
    rngSeed = reshuffled.seed;
    reshuffleCount = nextCount;
  }

  // 2. Reveal the next hand and resolve the bet against pre-scaling values.
  const newHand = drawPile.slice(0, config.handSize);
  drawPile = drawPile.slice(config.handSize);
  const newTotalAtReveal = handTotal(newHand, state.honorValues);
  const outcome = resolveOutcome(state.currentTotal, newTotalAtReveal, bet, config);

  // 3. Scale the new hand's honor tiles, then recompute its values post-scaling.
  const honorValues = applyHonorDeltas(state.honorValues, newHand, outcome, config);
  const currentValues = valuesOf(newHand, honorValues);
  const score = state.score + (outcome === 'win' ? config.pointsPerWin : 0);

  // 4. Retire the previous hand.
  const record: HandRecord = {
    index: state.history.length,
    tiles: state.currentHand,
    values: state.currentValues,
    total: state.currentTotal,
    bet,
    outcome,
  };
  discardPile = [...discardPile, ...state.currentHand];

  // 5. End the game if scaling pushed any honor tile to a bound.
  const hitBound = tileBoundReached(honorValues, config);

  return {
    status: hitBound ? 'gameover' : 'playing',
    gameOverReason: hitBound ? 'tile-bound' : null,
    rngSeed,
    honorValues,
    drawPile,
    discardPile,
    currentHand: newHand,
    currentValues,
    currentTotal: currentValues.reduce((a, b) => a + b, 0),
    history: [...state.history, record],
    score,
    reshuffleCount,
    lastBet: bet,
    lastOutcome: outcome,
  };
}
