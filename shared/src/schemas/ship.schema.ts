import { z } from 'zod';
import { CoordSchema } from './coord.schema';

/**
 * Ship kind enum - matches Java ShipKind
 */
export const ShipKind = {
  CARRIER_5: 'CARRIER_5',
  BATTLESHIP_4: 'BATTLESHIP_4',
  CRUISER_3: 'CRUISER_3',
  SUBMARINE_3: 'SUBMARINE_3',
  DESTROYER_2: 'DESTROYER_2',
} as const;

export const ShipKindSchema = z.enum([
  'CARRIER_5',
  'BATTLESHIP_4',
  'CRUISER_3',
  'SUBMARINE_3',
  'DESTROYER_2',
]);

export type ShipKindType = z.infer<typeof ShipKindSchema>;

/**
 * Ship kind to length mapping
 */
export const SHIP_LENGTHS: Record<ShipKindType, number> = {
  CARRIER_5: 5,
  BATTLESHIP_4: 4,
  CRUISER_3: 3,
  SUBMARINE_3: 3,
  DESTROYER_2: 2,
};

/**
 * Fleet composition - all ship kinds
 */
export const FLEET: ShipKindType[] = [
  'CARRIER_5',
  'BATTLESHIP_4',
  'CRUISER_3',
  'SUBMARINE_3',
  'DESTROYER_2',
];

/**
 * Ship schema
 */
export const ShipSchema = z.object({
  id: z.string().uuid(),
  kind: ShipKindSchema,
  cells: z.array(CoordSchema),
  sunk: z.boolean(),
  hitIndices: z.array(z.number().int().min(0)), // Relative positions that are hit
});

export type Ship = z.infer<typeof ShipSchema>;

/**
 * Helper to check if ship is fully damaged
 */
export function isShipFullyDamaged(ship: Ship): boolean {
  return ship.hitIndices.length >= ship.cells.length;
}

/**
 * Helper to get damaged cells based on current position
 */
export function getDamagedCells(ship: Ship): typeof ship.cells {
  return ship.hitIndices
    .filter(idx => idx >= 0 && idx < ship.cells.length)
    .map(idx => ship.cells[idx]);
}


