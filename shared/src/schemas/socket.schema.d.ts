import { z } from 'zod';
export declare const SocketEventType: {
    readonly GAME_STARTED: "game:started";
    readonly STATE_UPDATED: "game:state_updated";
    readonly GAME_ENDED: "game:ended";
    readonly ACTION_REJECTED: "game:action_rejected";
    readonly SUGGESTION_READY: "ai:suggestion";
    readonly SUGGESTION_CHUNK: "ai:suggestion_chunk";
    readonly SUGGESTION_ERROR: "ai:error";
    readonly ERROR: "error";
    readonly CONNECTED: "connected";
    readonly DISCONNECTED: "disconnected";
};
export declare const BaseEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    eventSeq: z.ZodNumber;
    type: z.ZodString;
    payload: z.ZodRecord<z.ZodString, z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    type: string;
    eventId: string;
    eventSeq: number;
    payload: Record<string, any>;
}, {
    type: string;
    eventId: string;
    eventSeq: number;
    payload: Record<string, any>;
}>;
export type BaseEvent = z.infer<typeof BaseEventSchema>;
export declare const GameStartedEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    eventSeq: z.ZodNumber;
    type: z.ZodLiteral<"game:started">;
    payload: z.ZodObject<{
        gameId: z.ZodString;
        roomId: z.ZodString;
        firstPlayerId: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        gameId: string;
        roomId: string;
        firstPlayerId: string;
    }, {
        gameId: string;
        roomId: string;
        firstPlayerId: string;
    }>;
}, "strip", z.ZodTypeAny, {
    type: "game:started";
    eventId: string;
    eventSeq: number;
    payload: {
        gameId: string;
        roomId: string;
        firstPlayerId: string;
    };
}, {
    type: "game:started";
    eventId: string;
    eventSeq: number;
    payload: {
        gameId: string;
        roomId: string;
        firstPlayerId: string;
    };
}>;
export type GameStartedEvent = z.infer<typeof GameStartedEventSchema>;
export declare const StateUpdatedEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    eventSeq: z.ZodNumber;
    type: z.ZodLiteral<"game:state_updated">;
    payload: z.ZodObject<{
        gameId: z.ZodString;
        stateVersion: z.ZodNumber;
        turn: z.ZodNumber;
        currentPlayerId: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        gameId: string;
        turn: number;
        currentPlayerId: string;
        stateVersion: number;
    }, {
        gameId: string;
        turn: number;
        currentPlayerId: string;
        stateVersion: number;
    }>;
}, "strip", z.ZodTypeAny, {
    type: "game:state_updated";
    eventId: string;
    eventSeq: number;
    payload: {
        gameId: string;
        turn: number;
        currentPlayerId: string;
        stateVersion: number;
    };
}, {
    type: "game:state_updated";
    eventId: string;
    eventSeq: number;
    payload: {
        gameId: string;
        turn: number;
        currentPlayerId: string;
        stateVersion: number;
    };
}>;
export type StateUpdatedEvent = z.infer<typeof StateUpdatedEventSchema>;
export declare const GameEndedEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    eventSeq: z.ZodNumber;
    type: z.ZodLiteral<"game:ended">;
    payload: z.ZodObject<{
        winnerPlayerId: z.ZodString;
        reason: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        winnerPlayerId: string;
        reason: string;
    }, {
        winnerPlayerId: string;
        reason: string;
    }>;
}, "strip", z.ZodTypeAny, {
    type: "game:ended";
    eventId: string;
    eventSeq: number;
    payload: {
        winnerPlayerId: string;
        reason: string;
    };
}, {
    type: "game:ended";
    eventId: string;
    eventSeq: number;
    payload: {
        winnerPlayerId: string;
        reason: string;
    };
}>;
export type GameEndedEvent = z.infer<typeof GameEndedEventSchema>;
export declare const SuggestionEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    eventSeq: z.ZodNumber;
    type: z.ZodLiteral<"ai:suggestion">;
    payload: z.ZodObject<{
        gameId: z.ZodString;
        turn: z.ZodNumber;
        targetPlayerId: z.ZodString;
        suggestion: z.ZodObject<{
            type: z.ZodEnum<["ATTACK", "MOVE_SHIP"]>;
            confidence: z.ZodNumber;
            detail: z.ZodObject<{
                target: z.ZodObject<{
                    r: z.ZodNumber;
                    c: z.ZodNumber;
                }, "strip", z.ZodTypeAny, {
                    r: number;
                    c: number;
                }, {
                    r: number;
                    c: number;
                }>;
            }, "strip", z.ZodTypeAny, {
                target: {
                    r: number;
                    c: number;
                };
            }, {
                target: {
                    r: number;
                    c: number;
                };
            }>;
            fullSuggestion: z.ZodOptional<z.ZodObject<{
                offense: z.ZodObject<{
                    action: z.ZodLiteral<"ATTACK">;
                    target: z.ZodObject<{
                        r: z.ZodNumber;
                        c: z.ZodNumber;
                    }, "strip", z.ZodTypeAny, {
                        r: number;
                        c: number;
                    }, {
                        r: number;
                        c: number;
                    }>;
                    confidence: z.ZodNumber;
                    reasoning: z.ZodString;
                }, "strip", z.ZodTypeAny, {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                }, {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                }>;
                defense: z.ZodObject<{
                    action: z.ZodEnum<["MOVE_SHIP", "HOLD_POSITION"]>;
                    detail: z.ZodOptional<z.ZodObject<{
                        shipId: z.ZodString;
                        shipKind: z.ZodString;
                        currentDamage: z.ZodNumber;
                        totalCells: z.ZodNumber;
                    }, "strip", z.ZodTypeAny, {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    }, {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    }>>;
                    reasoning: z.ZodString;
                    priority: z.ZodOptional<z.ZodEnum<["HIGH", "MEDIUM", "LOW"]>>;
                }, "strip", z.ZodTypeAny, {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                }, {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                }>;
                overallStrategy: z.ZodEnum<["AGGRESSIVE", "DEFENSIVE", "BALANCED"]>;
                gamePhaseAnalysis: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            }, {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            }>>;
            source: z.ZodString;
            generatedAt: z.ZodNumber;
            durationMs: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            type: "ATTACK" | "MOVE_SHIP";
            confidence: number;
            detail: {
                target: {
                    r: number;
                    c: number;
                };
            };
            source: string;
            generatedAt: number;
            durationMs: number;
            fullSuggestion?: {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            } | undefined;
        }, {
            type: "ATTACK" | "MOVE_SHIP";
            confidence: number;
            detail: {
                target: {
                    r: number;
                    c: number;
                };
            };
            source: string;
            generatedAt: number;
            durationMs: number;
            fullSuggestion?: {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            } | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        gameId: string;
        turn: number;
        targetPlayerId: string;
        suggestion: {
            type: "ATTACK" | "MOVE_SHIP";
            confidence: number;
            detail: {
                target: {
                    r: number;
                    c: number;
                };
            };
            source: string;
            generatedAt: number;
            durationMs: number;
            fullSuggestion?: {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            } | undefined;
        };
    }, {
        gameId: string;
        turn: number;
        targetPlayerId: string;
        suggestion: {
            type: "ATTACK" | "MOVE_SHIP";
            confidence: number;
            detail: {
                target: {
                    r: number;
                    c: number;
                };
            };
            source: string;
            generatedAt: number;
            durationMs: number;
            fullSuggestion?: {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            } | undefined;
        };
    }>;
}, "strip", z.ZodTypeAny, {
    type: "ai:suggestion";
    eventId: string;
    eventSeq: number;
    payload: {
        gameId: string;
        turn: number;
        targetPlayerId: string;
        suggestion: {
            type: "ATTACK" | "MOVE_SHIP";
            confidence: number;
            detail: {
                target: {
                    r: number;
                    c: number;
                };
            };
            source: string;
            generatedAt: number;
            durationMs: number;
            fullSuggestion?: {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            } | undefined;
        };
    };
}, {
    type: "ai:suggestion";
    eventId: string;
    eventSeq: number;
    payload: {
        gameId: string;
        turn: number;
        targetPlayerId: string;
        suggestion: {
            type: "ATTACK" | "MOVE_SHIP";
            confidence: number;
            detail: {
                target: {
                    r: number;
                    c: number;
                };
            };
            source: string;
            generatedAt: number;
            durationMs: number;
            fullSuggestion?: {
                offense: {
                    target: {
                        r: number;
                        c: number;
                    };
                    confidence: number;
                    action: "ATTACK";
                    reasoning: string;
                };
                defense: {
                    action: "MOVE_SHIP" | "HOLD_POSITION";
                    reasoning: string;
                    detail?: {
                        shipId: string;
                        shipKind: string;
                        currentDamage: number;
                        totalCells: number;
                    } | undefined;
                    priority?: "HIGH" | "MEDIUM" | "LOW" | undefined;
                };
                overallStrategy: "AGGRESSIVE" | "DEFENSIVE" | "BALANCED";
                gamePhaseAnalysis: string;
            } | undefined;
        };
    };
}>;
export type SuggestionEvent = z.infer<typeof SuggestionEventSchema>;
export declare const ActionRejectedEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    type: z.ZodLiteral<"game:action_rejected">;
    payload: z.ZodObject<{
        actionId: z.ZodString;
        reason: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        actionId: string;
        reason: string;
    }, {
        actionId: string;
        reason: string;
    }>;
}, "strip", z.ZodTypeAny, {
    type: "game:action_rejected";
    eventId: string;
    payload: {
        actionId: string;
        reason: string;
    };
}, {
    type: "game:action_rejected";
    eventId: string;
    payload: {
        actionId: string;
        reason: string;
    };
}>;
export type ActionRejectedEvent = z.infer<typeof ActionRejectedEventSchema>;
