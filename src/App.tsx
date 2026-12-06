import { AppProvider, useApp } from '@/context/AppContext';
import { isStaffRole, type AdminRole } from '@/lib/auth';
import { navigate, useRoute } from '@/lib/router';
import Layout from '@/layout/Layout';
import DonateModal from '@/components/DonateModal';
import BerandaPage from '@/pages/BerandaPage';
import ProgramPage from '@/pages/ProgramPage';
import ZakatPage from '@/pages/ZakatPage';
import RiwayatPage from '@/pages/RiwayatPage';
import TransparansiPage from '@/pages/TransparansiPage';
import PrivasiPage from '@/pages/PrivasiPage';
import ProfilPage from '@/pages/ProfilPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';

import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminVerifikasiPage from '@/pages/admin/AdminVerifikasiPage';
import AdminProgramPage from '@/pages/admin/AdminProgramPage';
import AdminPenyaluranPage from '@/pages/admin/AdminPenyaluranPage';
import AdminLaporanPage from '@/pages/admin/AdminLaporanPage';

import SuperadminDashboardPage from '@/pages/superadmin/SuperadminDashboardPage';
import SuperadminPenggunaPage from '@/pages/superadmin/SuperadminPenggunaPage';
import SuperadminAuditPage from '@/pages/superadmin/SuperadminAuditPage';
import SuperadminPengaturanPage from '@/pages/superadmin/SuperadminPengaturanPage';

function Routes() {
  const route = useRoute();
  const { user } = useApp();
  const path = String(route).split('?')[0];
  const adminRole: AdminRole | null = isStaffRole(user?.role) ? user.role : null;

  const handleAdminLoginSuccess = (role: AdminRole) => {
    navigate(role === 'superadmin' ? '/superadmin' : '/admin');
  };

  const isAdminLoginRoute = path === '/admin/login';
  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');
  const isSuperadminRoute =
    path === '/superadmin' || path.startsWith('/superadmin/');

  if (isAdminLoginRoute) {
    return <AdminLoginPage onLoginSuccess={handleAdminLoginSuccess} />;
  }

  if ((isAdminRoute || isSuperadminRoute) && !adminRole) {
    return <AdminLoginPage onLoginSuccess={handleAdminLoginSuccess} />;
  }

  if (isSuperadminRoute && adminRole !== 'superadmin') {
    return (
      <AdminLoginPage
        onLoginSuccess={handleAdminLoginSuccess}
        initialError="Halaman ini khusus Superadmin. Silakan masuk dengan akun Superadmin."
      />
    );
  }

  return (
    <>
      <Layout route={route}>
        {path === '/' && <BerandaPage />}
        {path === '/program' && <ProgramPage />}
        {path === '/zakat' && <ZakatPage />}
        {path === '/riwayat' && <RiwayatPage />}
        {path === '/transparansi' && <TransparansiPage />}
        {path === '/privasi' && <PrivasiPage />}
        {path === '/profil' && <ProfilPage />}
        {path === '/login' && <LoginPage />}
        {path === '/register' && <RegisterPage />}
        {path === '/lupa-sandi' && <ForgotPasswordPage />}
        {path === '/reset-sandi' && <ResetPasswordPage />}

        {/* Admin Amil / Keuangan */}
        {path === '/admin' && <AdminDashboardPage />}
        {path === '/admin/verifikasi' && <AdminVerifikasiPage />}
        {path === '/admin/program' && <AdminProgramPage />}
        {path === '/admin/penyaluran' && <AdminPenyaluranPage />}
        {path === '/admin/laporan' && <AdminLaporanPage />}

        {/* Superadmin */}
        {path === '/superadmin' && <SuperadminDashboardPage />}
        {path === '/superadmin/pengguna' && <SuperadminPenggunaPage />}
        {path === '/superadmin/audit' && <SuperadminAuditPage />}
        {path === '/superadmin/pengaturan' && <SuperadminPengaturanPage />}
      </Layout>

      {!isAdminRoute && !isSuperadminRoute && <DonateModal />}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Routes />
    </AppProvider>
  );
}