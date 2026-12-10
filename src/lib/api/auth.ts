import { api } from './client';
import type { LoginResponse } from '@/types/admin';

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }, { token: null }),
};
