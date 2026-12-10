import { api } from '../client';
import type {
  Platform, PlatformCredentialEnv, SessionUser, UserRole, UserStatus,
} from '@/types/admin';

// ---- Shared types (mirror backend monitoring entities) ----

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  role: UserRole;
  authProvider: string | null;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  avatarUrl: string | null;
};

export type AdminBrand = {
  id: string;
  name: string;
  description: string | null;
  industry: string | null;
  toneOfVoice: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user?: Pick<SessionUser, 'id' | 'name' | 'email'> | null;
};

export type AdminSocialAccount = {
  id: string;
  platform: Platform;
  accountName: string;
  accountId: string;
  status: 'connected' | 'expired' | 'disconnected';
  createdAt: string;
  updatedAt: string;
  brand?: AdminBrand | null;
};

export type AdminPost = {
  id: string;
  title: string;
  postType: 'post' | 'story' | 'reel';
  status: 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed';
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  brand?: AdminBrand | null;
  socialAccount?: AdminSocialAccount | null;
  publishedPost?: { id: string; platformUrl: string | null } | null;
};

export type AdminAiJob = {
  id: string;
  jobType: 'generate_image' | 'regenerate_image' | 'remove_background' | 'caption' | 'sentiment';
  model: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  inputJson: Record<string, unknown>;
  outputJson: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  brand?: AdminBrand | null;
};

export type AdminComment = {
  id: string;
  authorName: string;
  message: string;
  commentedAt: string;
  resolved: boolean;
  createdAt: string;
  label?: { label: 'positive' | 'negative' | 'question'; confidence: number } | null;
  publishedPost?: {
    id: string;
    schedule?: {
      title: string;
      brand?: AdminBrand | null;
      socialAccount?: AdminSocialAccount | null;
    } | null;
  } | null;
};

export type AdminActivityLog = {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  user: Pick<SessionUser, 'id' | 'name' | 'email'> | null;
};

export type DashboardAggregates = {
  counts: {
    users: number; activeUsers: number;
    brands: number; posts: number;
    aiJobs: number; socialAccounts: number;
    comments: number;
  };
  recentActivity: AdminActivityLog[];
};

export type ListQuery = { page?: number; limit?: number; search?: string };

function qs(q: ListQuery = {}) {
  const u = new URLSearchParams();
  if (q.page) u.set('page', String(q.page));
  if (q.limit) u.set('limit', String(q.limit));
  if (q.search) u.set('search', q.search);
  const s = u.toString();
  return s ? `?${s}` : '';
}

// ---- Resources ----

export const adminUsers = {
  list: (q?: ListQuery) => api.get<Paginated<AdminUser>>(`/admin/users${qs(q)}`),
  get: (id: string) => api.get<AdminUser & { brands?: AdminBrand[] }>(`/admin/users/${id}`),
  update: (id: string, dto: { status?: UserStatus; role?: UserRole }) =>
    api.patch<AdminUser>(`/admin/users/${id}`, dto),
  remove: (id: string) => api.del<{ ok: true }>(`/admin/users/${id}`),
  invite: (dto: { name: string; email: string; role?: UserRole; password?: string }) =>
    api.post<AdminUser>('/admin/users', dto),
};

export const adminBrands = {
  list: (q?: ListQuery) => api.get<Paginated<AdminBrand>>(`/admin/brands${qs(q)}`),
  get: (id: string) => api.get<AdminBrand & {
    socialAccounts?: AdminSocialAccount[];
    counts?: { posts: number; aiJobs: number };
  }>(`/admin/brands/${id}`),
};

export const adminSocialAccounts = {
  list: (q?: ListQuery) => api.get<Paginated<AdminSocialAccount>>(`/admin/social-accounts${qs(q)}`),
};

export const adminPosts = {
  list: (q?: ListQuery) => api.get<Paginated<AdminPost>>(`/admin/posts${qs(q)}`),
  get: (id: string) => api.get<AdminPost>(`/admin/posts/${id}`),
};

export const adminAiJobs = {
  list: (q?: ListQuery) => api.get<Paginated<AdminAiJob>>(`/admin/ai-jobs${qs(q)}`),
};

export const adminComments = {
  list: (q?: ListQuery) => api.get<Paginated<AdminComment>>(`/admin/comments${qs(q)}`),
  get: (id: string) => api.get<AdminComment & { replies?: { id: string; message: string; createdAt: string }[] }>(`/admin/comments/${id}`),
  resolve: (id: string, resolved: boolean) =>
    api.patch<AdminComment>(`/admin/comments/${id}/resolve`, { resolved }),
};

export const adminActivityLogs = {
  list: (q?: ListQuery) => api.get<Paginated<AdminActivityLog>>(`/admin/activity-logs${qs(q)}`),
};

export const adminDashboard = {
  get: () => api.get<DashboardAggregates>('/admin/dashboard'),
};

export type AnalyticsAggregates = {
  totals: {
    publishedPosts: number; scheduledPosts: number; failedPosts: number; draftPosts: number;
    totalComments: number; positiveComments: number; negativeComments: number;
    totalBrands: number; totalSocial: number;
    engagementRate: number;
  };
  perPlatform: { platform: string; count: number }[];
  topBrands: { id: string; name: string; posts: number }[];
};

export const adminAnalytics = {
  get: () => api.get<AnalyticsAggregates>('/admin/analytics'),
};

// Keep Platform / PlatformCredentialEnv re-export for form convenience
export type { Platform, PlatformCredentialEnv };
