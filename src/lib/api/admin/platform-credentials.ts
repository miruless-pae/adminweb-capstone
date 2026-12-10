import { api } from '../client';
import type { PlatformCredential } from '@/types/admin';

const base = '/admin/platform-credentials';

export const platformCredentials = {
  list:   ()                                       => api.get<PlatformCredential[]>(base),
  get:    (id: string)                             => api.get<PlatformCredential>(`${base}/${id}`),
  create: (dto: Partial<PlatformCredential>)       => api.post<PlatformCredential>(base, dto),
  update: (id: string, dto: Partial<PlatformCredential>) => api.patch<PlatformCredential>(`${base}/${id}`, dto),
  rotate: (id: string, dto: { secretRef: string; expiresAt?: string }) =>
          api.post<PlatformCredential>(`${base}/${id}/rotate`, dto),
  remove: (id: string)                             => api.del<{ ok: true }>(`${base}/${id}`),
};
