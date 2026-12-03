import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  User, Mail, Phone, MapPin, ShieldCheck, Camera, Save,
  KeyRound, CheckCircle2, AlertCircle, Eye, EyeOff, LogOut, Settings,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { apiError, apiRequestPrivacy } from '@/lib/api';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import Reveal from '@/ui/Reveal';

interface ProfileForm {
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  address: string;
  avatar: string;
  anonymousDefault: boolean;
}

function getInitialUser(ctxUser: Record<string, unknown> | null): ProfileForm {
  let saved: Record<string, unknown> = {};
  try {
    const raw = localStorage.getItem('user');
    if (raw) saved = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    saved = {};
  }
  const src = { ...saved, ...(ctxUser || {}) };
  return {
    name: String(src.name || ''),
    email: String(src.email || ''),
    whatsapp: String(src.whatsapp || src.phone || ''),
    city: String(src.city || ''),
    address: String(src.address || ''),
    avatar: String(src.avatar || ''),
    anonymousDefault: Boolean(src.anonymousDefault),
  };
}

export default function ProfilPage() {
  const app = useApp();
  const ctxUser = (app.user as unknown as Record<string, unknown> | null) || null;

  const [tab, setTab] = useState<'profil' | 'keamanan'>('profil');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ProfileForm>(() => getInitialUser(ctxUser));
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    if (!ctxUser) return;
    setForm(getInitialUser(ctxUser));
  }, [ctxUser]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setNotice({ type: 'error', text: 'Ukuran foto maksimal 2 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, avatar: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!form.name.trim() || !form.email.trim()) {
      setNotice({ type: 'error', text: 'Nama lengkap dan email wajib diisi.' });
      return;
    }

    setSaving(true);
    try {
      await app.updateProfile(form);
      setNotice({ type: 'success', text: 'Informasi akun berhasil diperbarui.' });
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Gagal menyimpan perubahan. Silakan coba lagi.') });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (pwd.next.length < 6) {
      setNotice({ type: 'error', text: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }
    if (pwd.next !== pwd.confirm) {
      setNotice({ type: 'error', text: 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    setSaving(true);
    try {
      await app.updatePassword({ currentPassword: pwd.current, newPassword: pwd.next });
      setPwd({ current: '', next: '', confirm: '' });
      setNotice({ type: 'success', text: 'Kata sandi berhasil diperbarui.' });
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Kata sandi saat ini tidak sesuai.') });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    void app.logout();
  };

  const handlePrivacy = async (type: 'export' | 'delete') => {
    if (type === 'delete' && !window.confirm('Ajukan penghapusan akun? Data pribadi Anda akan dianonimkan setelah diproses admin.')) return;
    setNotice(null);
    try {
      const msg = await apiRequestPrivacy(type);
      setNotice({ type: 'success', text: msg });
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Gagal mengajukan permintaan.') });
    }
  };

  const initials = (form.name || 'DM')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <PageHeader
        icon={Settings}
        label="Pengaturan Akun"
        title="Profil & Privasi Anda"
        desc="Kelola nama lengkap, Gmail, nomor WhatsApp, alamat, serta keamanan akun Digital Madinah Anda."
      />

      <Section tone="plain" className="!py-10 sm:!py-12">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[270px_1fr]">
          {/* Kartu Profil Kiri */}
          <Reveal className="h-fit rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                {form.avatar ? (
                  <img
                    src={form.avatar}
                    alt={form.name || 'Avatar'}
                    className="h-24 w-24 rounded-full object-cover ring-4 ring-primary-50"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-600 font-display text-2xl font-extrabold text-white ring-4 ring-primary-50">
                    {initials}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  aria-label="Ubah foto profil"
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary-600 text-white shadow transition hover:bg-primary-700"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              <h2 className="mt-4 font-display text-lg font-bold text-gray-900">
                {form.name || 'Donatur Digital Madinah'}
              </h2>
              <p className="text-xs text-gray-500">{form.email || 'Belum ada email'}</p>
            </div>

            <nav className="mt-6 space-y-1 border-t border-gray-100 pt-5">
              <button
                type="button"
                onClick={() => { setTab('profil'); setNotice(null); }}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  tab === 'profil'
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-ivory'
                }`}
              >
                <User className="h-4 w-4" /> Informasi Pribadi
              </button>
              <button
                type="button"
                onClick={() => { setTab('keamanan'); setNotice(null); }}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  tab === 'keamanan'
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-ivory'
                }`}
              >
                <KeyRound className="h-4 w-4" /> Kata Sandi &amp; Keamanan
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </nav>
          </Reveal>

          {/* Form Edit Kanan */}
          <Reveal delay={80} className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm sm:p-8">
            {notice && (
              <div
                className={`mb-6 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium ${
                  notice.type === 'success'
                    ? 'bg-primary-50 text-primary-800'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {notice.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                {notice.text}
              </div>
            )}

            {tab === 'profil' ? (
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <h3 className="font-display text-lg font-bold text-gray-900">
                  Edit Informasi Profil
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Ahmad Fauzi"
                        required
                        className="w-full rounded-2xl border border-primary-900/10 bg-ivory py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Email / Gmail
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="nama@gmail.com"
                        required
                        className="w-full rounded-2xl border border-primary-900/10 bg-ivory py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Nomor WhatsApp
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="tel"
                        name="whatsapp"
                        value={form.whatsapp}
                        onChange={handleChange}
                        placeholder="0812xxxxxxxx"
                        className="w-full rounded-2xl border border-primary-900/10 bg-ivory py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Kota / Domisili
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Contoh: Bandung"
                        className="w-full rounded-2xl border border-primary-900/10 bg-ivory py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Alamat Lengkap (Opsional)
                  </label>
                  <textarea
                    name="address"
                    rows={3}
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Alamat lengkap untuk pengiriman bukti zakat atau sertifikat wakaf"
                    className="w-full rounded-2xl border border-primary-900/10 bg-ivory px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-primary-200/70 bg-primary-50/50 p-4">
                  <input
                    type="checkbox"
                    name="anonymousDefault"
                    checked={form.anonymousDefault}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 rounded border-gray-300 accent-primary-600"
                  />
                  <div>
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                      <ShieldCheck className="h-4 w-4 text-primary-600" /> Sembunyikan nama secara default (Hamba Allah)
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-600">
                      Nama Anda tidak akan ditampilkan pada daftar donatur publik setiap kali berdonasi.
                    </span>
                  </div>
                </label>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary inline-flex items-center gap-2 !rounded-2xl disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-8">
              <form onSubmit={handleChangePassword} className="space-y-5">
                <h3 className="font-display text-lg font-bold text-gray-900">
                  Ubah Kata Sandi
                </h3>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Kata Sandi Saat Ini
                  </label>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={pwd.current}
                    onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))}
                    required
                    className="w-full rounded-2xl border border-primary-900/10 bg-ivory px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Kata Sandi Baru
                    </label>
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={pwd.next}
                      onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))}
                      required
                      minLength={6}
                      placeholder="Minimal 6 karakter"
                      className="w-full rounded-2xl border border-primary-900/10 bg-ivory px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Konfirmasi Kata Sandi Baru
                    </label>
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={pwd.confirm}
                      onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))}
                      required
                      className="w-full rounded-2xl border border-primary-900/10 bg-ivory px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-primary-700"
                >
                  {showPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showPwd ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                </button>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary inline-flex items-center gap-2 !rounded-2xl disabled:opacity-60"
                  >
                    <KeyRound className="h-4 w-4" />
                    {saving ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
                  </button>
                </div>
              </form>

              <div className="space-y-3 border-t border-gray-100 pt-6">
                <h3 className="font-display text-lg font-bold text-gray-900">Hak Data Pribadi (UU PDP)</h3>
                <p className="text-xs leading-relaxed text-gray-500">
                  Anda dapat meminta salinan data pribadi atau penghapusan akun. Permintaan diproses oleh tim admin.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handlePrivacy('export')}
                    className="rounded-xl border border-primary-900/15 bg-ivory px-4 py-2 text-xs font-semibold text-gray-700 transition hover:border-primary-400 hover:text-primary-700"
                  >
                    Minta Ekspor Data
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrivacy('delete')}
                    className="rounded-xl bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    Ajukan Hapus Akun
                  </button>
                </div>
              </div>
              </div>
            )}
          </Reveal>
        </div>
      </Section>
    </>
  );
}