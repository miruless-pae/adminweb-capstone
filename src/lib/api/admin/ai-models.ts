import { api } from '../client';
import type { AiModel } from '@/types/admin';
import type { CreateAiModelInput, UpdateAiModelInput } from '@/lib/schemas/ai-model';

const base = '/admin/ai-models';

export const aiModels = {
  list:   ()                                    => api.get<AiModel[]>(base),
  get:    (id: string)                          => api.get<AiModel>(`${base}/${id}`),
  create: (dto: CreateAiModelInput)             => api.post<AiModel>(base, dto),
  update: (id: string, dto: UpdateAiModelInput) => api.patch<AiModel>(`${base}/${id}`, dto),
  remove: (id: string)                          => api.del<{ ok: true }>(`${base}/${id}`),
};
