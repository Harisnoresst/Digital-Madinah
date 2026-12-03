import { useEffect, useState } from 'react';
import { Menu, X, ShieldCheck, HeartHandshake } from 'lucide-react';

const links = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#program', label: 'Program' },
  { href: '#kalkulator', label: 'Kalkulator Zakat' },
  { href: '#transparansi', label: 'Transparansi' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-0 outline-none transition-all duration-300 ${
        scrolled
          ? 'bg-emerald-950/90 backdrop-blur-md'
          : 'bg-transparent shadow-none'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="#beranda" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-600/30">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            <span className="text-white">Digital</span>
            <span className="text-gold-400">&nbsp;Madinah</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              {l.label}
            </a>
          ))}
          <a href="#program" className="btn-primary ml-3 !px-5 !py-2.5">
            <ShieldCheck className="h-4 w-4" />
            Donasi Sekarang
          </a>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Buka menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="bg-emerald-950/95 px-4 pb-4 pt-2 backdrop-blur-md md:hidden">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-emerald-50 hover:bg-white/10"
            >
              {l.label}
            </a>
          ))}
          <a href="#program" onClick={() => setOpen(false)} className="btn-primary mt-2 w-full">
            Donasi Sekarang
          </a>
        </div>
      )}
    </header>
  );
}