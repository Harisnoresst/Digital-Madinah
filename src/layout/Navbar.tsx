import { useEffect, useRef, useState } from 'react';
import {
  Menu, X, ShieldCheck, HeartHandshake, LogIn, ChevronDown, Settings, LogOut,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { navItems } from './navItems';

/** Navbar atas untuk halaman Beranda dan halaman publik sebelum login. */
export default function Navbar({ solid = false }: { solid?: boolean }) {
  const app = useApp();
  const { openDonate } = app;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentUser = app.user;
  const isLoggedIn = app.isAuthenticated;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Tutup dropdown saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!accountOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  const links = navItems.filter(
    (n) => n.path !== '/' && n.path !== '/riwayat' && n.path !== '/profil'
  );
  const protectedPaths = ['/program', '/riwayat', '/transparansi', '/privasi', '/profil'];
  const isSolid = solid || scrolled || open;

  const displayName = currentUser?.name?.trim() || 'Donatur Amanah';
  const initials = displayName
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleNavClick = (e: React.MouseEvent, path: string) => {
    setOpen(false);
    if (protectedPaths.includes(path) && !isLoggedIn) {
      e.preventDefault();
      window.location.hash = '#/login';
    }
  };

  const handleDonateClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    if (!isLoggedIn) {
      window.location.hash = '#/login';
      return;
    }
    openDonate();
  };

  const handleLogout = () => {
    setAccountOpen(false);
    setOpen(false);
    void app.logout();
  };

  return (
    <header
      className={`${
        solid ? 'sticky top-0' : 'fixed inset-x-0 top-0'
      } z-40 transition-all duration-300 ${
        isSolid ? 'bg-white/95 shadow-sm backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="#/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-600/30 ring-1 ring-white/30">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            <span className={isSolid ? 'text-gray-900' : 'text-white'}>Digital</span>
            <span className="text-gold-500">&nbsp;Madinah</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.path}
              href={`#${l.path}`}
              onClick={(e) => handleNavClick(e, l.path)}
              className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors after:absolute after:inset-x-4 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded after:bg-gold-400 after:transition-transform hover:after:scale-x-100 ${
                isSolid ? 'text-gray-600 hover:text-primary-700' : 'text-white/85 hover:text-white'
              }`}
            >
              {l.label}
            </a>
          ))}

          <button
            type="button"
            onClick={handleDonateClick}
            className="btn-primary ml-3 !px-5 !py-2.5"
          >
            <ShieldCheck className="h-4 w-4" /> Donasi Sekarang
          </button>

          {isLoggedIn ? (
            <div ref={dropdownRef} className="relative ml-2.5">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-sm font-semibold transition-all ${
                  isSolid
                    ? 'border-gray-200 bg-white text-gray-800 shadow-sm hover:border-primary-300 hover:bg-primary-50/50'
                    : 'border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
                }`}
              >
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={displayName}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 font-display text-xs font-bold text-white">
                    {initials}
                  </span>
                )}
                <span className="max-w-[130px] truncate">{displayName}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    accountOpen ? 'rotate-180' : ''
                  } ${isSolid ? 'text-gray-500' : 'text-white/80'}`}
                />
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="animate-fade-in absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-gray-200/90 bg-white p-1.5 text-gray-800 shadow-xl"
                >
                  <div className="border-b border-gray-100 px-3 py-2.5">
                    <p className="truncate font-display text-sm font-bold text-gray-900">
                      {displayName}
                    </p>
                    {currentUser?.email && (
                      <p className="truncate text-xs text-gray-500">{currentUser.email}</p>
                    )}
                  </div>

                  <a
                    href="#/profil"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-primary-50 hover:text-primary-700"
                  >
                    <Settings className="h-4 w-4" />
                    Pengaturan Akun
                  </a>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <a
              href="#/login"
              className={`ml-2 inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all ${
                isSolid
                  ? 'border-primary-600/30 text-primary-700 hover:bg-primary-50'
                  : 'border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
              }`}
            >
              <LogIn className="h-4 w-4" /> Masuk
            </a>
          )}
        </div>

        <button
          type="button"
          className={`rounded-lg p-2 md:hidden ${isSolid ? 'text-gray-700' : 'text-white'}`}
          onClick={() => setOpen((v) => !v)}
          aria-label="Buka menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="animate-fade-in absolute inset-x-0 top-full border-t border-gray-100 bg-white px-4 pb-4 pt-2 shadow-lg md:hidden">
          {isLoggedIn && (
            <div className="mb-2 flex items-center gap-3 rounded-xl bg-primary-50/70 px-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-600 font-display text-xs font-bold text-white">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-gray-900">{displayName}</p>
                {currentUser?.email && (
                  <p className="truncate text-xs text-gray-500">{currentUser.email}</p>
                )}
              </div>
            </div>
          )}

          {links.map((l) => (
            <a
              key={l.path}
              href={`#${l.path}`}
              onClick={(e) => handleNavClick(e, l.path)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700"
            >
              <l.icon className="h-4 w-4" /> {l.label}
            </a>
          ))}

          {isLoggedIn && (
            <a
              href="#/profil"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700"
            >
              <Settings className="h-4 w-4" /> Pengaturan Akun
            </a>
          )}

          <div className="mt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleDonateClick}
              className="btn-primary w-full justify-center"
            >
              <ShieldCheck className="h-4 w-4" /> Donasi Sekarang
            </button>

            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            ) : (
              <a
                href="#/login"
                onClick={() => setOpen(false)}
                className="btn-secondary w-full justify-center"
              >
                <LogIn className="h-4 w-4" /> Masuk
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}