import { useMemo, useState, type FormEvent } from 'react';
import {
  Lock, Eye, EyeOff, ArrowRight, ArrowLeft, KeyRound, CheckCircle2, ShieldCheck,
} from 'lucide-react';
import { apiError, apiResetPassword } from '@/lib/api';

const ILLUSTRATION_IMAGE = '/images/zakat1.svg';
const FORM_BG_IMAGE = '/images/zakat2.jpg';

export default function ResetPasswordPage() {
  const { token, email } = useMemo(() => {
    const hashQuery = window.location.hash.split('?')[1] ?? '';
    const searchQuery = window.location.search.replace(/^\?/, '');
    const params = new URLSearchParams(hashQuery || searchQuery);
    return {
      token: params.get('token') ?? '',
      email: params.get('email') ?? '',
    };
  }, []);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token || !email) {
      setError('Tautan pemulihan tidak lengkap atau tidak valid.');
      return;
    }
    if (password.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const msg = await apiResetPassword({
        email,
        token,
        password,
        password_confirmation: confirm,
      });
      setSuccessMsg(msg);
      setDone(true);
    } catch (err) {
      setError(apiError(err, 'Gagal memperbarui kata sandi. Silakan ajukan ulang.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-ivory lg:grid-cols-12">
      {/* KIRI */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-ivory via-[#f3f7f4] to-[#e2ede7] p-10 lg:col-span-6 lg:flex xl:p-16">
        <div className="pattern-star pointer-events-none absolute inset-0 opacity-[0.07]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-6 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl" />

        <a
          href="#/login"
          className="absolute left-8 top-7 z-20 inline-flex items-center gap-2 rounded-full border border-primary-900/10 bg-white/85 px-4 py-2 text-xs font-semibold text-gray-600 shadow-sm backdrop-blur-sm transition hover:border-primary-300 hover:bg-white hover:text-primary-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Halaman Masuk
        </a>

        <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center text-center">
          <img
            src={ILLUSTRATION_IMAGE}
            alt="Ilustrasi Atur Ulang Kata Sandi"
            className="h-auto max-h-[500px] w-full object-contain drop-shadow-sm"
          />
          <h2 className="-mt-6 font-display text-xl font-bold text-gray-800">
            Atur Ulang Kata Sandi Baru
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-500">
            Gunakan kombinasi kata sandi yang kuat dan mudah Anda ingat untuk menjaga keamanan akun donatur.
          </p>
        </div>
      </div>

      {/* KANAN */}
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-8 lg:col-span-6">
        <img
          src={FORM_BG_IMAGE}
          alt="Latar Belakang Reset Kata Sandi"
          className="absolute inset-0 h-full w-full scale-105 object-cover object-center"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-950/45 via-black/25 to-emerald-950/60" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-44 bg-gradient-to-r from-[#e2ede7] via-[#e2ede7]/65 to-transparent lg:block" />

        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] border border-white/35 bg-white/15 p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.5)] backdrop-blur-2xl sm:p-9">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-white/5 to-transparent" />

          <div className="relative">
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

              {!done ? (
                <>
                  <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-gold-300">
                    <KeyRound className="h-3.5 w-3.5" /> Kata Sandi Baru
                  </div>
                  <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
                    Buat Kata Sandi Baru
                  </h1>
                  {email && (
                    <p className="mt-1.5 text-xs text-white/85">
                      Untuk akun <span className="font-bold text-gold-300">{email}</span>
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="mt-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-300/40 bg-emerald-500/25 text-gold-300 shadow-lg backdrop-blur-md">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
                    Kata Sandi Diperbarui!
                  </h1>
                  <p className="mt-2 text-xs leading-relaxed text-white/85 sm:text-sm">
                    {successMsg}
                  </p>
                </>
              )}
            </div>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-300/40 bg-red-500/25 px-4 py-3 text-xs font-medium text-white backdrop-blur-md">
                {error}
              </div>
            )}

            {!done ? (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-white/90">
                    Kata Sandi Baru (min. 6 karakter)
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full rounded-2xl border border-white/30 bg-white/15 py-3 pl-10 pr-11 text-sm text-white placeholder-white/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md outline-none transition focus:border-gold-300 focus:bg-white/25 focus:ring-4 focus:ring-white/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                    >
                      {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-white/90">
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Ulangi kata sandi baru"
                      required
                      className="w-full rounded-2xl border border-white/30 bg-white/15 py-3 pl-10 pr-4 text-sm text-white placeholder-white/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] backdrop-blur-md outline-none transition focus:border-gold-300 focus:bg-white/25 focus:ring-4 focus:ring-white/15"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5 text-[11px] text-emerald-200">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5 text-gold-300" /> Sesi lama otomatis dicabut
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 py-3.5 font-display text-sm font-extrabold text-emerald-950 shadow-lg shadow-black/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            ) : (
              <div className="mt-6">
                <a
                  href="#/login"
                  className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 py-3.5 font-display text-sm font-extrabold text-emerald-950 shadow-lg shadow-black/25 transition hover:brightness-105"
                >
                  Masuk Sekarang
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}