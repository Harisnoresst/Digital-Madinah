import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Activity,
  AlertTriangle,
  Sliders,
  ShieldAlert,
  FileSpreadsheet,
} from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import Reveal from '@/ui/Reveal';
import StateBox from '@/ui/StateBox';
import { superadminApi } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { useApi } from '@/hooks/useApi';

export default function SuperadminDashboardPage() {
  const { data, loading, error } = useApi(superadminApi.summary);
  const nf = (n: number) => n.toLocaleString('id-ID');

  const SYSTEM_METRICS = data
    ? [
        { label: 'Total Akun Terdaftar', value: nf(data.users.total), sub: `${nf(data.users.donatur)} Donatur · ${nf(data.users.amil)} Amil · ${nf(data.users.superadmin)} Superadmin`, icon: Users, tone: 'bg-primary-50 text-primary-700' },
        { label: 'Transaksi Terverifikasi', value: nf(data.transactions.confirmed), sub: `${nf(data.transactions.pending)} menunggu verifikasi`, icon: ShieldCheck, tone: 'bg-emerald-50 text-emerald-700' },
        { label: 'Permintaan Privasi Terbuka', value: `${nf(data.privacy.open)} Tiket`, sub: `${nf(data.privacy.export)} ekspor data · ${nf(data.privacy.delete)} hapus akun`, icon: AlertTriangle, tone: 'bg-amber-50 text-amber-700' },
        { label: 'Akun Ditangguhkan', value: nf(data.users.suspended), sub: 'Akses login dinonaktifkan', icon: Activity, tone: 'bg-blue-50 text-blue-700' },
      ]
    : [];
  const SECURITY_EVENTS = data?.events ?? [];

  return (
    <>
      <PageHeader
        icon={LayoutDashboard}
        label="Panel Superadmin"
        title="Kontrol Sistem & Tata Kelola"
        desc="Kelola hak akses pengguna, awasi jejak audit keuangan & privasi data donatur, serta atur parameter inti platform."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <StateBox loading={loading} error={error} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SYSTEM_METRICS.map((m, i) => (
              <Reveal
                key={m.label}
                delay={i * 50}
                className="rounded-3xl border border-primary-900/10 bg-white p-5 shadow-sm"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${m.tone}`}>
                  <m.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-2xl font-extrabold text-gray-900">{m.value}</p>
                <p className="mt-0.5 text-xs font-semibold text-gray-700">{m.label}</p>
                <p className="mt-1 text-[11px] text-gray-500">{m.sub}</p>
              </Reveal>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <a
              href="#/superadmin/pengguna"
              className="flex items-center gap-3 rounded-2xl border border-primary-900/10 bg-white p-4 transition hover:border-primary-400"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-gray-900">Manajemen User &amp; Role</p>
                <p className="text-xs text-gray-500">Tambah amil atau ubah hak akses</p>
              </div>
            </a>
            <a
              href="#/superadmin/audit"
              className="flex items-center gap-3 rounded-2xl border border-primary-900/10 bg-white p-4 transition hover:border-primary-400"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-gray-900">Audit Log &amp; Privasi</p>
                <p className="text-xs text-gray-500">Jejak aktivitas sensitif &amp; UU PDP</p>
              </div>
            </a>
            <a
              href="#/superadmin/pengaturan"
              className="flex items-center gap-3 rounded-2xl border border-primary-900/10 bg-white p-4 transition hover:border-primary-400"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Sliders className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-gray-900">Pengaturan Sistem</p>
                <p className="text-xs text-gray-500">Nisab emas, rekening, batas hak amil</p>
              </div>
            </a>
          </div>

          <Reveal className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-gray-900">
                Log Aktivitas Penting Terbaru
              </h2>
              <div className="flex items-center gap-3">
                <a href="#/admin" className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-primary-700">
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Supervisi Keuangan
                </a>
                <a href="#/superadmin/audit" className="text-xs font-semibold text-primary-700 hover:underline">
                  Semua Log →
                </a>
              </div>
            </div>

            <div className="mt-4 divide-y divide-gray-100">
              {SECURITY_EVENTS.length === 0 && !loading && (
                <p className="py-6 text-center text-sm text-gray-500">Belum ada aktivitas tercatat.</p>
              )}
              {SECURITY_EVENTS.map((ev) => (
                <div key={ev.id} className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{ev.detail}</p>
                    <p className="text-xs text-gray-500">{ev.actor}{ev.role !== 'system' ? ` — ${ev.role}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        ev.level === 'warn'
                          ? 'bg-red-50 text-red-700'
                          : ev.level === 'high'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-primary-50 text-primary-700'
                      }`}
                    >
                      {ev.level === 'warn' ? 'Peringatan' : ev.level === 'high' ? 'Konfigurasi' : 'Normal'}
                    </span>
                    <span className="text-xs text-gray-400">{formatDateTime(ev.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}