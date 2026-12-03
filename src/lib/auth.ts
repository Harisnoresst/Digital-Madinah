import { TOKEN_KEY, USER_KEY, type AuthUser, type UserRole } from '@/lib/api';

export type { AuthUser, UserRole };
export type AdminRole = 'amil' | 'superadmin';

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw && localStorage.getItem(TOKEN_KEY) ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function storeSession(user: AuthUser, token?: string) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  // sisa kunci dari versi lama
  localStorage.removeItem('portal_admin_role');
  localStorage.removeItem('portal_admin_token');
}

export function isStaffRole(role?: string | null): role is AdminRole {
  return role === 'amil' || role === 'superadmin';
}

/** Role admin dari sesi tersimpan (null untuk donatur / belum login). */
export function getStoredAdminRole(): AdminRole | null {
  const role = getStoredUser()?.role;
  return isStaffRole(role) ? role : null;
}

export function resolveUserRole(ctxUser?: AuthUser | null): UserRole {
  const user = ctxUser ?? getStoredUser();
  if (user?.role === 'superadmin') return 'superadmin';
  if (user?.role === 'amil') return 'amil';
  return 'donatur';
}

export function getHomeRouteByRole(role: UserRole): string {
  if (role === 'superadmin') return '#/superadmin';
  if (role === 'amil') return '#/admin';
  return '#/program';
}
