import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { AuthUser, Campaign, Donation, PublicSettings, TransparencyStats } from '@/lib/api';
import {
  apiLogin, apiLogout, apiMe, apiRegister, apiUpdatePassword, apiUpdateProfile,
  fetchCampaigns, fetchPublicSettings, fetchRecentDonations, fetchStats,
} from '@/lib/api';
import { clearSession, getStoredUser, isStaffRole, storeSession } from '@/lib/auth';
import axios from 'axios';

export interface DonateRequest {
  campaign?: Campaign | null;
  amount?: number;
  fundType?: string;
}

export interface ProfileInput {
  name: string;
  email: string;
  whatsapp?: string;
  city?: string;
  address?: string;
  avatar?: string;
  anonymousDefault?: boolean;
}

interface AppState {
  campaigns: Campaign[];
  loading: boolean;
  error: string | null;
  stats: TransparencyStats | null;
  settings: PublicSettings | null;
  recentDonations: Donation[];
  reload: () => Promise<void>;
  donate: DonateRequest | null;
  openDonate: (req?: DonateRequest) => void;
  closeDonate: () => void;

  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (creds: { email: string; password: string; remember?: boolean }, staff?: boolean) => Promise<AuthUser>;
  register: (data: { name: string; email: string; password: string }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateProfile: (data: ProfileInput) => Promise<void>;
  updatePassword: (data: { currentPassword: string; newPassword: string }) => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<TransparencyStats | null>(null);
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [recentDonations, setRecentDonations] = useState<Donation[]>([]);
  const [donate, setDonate] = useState<DonateRequest | null>(null);
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);

  const openDonate = useCallback((req: DonateRequest = {}) => setDonate(req), []);
  const closeDonate = useCallback(() => setDonate(null), []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, d, s, cfg] = await Promise.all([
        fetchCampaigns(), fetchRecentDonations(), fetchStats(), fetchPublicSettings(),
      ]);
      setCampaigns(c);
      setRecentDonations(d);
      setStats(s);
      setSettings(cfg);
    } catch (err) {
      console.error('Gagal memuat data:', err);
      setError('Gagal memuat data dari server. Pastikan backend API berjalan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  /* ---------- Auth ---------- */

  // Validasi sesi tersimpan ke server saat aplikasi dibuka.
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    apiMe()
      .then((u) => {
        storeSession(u);
        setUser(u);
      })
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          clearSession();
          setUser(null);
        }
      });
  }, []);

  useEffect(() => {
    const onExpired = () => {
      clearSession();
      setUser(null);
    };
    const onUserUpdated = () => setUser(getStoredUser());
    window.addEventListener('auth-expired', onExpired);
    window.addEventListener('user-updated', onUserUpdated);
    window.addEventListener('storage', onUserUpdated); // sinkron antar-tab
    return () => {
      window.removeEventListener('auth-expired', onExpired);
      window.removeEventListener('user-updated', onUserUpdated);
      window.removeEventListener('storage', onUserUpdated);
    };
  }, []);

  const login = useCallback<AppState['login']>(async ({ email, password }, staff = false) => {
    const { user: u, token } = await apiLogin({ email, password }, staff);
    storeSession(u, token);
    setUser(u);
    return u;
  }, []);

  const register = useCallback<AppState['register']>(async (data) => {
    const { user: u, token } = await apiRegister(data);
    storeSession(u, token);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    const wasStaff = isStaffRole(user?.role);
    try {
      await apiLogout();
    } catch {
      /* token mungkin sudah kedaluwarsa; tetap keluar secara lokal */
    }
    clearSession();
    setUser(null);
    window.location.hash = wasStaff ? '#/admin/login' : '#/login';
  }, [user]);

  const updateProfile = useCallback<AppState['updateProfile']>(async (data) => {
    const u = await apiUpdateProfile(data);
    storeSession(u);
    setUser(u);
    window.dispatchEvent(new Event('user-updated'));
  }, []);

  const updatePassword = useCallback<AppState['updatePassword']>(async ({ currentPassword, newPassword }) => {
    await apiUpdatePassword({ current_password: currentPassword, password: newPassword });
  }, []);

  const value = useMemo<AppState>(
    () => ({
      campaigns, loading, error, stats, settings, recentDonations, reload,
      donate, openDonate, closeDonate,
      user, isAuthenticated: Boolean(user), login, register, logout, updateProfile, updatePassword,
    }),
    [
      campaigns, loading, error, stats, settings, recentDonations, reload,
      donate, openDonate, closeDonate,
      user, login, register, logout, updateProfile, updatePassword,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp harus dipakai di dalam AppProvider');
  return v;
}
