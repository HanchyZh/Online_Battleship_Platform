import { z } from 'zod';

/**
 * Coordinate schema - represents a position on the 10x10 board
 */
export const CoordSchema = z.object({
  r: z.number().int().min(0).max(9),
  c: z.number().int().min(0).max(9),
});

export type Coord = z.infer<typeof CoordSchema>;

/**
 * Helper function to check coordinate equality
 */
export function coordEquals(a: Coord, b: Coord): boolean {
  return a.r === b.r && a.c === b.c;
}

/**
 * Helper function to find coordinate in array
 */
export function coordIncludes(coords: Coord[], target: Coord): boolean {
  return coords.some(coord => coordEquals(coord, target));
}


