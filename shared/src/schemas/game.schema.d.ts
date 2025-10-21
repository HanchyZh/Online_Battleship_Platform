import { z } from 'zod';
export declare const GameStatus: {
    readonly PENDING: "PENDING";
    readonly ACTIVE: "ACTIVE";
    readonly ENDED: "ENDED";
};
export declare const GameStatusSchema: z.ZodEnum<["PENDING", "ACTIVE", "ENDED"]>;
export type GameStatusType = z.infer<typeof GameStatusSchema>;
export declare const PlayerStateSchema: z.ZodObject<{
    playerId: z.ZodString;
    board: z.ZodObject<{
        ships: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            kind: z.ZodEnum<["CARRIER_5", "BATTLESHIP_4", "CRUISER_3", "SUBMARINE_3", "DESTROYER_2"]>;
            cells: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
            sunk: z.ZodBoolean;
            hitIndices: z.ZodArray<z.ZodNumber, "many">;
        }, "strip", z.ZodTypeAny, {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }, {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }>, "many">;
        sunkShips: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            kind: z.ZodEnum<["CARRIER_5", "BATTLESHIP_4", "CRUISER_3", "SUBMARINE_3", "DESTROYER_2"]>;
            cells: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
            sunk: z.ZodBoolean;
            hitIndices: z.ZodArray<z.ZodNumber, "many">;
        }, "strip", z.ZodTypeAny, {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }, {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }>, "many">;
        hits: z.ZodArray<z.ZodObject<{
            r: z.ZodNumber;
            c: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            r: number;
            c: number;
        }, {
            r: number;
            c: number;
        }>, "many">;
        misses: z.ZodArray<z.ZodObject<{
            r: z.ZodNumber;
            c: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            r: number;
            c: number;
        }, {
            r: number;
            c: number;
        }>, "many">;
        attacksByMeHits: z.ZodArray<z.ZodObject<{
            r: z.ZodNumber;
            c: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            r: number;
            c: number;
        }, {
            r: number;
            c: number;
        }>, "many">;
        attacksByMeMisses: z.ZodArray<z.ZodObject<{
            r: z.ZodNumber;
            c: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            r: number;
            c: number;
        }, {
            r: number;
            c: number;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        ships: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        sunkShips: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        hits: {
            r: number;
            c: number;
        }[];
        misses: {
            r: number;
            c: number;
        }[];
        attacksByMeHits: {
            r: number;
            c: number;
        }[];
        attacksByMeMisses: {
            r: number;
            c: number;
        }[];
    }, {
        ships: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        sunkShips: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        hits: {
            r: number;
            c: number;
        }[];
        misses: {
            r: number;
            c: number;
        }[];
        attacksByMeHits: {
            r: number;
            c: number;
        }[];
        attacksByMeMisses: {
            r: number;
            c: number;
        }[];
    }>;
}, "strip", z.ZodTypeAny, {
    playerId: string;
    board: {
        ships: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        sunkShips: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        hits: {
            r: number;
            c: number;
        }[];
        misses: {
            r: number;
            c: number;
        }[];
        attacksByMeHits: {
            r: number;
            c: number;
        }[];
        attacksByMeMisses: {
            r: number;
            c: number;
        }[];
    };
}, {
    playerId: string;
    board: {
        ships: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        sunkShips: {
            id: string;
            kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
            cells: {
                r: number;
                c: number;
            }[];
            sunk: boolean;
            hitIndices: number[];
        }[];
        hits: {
            r: number;
            c: number;
        }[];
        misses: {
            r: number;
            c: number;
        }[];
        attacksByMeHits: {
            r: number;
            c: number;
        }[];
        attacksByMeMisses: {
            r: number;
            c: number;
        }[];
    };
}>;
export type PlayerState = z.infer<typeof PlayerStateSchema>;
export declare const GameStateSchema: z.ZodObject<{
    gameId: z.ZodString;
    roomId: z.ZodString;
    turn: z.ZodNumber;
    currentPlayerId: z.ZodString;
    players: z.ZodRecord<z.ZodString, z.ZodObject<{
        playerId: z.ZodString;
        board: z.ZodObject<{
            ships: z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                kind: z.ZodEnum<["CARRIER_5", "BATTLESHIP_4", "CRUISER_3", "SUBMARINE_3", "DESTROYER_2"]>;
                cells: z.ZodArray<z.ZodObject<{
                    r: z.ZodNumber;
                    c: z.ZodNumber;
                }, "strip", z.ZodTypeAny, {
                    r: number;
                    c: number;
                }, {
                    r: number;
                    c: number;
                }>, "many">;
                sunk: z.ZodBoolean;
                hitIndices: z.ZodArray<z.ZodNumber, "many">;
            }, "strip", z.ZodTypeAny, {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }, {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }>, "many">;
            sunkShips: z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                kind: z.ZodEnum<["CARRIER_5", "BATTLESHIP_4", "CRUISER_3", "SUBMARINE_3", "DESTROYER_2"]>;
                cells: z.ZodArray<z.ZodObject<{
                    r: z.ZodNumber;
                    c: z.ZodNumber;
                }, "strip", z.ZodTypeAny, {
                    r: number;
                    c: number;
                }, {
                    r: number;
                    c: number;
                }>, "many">;
                sunk: z.ZodBoolean;
                hitIndices: z.ZodArray<z.ZodNumber, "many">;
            }, "strip", z.ZodTypeAny, {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }, {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }>, "many">;
            hits: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
            misses: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
            attacksByMeHits: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
            attacksByMeMisses: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
        }, "strip", z.ZodTypeAny, {
            ships: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            sunkShips: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
            attacksByMeHits: {
                r: number;
                c: number;
            }[];
            attacksByMeMisses: {
                r: number;
                c: number;
            }[];
        }, {
            ships: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            sunkShips: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
            attacksByMeHits: {
                r: number;
                c: number;
            }[];
            attacksByMeMisses: {
                r: number;
                c: number;
            }[];
        }>;
    }, "strip", z.ZodTypeAny, {
        playerId: string;
        board: {
            ships: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            sunkShips: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
            attacksByMeHits: {
                r: number;
                c: number;
            }[];
            attacksByMeMisses: {
                r: number;
                c: number;
            }[];
        };
    }, {
        playerId: string;
        board: {
            ships: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            sunkShips: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
            attacksByMeHits: {
                r: number;
                c: number;
            }[];
            attacksByMeMisses: {
                r: number;
                c: number;
            }[];
        };
    }>>;
    winnerPlayerId: z.ZodNullable<z.ZodString>;
    stateVersion: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    gameId: string;
    roomId: string;
    turn: number;
    currentPlayerId: string;
    players: Record<string, {
        playerId: string;
        board: {
            ships: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            sunkShips: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
            attacksByMeHits: {
                r: number;
                c: number;
            }[];
            attacksByMeMisses: {
                r: number;
                c: number;
            }[];
        };
    }>;
    winnerPlayerId: string | null;
    stateVersion: number;
}, {
    gameId: string;
    roomId: string;
    turn: number;
    currentPlayerId: string;
    players: Record<string, {
        playerId: string;
        board: {
            ships: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            sunkShips: {
                id: string;
                kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
                hitIndices: number[];
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
            attacksByMeHits: {
                r: number;
                c: number;
            }[];
            attacksByMeMisses: {
                r: number;
                c: number;
            }[];
        };
    }>;
    winnerPlayerId: string | null;
    stateVersion: number;
}>;
export type GameState = z.infer<typeof GameStateSchema>;
export declare const PlayerViewSchema: z.ZodObject<{
    me: z.ZodObject<{
        board: z.ZodObject<{
            ships: z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                kind: z.ZodString;
                cells: z.ZodArray<z.ZodObject<{
                    r: z.ZodNumber;
                    c: z.ZodNumber;
                }, "strip", z.ZodTypeAny, {
                    r: number;
                    c: number;
                }, {
                    r: number;
                    c: number;
                }>, "many">;
                sunk: z.ZodBoolean;
            }, "strip", z.ZodTypeAny, {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }, {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }>, "many">;
            hits: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
            misses: z.ZodArray<z.ZodObject<{
                r: z.ZodNumber;
                c: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                r: number;
                c: number;
            }, {
                r: number;
                c: number;
            }>, "many">;
        }, "strip", z.ZodTypeAny, {
            ships: {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
        }, {
            ships: {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
        }>;
    }, "strip", z.ZodTypeAny, {
        board: {
            ships: {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
        };
    }, {
        board: {
            ships: {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
        };
    }>;
    opponent: z.ZodObject<{
        revealed: z.ZodObject<{
            attacksByMe: z.ZodObject<{
                hits: z.ZodArray<z.ZodObject<{
                    r: z.ZodNumber;
                    c: z.ZodNumber;
                }, "strip", z.ZodTypeAny, {
                    r: number;
                    c: number;
                }, {
                    r: number;
                    c: number;
                }>, "many">;
                misses: z.ZodArray<z.ZodObject<{
                    r: z.ZodNumber;
                    c: z.ZodNumber;
                }, "strip", z.ZodTypeAny, {
                    r: number;
                    c: number;
                }, {
                    r: number;
                    c: number;
                }>, "many">;
            }, "strip", z.ZodTypeAny, {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            }, {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            }>;
            sunkShips: z.ZodArray<z.ZodObject<{
                kind: z.ZodString;
                length: z.ZodNumber;
                cells: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    r: z.ZodNumber;
                    c: z.ZodNumber;
                }, "strip", z.ZodTypeAny, {
                    r: number;
                    c: number;
                }, {
                    r: number;
                    c: number;
                }>, "many">>;
            }, "strip", z.ZodTypeAny, {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }, {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }>, "many">;
        }, "strip", z.ZodTypeAny, {
            sunkShips: {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }[];
            attacksByMe: {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            };
        }, {
            sunkShips: {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }[];
            attacksByMe: {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            };
        }>;
    }, "strip", z.ZodTypeAny, {
        revealed: {
            sunkShips: {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }[];
            attacksByMe: {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            };
        };
    }, {
        revealed: {
            sunkShips: {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }[];
            attacksByMe: {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            };
        };
    }>;
    turn: z.ZodNumber;
    currentPlayerId: z.ZodString;
    stateVersion: z.ZodNumber;
    winnerPlayerId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    turn: number;
    currentPlayerId: string;
    stateVersion: number;
    me: {
        board: {
            ships: {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
        };
    };
    opponent: {
        revealed: {
            sunkShips: {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }[];
            attacksByMe: {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            };
        };
    };
    winnerPlayerId?: string | undefined;
}, {
    turn: number;
    currentPlayerId: string;
    stateVersion: number;
    me: {
        board: {
            ships: {
                id: string;
                kind: string;
                cells: {
                    r: number;
                    c: number;
                }[];
                sunk: boolean;
            }[];
            hits: {
                r: number;
                c: number;
            }[];
            misses: {
                r: number;
                c: number;
            }[];
        };
    };
    opponent: {
        revealed: {
            sunkShips: {
                length: number;
                kind: string;
                cells?: {
                    r: number;
                    c: number;
                }[] | undefined;
            }[];
            attacksByMe: {
                hits: {
                    r: number;
                    c: number;
                }[];
                misses: {
                    r: number;
                    c: number;
                }[];
            };
        };
    };
    winnerPlayerId?: string | undefined;
}>;
export type PlayerView = z.infer<typeof PlayerViewSchema>;
export declare const AttackRequestSchema: z.ZodObject<{
    actionId: z.ZodString;
    turnNumber: z.ZodNumber;
    type: z.ZodLiteral<"ATTACK">;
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
    type: "ATTACK";
    actionId: string;
    turnNumber: number;
    target: {
        r: number;
        c: number;
    };
}, {
    type: "ATTACK";
    actionId: string;
    turnNumber: number;
    target: {
        r: number;
        c: number;
    };
}>;
export type AttackRequest = z.infer<typeof AttackRequestSchema>;
export declare const ShipMoveRequestSchema: z.ZodObject<{
    actionId: z.ZodString;
    turnNumber: z.ZodNumber;
    shipId: z.ZodString;
    newPosition: z.ZodObject<{
        r: z.ZodNumber;
        c: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        r: number;
        c: number;
    }, {
        r: number;
        c: number;
    }>;
    isHorizontal: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    actionId: string;
    turnNumber: number;
    shipId: string;
    newPosition: {
        r: number;
        c: number;
    };
    isHorizontal: boolean;
}, {
    actionId: string;
    turnNumber: number;
    shipId: string;
    newPosition: {
        r: number;
        c: number;
    };
    isHorizontal: boolean;
}>;
export type ShipMoveRequest = z.infer<typeof ShipMoveRequestSchema>;
export declare const AttackResultSchema: z.ZodObject<{
    success: z.ZodBoolean;
    isHit: z.ZodOptional<z.ZodBoolean>;
    target: z.ZodOptional<z.ZodObject<{
        r: z.ZodNumber;
        c: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        r: number;
        c: number;
    }, {
        r: number;
        c: number;
    }>>;
    sunkShip: z.ZodOptional<z.ZodObject<{
        kind: z.ZodString;
        length: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        length: number;
        kind: string;
    }, {
        length: number;
        kind: string;
    }>>;
    gameEnded: z.ZodOptional<z.ZodBoolean>;
    winner: z.ZodOptional<z.ZodString>;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    success: boolean;
    target?: {
        r: number;
        c: number;
    } | undefined;
    isHit?: boolean | undefined;
    sunkShip?: {
        length: number;
        kind: string;
    } | undefined;
    gameEnded?: boolean | undefined;
    winner?: string | undefined;
    reason?: string | undefined;
}, {
    success: boolean;
    target?: {
        r: number;
        c: number;
    } | undefined;
    isHit?: boolean | undefined;
    sunkShip?: {
        length: number;
        kind: string;
    } | undefined;
    gameEnded?: boolean | undefined;
    winner?: string | undefined;
    reason?: string | undefined;
}>;
export type AttackResult = z.infer<typeof AttackResultSchema>;
