import { api } from '../client';
import type { SystemSetting } from '@/types/admin';

const base = '/admin/system-settings';

export const systemSettings = {
  list:    ()                             => api.get<SystemSetting[]>(base),
  getByKey:(key: string)                  => api.get<SystemSetting>(`${base}/${key}`),
  upsert:  (dto: { key: string; value: unknown; description?: string }) =>
           api.put<SystemSetting>(base, dto),
  remove:  (key: string)                  => api.del<{ ok: true }>(`${base}/${key}`),
};
