import { z } from 'zod';
import { CoordSchema } from './coord.schema';
import { ShipSchema } from './ship.schema';

/**
 * Board schema - represents a player's board state
 * Matches Java Board.java structure
 */
export const BoardSchema = z.object({
  ships: z.array(ShipSchema), // Active ships (not sunk)
  sunkShips: z.array(ShipSchema), // Ships that have been sunk
  hits: z.array(CoordSchema), // Attacks received on my board (hits only)
  misses: z.array(CoordSchema), // Should always be empty - opponent misses not visible
  attacksByMeHits: z.array(CoordSchema), // My attacks that hit opponent (static record)
  attacksByMeMisses: z.array(CoordSchema), // My attacks that missed (static record)
});

export type Board = z.infer<typeof BoardSchema>;

/**
 * Create empty board
 */
export function createEmptyBoard(): Board {
  return {
    ships: [],
    sunkShips: [],
    hits: [],
    misses: [],
    attacksByMeHits: [],
    attacksByMeMisses: [],
  };
}


