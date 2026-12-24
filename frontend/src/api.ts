import type {
  AgriProject,
  Article,
  LeadRecord,
  MeetingRecord,
  OrderRecord,
  Product,
  UserProfile,
} from './types';

export const ADMIN_EMAIL = 'Agrinex.support1@gmail.com';
export const RESERVE_ADMIN_EMAIL = 'jihaneelbakkali1994@gmail.com';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  isAdmin: boolean;
}

export interface EmailVerificationDelivery {
  sent: boolean;
  provider: string;
  expiresAt: string;
  /** Present only in local development when EMAIL_PROVIDER=console */
  devUrl?: string;
}

export interface RegisterResult {
  user: AuthUser;
  emailVerification: EmailVerificationDelivery | null;
}

export interface BackupRecord {
  id: string;
  performedBy: string | null;
  performedByEmail: string | null;
  scope: string;
  counts: Record<string, number>;
  createdAt: string;
}

export interface BackupStatus {
  lastBackupAt: string | null;
  dueAt: string;
  isDue: boolean;
  daysSinceLastBackup: number | null;
  history: BackupRecord[];
}

const TOKEN_KEY = 'agrinex_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors (private mode etc.)
  }
}

function emitAuth(user: AuthUser | null) {
  window.dispatchEvent(new CustomEvent<AuthUser | null>('agrinex-auth-changed', { detail: user }));
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = { ...(options.headers as Record<string, string>) };
  if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(apiUrl(path), { ...options, headers });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith('/api/auth/')) {
      setStoredToken(null);
      emitAuth(null);
    }
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data as T;
}

export const api = {
  auth: {
    async register(
      email: string,
      password: string,
      fullName?: string,
      lang?: string
    ): Promise<RegisterResult> {
      const data = await request<{
        token: string;
        user: AuthUser;
        emailVerification?: EmailVerificationDelivery | null;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, fullName, lang }),
      });
      setStoredToken(data.token);
      emitAuth(data.user);
      return { user: data.user, emailVerification: data.emailVerification || null };
    },
    async verifyEmail(token: string): Promise<AuthUser> {
      const data = await request<{ ok: boolean; user: AuthUser }>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      return data.user;
    },
    async resendVerification(lang?: string): Promise<EmailVerificationDelivery> {
      const data = await request<{ ok: boolean; emailVerification: EmailVerificationDelivery }>(
        '/api/auth/resend-verification',
        {
          method: 'POST',
          body: JSON.stringify({ lang }),
        }
      );
      return data.emailVerification;
    },
    async login(email: string, password: string): Promise<AuthUser> {
      const data = await request<{ token: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setStoredToken(data.token);
      emitAuth(data.user);
      return data.user;
    },
    async me(): Promise<AuthUser | null> {
      if (!getStoredToken()) return null;
      try {
        const data = await request<{ user: AuthUser }>('/api/auth/me');
        return data.user;
      } catch {
        setStoredToken(null);
        return null;
      }
    },
    async logout(): Promise<void> {
      try {
        await request('/api/auth/logout', { method: 'POST' });
      } catch {
        // Ignore network errors on logout
      }
      setStoredToken(null);
      emitAuth(null);
    },
    async requestPasswordReset(email: string): Promise<void> {
      await request('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    },
  },

  catalog: {
    async get(): Promise<{ products: Product[]; projects: AgriProject[]; articles: Article[] }> {
      return request('/api/catalog');
    },
  },

  profile: {
    async get(): Promise<UserProfile> {
      const data = await request<{ profile: UserProfile }>('/api/users/me/profile');
      return data.profile;
    },
    async save(payload: Record<string, unknown>): Promise<UserProfile> {
      const data = await request<{ profile: UserProfile }>('/api/users/me/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return data.profile;
    },
  },

  orders: {
    async create(payload: Record<string, unknown>): Promise<OrderRecord> {
      const data = await request<{ order: OrderRecord }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.order;
    },
    async mine(): Promise<OrderRecord[]> {
      const data = await request<{ orders: OrderRecord[] }>('/api/orders/me');
      return data.orders;
    },
  },

  meetings: {
    async create(payload: Record<string, unknown>): Promise<MeetingRecord> {
      const data = await request<{ meeting: MeetingRecord }>('/api/meetings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.meeting;
    },
    async mine(): Promise<MeetingRecord[]> {
      const data = await request<{ meetings: MeetingRecord[] }>('/api/meetings/me');
      return data.meetings;
    },
  },

  leads: {
    async create(payload: Record<string, unknown>): Promise<void> {
      await request('/api/leads', { method: 'POST', body: JSON.stringify(payload) });
    },
    async mine(): Promise<LeadRecord[]> {
      const data = await request<{ leads: LeadRecord[] }>('/api/leads/me');
      return data.leads;
    },
  },

  admin: {
    async listOrders(): Promise<OrderRecord[]> {
      const data = await request<{ orders: OrderRecord[] }>('/api/admin/orders');
      return data.orders;
    },
    async updateOrderStatus(orderId: string, status: OrderRecord['status']): Promise<OrderRecord> {
      const data = await request<{ order: OrderRecord }>(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      return data.order;
    },
    async listMeetings(): Promise<MeetingRecord[]> {
      const data = await request<{ meetings: MeetingRecord[] }>('/api/admin/meetings');
      return data.meetings;
    },
    async listUsers(): Promise<UserProfile[]> {
      const data = await request<{ users: UserProfile[] }>('/api/admin/users');
      return data.users;
    },
    async listLeads(): Promise<LeadRecord[]> {
      const data = await request<{ leads: LeadRecord[] }>('/api/admin/leads');
      return data.leads;
    },
    async backupStatus(): Promise<BackupStatus> {
      const data = await request<{ status: BackupStatus }>('/api/admin/backups/status');
      return data.status;
    },
    async recordBackup(
      payload: { scope?: string; counts?: Record<string, number> } = {}
    ): Promise<{ backup: BackupRecord; status: BackupStatus }> {
      return request('/api/admin/backups', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    async setUserVerified(uid: string, verified: boolean): Promise<UserProfile> {
      const data = await request<{ user: UserProfile }>(`/api/admin/users/${uid}`, {
        method: 'PATCH',
        body: JSON.stringify({ verified }),
      });
      return data.user;
    },
    async setUserAdmin(uid: string, isAdmin: boolean): Promise<UserProfile> {
      const data = await request<{ user: UserProfile }>(`/api/admin/users/${uid}`, {
        method: 'PATCH',
        body: JSON.stringify({ isAdmin }),
      });
      return data.user;
    },
    async upsertProduct(id: string, payload: Record<string, unknown>): Promise<Product> {
      const data = await request<{ product: Product }>(`/api/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return data.product;
    },
    async deleteProduct(id: string): Promise<void> {
      await request(`/api/products/${id}`, { method: 'DELETE' });
    },
    async upsertProject(id: string, payload: Record<string, unknown>): Promise<AgriProject> {
      const data = await request<{ project: AgriProject }>(`/api/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return data.project;
    },
    async deleteProject(id: string): Promise<void> {
      await request(`/api/projects/${id}`, { method: 'DELETE' });
    },
    async upsertArticle(id: string, payload: Record<string, unknown>): Promise<Article> {
      const data = await request<{ article: Article }>(`/api/articles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return data.article;
    },
    async deleteArticle(id: string): Promise<void> {
      await request(`/api/articles/${id}`, { method: 'DELETE' });
    },
  },
};
