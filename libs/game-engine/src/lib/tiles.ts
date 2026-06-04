/**
 * Tile catalogue & deck construction.
 *
 * Tiles are data-driven: the suits and honor kinds below are the single source
 * of truth, so adding a new category (e.g. Flowers/Seasons) is a matter of
 * extending these tables — the engine never special-cases a specific tile.
 */
import { DEFAULT_CONFIG, GameConfig } from './config';
import { HonorValues, NumberSuit, Tile, TileCategory } from './types';

interface HonorDef {
  kind: string;
  category: Exclude<TileCategory, 'number'>;
  label: string;
  glyph: string;
}

const NUMBER_SUITS: { suit: NumberSuit; label: string; glyphs: string[] }[] = [
  // Mahjong unicode glyphs, ordered 1→9 per suit.
  { suit: 'characters', label: 'Characters', glyphs: ['🀇', '🀈', '🀉', '🀊', '🀋', '🀌', '🀍', '🀎', '🀏'] },
  { suit: 'bamboo', label: 'Bamboo', glyphs: ['🀐', '🀑', '🀒', '🀓', '🀔', '🀕', '🀖', '🀗', '🀘'] },
  { suit: 'dots', label: 'Dots', glyphs: ['🀙', '🀚', '🀛', '🀜', '🀝', '🀞', '🀟', '🀠', '🀡'] },
];

export const HONOR_TILES: HonorDef[] = [
  { kind: 'wind-east', category: 'wind', label: 'East Wind', glyph: '🀀' },
  { kind: 'wind-south', category: 'wind', label: 'South Wind', glyph: '🀁' },
  { kind: 'wind-west', category: 'wind', label: 'West Wind', glyph: '🀂' },
  { kind: 'wind-north', category: 'wind', label: 'North Wind', glyph: '🀃' },
  { kind: 'dragon-red', category: 'dragon', label: 'Red Dragon', glyph: '🀄' },
  { kind: 'dragon-green', category: 'dragon', label: 'Green Dragon', glyph: '🀅' },
  { kind: 'dragon-white', category: 'dragon', label: 'White Dragon', glyph: '🀆' },
];

/** True when a tile's value scales dynamically (i.e. it's not a number tile). */
export function isHonorTile(tile: Tile): boolean {
  return tile.category !== 'number';
}

/** Fresh map of honor kinds → base value. */
export function createInitialHonorValues(config: GameConfig = DEFAULT_CONFIG): HonorValues {
  return HONOR_TILES.reduce<HonorValues>((acc, h) => {
    acc[h.kind] = config.honorBaseValue;
    return acc;
  }, {});
}

/**
 * Build a fresh deck: `tileCopies` of every number tile (suits × faces) and
 * every honor tile. Instance ids are deterministic (`kind#copy`).
 */
export function createDeck(config: GameConfig = DEFAULT_CONFIG): Tile[] {
  const deck: Tile[] = [];
  for (let copy = 0; copy < config.tileCopies; copy++) {
    for (const { suit, label, glyphs } of NUMBER_SUITS) {
      for (let face = config.numberMin; face <= config.numberMax; face++) {
        const kind = `${suit}-${face}`;
        deck.push({
          id: `${kind}#${copy}`,
          category: 'number',
          kind,
          label: `${face} ${label}`,
          glyph: glyphs[face - 1],
          face,
        });
      }
    }
    for (const h of HONOR_TILES) {
      deck.push({
        id: `${h.kind}#${copy}`,
        category: h.category,
        kind: h.kind,
        label: h.label,
        glyph: h.glyph,
        face: null,
      });
    }
  }
  return deck;
}

/** Resolve a tile's current value: face for numbers, scaled value for honors. */
export function tileValue(tile: Tile, honorValues: HonorValues): number {
  return tile.face ?? honorValues[tile.kind];
}
