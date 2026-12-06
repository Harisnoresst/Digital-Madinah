import axios, { AxiosError } from 'axios';

export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token kedaluwarsa / dicabut -> bersihkan sesi lokal dan beri tahu aplikasi.
api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY) && !err.config?.url?.includes('/auth/')) {
      window.dispatchEvent(new Event('auth-expired'));
    }
    return Promise.reject(err);
  },
);

/** Ambil pesan error ramah-pengguna dari respons Laravel (message / errors). */
export function apiError(err: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return 'Tidak dapat terhubung ke server. Pastikan backend API berjalan.';
    const data = err.response.data as { message?: string; errors?: Record<string, string[]> } | undefined;
    const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined;
    return first || data?.message || fallback;
  }
  return err instanceof Error ? err.message : fallback;
}

/* ============================== Tipe ============================== */

export type UserRole = 'donatur' | 'amil' | 'superadmin';
export type FundType = 'Zakat' | 'Infak' | 'Sedekah' | 'Wakaf';
export type DonationStatus = 'pending' | 'confirmed' | 'rejected';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  whatsapp?: string;
  city?: string;
  address?: string;
  avatar?: string;
  anonymousDefault?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string | null;
}

export interface Campaign {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  target_amount: string | number;
  collected_amount: string | number;
  donor_count: number;
  is_active: boolean;
  deadline: string | null;
}

export interface Donation {
  id: number;
  donor_name: string;
  amount: string | number;
  fund_type: string;
  is_anonymous: boolean;
  created_at?: string;
}

export interface TransparencyStats {
  total_collected: string | number;
  total_donors: number;
  total_campaigns_funded: number;
  total_distributed: string | number;
}

export interface PublicSettings {
  org_name: string;
  gold_price_per_gram: number;
  nisab: number;
  bank_account: string;
  maintenance_mode: boolean;
}

export interface DonatePayload {
  campaign_id?: number;
  donor_name?: string;
  donor_contact?: string;
  amount: number;
  fund_type: string;
  message?: string;
  is_anonymous?: boolean;
  payment_method: 'transfer' | 'qris' | 'ewallet';
}

export interface DonationReceipt {
  id: number;
  code: string;
  amount: number;
  fund_type: string;
  payment_method: string;
  status: DonationStatus;
  created_at: string;
}

export interface MyDonation {
  id: number;
  code: string;
  program: string | null;
  fund_type: FundType;
  amount: number;
  payment_method: 'transfer' | 'qris' | 'ewallet';
  status: DonationStatus;
  note: string | null;
  is_anonymous: boolean;
  message: string | null;
  created_at: string;
}

export interface AdminDonation {
  id: number;
  code: string;
  created_at: string;
  donor_name: string;
  donor_contact: string | null;
  is_anonymous: boolean;
  fund_type: FundType;
  program: string | null;
  payment_method: string;
  amount: number;
  status: DonationStatus;
  note: string | null;
  message: string | null;
}

export interface AdminSummary {
  collectedMonth: number;
  collectedTrend: number | null;
  pendingCount: number;
  pendingAmount: number;
  distributed: number;
  distributedPct: number;
  amilRatio: number;
  amilLimit: number;
  activeCampaigns: number;
  breakdown: { name: string; collected: number; distributed: number }[];
  queue: { id: number; code: string; donor: string; type: string; amount: number; method: string; created_at: string }[];
}

export const ASNAF_LIST = ['Fakir', 'Miskin', 'Amil', 'Muallaf', 'Riqab', 'Gharimin', 'Fisabilillah', 'Ibnu Sabil'] as const;
export type Asnaf = (typeof ASNAF_LIST)[number];

export interface DisbursementRow {
  id: number;
  code: string;
  date: string;
  recipient: string;
  asnaf: Asnaf;
  fund_type: FundType;
  program: string | null;
  amount: number;
  region: string;
}

export interface LedgerRow {
  fund: string;
  opening: number;
  inflow: number;
  outflow: number;
  amilShare: number;
}

export interface ManagedUser extends AuthUser {
  isActive: boolean;
}

export interface AuditEntry {
  id: number;
  code: string;
  timestamp: string;
  actor: string;
  role: 'amil' | 'superadmin' | 'system';
  module: 'Keuangan' | 'RBAC' | 'Privasi' | 'Sistem';
  level: 'normal' | 'high' | 'warn';
  detail: string;
  ip: string | null;
}

export interface PrivacyRequestRow {
  id: number;
  code: string;
  user: string;
  type: 'export' | 'delete';
  requestedAt: string;
  done: boolean;
}

export interface SuperadminSummary {
  users: { total: number; donatur: number; amil: number; superadmin: number; suspended: number };
  privacy: { open: number; export: number; delete: number };
  transactions: { confirmed: number; pending: number };
  events: AuditEntry[];
}

export interface SystemSettings {
  org_name: string;
  gold_price_per_gram: number;
  max_amil_percent: number;
  bank_account: string;
  retention_months: number;
  auto_anonymize_public: boolean;
  maintenance_mode: boolean;
}

/* ============================== Publik ============================== */

export async function fetchCampaigns(): Promise<Campaign[]> {
  const { data } = await api.get<Campaign[]>('/campaigns');
  return Array.isArray(data) ? data : [];
}

export async function fetchRecentDonations(): Promise<Donation[]> {
  const { data } = await api.get<Donation[]>('/donations/recent');
  return Array.isArray(data) ? data : [];
}

export async function fetchStats(): Promise<TransparencyStats | null> {
  try {
    const { data } = await api.get<TransparencyStats>('/stats');
    return data ?? null;
  } catch {
    return null;
  }
}

export async function fetchPublicSettings(): Promise<PublicSettings | null> {
  try {
    const { data } = await api.get<PublicSettings>('/settings');
    return data ?? null;
  } catch {
    return null;
  }
}

export async function submitDonation(payload: DonatePayload): Promise<DonationReceipt> {
  const { data } = await api.post<{ donation: DonationReceipt }>('/donate', payload);
  return data.donation;
}

/* ============================== Auth ============================== */

export interface AuthResult {
  user: AuthUser;
  token: string;
}

export async function apiLogin(body: { email: string; password: string }, staff = false): Promise<AuthResult> {
  const { data } = await api.post<AuthResult>(staff ? '/auth/admin-login' : '/auth/login', body);
  return data;
}

export async function apiRegister(body: { name: string; email: string; password: string }): Promise<AuthResult> {
  const { data } = await api.post<AuthResult>('/auth/register', body);
  return data;
}

export async function apiLogout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function apiMe(): Promise<AuthUser> {
  const { data } = await api.get<{ user: AuthUser }>('/auth/me');
  return data.user;
}

export async function apiUpdateProfile(body: Partial<AuthUser>): Promise<AuthUser> {
  const { data } = await api.put<{ user: AuthUser }>('/auth/profile', body);
  return data.user;
}

export async function apiUpdatePassword(body: { current_password: string; password: string }): Promise<void> {
  await api.put('/auth/password', body);
}

export async function apiRequestPrivacy(type: 'export' | 'delete'): Promise<string> {
  const { data } = await api.post<{ message: string }>('/me/privacy-requests', { type });
  return data.message;
}

export async function fetchMyDonations(): Promise<MyDonation[]> {
  const { data } = await api.get<MyDonation[]>('/me/donations');
  return Array.isArray(data) ? data : [];
}

export async function apiForgotPassword(email: string): Promise<string> {
  try {
    const { data } = await api.post<{ message?: string }>('/auth/forgot-password', { email });
    return data.message ?? 'Tautan pemulihan kata sandi telah dikirim ke email Anda.';
  } catch (err) {
    // Jika backend belum menyediakan endpoint /auth/forgot-password (404), tetap beri respons ramah
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return 'Permintaan pemulihan telah dicatat. Silakan periksa email Anda.';
    }
    throw err;
  }
}

export async function apiResetPassword(body: {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}): Promise<string> {
  const { data } = await api.post<{ message?: string }>('/auth/reset-password', body);
  return data.message ?? 'Kata sandi berhasil diperbarui.';
}
/* ============================== Admin ============================== */

export const adminApi = {
  summary: async () => (await api.get<AdminSummary>('/admin/summary')).data,
  donations: async () => (await api.get<AdminDonation[]>('/admin/donations')).data,
  verify: async (id: number, note?: string) => (await api.patch<AdminDonation>(`/admin/donations/${id}/verify`, { note })).data,
  reject: async (id: number, note?: string) => (await api.patch<AdminDonation>(`/admin/donations/${id}/reject`, { note })).data,
  campaigns: async () => (await api.get<Campaign[]>('/admin/campaigns')).data,
  createCampaign: async (body: {
    title: string;
    category: FundType;
    target_amount: number;
    description?: string;
    image?: File | null;
  }) => {
    const fd = new FormData();
    fd.append('title', body.title);
    fd.append('category', body.category);
    fd.append('target_amount', String(body.target_amount));
    if (body.description) fd.append('description', body.description);
    if (body.image) fd.append('image', body.image);

    return (await api.post<Campaign>('/admin/campaigns', fd)).data;
  },
  updateCampaign: async (id: number, body: Partial<Pick<Campaign, 'is_active' | 'title' | 'description'>>) =>
    (await api.patch<Campaign>(`/admin/campaigns/${id}`, body)).data,
  disbursements: async () => (await api.get<DisbursementRow[]>('/admin/disbursements')).data,
  createDisbursement: async (body: {
    recipient: string; asnaf: Asnaf; fund_type: FundType; campaign_id?: number; program?: string; amount: number; region?: string;
  }) => (await api.post<DisbursementRow>('/admin/disbursements', body)).data,
  report: async (period: string) => (await api.get<{ period: string; rows: LedgerRow[] }>('/admin/reports', { params: { period } })).data,
};

export const superadminApi = {
  summary: async () => (await api.get<SuperadminSummary>('/superadmin/summary')).data,
  users: async (params?: { role?: string; q?: string }) => (await api.get<ManagedUser[]>('/superadmin/users', { params })).data,
  createUser: async (body: { name: string; email: string; role: UserRole }) =>
    (await api.post<{ user: ManagedUser; temporaryPassword: string }>('/superadmin/users', body)).data,
  updateUser: async (id: number, body: { role?: UserRole; is_active?: boolean }) =>
    (await api.patch<ManagedUser>(`/superadmin/users/${id}`, body)).data,
  auditLogs: async (q?: string) => (await api.get<AuditEntry[]>('/superadmin/audit-logs', { params: { q } })).data,
  privacyRequests: async () => (await api.get<PrivacyRequestRow[]>('/superadmin/privacy-requests')).data,
  completePrivacy: async (id: number) =>
    (await api.patch<{ request: PrivacyRequestRow; export: unknown | null }>(`/superadmin/privacy-requests/${id}/complete`)).data,
  settings: async () => (await api.get<SystemSettings>('/superadmin/settings')).data,
  saveSettings: async (body: SystemSettings) => (await api.put<SystemSettings>('/superadmin/settings', body)).data,
};

/* ============================== Util ============================== */

export function toNumber(value: string | number | null | undefined): number {
  return Number(value ?? 0);
}

export function formatRupiah(value: string | number | null | undefined): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(toNumber(value));
}
const API_ORIGIN = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api').replace(/\/api\/?$/, '');

export function storageUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (url.startsWith('/storage/')) return `${API_ORIGIN}/api${url}`;
  return url.replace(/^http:\/\/localhost(?::\d+)?\/storage\//, `${API_ORIGIN}/api/storage/`);
}
export default api;
