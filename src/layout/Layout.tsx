import { useEffect, type ReactNode } from 'react';
import type { RoutePath } from '@/lib/router';
import { getHomeRouteByRole, isStaffRole, resolveUserRole } from '@/lib/auth';
import { useApp } from '@/context/AppContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import ScrollProgress from './ScrollProgress';
import Footer from './Footer';
const PROTECTED_ROUTES = ['/program', '/riwayat', '/transparansi', '/privasi', '/profil'];
const AUTH_ROUTES = ['/login', '/register', '/lupa-sandi', '/reset-sandi', '/admin/login'];

export default function Layout({ route, children }: { route: RoutePath; children: ReactNode }) {
  const { user } = useApp();
  const adminRole = isStaffRole(user?.role) ? user.role : null;
  const isLoggedIn = Boolean(user);
  const role = resolveUserRole(user);

  const path = String(route).split('?')[0];
  const home = path === '/';
  const isAuthPage = AUTH_ROUTES.includes(path);
  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');
  const isSuperadminRoute = path === '/superadmin' || path.startsWith('/superadmin/');
  const requiresAuth = PROTECTED_ROUTES.includes(path) || isAdminRoute || isSuperadminRoute;

  const isForbidden =
    (isAdminRoute && role !== 'amil' && role !== 'superadmin') ||
    (isSuperadminRoute && role !== 'superadmin');

  const showSidebar = !home && !isAuthPage && isLoggedIn;

  useEffect(() => {
    if ((isAdminRoute || isSuperadminRoute) && !adminRole) {
      window.location.hash = '#/admin/login';
      return;
    }
    if (requiresAuth && !isLoggedIn) {
      window.location.hash = '#/login';
      return;
    }
    if (isLoggedIn && isForbidden) {
      window.location.hash = getHomeRouteByRole(role);
    }
  }, [isAdminRoute, isSuperadminRoute, adminRole, requiresAuth, isLoggedIn, isForbidden, role]);

  if (isAuthPage) {
    return (
      <main key={path} className="animate-page-in">
        {children}
      </main>
    );
  }

  if ((requiresAuth && !isLoggedIn) || isForbidden) {
    return null;
  }

  return (
    <div className="min-h-screen bg-ivory font-body text-gray-900">
      <ScrollProgress />
      {showSidebar ? (
        <>
          <Sidebar active={route} role={role} />
          <MobileNav active={route} role={role} />
        </>
      ) : (
        <Navbar solid={!home} />
      )}
      <div className={showSidebar ? 'md:pl-[72px]' : ''}>
        <main key={path} className="animate-page-in">
          {children}
        </main>
        {!isAdminRoute && !isSuperadminRoute && (
          <Footer
            mobilePad={showSidebar}
            darkEnd={path === '/program' || path === '/privasi'}
          />
        )}
      </div>
    </div>
  );
}