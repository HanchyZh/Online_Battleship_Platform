"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIProviderConfigSchema = exports.AISuggestionSchema = exports.AIProviderSchema = exports.AIProvider = void 0;
const zod_1 = require("zod");
const coord_schema_1 = require("./coord.schema");
exports.AIProvider = {
    OPENAI: 'openai',
    DEEPSEEK: 'deepseek',
    LOCAL: 'local',
};
exports.AIProviderSchema = zod_1.z.enum(['openai', 'deepseek', 'local']);
exports.AISuggestionSchema = zod_1.z.object({
    type: zod_1.z.enum(['ATTACK', 'MOVE_SHIP']),
    confidence: zod_1.z.number().min(0).max(1),
    detail: zod_1.z.object({
        target: coord_schema_1.CoordSchema,
    }),
    fullSuggestion: zod_1.z
        .object({
        offense: zod_1.z.object({
            action: zod_1.z.literal('ATTACK'),
            target: coord_schema_1.CoordSchema,
            confidence: zod_1.z.number().min(0).max(1),
            reasoning: zod_1.z.string(),
        }),
        defense: zod_1.z.object({
            action: zod_1.z.enum(['MOVE_SHIP', 'HOLD_POSITION']),
            detail: zod_1.z
                .object({
                shipId: zod_1.z.string().uuid(),
                shipKind: zod_1.z.string(),
                currentDamage: zod_1.z.number().int(),
                totalCells: zod_1.z.number().int(),
            })
                .optional(),
            reasoning: zod_1.z.string(),
            priority: zod_1.z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
        }),
        overallStrategy: zod_1.z.enum(['AGGRESSIVE', 'DEFENSIVE', 'BALANCED']),
        gamePhaseAnalysis: zod_1.z.string(),
    })
        .optional(),
    source: zod_1.z.string(),
    generatedAt: zod_1.z.number().int(),
    durationMs: zod_1.z.number().int(),
});
exports.AIProviderConfigSchema = zod_1.z.object({
    provider: exports.AIProviderSchema,
    baseUrl: zod_1.z.string().url().optional(),
    model: zod_1.z.string().optional(),
    timeout: zod_1.z.number().int().positive().optional(),
    maxTokens: zod_1.z.number().int().positive().optional(),
    apiKeyConfigured: zod_1.z.boolean(),
});
//# sourceMappingURL=ai.schema.js.map