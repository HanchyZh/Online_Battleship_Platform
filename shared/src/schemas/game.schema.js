"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttackResultSchema = exports.ShipMoveRequestSchema = exports.AttackRequestSchema = exports.PlayerViewSchema = exports.GameStateSchema = exports.PlayerStateSchema = exports.GameStatusSchema = exports.GameStatus = void 0;
const zod_1 = require("zod");
const board_schema_1 = require("./board.schema");
const coord_schema_1 = require("./coord.schema");
exports.GameStatus = {
    PENDING: 'PENDING',
    ACTIVE: 'ACTIVE',
    ENDED: 'ENDED',
};
exports.GameStatusSchema = zod_1.z.enum(['PENDING', 'ACTIVE', 'ENDED']);
exports.PlayerStateSchema = zod_1.z.object({
    playerId: zod_1.z.string().uuid(),
    board: board_schema_1.BoardSchema,
});
exports.GameStateSchema = zod_1.z.object({
    gameId: zod_1.z.string().uuid(),
    roomId: zod_1.z.string().uuid(),
    turn: zod_1.z.number().int().min(1),
    currentPlayerId: zod_1.z.string().uuid(),
    players: zod_1.z.record(zod_1.z.string().uuid(), exports.PlayerStateSchema),
    winnerPlayerId: zod_1.z.string().uuid().nullable(),
    stateVersion: zod_1.z.number().int().min(1),
});
exports.PlayerViewSchema = zod_1.z.object({
    me: zod_1.z.object({
        board: zod_1.z.object({
            ships: zod_1.z.array(zod_1.z.object({
                id: zod_1.z.string().uuid(),
                kind: zod_1.z.string(),
                cells: zod_1.z.array(coord_schema_1.CoordSchema),
                sunk: zod_1.z.boolean(),
            })),
            hits: zod_1.z.array(coord_schema_1.CoordSchema),
            misses: zod_1.z.array(coord_schema_1.CoordSchema),
        }),
    }),
    opponent: zod_1.z.object({
        revealed: zod_1.z.object({
            attacksByMe: zod_1.z.object({
                hits: zod_1.z.array(coord_schema_1.CoordSchema),
                misses: zod_1.z.array(coord_schema_1.CoordSchema),
            }),
            sunkShips: zod_1.z.array(zod_1.z.object({
                kind: zod_1.z.string(),
                length: zod_1.z.number().int(),
                cells: zod_1.z.array(coord_schema_1.CoordSchema).optional(),
            })),
        }),
    }),
    turn: zod_1.z.number().int(),
    currentPlayerId: zod_1.z.string().uuid(),
    stateVersion: zod_1.z.number().int(),
    winnerPlayerId: zod_1.z.string().uuid().optional(),
});
exports.AttackRequestSchema = zod_1.z.object({
    actionId: zod_1.z.string().uuid(),
    turnNumber: zod_1.z.number().int().min(1),
    type: zod_1.z.literal('ATTACK'),
    target: coord_schema_1.CoordSchema,
});
exports.ShipMoveRequestSchema = zod_1.z.object({
    actionId: zod_1.z.string().uuid(),
    turnNumber: zod_1.z.number().int().min(1),
    shipId: zod_1.z.string().uuid(),
    newPosition: coord_schema_1.CoordSchema,
    isHorizontal: zod_1.z.boolean(),
});
exports.AttackResultSchema = zod_1.z.object({
    success: zod_1.z.boolean(),
    isHit: zod_1.z.boolean().optional(),
    target: coord_schema_1.CoordSchema.optional(),
    sunkShip: zod_1.z
        .object({
        kind: zod_1.z.string(),
        length: zod_1.z.number().int(),
    })
        .optional(),
    gameEnded: zod_1.z.boolean().optional(),
    winner: zod_1.z.string().uuid().optional(),
    reason: zod_1.z.string().optional(),
});
//# sourceMappingURL=game.schema.js.map