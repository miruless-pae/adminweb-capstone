import { api } from '../client';
import type { FeatureFlag } from '@/types/admin';

const base = '/admin/feature-flags';

export const featureFlags = {
  list:   ()                                 => api.get<FeatureFlag[]>(base),
  get:    (id: string)                       => api.get<FeatureFlag>(`${base}/${id}`),
  create: (dto: Partial<FeatureFlag>)        => api.post<FeatureFlag>(base, dto),
  update: (id: string, dto: Partial<FeatureFlag>) => api.patch<FeatureFlag>(`${base}/${id}`, dto),
  kill:   (id: string)                       => api.post<FeatureFlag>(`${base}/${id}/kill`),
  remove: (id: string)                       => api.del<{ ok: true }>(`${base}/${id}`),
};
