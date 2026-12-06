import { useEffect, useState } from 'react';

export type RoutePath =
  | '/'
  | '/program'
  | '/zakat'
  | '/riwayat'
  | '/transparansi'
  | '/privasi'
  | '/profil'
  | '/login'
  | '/register'
  | '/lupa-sandi'
  | '/reset-sandi'
  | '/admin/login'
  | '/admin'
  | '/admin/verifikasi'
  | '/admin/program'
  | '/admin/penyaluran'
  | '/admin/laporan'
  | '/superadmin'
  | '/superadmin/pengguna'
  | '/superadmin/audit'
  | '/superadmin/pengaturan';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/program',
  '/zakat',
  '/riwayat',
  '/transparansi',
  '/privasi',
  '/profil',
  '/login',
  '/register',
  '/lupa-sandi',
  '/reset-sandi',
  '/admin/login',
  '/admin',
  '/admin/verifikasi',
  '/admin/program',
  '/admin/penyaluran',
  '/admin/laporan',
  '/superadmin',
  '/superadmin/pengguna',
  '/superadmin/audit',
  '/superadmin/pengaturan',
];

function getCurrentRoute(): RoutePath {
  const hashPath = window.location.hash.replace(/^#/, '').split('?')[0];
  const pathname = window.location.pathname.split('?')[0];

  // Prioritaskan hash jika ada (#/admin), kalau kosong pakai pathname (/admin)
  const rawPath = hashPath || pathname || '/';
  const normalized = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;

  return VALID_ROUTES.includes(normalized as RoutePath)
    ? (normalized as RoutePath)
    : '/';
}

export function navigate(to: RoutePath) {
  // Rapikan URL ke format hash agar konsisten dengan link #/... lainnya
  if (window.location.pathname !== '/') {
    window.history.replaceState(null, '', `/#${to}`);
    window.dispatchEvent(new Event('hashchange'));
  } else {
    window.location.hash = `#${to}`;
  }
}

export function useRoute(): RoutePath {
  const [route, setRoute] = useState<RoutePath>(getCurrentRoute);

  useEffect(() => {
    const syncRoute = () => setRoute(getCurrentRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  return route;
}