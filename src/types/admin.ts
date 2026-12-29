// Mirror dari src/common/enums.ts di backend. Jangan drift — kalau enum di
// backend berubah, update file ini juga.

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

export enum Platform {
  FACEBOOK = 'facebook',
  INSTAGRAM = 'instagram',
  THREADS = 'threads',
}

export enum PlatformCredentialEnv {
  PRODUCTION = 'production',
  STAGING = 'staging',
  SANDBOX = 'sandbox',
}

export enum RuleState {
  DRAFT = 'draft',
  ACTIVE = 'active',
  DISABLED = 'disabled',
}

export enum ContentRuleAction {
  WARN = 'warn',
  BLOCK = 'block',
  REVIEW = 'review',
}

export enum AlertChannel {
  EMAIL = 'email',
  SLACK = 'slack',
  WEBHOOK = 'webhook',
  INAPP = 'inapp',
}

export enum FeatureFlagState {
  ON = 'on',
  OFF = 'off',
  PARTIAL = 'partial',
}

// --- Entities (sub-set yang dipakai di UI) ---

export interface AuditedTimestamps {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface AiModel extends AuditedTimestamps {
  modelId: string;
  displayName: string;
  provider: string;
  useCase: string;
  costPer1k: string;
  monthlyCapUsd: string | null;
  isEnabled: boolean;
  isDefault: boolean;
  notes: string | null;
}

export interface PlatformCredential extends AuditedTimestamps {
  platform: Platform;
  environment: PlatformCredentialEnv;
  label: string;
  appId: string;
  secretRef: string;
  scopes: string[];
  expiresAt: string | null;
  lastRotatedAt: string | null;
  isActive: boolean;
}

export interface ContentRule extends AuditedTimestamps {
  name: string;
  type: string;
  patterns: string[];
  threshold: string | null;
  action: ContentRuleAction;
  state: RuleState;
  priority: number;
  notes: string | null;
}

export interface AlertRule extends AuditedTimestamps {
  name: string;
  event: string;
  condition: string | null;
  debounceMinutes: number;
  priority: string;
  channel: AlertChannel;
  target: string | null;
  recipients: string[];
  state: RuleState;
  notes: string | null;
}

export interface FeatureFlag extends AuditedTimestamps {
  key: string;
  label: string;
  description: string | null;
  state: FeatureFlagState;
  rolloutPercent: number;
  audience: Record<string, unknown>;
  badge: string | null;
  // hanya di response list: true kalau backend benar-benar membaca flag ini
  isConnected?: boolean;
}

export interface SystemSetting extends AuditedTimestamps {
  key: string;
  value: unknown;
  description: string | null;
}

// --- Auth ---

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  status: UserStatus;
  role: UserRole;
}

export interface LoginResponse {
  accessToken: string;
  user: SessionUser;
}
