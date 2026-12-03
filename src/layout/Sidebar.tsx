import { HeartHandshake, Heart, LogOut, ArrowLeftRight } from 'lucide-react';
import type { RoutePath } from '@/lib/router';
import type { UserRole } from '@/lib/auth';
import { useApp } from '@/context/AppContext';
import { getNavItemsByRole } from './navItems';

const ITEM_H = 44;
const GAP = 4;

const ROLE_SUBTITLE: Record<UserRole, string> = {
  donatur: 'Privasi Utama ZISWAF',
  amil: 'Admin Amil & Keuangan',
  superadmin: 'Superadmin Sistem',
};

export default function Sidebar({
  active,
  role = 'donatur',
}: {
  active: RoutePath;
  role?: UserRole;
}) {
  const app = useApp();
  const { openDonate } = app;

  const items = getNavItemsByRole(role, active);
  const idx = Math.max(0, items.findIndex((n) => n.path === active));
  const isStaff = role === 'amil' || role === 'superadmin';
  const isSuperadminInAdmin = role === 'superadmin' && active.startsWith('/admin');

  const handleLogout = () => {
    void app.logout();
  };

  return (
    <aside className="group/side pattern-star fixed inset-y-0 left-0 z-40 hidden w-[72px] flex-col overflow-hidden bg-primary-950 py-5 text-white transition-[width,box-shadow] duration-300 ease-out hover:w-60 hover:shadow-2xl hover:shadow-primary-950/40 focus-within:w-60 md:flex">
      {/* Logo */}
      <a
        href={role === 'superadmin' ? '#/superadmin' : role === 'amil' ? '#/admin' : '#/'}
        className="mx-3.5 flex h-11 items-center gap-3 rounded-xl"
        aria-label="Digital Madinah"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg shadow-primary-900/50 transition-transform duration-300 group-hover/side:rotate-[360deg]">
          <HeartHandshake className="h-5 w-5" />
        </span>
        <span className="whitespace-nowrap font-display text-sm font-bold leading-tight opacity-0 transition-opacity duration-200 group-hover/side:opacity-100 group-focus-within/side:opacity-100">
          Digital <span className="text-gold-400">Madinah</span>
          <span className="block text-[10px] font-medium text-primary-200/70">
            {ROLE_SUBTITLE[role]}
          </span>
        </span>
      </a>

      <div className="mx-4 mt-5 h-px bg-white/10" />

      {/* Nav */}
      <nav className="relative mt-5 flex flex-col px-3.5" style={{ gap: GAP }} aria-label="Navigasi utama">
        <span
          aria-hidden
          className="absolute left-3.5 right-3.5 top-0 rounded-xl bg-white/10 ring-1 ring-white/10 transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)]"
          style={{ height: ITEM_H, transform: `translateY(${idx * (ITEM_H + GAP)}px)` }}
        />
        <span
          aria-hidden
          className="absolute left-0 top-0 w-1 rounded-r-full bg-gold-400 transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)]"
          style={{ height: ITEM_H, transform: `translateY(${idx * (ITEM_H + GAP)}px)` }}
        />
        {items.map((n) => {
          const on = n.path === active;
          return (
            <a
              key={n.path}
              href={`#${n.path}`}
              aria-current={on ? 'page' : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-[13px] text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold-400 ${
                on ? 'text-white' : 'text-primary-100/65 hover:text-white'
              }`}
              style={{ height: ITEM_H }}
            >
              <n.icon
                className={`h-[18px] w-[18px] shrink-0 transition-all duration-300 ${
                  on ? 'scale-110 text-gold-300' : 'group-hover/side:scale-100'
                }`}
              />
              <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/side:opacity-100 group-focus-within/side:opacity-100">
                {n.label}
              </span>
            </a>
          );
        })}
      </nav>

      {/* Footer CTA / Switcher & Logout */}
      <div className="mt-auto space-y-2 px-3.5">
        {!isStaff && (
          <button
            type="button"
            onClick={() => openDonate()}
            className="relative flex h-11 w-full items-center gap-3 overflow-hidden rounded-xl bg-gold-500 px-[13px] font-display text-sm font-bold text-primary-950 transition-all hover:bg-gold-400 active:scale-95"
          >
            <span className="absolute inset-0 animate-pulse-ring rounded-xl" aria-hidden />
            <Heart className="h-[18px] w-[18px] shrink-0 fill-primary-950/20" />
            <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/side:opacity-100 group-focus-within/side:opacity-100">
              Donasi Sekarang
            </span>
          </button>
        )}

        {isSuperadminInAdmin && (
          <a
            href="#/superadmin"
            className="flex h-10 w-full items-center gap-3 rounded-xl bg-gold-500/15 px-[13px] text-sm font-semibold text-gold-300 transition-colors hover:bg-gold-500/25"
          >
            <ArrowLeftRight className="h-[18px] w-[18px] shrink-0" />
            <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/side:opacity-100 group-focus-within/side:opacity-100">
              Kembali ke Superadmin
            </span>
          </a>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex h-10 w-full items-center gap-3 rounded-xl px-[13px] text-sm font-medium text-red-300/80 transition-colors hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/side:opacity-100 group-focus-within/side:opacity-100">
            Keluar
          </span>
        </button>
      </div>
    </aside>
  );
}