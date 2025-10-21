"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_CONSTANTS = exports.RATE_LIMIT_CONSTANTS = exports.TIMING_CONSTANTS = exports.GAME_CONSTANTS = void 0;
exports.GAME_CONSTANTS = {
    BOARD_SIZE: 10,
    MAX_PLAYERS: 2,
    INITIAL_TURN: 1,
    SNAPSHOT_INTERVAL: 5,
};
exports.TIMING_CONSTANTS = {
    TURN_TIMEOUT_SECONDS: 30,
    ROOM_EMPTY_TTL_SECONDS: 60,
    RECONNECT_GRACE_SECONDS: 60,
    IDEMPOTENCY_TTL_SECONDS: 300,
};
exports.RATE_LIMIT_CONSTANTS = {
    ATTACK_MAX_PER_MINUTE: 60,
    SUGGESTION_MAX_PER_MINUTE: 10,
    LOGIN_MAX_PER_HOUR: 5,
};
exports.AI_CONSTANTS = {
    MAX_RETRY_ATTEMPTS: 3,
    RETRY_DELAY_MS: 2000,
    REQUEST_TIMEOUT_MS: 30000,
};
//# sourceMappingURL=game.constants.js.map