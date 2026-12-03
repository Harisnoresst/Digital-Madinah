import React, { useState } from "react";

// Ganti path ini dengan gambar lokal Anda (misal: "/images/bg-masjid.jpg") atau URL gambar
const BACKGROUND_IMAGE_URL = "/images/admin-bg.jpg";

type AdminRole = "superadmin" | "amil";

interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: AdminRole | string;
  };
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Sesuaikan endpoint API login backend Anda
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data: LoginResponse & { message?: string } = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Email atau password tidak valid.");
      }

      // Validasi agar hanya Amil dan Superadmin yang bisa masuk lewat gerbang ini
      const role = data.user?.role?.toLowerCase();
      if (role !== "superadmin" && role !== "amil") {
        throw new Error("Akses ditolak. Akun ini bukan Amil atau Superadmin.");
      }

      // Simpan token sesuai mekanisme auth Anda (cookie / localStorage / context)
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_role", role);

      // Arahkan ke dashboard sesuai role
      if (role === "superadmin") {
        window.location.href = "/admin/superadmin/dashboard";
      } else {
        window.location.href = "/admin/amil/dashboard";
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat login."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center bg-slate-950 bg-cover bg-center bg-no-repeat p-4"
      style={{ backgroundImage: `url('${BACKGROUND_IMAGE_URL}')` }}
    >
      {/* Overlay gelap tipis agar card glassmorphism tetap kontras di atas gambar apa pun */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/75 via-slate-900/55 to-emerald-950/70" />

      {/* Card Glassmorphism */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/20 bg-white/10 p-8 text-white shadow-[0_8px_32px_0_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-inner">
            <svg
              className="h-7 w-7 text-emerald-300"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3l7.5 3v5.25c0 4.86-3.19 9.21-7.5 10.5-4.31-1.29-7.5-5.64-7.5-10.5V6L12 3z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.5 12.25l1.75 1.75 3.5-3.75"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Portal Internal
          </h1>
          <p className="mt-1.5 text-sm text-white/75">
            Masuk sebagai <span className="font-medium text-emerald-300">Amil</span> atau{" "}
            <span className="font-medium text-emerald-300">Superadmin</span>
          </p>
        </div>

        {/* Alert Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-400/40 bg-red-500/20 px-4 py-3 text-sm text-red-100 backdrop-blur-md">
            {error}
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/80"
            >
              Email / Username
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@lembaga.org"
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/45 outline-none transition focus:border-emerald-400/80 focus:bg-white/15 focus:ring-2 focus:ring-emerald-400/30"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/80"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 pr-11 text-sm text-white placeholder-white/45 outline-none transition focus:border-emerald-400/80 focus:bg-white/15 focus:ring-2 focus:ring-emerald-400/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 transition hover:text-white"
              >
                {showPassword ? (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58a2 2 0 102.83 2.83M9.88 5.09A9.77 9.77 0 0112 4.88c5 0 9.27 3.11 10.5 7.5a10.6 10.6 0 01-2.16 3.74M6.61 6.61A10.6 10.6 0 001.5 12.38c1.23 4.39 5.5 7.5 10.5 7.5 1.85 0 3.6-.44 5.12-1.22" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 12s3.75-7.5 10.5-7.5S22.5 12 22.5 12s-3.75 7.5-10.5 7.5S1.5 12 1.5 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/90 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300/60 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Memverifikasi...
              </>
            ) : (
              "Masuk ke Dashboard"
            )}
          </button>
        </form>

        {/* Footer tipis */}
        <p className="mt-7 text-center text-xs text-white/50">
          Area terbatas. Sistem otomatis menyesuaikan hak akses akun Anda.
        </p>
      </div>
    </div>
  );
}