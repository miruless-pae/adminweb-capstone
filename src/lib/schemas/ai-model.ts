import { z } from 'zod';

// Mirror src/admin/ai-models/dto/ai-model.dto.ts di backend.
export const createAiModelSchema = z.object({
  modelId: z.string().min(1).max(100),
  displayName: z.string().min(1).max(100),
  provider: z.string().min(1).max(50),
  useCase: z.string().min(1).max(50),
  costPer1k: z.string().regex(/^\d+(\.\d+)?$/, 'Harus angka desimal'),
  monthlyCapUsd: z.string().regex(/^\d+(\.\d+)?$/).optional(),
  isEnabled: z.boolean().optional(),
  isDefault: z.boolean().optional(),
  notes: z.string().max(2000).optional(),
});

export const updateAiModelSchema = createAiModelSchema.partial();

export type CreateAiModelInput = z.infer<typeof createAiModelSchema>;
export type UpdateAiModelInput = z.infer<typeof updateAiModelSchema>;
