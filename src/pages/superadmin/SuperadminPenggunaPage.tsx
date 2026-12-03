import { useState, type FormEvent } from 'react';
import { Users, UserPlus, Lock, Unlock, Search } from 'lucide-react';
import type { UserRole } from '@/lib/auth';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import StateBox from '@/ui/StateBox';
import { useApp } from '@/context/AppContext';
import { apiError, superadminApi, type ManagedUser } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { useApi } from '@/hooks/useApi';

export default function SuperadminPenggunaPage() {
  const { data, setData, loading, error } = useApi(superadminApi.users);
  const users = data ?? [];
  const { user: me } = useApp();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'amil' as UserRole });
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState<{ email: string; password: string } | null>(null);

  const filtered = users.filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const q = query.toLowerCase();
    const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchRole && matchQ;
  });

  const patchUser = (updated: ManagedUser) =>
    setData((prev) => (prev ?? []).map((u) => (u.id === updated.id ? updated : u)));

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.email.trim()) return;
    setSaving(true);
    setActionError(null);
    setTempPassword(null);
    try {
      const res = await superadminApi.createUser({ name: newUser.name.trim(), email: newUser.email.trim(), role: newUser.role });
      setData((prev) => [res.user, ...(prev ?? [])]);
      setTempPassword({ email: res.user.email, password: res.temporaryPassword });
      setNewUser({ name: '', email: '', role: 'amil' });
    } catch (err) {
      setActionError(apiError(err, 'Gagal menambah akun.'));
    } finally {
      setSaving(false);
    }
  };

  const changeRole = async (id: number, role: UserRole) => {
    setActionError(null);
    try {
      patchUser(await superadminApi.updateUser(id, { role }));
    } catch (err) {
      setActionError(apiError(err, 'Gagal mengubah role.'));
    }
  };

  const toggleActive = async (id: number, active: boolean) => {
    setActionError(null);
    try {
      patchUser(await superadminApi.updateUser(id, { is_active: !active }));
    } catch (err) {
      setActionError(apiError(err, 'Gagal mengubah status akun.'));
    }
  };

  return (
    <>
      <PageHeader
        icon={Users}
        label="Superadmin"
        title="Manajemen Pengguna & Hak Akses"
        desc="Tambahkan staf Admin Amil / Keuangan, atur peran pengguna (RBAC), dan nonaktifkan akun yang sudah tidak bertugas."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Tambah Staf / Akun */}
          <form
            onSubmit={handleAdd}
            className="grid gap-3 rounded-3xl border border-primary-900/10 bg-white p-5 shadow-sm sm:grid-cols-4"
          >
            <input
              type="text"
              required
              placeholder="Nama lengkap staf"
              value={newUser.name}
              onChange={(e) => setNewUser((s) => ({ ...s, name: e.target.value }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
            />
            <input
              type="email"
              required
              placeholder="Email akun"
              value={newUser.email}
              onChange={(e) => setNewUser((s) => ({ ...s, email: e.target.value }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser((s) => ({ ...s, role: e.target.value as UserRole }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
            >
              <option value="amil">Admin Amil / Keuangan</option>
              <option value="superadmin">Superadmin</option>
              <option value="donatur">Donatur</option>
            </select>
            <button type="submit" disabled={saving} className="btn-primary inline-flex items-center justify-center gap-2 !rounded-2xl disabled:opacity-60">
              <UserPlus className="h-4 w-4" /> {saving ? 'Menyimpan...' : 'Tambah Akun'}
            </button>
          </form>

          {tempPassword && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Akun <strong>{tempPassword.email}</strong> dibuat. Kata sandi sementara (hanya tampil sekali):{' '}
              <code className="rounded bg-white px-2 py-0.5 font-mono font-bold">{tempPassword.password}</code>
            </div>
          )}
          {actionError && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</div>
          )}
          <StateBox loading={loading} error={error} />

          {/* Filter & Pencarian */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(['all', 'superadmin', 'amil', 'donatur'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    roleFilter === r
                      ? 'bg-primary-700 text-white'
                      : 'border border-primary-900/10 bg-white text-gray-600 hover:bg-primary-50'
                  }`}
                >
                  {r === 'all' ? 'Semua Role' : r === 'amil' ? 'Admin Amil' : r === 'superadmin' ? 'Superadmin' : 'Donatur'}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama atau email..."
                className="w-full rounded-2xl border border-primary-900/10 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary-500"
              />
            </div>
          </div>

          {/* Tabel Pengguna */}
          <div className="overflow-x-auto rounded-3xl border border-primary-900/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-ivory/70 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Pengguna</th>
                  <th className="px-5 py-3.5">Role Akses</th>
                  <th className="px-5 py-3.5">Login Terakhir</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value as UserRole)}
                        disabled={u.id === me?.id}
                        className="rounded-xl border border-gray-200 bg-ivory px-3 py-1.5 text-xs font-semibold text-gray-800 outline-none focus:border-primary-500"
                      >
                        <option value="donatur">Donatur</option>
                        <option value="amil">Admin Amil / Keuangan</option>
                        <option value="superadmin">Superadmin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Belum login'}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {u.isActive ? 'Aktif' : 'Ditangguhkan'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleActive(u.id, u.isActive)}
                        disabled={u.id === me?.id}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          u.isActive
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {u.isActive ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                        {u.isActive ? 'Tangguhkan' : 'Aktifkan'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>
    </>
  );
}