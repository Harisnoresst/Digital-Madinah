import { useEffect, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck, Lock, Eye, MoonStar, ArrowRight, HandHeart, Wallet, CreditCard, FileCheck2, Quote,
  Users, Sparkles, EyeOff, Calculator, LogIn, UserPlus, X,
} from 'lucide-react';
import { toNumber } from '@/lib/api';
import { compactRupiah } from '@/lib/format';
import { useApp } from '@/context/AppContext';
import CountUp from '@/ui/CountUp';
import Reveal from '@/ui/Reveal';
import Section from '@/ui/Section';
import CampaignCard from '@/components/CampaignCard';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=2000&q=80';

const quotes = [
  {
    arabic: 'مَنْ ذَا الَّذِي يُقْرِضُ اللَّهَ قَرْضًا حَسَنًا فَيُضَاعِفَهُ لَهُ وَلَهُ أَجْرٌ كَرِيمٌ',
    text: 'Siapakah yang mau meminjamkan kepada Allah pinjaman yang baik, maka Allah akan melipatgandakan (balasan) pinjaman itu untuknya, dan dia akan memperoleh pahala yang mulia.',
    src: 'QS. Al-Hadid: 11',
  },
  {
    arabic: 'مَثَلُ الَّذِينَ يُنْفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنْبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنْبُلَةٍ مِائَةُ حَبَّةٍ',
    text: 'Perumpamaan orang yang menafkahkan hartanya di jalan Allah seperti sebutir biji yang menumbuhkan tujuh bulir, pada tiap-tiap bulir seratus biji.',
    src: 'QS. Al-Baqarah: 261',
  },
  {
    arabic: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ',
    text: 'Sedekah tidak akan mengurangi harta.',
    src: 'HR. Muslim',
  },
];

const flow = [
  { icon: HandHeart, title: 'Pilih program', desc: 'Telusuri program zakat, infak, sedekah, atau wakaf yang dekat dengan hati Anda.' },
  { icon: Wallet, title: 'Tentukan nominal', desc: 'Pilih nominal cepat atau tulis sendiri. Mulai dari Rp 10.000.' },
  { icon: CreditCard, title: 'Bayar dengan aman', desc: 'Transfer bank, QRIS, atau e-wallet. Boleh tanpa nama.' },
  { icon: FileCheck2, title: 'Pantau laporan', desc: 'Lihat penyaluran dana secara terbuka di halaman Transparansi.' },
];

export default function BerandaPage() {
  const app = useApp();
  const { stats, campaigns, loading, openDonate } = app;

  const [q, setQ] = useState(0);
  const [step, setStep] = useState(0);
  const [quick, setQuick] = useState(100000);
  const [authModal, setAuthModal] = useState({ open: false, action: '' });

  const isLoggedIn = app.isAuthenticated;

  useEffect(() => {
    const t = setInterval(() => setQ((v) => (v + 1) % quotes.length), 6000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!authModal.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuthModal({ open: false, action: '' });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModal.open]);

  const requireAuth = (e: MouseEvent | null, actionLabel: string, onAllowed?: () => void) => {
    if (!isLoggedIn) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      setAuthModal({ open: true, action: actionLabel });
      return;
    }
    if (onAllowed) onAllowed();
  };

  const collected = stats ? toNumber(stats.total_collected) : 12_500_000_000;
  const donors = stats ? stats.total_donors : 84_215;
  const funded = stats ? stats.total_campaigns_funded : 156;
  const featured = campaigns
    .filter((c) => toNumber(c.collected_amount) < toNumber(c.target_amount))
    .slice(0, 3);

  return (
    <>
      {/* HERO — menyatu langsung dengan gambar & gradasi tanpa kotak/border */}
      <section className="relative flex w-full items-center overflow-hidden bg-emerald-950 text-white">
        <img
          src={HERO_IMAGE}
          alt="Digital Madinah ZISWAF"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Gradasi hijau dari kiri (area teks) menyatu lembut ke gambar (kanan) */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-950/85 via-55% to-emerald-900/20" />

        {/* Gradasi atas & bawah agar kontras teks tetap tajam */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-950/50 via-transparent to-emerald-950/90" />

        <div className="pointer-events-none absolute -left-24 top-16 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16 lg:pb-24 lg:pt-36">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-emerald-300 uppercase">
              <MoonStar className="h-3.5 w-3.5 text-gold-300" /> Privasi Utama &middot; Amanah &middot; Transparan
            </span>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.14] tracking-tight sm:text-4xl lg:text-[3.25rem]">
              Salurkan Amal Anda dengan{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-200 to-emerald-300 bg-clip-text text-transparent">
                Tenang &amp; Terlindungi
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              Digital Madinah adalah platform ZISWAF yang menjaga data Anda sebagai amanah. Tanpa pelacakan, tanpa penjualan data, hanya niat baik yang tersimpan.
            </p>

            {/* Pilihan nominal cepat */}
            <div className="mt-7 flex flex-wrap gap-2.5">
              {[25000, 50000, 100000, 250000].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuick(n)}
                  className={`chip transition-all ${quick === n
                      ? 'border-emerald-300 bg-emerald-400 font-bold text-emerald-950 shadow-lg shadow-emerald-950/30'
                      : 'border-white/25 bg-white/10 text-emerald-50 backdrop-blur-sm hover:border-emerald-300/70 hover:bg-white/15'
                    }`}
                >
                  {n / 1000}rb
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={(e) => requireAuth(e, 'berdonasi', () => openDonate({ amount: quick }))}
                className="btn-gold group"
              >
                Donasi Rp {quick.toLocaleString('id-ID')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <a
                href="#/program"
                onClick={(e) => requireAuth(e, 'melihat daftar program')}
                className="btn-ghost-light border-white/25 bg-white/5 hover:bg-white/15"
              >
                Lihat Program
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-emerald-100/85 sm:text-sm">
              <span className="inline-flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-300" /> Data terenkripsi</span>
              <span className="inline-flex items-center gap-1.5"><Eye className="h-3.5 w-3.5 text-emerald-300" /> Tanpa pelacakan</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Laporan terbuka</span>
            </div>
          </div>

          {/* Kanan: Statistik & kutipan terbuka tanpa kotak border */}
          <div className="animate-fade-in-up space-y-6 [animation-delay:150ms] lg:border-l lg:border-white/15 lg:pl-10">
            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                Dana Terkumpul
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
                <CountUp value={collected} format={compactRupiah} />
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-white/15 pt-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold leading-none text-emerald-300">
                    <CountUp value={donors} />
                  </p>
                  <p className="mt-1.5 text-xs text-emerald-100/80">Donatur amanah</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-300">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold leading-none text-gold-300">
                    <CountUp value={funded} />+
                  </p>
                  <p className="mt-1.5 text-xs text-emerald-100/80">Program tersalurkan</p>
                </div>
              </div>
            </div>

            <div className="relative border-t border-white/15 pt-5">
              <Quote className="mb-2 h-4 w-4 text-gold-300/70" />
              <div key={q} className="min-h-[5.5rem] animate-fade-in">
                <p
                  dir="rtl"
                  lang="ar"
                  className="mb-2 text-right font-serif text-base leading-loose text-white sm:text-lg"
                >
                  {quotes[q].arabic}
                </p>
                <p className="text-xs leading-relaxed text-emerald-50/90 sm:text-sm">
                  &ldquo;{quotes[q].text}&rdquo;
                </p>
                <p className="mt-1.5 text-xs font-semibold text-gold-300">{quotes[q].src}</p>
              </div>
              <div className="mt-3 flex gap-1.5">
                {quotes.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setQ(i)}
                    aria-label={`Kutipan ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${i === q ? 'w-5 bg-gold-300' : 'w-1.5 bg-white/30'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ALUR — timeline menyambung */}
      <Section id="alur" tone="plain">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="section-label">Alur Berdonasi</span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Empat langkah, kurang dari dua menit
          </h2>
        </Reveal>

        <div className="relative mt-14">
          <div className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-0.5 bg-primary-100 lg:block" />
          <div
            className="absolute left-[12.5%] top-8 hidden h-0.5 bg-gradient-to-r from-primary-500 to-gold-400 transition-all duration-500 lg:block"
            style={{ width: `${(step / (flow.length - 1)) * 75}%` }}
          />
          <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {flow.map((f, i) => {
              const on = i === step;
              return (
                <Reveal key={f.title} delay={i * 100}>
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    onMouseEnter={() => setStep(i)}
                    className="group flex w-full flex-col items-center text-center"
                  >
                    <span
                      className={`relative flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 ${i <= step
                          ? 'bg-primary-600 text-white shadow-xl shadow-primary-600/30'
                          : 'bg-white text-gray-400 ring-1 ring-gray-200'
                        } ${on ? 'scale-110' : ''}`}
                    >
                      <f.icon className="h-7 w-7" />
                      {on && <span className="absolute inset-0 animate-ping rounded-full bg-primary-400/30" />}
                      <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gold-400 font-display text-xs font-extrabold text-primary-950">
                        {i + 1}
                      </span>
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-gray-900">{f.title}</h3>
                    <p className="mt-2 max-w-[16rem] text-sm leading-relaxed text-gray-600">{f.desc}</p>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Section>

      {/* PROGRAM */}
      <Section tone="tint">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="section-label">Sedang Berjalan</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Program yang butuh uluran Anda
            </h2>
          </div>
          <a
            href="#/program"
            onClick={(e) => requireAuth(e, 'melihat semua program')}
            className="btn-secondary group !py-2.5"
          >
            Semua program <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [0, 1, 2].map((i) => <div key={i} className="skeleton h-80 rounded-3xl" />)
            : featured.map((c) => (
              <div
                key={c.id}
                onClickCapture={(e) => requireAuth(e, 'membuka detail program & berdonasi')}
                className="cursor-pointer"
              >
                <CampaignCard campaign={c} />
              </div>
            ))}
        </div>
        {!loading && featured.length === 0 && (
          <p className="mt-8 text-center text-sm text-gray-500">Belum ada program aktif. Coba lagi nanti.</p>
        )}
      </Section>

      {/* ZAKAT + PRIVASI */}
      <Section tone="plain">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="section-label"><Calculator className="h-3.5 w-3.5" /> Kalkulator Zakat</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Sudah wajib zakat? Hitung dulu, tunaikan langsung.
            </h2>
            <p className="mt-4 max-w-md text-gray-600">
              Hitung zakat penghasilan atau harta, hasilnya bisa ditunaikan dengan satu klik tanpa mengetik ulang nominal.
            </p>
            <a href="#/zakat" className="btn-primary group mt-7">
              Buka kalkulator <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </Reveal>

          <Reveal delay={120} className="space-y-1">
            {[
              { icon: Lock, t: 'Data terenkripsi', d: 'Identitas dan donasi Anda terlindungi.' },
              { icon: EyeOff, t: 'Tanpa pelacakan', d: 'Tidak ada pixel iklan atau profil perilaku.' },
              { icon: FileCheck2, t: 'Laporan terbuka', d: 'Penyaluran dana bisa dipantau publik.' },
            ].map((x) => (
              <a
                key={x.t}
                href="#/privasi"
                onClick={(e) => requireAuth(e, 'melihat detail transparansi & privasi')}
                className="group flex items-center gap-4 border-b border-primary-900/10 py-5 last:border-0"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:bg-primary-600 group-hover:text-white">
                  <x.icon className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  <span className="block font-display font-bold text-gray-900">{x.t}</span>
                  <span className="text-sm text-gray-600">{x.d}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-gray-300 transition-all group-hover:translate-x-1 group-hover:text-primary-600" />
              </a>
            ))}
          </Reveal>
        </div>
      </Section>

      {/* MODAL WAJIB LOGIN / REGISTER */}
      {authModal.open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4"
            onClick={() => setAuthModal({ open: false, action: '' })}
          >
            <div
              className="relative w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 shadow-2xl sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setAuthModal({ open: false, action: '' })}
                aria-label="Tutup"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Lock className="h-6 w-6" />
              </div>

              <h3 className="mt-4 font-display text-2xl font-extrabold text-gray-900">
                Masuk atau Daftar Dulu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Untuk <span className="font-semibold text-emerald-700">{authModal.action || 'melanjutkan'}</span>, silakan masuk ke akun Digital Madinah Anda atau buat akun baru terlebih dahulu.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#/login"
                  onClick={() => setAuthModal({ open: false, action: '' })}
                  className="btn-primary flex-1 justify-center"
                >
                  <LogIn className="h-4 w-4" /> Masuk
                </a>
                <a
                  href="#/register"
                  onClick={() => setAuthModal({ open: false, action: '' })}
                  className="btn-secondary flex-1 justify-center"
                >
                  <UserPlus className="h-4 w-4" /> Daftar
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}