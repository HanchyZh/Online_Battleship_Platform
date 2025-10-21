import { z } from 'zod';
export declare const AIProvider: {
    readonly OPENAI: "openai";
    readonly DEEPSEEK: "deepseek";
    readonly LOCAL: "local";
};
export declare const AIProviderSchema: z.ZodEnum<["openai", "deepseek", "local"]>;
export type AIProviderType = z.infer<typeof AIProviderSchema>;
export declare const AISuggestionSchema: z.ZodObject<{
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
export type AISuggestion = z.infer<typeof AISuggestionSchema>;
export declare const AIProviderConfigSchema: z.ZodObject<{
    provider: z.ZodEnum<["openai", "deepseek", "local"]>;
    baseUrl: z.ZodOptional<z.ZodString>;
    model: z.ZodOptional<z.ZodString>;
    timeout: z.ZodOptional<z.ZodNumber>;
    maxTokens: z.ZodOptional<z.ZodNumber>;
    apiKeyConfigured: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    provider: "openai" | "deepseek" | "local";
    apiKeyConfigured: boolean;
    baseUrl?: string | undefined;
    model?: string | undefined;
    timeout?: number | undefined;
    maxTokens?: number | undefined;
}, {
    provider: "openai" | "deepseek" | "local";
    apiKeyConfigured: boolean;
    baseUrl?: string | undefined;
    model?: string | undefined;
    timeout?: number | undefined;
    maxTokens?: number | undefined;
}>;
export type AIProviderConfig = z.infer<typeof AIProviderConfigSchema>;
