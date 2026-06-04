import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, GameConfig } from './config';
import { createInitialState, placeBet } from './engine';
import { shuffle } from './rng';
import { applyHonorDeltas, handTotal, resolveOutcome, tileBoundReached } from './rules';
import { createDeck, createInitialHonorValues, tileValue } from './tiles';
import { GameState, Tile } from './types';

// ---- Test helpers ---------------------------------------------------------

function numberTile(face: number, suit = 'dots'): Tile {
  return { id: `${suit}-${face}#0`, category: 'number', kind: `${suit}-${face}`, label: `${face}`, glyph: 'x', face };
}

function honorTile(kind: string): Tile {
  return { id: `${kind}#0`, category: 'dragon', kind, label: kind, glyph: 'x', face: null };
}

/** Build a controlled state so bet resolution is deterministic, not shuffle-dependent. */
function makeState(over: Partial<GameState>): GameState {
  return {
    status: 'playing',
    gameOverReason: null,
    rngSeed: 1,
    honorValues: createInitialHonorValues(),
    drawPile: [],
    discardPile: [],
    currentHand: [],
    currentValues: [],
    currentTotal: 0,
    history: [],
    score: 0,
    reshuffleCount: 0,
    lastBet: null,
    lastOutcome: null,
    ...over,
  };
}

// ---- Deck & tiles ---------------------------------------------------------

describe('deck', () => {
  it('builds 34 distinct kinds with one copy each (default config)', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(34); // 3 suits × 9 + 7 honors
    expect(new Set(deck.map((t) => t.id)).size).toBe(34);
  });

  it('scales copies with config.tileCopies', () => {
    const cfg: GameConfig = { ...DEFAULT_CONFIG, tileCopies: 4 };
    expect(createDeck(cfg)).toHaveLength(136); // standard Mahjong count
  });

  it('values number tiles by face and honor tiles by the dynamic map', () => {
    const honorValues = { 'dragon-red': 7 };
    expect(tileValue(numberTile(5), honorValues)).toBe(5);
    expect(tileValue(honorTile('dragon-red'), honorValues)).toBe(7);
  });

  it('starts every honor kind at the base value', () => {
    const values = createInitialHonorValues();
    expect(Object.values(values).every((v) => v === DEFAULT_CONFIG.honorBaseValue)).toBe(true);
    expect(Object.keys(values)).toHaveLength(7);
  });
});

// ---- RNG ------------------------------------------------------------------

describe('shuffle', () => {
  it('is deterministic for a given seed', () => {
    const a = shuffle([1, 2, 3, 4, 5], 42);
    const b = shuffle([1, 2, 3, 4, 5], 42);
    expect(a.items).toEqual(b.items);
    expect(a.seed).toBe(b.seed);
  });

  it('preserves all elements and advances the seed', () => {
    const { items, seed } = shuffle([1, 2, 3, 4, 5], 42);
    expect([...items].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(seed).not.toBe(42);
  });
});

// ---- Rules ----------------------------------------------------------------

describe('resolveOutcome', () => {
  it('rewards a correct "higher" bet', () => {
    expect(resolveOutcome(10, 15, 'higher')).toBe('win');
    expect(resolveOutcome(10, 5, 'higher')).toBe('loss');
  });

  it('rewards a correct "lower" bet', () => {
    expect(resolveOutcome(10, 5, 'lower')).toBe('win');
    expect(resolveOutcome(10, 15, 'lower')).toBe('loss');
  });

  it('treats a tie as a loss by default', () => {
    expect(resolveOutcome(10, 10, 'higher')).toBe('loss');
    expect(resolveOutcome(10, 10, 'lower')).toBe('loss');
  });

  it('honours a tie-as-win config', () => {
    const cfg: GameConfig = { ...DEFAULT_CONFIG, tieCountsAsLoss: false };
    expect(resolveOutcome(10, 10, 'higher', cfg)).toBe('win');
  });
});

describe('applyHonorDeltas', () => {
  it('raises honor tiles in a winning hand and leaves number tiles untouched', () => {
    const hand = [honorTile('dragon-red'), numberTile(9)];
    const next = applyHonorDeltas(createInitialHonorValues(), hand, 'win');
    expect(next['dragon-red']).toBe(6);
    expect(next['dragon-green']).toBe(5); // unaffected
  });

  it('lowers honor tiles in a losing hand', () => {
    const next = applyHonorDeltas(createInitialHonorValues(), [honorTile('wind-east')], 'loss');
    expect(next['wind-east']).toBe(4);
  });

  it('shifts a repeated kind only once', () => {
    const hand = [honorTile('dragon-red'), honorTile('dragon-red')];
    const next = applyHonorDeltas(createInitialHonorValues(), hand, 'win');
    expect(next['dragon-red']).toBe(6);
  });

  it('does not mutate the input map', () => {
    const input = createInitialHonorValues();
    applyHonorDeltas(input, [honorTile('dragon-red')], 'win');
    expect(input['dragon-red']).toBe(5);
  });
});

describe('tileBoundReached', () => {
  it('detects the lower and upper bounds', () => {
    expect(tileBoundReached({ a: 5, b: 0 })).toBe(true);
    expect(tileBoundReached({ a: 10 })).toBe(true);
    expect(tileBoundReached({ a: 1, b: 9 })).toBe(false);
  });
});

describe('handTotal', () => {
  it('sums tile values with current honor values', () => {
    expect(handTotal([numberTile(3), honorTile('dragon-red')], { 'dragon-red': 5 })).toBe(8);
  });
});

// ---- Engine: initial state ------------------------------------------------

describe('createInitialState', () => {
  it('deals a hand and is reproducible from a seed', () => {
    const a = createInitialState(123);
    const b = createInitialState(123);
    expect(a.currentHand).toHaveLength(DEFAULT_CONFIG.handSize);
    expect(a.drawPile).toHaveLength(34 - DEFAULT_CONFIG.handSize);
    expect(a.currentTotal).toBe(a.currentValues.reduce((x, y) => x + y, 0));
    expect(a).toEqual(b);
  });
});

// ---- Engine: placeBet ------------------------------------------------------

describe('placeBet', () => {
  it('awards a point and scales honor tiles on a correct bet', () => {
    const state = makeState({
      currentHand: [numberTile(1)],
      currentValues: [1],
      currentTotal: 1,
      // next hand totals 17 (>1) — "higher" wins; the dragon should rise to 6.
      drawPile: [honorTile('dragon-red'), numberTile(8), numberTile(4)],
    });
    const next = placeBet(state, 'higher');
    expect(next.lastOutcome).toBe('win');
    expect(next.score).toBe(1);
    expect(next.honorValues['dragon-red']).toBe(6);
    expect(next.currentTotal).toBe(6 + 8 + 4);
  });

  it('penalises honor tiles and awards no point on a wrong bet', () => {
    const state = makeState({
      currentHand: [numberTile(9)],
      currentValues: [9],
      currentTotal: 9,
      drawPile: [honorTile('dragon-red'), numberTile(1), numberTile(1)], // reveal total 7 (<9)
    });
    const next = placeBet(state, 'higher'); // predicted higher, went lower → loss
    expect(next.lastOutcome).toBe('loss');
    expect(next.score).toBe(0);
    expect(next.honorValues['dragon-red']).toBe(4);
  });

  it('retires the previous hand to history and the discard pile', () => {
    const prev = [numberTile(2), numberTile(2)];
    const state = makeState({
      currentHand: prev,
      currentValues: [2, 2],
      currentTotal: 4,
      drawPile: [numberTile(9), numberTile(9), numberTile(9)],
    });
    const next = placeBet(state, 'higher');
    expect(next.history).toHaveLength(1);
    expect(next.history[0]).toMatchObject({ total: 4, bet: 'higher', outcome: 'win' });
    expect(next.discardPile).toEqual(prev);
  });

  it('ends the game when an honor tile reaches a bound', () => {
    const state = makeState({
      honorValues: { ...createInitialHonorValues(), 'dragon-red': 9 },
      currentHand: [numberTile(1)],
      currentValues: [1],
      currentTotal: 1,
      drawPile: [honorTile('dragon-red'), numberTile(8), numberTile(4)], // win → dragon 9→10
    });
    const next = placeBet(state, 'higher');
    expect(next.status).toBe('gameover');
    expect(next.gameOverReason).toBe('tile-bound');
    expect(next.honorValues['dragon-red']).toBe(10);
  });

  it('reshuffles the discard pile when the draw pile is too small', () => {
    const state = makeState({
      currentHand: [numberTile(5)],
      currentValues: [5],
      currentTotal: 5,
      drawPile: [], // forces a reshuffle
      discardPile: [numberTile(1), numberTile(2)],
      reshuffleCount: 0,
    });
    const next = placeBet(state, 'higher');
    expect(next.reshuffleCount).toBe(1);
    expect(next.status).toBe('playing');
    expect(next.currentHand).toHaveLength(DEFAULT_CONFIG.handSize);
  });

  it('ends the game on the final draw-pile exhaustion', () => {
    const state = makeState({
      currentHand: [numberTile(5)],
      currentValues: [5],
      currentTotal: 5,
      drawPile: [],
      reshuffleCount: DEFAULT_CONFIG.maxReshuffles - 1, // next exhaustion is the last
    });
    const next = placeBet(state, 'higher');
    expect(next.status).toBe('gameover');
    expect(next.gameOverReason).toBe('draw-pile-exhausted');
  });

  it('is a no-op once the game is over', () => {
    const state = makeState({ status: 'gameover', gameOverReason: 'tile-bound' });
    expect(placeBet(state, 'higher')).toBe(state);
  });

  it('plays a full deterministic game to completion without throwing', () => {
    let state = createInitialState(7);
    let guard = 0;
    while (state.status === 'playing' && guard++ < 10000) {
      state = placeBet(state, guard % 2 === 0 ? 'higher' : 'lower');
    }
    expect(state.status).toBe('gameover');
    expect(state.history.length).toBeGreaterThan(0);
  });
});
