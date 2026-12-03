import { HeartHandshake, Heart } from 'lucide-react';
import type { RoutePath } from '@/lib/router';
import { useApp } from '@/context/AppContext';
import type { UserRole } from '@/lib/auth';
import { getNavItemsByRole } from './navItems';

/** Header kecil + tab bar bawah untuk layar mobile. */
export default function MobileNav({ active, role = 'donatur' }: { active: RoutePath; role?: UserRole }) {
  const { openDonate } = useApp();
  const navItems = getNavItemsByRole(role, active);
  const isStaff = role !== 'donatur';
  const idx = Math.max(0, navItems.findIndex((n) => n.path === active));
  const w = 100 / navItems.length;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between bg-primary-950/85 px-4 backdrop-blur-lg md:hidden">
        <a href="#/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white shadow-md shadow-primary-600/30">
            <HeartHandshake className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-white">
            Digital <span className="text-gold-500">Madinah</span>
          </span>
        </a>
        {!isStaff && (
        <button
          onClick={() => openDonate()}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3.5 py-1.5 font-display text-xs font-bold text-primary-950 shadow-md shadow-gold-500/30 transition active:scale-95"
        >
          <Heart className="h-3.5 w-3.5" /> Donasi
        </button>
        )}
      </header>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-white/10 bg-primary-950/95 p-1.5 shadow-2xl shadow-primary-950/40 backdrop-blur-lg md:hidden"
      >
        <div className="relative flex">
          <span
            aria-hidden
            className="absolute inset-y-0 rounded-xl bg-white/10 transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)]"
            style={{ width: `${w}%`, transform: `translateX(${idx * 100}%)` }}
          />
          {navItems.map((n) => {
            const on = n.path === active;
            return (
              <a
                key={n.path}
                href={`#${n.path}`}
                aria-current={on ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-semibold transition-colors ${
                  on ? 'text-gold-300' : 'text-primary-100/60'
                }`}
              >
                <n.icon className={`h-5 w-5 transition-transform duration-300 ${on ? '-translate-y-0.5 scale-110' : ''}`} />
                {n.short}
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
