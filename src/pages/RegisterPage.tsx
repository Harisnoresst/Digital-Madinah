import { useState, type FormEvent } from 'react';
import {
  HeartHandshake, User, Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { apiError } from '@/lib/api';

// 1. Gambar/ilustrasi untuk sisi kiri
const ILLUSTRATION_IMAGE = '/images/zakat1.svg';

// 2. Gambar latar belakang di balik form glassmorphism (sisi kanan)
const FORM_BG_IMAGE = '/images/zakat2.jpg';

export default function RegisterPage() {
  const app = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agree, setAgree] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (!agree) {
      setError('Silakan setujui kebijakan privasi terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      await app.register({ name, email, password });
      window.location.hash = '#/program';
    } catch (err) {
      setError(apiError(err, 'Pendaftaran gagal. Silakan coba lagi.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-ivory lg:grid-cols-12">
      {/* KIRI: Latar gradasi + seluruh dekorasi tipis + ilustrasi */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-ivory via-[#f3f7f4] to-[#e2ede7] p-10 lg:col-span-6 lg:flex xl:p-16">
        {/* Dekorasi tipis khusus sisi kiri */}
        <div className="pattern-star pointer-events-none absolute inset-0 opacity-[0.07]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-6 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl" />

        {/* Ornamen geometris Islami tipis di sudut kiri bawah & kanan atas panel kiri */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -bottom-16 -left-16 h-72 w-72 text-primary-800/10"
          fill="none"
        >
          <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
          <circle cx="120" cy="120" r="82" stroke="currentColor" strokeWidth="1" />
          <rect x="62" y="62" width="116" height="116" stroke="currentColor" strokeWidth="1" />
          <rect
            x="62"
            y="62"
            width="116"
            height="116"
            transform="rotate(45 120 120)"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="pointer-events-none absolute right-6 top-8 h-52 w-52 text-gold-600/15"
          fill="none"
        >
          <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="62" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
          <polygon points="100,18 182,100 100,182 18,100" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Tombol Kembali ke Beranda di pojok kiri atas */}
        <a
          href="#/"
          className="absolute left-8 top-7 z-20 inline-flex items-center gap-2 rounded-full border border-primary-900/10 bg-white/85 px-4 py-2 text-xs font-semibold text-gray-600 shadow-sm backdrop-blur-sm transition hover:border-primary-300 hover:bg-white hover:text-primary-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
        </a>

        <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center text-center">
          <img
            src={ILLUSTRATION_IMAGE}
            alt="Ilustrasi Pendaftaran Digital Madinah"
            className="h-auto max-h-[500px] w-full object-contain drop-shadow-sm"
          />
          <h2 className="-mt-6 font-display text-xl font-bold text-gray-800">
            Mulai Langkah Kebaikan Hari Ini
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
            Buat akun donatur dengan aman. Tanpa pelacakan, tanpa iklan, dan setiap donasi tercatat transparan.
          </p>
        </div>
      </div>

      {/* KANAN: Latar gambar bersih + gradasi penyambung halus dari kiri + Form Glassmorphism */}
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-8 lg:col-span-6">
        {/* Gambar latar penuh di belakang kaca */}
        <img
          src={FORM_BG_IMAGE}
          alt="Latar Belakang Daftar"
          className="absolute inset-0 h-full w-full scale-105 object-cover object-center"
        />

        {/* Overlay gelap tipis agar teks di atas kaca kontras */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-950/45 via-black/25 to-emerald-950/60" />

        {/* Gradasi penyambung lembut di tepi kiri gambar agar tidak ada garis potong tajam */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-44 bg-gradient-to-r from-[#e2ede7] via-[#e2ede7]/65 to-transparent lg:block" />

        {/* Tombol Kembali ke Beranda khusus layar kecil (mobile) di atas */}
        <a
          href="#/"
          className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25 lg:hidden"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
        </a>

        {/* Kartu Glassmorphism Transparan */}
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] border border-white/35 bg-white/15 p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.5)] backdrop-blur-2xl sm:p-9">
          {/* Kilau pantulan kaca diagonal */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-white/5 to-transparent" />

          <div className="relative">
            {/* Logo & Judul */}
            <div className="flex flex-col items-center text-center">
              <a href="#/" className="inline-flex items-center gap-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/30 bg-primary-600/90 text-white shadow-lg backdrop-blur-md">
                  <HeartHandshake className="h-6 w-6" />
                </span>
                <span className="font-display text-xl font-extrabold tracking-tight text-white drop-shadow-sm">
                  Digital<span className="text-gold-300">&nbsp;Madinah</span>
                </span>
              </a>

              <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
                Buat Akun Donatur
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-white/80 sm:text-sm">
                Daftar gratis untuk mulai menunaikan zakat, infak, sedekah, dan wakaf.
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-2xl border border-red-300/40 bg-red-500/25 px-4 py-3 text-xs font-medium text-white backdrop-blur-md">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/90">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ahmad Fauzi"
                    required
                    className="w-full rounded-2xl border border-white/30 bg-white/15 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md outline-none transition focus:border-gold-300 focus:bg-white/25 focus:ring-4 focus:ring-white/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-white/90">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    required
                    className="w-full rounded-2xl border border-white/30 bg-white/15 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md outline-none transition focus:border-gold-300 focus:bg-white/25 focus:ring-4 focus:ring-white/15"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/90">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 karakter"
                      required
                      className="w-full rounded-2xl border border-white/30 bg-white/15 py-2.5 pl-10 pr-9 text-sm text-white placeholder-white/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md outline-none transition focus:border-gold-300 focus:bg-white/25 focus:ring-4 focus:ring-white/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Lihat sandi"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 transition hover:text-white"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/90">
                    Ulangi Sandi
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Ulangi sandi"
                      required
                      className="w-full rounded-2xl border border-white/30 bg-white/15 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md outline-none transition focus:border-gold-300 focus:bg-white/25 focus:ring-4 focus:ring-white/15"
                    />
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 pt-1 text-xs leading-relaxed text-white/85">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-white/40 bg-white/20 accent-gold-400"
                />
                <span>
                  Saya menyetujui{' '}
                  <a href="#/privasi" className="font-semibold text-gold-300 underline">
                    Kebijakan Privasi
                  </a>{' '}
                  &amp; perlindungan data terenkripsi.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="group mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 py-3.5 font-display text-sm font-extrabold text-emerald-950 shadow-lg shadow-black/25 transition hover:brightness-105 disabled:opacity-60"
              >
                {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-white/85 sm:text-sm">
              Sudah punya akun?{' '}
              <a
                href="#/login"
                className="font-bold text-gold-300 underline decoration-gold-300/60 underline-offset-4 transition hover:text-white"
              >
                Masuk di sini
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}