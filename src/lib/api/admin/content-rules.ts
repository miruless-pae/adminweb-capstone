import { api } from '../client';
import type { ContentRule } from '@/types/admin';

const base = '/admin/content-rules';

export const contentRules = {
  list:   ()                                 => api.get<ContentRule[]>(base),
  get:    (id: string)                       => api.get<ContentRule>(`${base}/${id}`),
  create: (dto: Partial<ContentRule>)        => api.post<ContentRule>(base, dto),
  update: (id: string, dto: Partial<ContentRule>) => api.patch<ContentRule>(`${base}/${id}`, dto),
  remove: (id: string)                       => api.del<{ ok: true }>(`${base}/${id}`),
};
