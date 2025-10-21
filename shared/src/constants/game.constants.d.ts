export declare const GAME_CONSTANTS: {
    readonly BOARD_SIZE: 10;
    readonly MAX_PLAYERS: 2;
    readonly INITIAL_TURN: 1;
    readonly SNAPSHOT_INTERVAL: 5;
};
export declare const TIMING_CONSTANTS: {
    readonly TURN_TIMEOUT_SECONDS: 30;
    readonly ROOM_EMPTY_TTL_SECONDS: 60;
    readonly RECONNECT_GRACE_SECONDS: 60;
    readonly IDEMPOTENCY_TTL_SECONDS: 300;
};
export declare const RATE_LIMIT_CONSTANTS: {
    readonly ATTACK_MAX_PER_MINUTE: 60;
    readonly SUGGESTION_MAX_PER_MINUTE: 10;
    readonly LOGIN_MAX_PER_HOUR: 5;
};
export declare const AI_CONSTANTS: {
    readonly MAX_RETRY_ATTEMPTS: 3;
    readonly RETRY_DELAY_MS: 2000;
    readonly REQUEST_TIMEOUT_MS: 30000;
};
