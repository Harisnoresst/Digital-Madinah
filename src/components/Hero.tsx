import { ShieldCheck, Lock, Eye, MoonStar, ArrowRight } from 'lucide-react';
import { toNumber } from '@/lib/api';

interface HeroProps {
  stats: {
    total_collected: string | number;
    total_donors: number;
    total_campaigns_funded: number;
  } | null;
}

export default function Hero({ stats }: HeroProps) {
  return (
    <section id="beranda" className="pattern-star relative overflow-hidden bg-primary-950 pb-20 pt-28 text-white sm:pt-32">
      <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-primary-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-gold-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-200 backdrop-blur">
              <MoonStar className="h-3.5 w-3.5" />
              Privasi Utama &middot; Amanah &middot; Transparan
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
              Salurkan Amal Anda dengan{' '}
              <span className="bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent">
                Tenang &amp; Terlindungi
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-100/90 sm:text-lg">
              Digital Madinah adalah platform ZISWAF yang menjaga data Anda sebagai amanah.
              Tanpa pelacakan, tanpa penjualan data — hanya niat baik yang tersimpan.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#program" className="btn-primary bg-gold-500 !text-primary-950 shadow-gold-500/30 hover:bg-gold-400">
                Mulai Berdonasi
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#transparansi" className="btn-secondary !border-white/20 !bg-white/5 !text-white hover:!bg-white/10">
                Lihat Transparansi
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-primary-100/80">
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4 text-gold-300" /> Data terenkripsi
              </span>
              <span className="inline-flex items-center gap-2">
                <Eye className="h-4 w-4 text-gold-300" /> Tanpa pelacakan pihak ketiga
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-300" /> Laporan terbuka
              </span>
            </div>
          </div>

          <div className="relative animate-fade-in-up lg:justify-self-end">
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-md">
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold-300">
                Dana Terkumpul
              </p>
              <p className="mt-3 font-display text-4xl font-extrabold tracking-tight">
                Rp {stats ? (toNumber(stats.total_collected) / 1_000_000_000).toFixed(1) : '12,5'} M+
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-primary-900/60 p-4">
                  <p className="font-display text-2xl font-bold text-gold-300">
                    {stats ? `${Math.round(stats.total_donors / 1000)}rb+` : '84rb+'}
                  </p>
                  <p className="mt-1 text-xs text-primary-100/80">Donatur amanah</p>
                </div>
                <div className="rounded-2xl bg-primary-900/60 p-4">
                  <p className="font-display text-2xl font-bold text-gold-300">
                    {stats ? stats.total_campaigns_funded : '156'}+
                  </p>
                  <p className="mt-1 text-xs text-primary-100/80">Program tersalurkan</p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-gold-500/20 bg-gold-500/10 p-4">
                <p className="text-xs leading-relaxed text-gold-100">
                  &ldquo;Barangsiapa meminjamkan kepada Allah dengan pinjaman yang baik, maka Allah
                  akan melipatgandakan balasan itu untuknya.&rdquo;
                  <span className="mt-1 block font-semibold text-gold-300">— QS. Al-Hadid: 11</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/5 to-transparent" />
    </section>
  );
}
