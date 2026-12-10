import { api } from '../client';
import type { AlertRule } from '@/types/admin';

const base = '/admin/alert-rules';

export const alertRules = {
  list:   ()                              => api.get<AlertRule[]>(base),
  get:    (id: string)                    => api.get<AlertRule>(`${base}/${id}`),
  create: (dto: Partial<AlertRule>)       => api.post<AlertRule>(base, dto),
  update: (id: string, dto: Partial<AlertRule>) => api.patch<AlertRule>(`${base}/${id}`, dto),
  remove: (id: string)                    => api.del<{ ok: true }>(`${base}/${id}`),
};
