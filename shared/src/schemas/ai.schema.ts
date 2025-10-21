import { z } from 'zod';
import { CoordSchema } from './coord.schema';

/**
 * AI Provider enum
 */
export const AIProvider = {
  OPENAI: 'openai',
  DEEPSEEK: 'deepseek',
  LOCAL: 'local',
} as const;

export const AIProviderSchema = z.enum(['openai', 'deepseek', 'local']);
export type AIProviderType = z.infer<typeof AIProviderSchema>;

/**
 * AI suggestion schema
 */
export const AISuggestionSchema = z.object({
  type: z.enum(['ATTACK', 'MOVE_SHIP']),
  confidence: z.number().min(0).max(1),
  detail: z.object({
    target: CoordSchema,
  }),
  fullSuggestion: z
    .object({
      offense: z.object({
        action: z.literal('ATTACK'),
        target: CoordSchema,
        confidence: z.number().min(0).max(1),
        reasoning: z.string(),
      }),
      defense: z.object({
        action: z.enum(['MOVE_SHIP', 'HOLD_POSITION']),
        detail: z
          .object({
            shipId: z.string().uuid(),
            shipKind: z.string(),
            currentDamage: z.number().int(),
            totalCells: z.number().int(),
          })
          .optional(),
        reasoning: z.string(),
        priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
      }),
      overallStrategy: z.enum(['AGGRESSIVE', 'DEFENSIVE', 'BALANCED']),
      gamePhaseAnalysis: z.string(),
    })
    .optional(),
  source: z.string(), // 'openai', 'deepseek', 'local', etc.
  generatedAt: z.number().int(), // timestamp
  durationMs: z.number().int(), // generation time
});

export type AISuggestion = z.infer<typeof AISuggestionSchema>;

/**
 * AI provider config schema
 */
export const AIProviderConfigSchema = z.object({
  provider: AIProviderSchema,
  baseUrl: z.string().url().optional(),
  model: z.string().optional(),
  timeout: z.number().int().positive().optional(),
  maxTokens: z.number().int().positive().optional(),
  apiKeyConfigured: z.boolean(),
});

export type AIProviderConfig = z.infer<typeof AIProviderConfigSchema>;


