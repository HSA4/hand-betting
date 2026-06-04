import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '@org/game-engine';
import { GameStateService } from './game-state.service';

describe('GameStateService', () => {
  it('is inactive until a game starts', () => {
    const svc = new GameStateService();
    expect(svc.isActive()).toBe(false);
    expect(svc.currentHand()).toEqual([]);
    expect(svc.score()).toBe(0);
  });

  it('deals a hand on newGame()', () => {
    const svc = new GameStateService();
    svc.newGame();
    expect(svc.isActive()).toBe(true);
    expect(svc.status()).toBe('playing');
    expect(svc.currentHand()).toHaveLength(DEFAULT_CONFIG.handSize);
    expect(svc.currentTotal()).toBeGreaterThan(0);
  });

  it('advances the game and records history on a bet', () => {
    const svc = new GameStateService();
    svc.newGame();
    svc.betHigher();
    expect(svc.history()).toHaveLength(1);
    expect(svc.lastBet()).toBe('higher');
    expect(['win', 'loss']).toContain(svc.lastOutcome());
  });

  it('ignores bets before a game starts', () => {
    const svc = new GameStateService();
    svc.betHigher();
    expect(svc.isActive()).toBe(false);
  });

  it('clears state on reset()', () => {
    const svc = new GameStateService();
    svc.newGame();
    svc.reset();
    expect(svc.isActive()).toBe(false);
    expect(svc.history()).toEqual([]);
  });
});
