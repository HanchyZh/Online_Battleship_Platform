import { z } from 'zod';
import { AISuggestionSchema } from './ai.schema';

/**
 * Socket event type enum
 */
export const SocketEventType = {
  // Room events
  GAME_STARTED: 'game:started',
  STATE_UPDATED: 'game:state_updated',
  GAME_ENDED: 'game:ended',
  ACTION_REJECTED: 'game:action_rejected',
  
  // AI events
  SUGGESTION_READY: 'ai:suggestion',
  SUGGESTION_CHUNK: 'ai:suggestion_chunk',
  SUGGESTION_ERROR: 'ai:error',
  
  // Connection events
  ERROR: 'error',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
} as const;

/**
 * Base event schema
 */
export const BaseEventSchema = z.object({
  eventId: z.string().uuid(),
  eventSeq: z.number().int().positive(),
  type: z.string(),
  payload: z.record(z.any()),
});

export type BaseEvent = z.infer<typeof BaseEventSchema>;

/**
 * Game started event
 */
export const GameStartedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventSeq: z.number().int(),
  type: z.literal('game:started'),
  payload: z.object({
    gameId: z.string().uuid(),
    roomId: z.string().uuid(),
    firstPlayerId: z.string().uuid(),
  }),
});

export type GameStartedEvent = z.infer<typeof GameStartedEventSchema>;

/**
 * State updated event
 */
export const StateUpdatedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventSeq: z.number().int(),
  type: z.literal('game:state_updated'),
  payload: z.object({
    gameId: z.string().uuid(),
    stateVersion: z.number().int(),
    turn: z.number().int(),
    currentPlayerId: z.string().uuid(),
  }),
});

export type StateUpdatedEvent = z.infer<typeof StateUpdatedEventSchema>;

/**
 * Game ended event
 */
export const GameEndedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventSeq: z.number().int(),
  type: z.literal('game:ended'),
  payload: z.object({
    winnerPlayerId: z.string().uuid(),
    reason: z.string(),
  }),
});

export type GameEndedEvent = z.infer<typeof GameEndedEventSchema>;

/**
 * AI suggestion event
 */
export const SuggestionEventSchema = z.object({
  eventId: z.string().uuid(),
  eventSeq: z.number().int(),
  type: z.literal('ai:suggestion'),
  payload: z.object({
    gameId: z.string().uuid(),
    turn: z.number().int(),
    targetPlayerId: z.string().uuid(),
    suggestion: AISuggestionSchema,
  }),
});

export type SuggestionEvent = z.infer<typeof SuggestionEventSchema>;

/**
 * Action rejected event
 */
export const ActionRejectedEventSchema = z.object({
  eventId: z.string().uuid(),
  type: z.literal('game:action_rejected'),
  payload: z.object({
    actionId: z.string().uuid(),
    reason: z.string(),
  }),
});

export type ActionRejectedEvent = z.infer<typeof ActionRejectedEventSchema>;


