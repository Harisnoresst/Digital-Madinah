import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Settings, LogOut, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function AccountDropdown() {
  const app = useApp();
  const user = app.user;
  const isLoggedIn = app.isAuthenticated;

  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Tutup dropdown saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!isLoggedIn) {
    return (
      <div className="flex items-center gap-2">
        <a href="#/login" className="btn-ghost-light text-sm">
          Masuk
        </a>
        <a href="#/register" className="btn-gold text-sm">
          Daftar
        </a>
      </div>
    );
  }

  const displayName = user?.name || 'Akun Saya';
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    setOpen(false);
    void app.logout();
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-full border border-emerald-200/30 bg-emerald-900/40 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-white transition hover:bg-emerald-800/60"
      >
        {user?.avatar ? (
          <img
            src={user.avatar}
            alt={displayName}
            className="h-7 w-7 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400 text-xs font-bold text-emerald-950">
            {initials || <User className="h-3.5 w-3.5" />}
          </span>
        )}
        <span className="max-w-[130px] truncate">{displayName}</span>
        <ChevronDown
          className={`h-4 w-4 text-emerald-200 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-gray-200 bg-white p-1.5 text-gray-800 shadow-xl"
        >
          <div className="border-b border-gray-100 px-3 py-2.5">
            <p className="truncate text-sm font-bold text-gray-900">{displayName}</p>
            {user?.email && (
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            )}
          </div>

          <a
            href="#/profil"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-emerald-700"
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
            Keluar (Logout)
          </button>
        </div>
      )}
    </div>
  );
}