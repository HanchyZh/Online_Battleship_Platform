import { z } from 'zod';
import { BoardSchema } from './board.schema';
import { CoordSchema } from './coord.schema';

/**
 * Game status enum
 */
export const GameStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  ENDED: 'ENDED',
} as const;

export const GameStatusSchema = z.enum(['PENDING', 'ACTIVE', 'ENDED']);
export type GameStatusType = z.infer<typeof GameStatusSchema>;

/**
 * Player state schema
 */
export const PlayerStateSchema = z.object({
  playerId: z.string().uuid(),
  board: BoardSchema,
});

export type PlayerState = z.infer<typeof PlayerStateSchema>;

/**
 * Game state schema - matches Java GameState.java
 */
export const GameStateSchema = z.object({
  gameId: z.string().uuid(),
  roomId: z.string().uuid(),
  turn: z.number().int().min(1),
  currentPlayerId: z.string().uuid(),
  players: z.record(z.string().uuid(), PlayerStateSchema),
  winnerPlayerId: z.string().uuid().nullable(),
  stateVersion: z.number().int().min(1),
});

export type GameState = z.infer<typeof GameStateSchema>;

/**
 * Player view schema - shaped view for fog of war
 * Matches Java ViewShapingService output
 */
export const PlayerViewSchema = z.object({
  me: z.object({
    board: z.object({
      ships: z.array(
        z.object({
          id: z.string().uuid(),
          kind: z.string(),
          cells: z.array(CoordSchema),
          sunk: z.boolean(),
        })
      ),
      hits: z.array(CoordSchema), // Opponent's hits on my ships
      misses: z.array(CoordSchema), // Should be empty
    }),
  }),
  opponent: z.object({
    revealed: z.object({
      attacksByMe: z.object({
        hits: z.array(CoordSchema), // My hits (static record)
        misses: z.array(CoordSchema), // My misses (static record)
      }),
      sunkShips: z.array(
        z.object({
          kind: z.string(),
          length: z.number().int(),
          cells: z.array(CoordSchema).optional(), // Final position when sunk
        })
      ),
    }),
  }),
  turn: z.number().int(),
  currentPlayerId: z.string().uuid(),
  stateVersion: z.number().int(),
  winnerPlayerId: z.string().uuid().optional(),
});

export type PlayerView = z.infer<typeof PlayerViewSchema>;

/**
 * Attack request schema
 */
export const AttackRequestSchema = z.object({
  actionId: z.string().uuid(),
  turnNumber: z.number().int().min(1),
  type: z.literal('ATTACK'),
  target: CoordSchema,
});

export type AttackRequest = z.infer<typeof AttackRequestSchema>;

/**
 * Ship move request schema
 */
export const ShipMoveRequestSchema = z.object({
  actionId: z.string().uuid(),
  turnNumber: z.number().int().min(1),
  shipId: z.string().uuid(),
  newPosition: CoordSchema,
  isHorizontal: z.boolean(),
});

export type ShipMoveRequest = z.infer<typeof ShipMoveRequestSchema>;

/**
 * Attack result schema
 */
export const AttackResultSchema = z.object({
  success: z.boolean(),
  isHit: z.boolean().optional(),
  target: CoordSchema.optional(),
  sunkShip: z
    .object({
      kind: z.string(),
      length: z.number().int(),
    })
    .optional(),
  gameEnded: z.boolean().optional(),
  winner: z.string().uuid().optional(),
  reason: z.string().optional(),
});

export type AttackResult = z.infer<typeof AttackResultSchema>;


