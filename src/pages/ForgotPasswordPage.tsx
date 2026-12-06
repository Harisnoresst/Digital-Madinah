import { useState, type FormEvent } from 'react';
import {
  Mail, ArrowRight, ArrowLeft, KeyRound, CheckCircle2, ShieldCheck,
} from 'lucide-react';
import { apiError, apiForgotPassword } from '@/lib/api';

// 1. Gambar/ilustrasi untuk sisi kiri (seragam dengan Login & Register)
const ILLUSTRATION_IMAGE = '/images/zakat1.svg';

// 2. Gambar latar belakang di balik form glassmorphism (sisi kanan)
const FORM_BG_IMAGE = '/images/zakat2.jpg';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    setLoading(true);
    try {
      const msg = await apiForgotPassword(trimmed);
      setSuccessMsg(msg);
      setSubmitted(true);
    } catch (err) {
      setError(apiError(err, 'Gagal mengirim tautan pemulihan. Silakan coba lagi.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-ivory lg:grid-cols-12">
      {/* KIRI: Latar gradasi + dekorasi tipis + ilustrasi */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-ivory via-[#f3f7f4] to-[#e2ede7] p-10 lg:col-span-6 lg:flex xl:p-16">
        <div className="pattern-star pointer-events-none absolute inset-0 opacity-[0.07]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-6 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl" />

        {/* Ornamen geometris Islami tipis */}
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

        {/* Tombol Kembali ke Login */}
        <a
          href="#/login"
          className="absolute left-8 top-7 z-20 inline-flex items-center gap-2 rounded-full border border-primary-900/10 bg-white/85 px-4 py-2 text-xs font-semibold text-gray-600 shadow-sm backdrop-blur-sm transition hover:border-primary-300 hover:bg-white hover:text-primary-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Halaman Masuk
        </a>

        <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center text-center">
          <img
            src={ILLUSTRATION_IMAGE}
            alt="Ilustrasi Pemulihan Akun Digital Madinah"
            className="h-auto max-h-[500px] w-full object-contain drop-shadow-sm"
          />
          <h2 className="-mt-6 font-display text-xl font-bold text-gray-800">
            Keamanan &amp; Privasi Akun Terjaga
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-500">
            Kami melindungi akses akun donatur Anda dengan tautan pemulihan terenkripsi yang hanya berlaku sementara.
          </p>
        </div>
      </div>

      {/* KANAN: Latar gambar + Form Glassmorphism */}
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-8 lg:col-span-6">
        <img
          src={FORM_BG_IMAGE}
          alt="Latar Belakang Lupa Kata Sandi"
          className="absolute inset-0 h-full w-full scale-105 object-cover object-center"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-950/45 via-black/25 to-emerald-950/60" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-44 bg-gradient-to-r from-[#e2ede7] via-[#e2ede7]/65 to-transparent lg:block" />

        {/* Tombol Kembali khusus mobile */}
        <a
          href="#/login"
          className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25 lg:hidden"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali Masuk
        </a>

        {/* Kartu Glassmorphism Transparan */}
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] border border-white/35 bg-white/15 p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.5)] backdrop-blur-2xl sm:p-9">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-white/5 to-transparent" />

          <div className="relative">
            {/* Logo */}
            <div className="flex flex-col items-center text-center">
              <a href="#/" className="inline-flex items-center gap-2.5">
                <img
                  src="/images/madinah.png"
                  alt="Logo Digital Madinah"
                  className="h-11 w-11 object-contain brightness-125 drop-shadow-[0_2px_8px_rgba(255,255,255,0.25)]"
                />
                <span className="font-display text-xl font-extrabold tracking-tight text-white drop-shadow-sm">
                  Digital<span className="text-gold-300">&nbsp;Madinah</span>
                </span>
              </a>

              {!submitted ? (
                <>
                  <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-gold-300">
                    <KeyRound className="h-3.5 w-3.5" /> Pemulihan Akses Akun
                  </div>
                  <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
                    Lupa Kata Sandi?
                  </h1>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/80 sm:text-sm">
                    Masukkan email yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi Anda.
                  </p>
                </>
              ) : (
                <>
                  <div className="mt-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-300/40 bg-emerald-500/25 text-gold-300 shadow-lg backdrop-blur-md">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
                    Tautan Terkirim!
                  </h1>
                  <p className="mt-2 text-xs leading-relaxed text-white/85 sm:text-sm">
                    {successMsg || (
                      <>
                        Instruksi pemulihan kata sandi telah dikirim ke{' '}
                        <span className="font-bold text-gold-300">{email}</span>.
                      </>
                    )}{' '}
                    Silakan periksa kotak masuk atau folder spam Anda.
                  </p>
                </>
              )}
            </div>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-300/40 bg-red-500/25 px-4 py-3 text-xs font-medium text-white backdrop-blur-md">
                {error}
              </div>
            )}

            {!submitted ? (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-white/90">
                    Email Terdaftar
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      required
                      className="w-full rounded-2xl border border-white/30 bg-white/15 py-3 pl-10 pr-4 text-sm text-white placeholder-white/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md outline-none transition focus:border-gold-300 focus:bg-white/25 focus:ring-4 focus:ring-white/15"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5 text-[11px] text-emerald-200">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5 text-gold-300" /> Tautan berlaku 30 menit
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 py-3.5 font-display text-sm font-extrabold text-emerald-950 shadow-lg shadow-black/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {loading ? 'Mengirim Tautan...' : 'Kirim Tautan Pemulihan'}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            ) : (
              <div className="mt-6 space-y-3">
                <a
                  href="#/login"
                  className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 py-3.5 font-display text-sm font-extrabold text-emerald-950 shadow-lg shadow-black/25 transition hover:brightness-105"
                >
                  Kembali ke Halaman Masuk
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>

                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white/90 transition hover:bg-white/20"
                >
                  Gunakan alamat email lain
                </button>
              </div>
            )}

            <p className="mt-6 text-center text-xs text-white/85 sm:text-sm">
              Ingat kata sandi Anda?{' '}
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