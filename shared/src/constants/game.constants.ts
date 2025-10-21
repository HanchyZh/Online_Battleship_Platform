/**
 * Game constants - shared across backend and frontend
 */

export const GAME_CONSTANTS = {
  BOARD_SIZE: 10,
  MAX_PLAYERS: 2,
  INITIAL_TURN: 1,
  SNAPSHOT_INTERVAL: 5, // Create snapshot every 5 turns
} as const;

export const TIMING_CONSTANTS = {
  TURN_TIMEOUT_SECONDS: 30,
  ROOM_EMPTY_TTL_SECONDS: 60,
  RECONNECT_GRACE_SECONDS: 60,
  IDEMPOTENCY_TTL_SECONDS: 300, // 5 minutes
} as const;

export const RATE_LIMIT_CONSTANTS = {
  ATTACK_MAX_PER_MINUTE: 60,
  SUGGESTION_MAX_PER_MINUTE: 10,
  LOGIN_MAX_PER_HOUR: 5,
} as const;

export const AI_CONSTANTS = {
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY_MS: 2000,
  REQUEST_TIMEOUT_MS: 30000,
} as const;


