import {
  Home,
  HeartHandshake,
  Calculator,
  History,
  BarChart3,
  ShieldCheck,
  Settings,
  LayoutDashboard,
  Receipt,
  FolderKanban,
  HandCoins,
  FileSpreadsheet,
  Users,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import type { RoutePath } from '@/lib/router';
import type { UserRole } from '@/lib/auth';

export interface NavItem {
  path: RoutePath;
  label: string;
  /** Label singkat untuk tab bar mobile */
  short: string;
  icon: typeof Home;
}

export const navItems: NavItem[] = [
  { path: '/', label: 'Beranda', short: 'Beranda', icon: Home },
  { path: '/program', label: 'Program Donasi', short: 'Program', icon: HeartHandshake },
  { path: '/zakat', label: 'Kalkulator Zakat', short: 'Zakat', icon: Calculator },
  { path: '/riwayat', label: 'Riwayat Donasi', short: 'Riwayat', icon: History },
  { path: '/transparansi', label: 'Transparansi', short: 'Laporan', icon: BarChart3 },
  { path: '/privasi', label: 'Privasi', short: 'Privasi', icon: ShieldCheck },
  { path: '/profil', label: 'Pengaturan Akun', short: 'Akun', icon: Settings },
];

export const amilNavItems: NavItem[] = [
  { path: '/admin', label: 'Dashboard Amil', short: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/verifikasi', label: 'Verifikasi Donasi', short: 'Verifikasi', icon: Receipt },
  { path: '/admin/program', label: 'Kelola Program', short: 'Program', icon: FolderKanban },
  { path: '/admin/penyaluran', label: 'Penyaluran & Asnaf', short: 'Salur', icon: HandCoins },
  { path: '/admin/laporan', label: 'Laporan Keuangan', short: 'Laporan', icon: FileSpreadsheet },
  { path: '/profil', label: 'Pengaturan Akun', short: 'Akun', icon: Settings },
];

export const superadminNavItems: NavItem[] = [
  { path: '/superadmin', label: 'Dashboard Sistem', short: 'Sistem', icon: LayoutDashboard },
  { path: '/superadmin/pengguna', label: 'Manajemen User', short: 'User', icon: Users },
  { path: '/superadmin/audit', label: 'Audit & Privasi', short: 'Audit', icon: ShieldAlert },
  { path: '/superadmin/pengaturan', label: 'Pengaturan Sistem', short: 'Setelan', icon: Sliders },
  { path: '/admin', label: 'Panel Keuangan', short: 'Keuangan', icon: FileSpreadsheet },
  { path: '/profil', label: 'Pengaturan Akun', short: 'Akun', icon: Settings },
];

export function getNavItemsByRole(role: UserRole, activePath: RoutePath): NavItem[] {
  if (role === 'superadmin') {
    if (activePath.startsWith('/admin')) return amilNavItems;
    return superadminNavItems;
  }
  if (role === 'amil') return amilNavItems;
  return navItems;
}