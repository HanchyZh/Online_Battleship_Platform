"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionRejectedEventSchema = exports.SuggestionEventSchema = exports.GameEndedEventSchema = exports.StateUpdatedEventSchema = exports.GameStartedEventSchema = exports.BaseEventSchema = exports.SocketEventType = void 0;
const zod_1 = require("zod");
const ai_schema_1 = require("./ai.schema");
exports.SocketEventType = {
    GAME_STARTED: 'game:started',
    STATE_UPDATED: 'game:state_updated',
    GAME_ENDED: 'game:ended',
    ACTION_REJECTED: 'game:action_rejected',
    SUGGESTION_READY: 'ai:suggestion',
    SUGGESTION_CHUNK: 'ai:suggestion_chunk',
    SUGGESTION_ERROR: 'ai:error',
    ERROR: 'error',
    CONNECTED: 'connected',
    DISCONNECTED: 'disconnected',
};
exports.BaseEventSchema = zod_1.z.object({
    eventId: zod_1.z.string().uuid(),
    eventSeq: zod_1.z.number().int().positive(),
    type: zod_1.z.string(),
    payload: zod_1.z.record(zod_1.z.any()),
});
exports.GameStartedEventSchema = zod_1.z.object({
    eventId: zod_1.z.string().uuid(),
    eventSeq: zod_1.z.number().int(),
    type: zod_1.z.literal('game:started'),
    payload: zod_1.z.object({
        gameId: zod_1.z.string().uuid(),
        roomId: zod_1.z.string().uuid(),
        firstPlayerId: zod_1.z.string().uuid(),
    }),
});
exports.StateUpdatedEventSchema = zod_1.z.object({
    eventId: zod_1.z.string().uuid(),
    eventSeq: zod_1.z.number().int(),
    type: zod_1.z.literal('game:state_updated'),
    payload: zod_1.z.object({
        gameId: zod_1.z.string().uuid(),
        stateVersion: zod_1.z.number().int(),
        turn: zod_1.z.number().int(),
        currentPlayerId: zod_1.z.string().uuid(),
    }),
});
exports.GameEndedEventSchema = zod_1.z.object({
    eventId: zod_1.z.string().uuid(),
    eventSeq: zod_1.z.number().int(),
    type: zod_1.z.literal('game:ended'),
    payload: zod_1.z.object({
        winnerPlayerId: zod_1.z.string().uuid(),
        reason: zod_1.z.string(),
    }),
});
exports.SuggestionEventSchema = zod_1.z.object({
    eventId: zod_1.z.string().uuid(),
    eventSeq: zod_1.z.number().int(),
    type: zod_1.z.literal('ai:suggestion'),
    payload: zod_1.z.object({
        gameId: zod_1.z.string().uuid(),
        turn: zod_1.z.number().int(),
        targetPlayerId: zod_1.z.string().uuid(),
        suggestion: ai_schema_1.AISuggestionSchema,
    }),
});
exports.ActionRejectedEventSchema = zod_1.z.object({
    eventId: zod_1.z.string().uuid(),
    type: zod_1.z.literal('game:action_rejected'),
    payload: zod_1.z.object({
        actionId: zod_1.z.string().uuid(),
        reason: zod_1.z.string(),
    }),
});
//# sourceMappingURL=socket.schema.js.map