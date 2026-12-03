import {
  LayoutDashboard,
  Coins,
  Clock,
  HandCoins,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  FolderKanban,
  FileSpreadsheet,
} from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import Reveal from '@/ui/Reveal';
import StateBox from '@/ui/StateBox';
import { adminApi } from '@/lib/api';
import { compactRupiah, timeAgo } from '@/lib/format';
import { METHOD_LABEL } from '@/lib/format';
import { useApi } from '@/hooks/useApi';

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function AdminDashboardPage() {
  const { data, loading, error } = useApi(adminApi.summary);

  const STATS = data
    ? [
        {
          label: 'Total Dana Terhimpun (Bulan Ini)',
          value: rp(data.collectedMonth),
          trend: data.collectedTrend === null ? 'Baru' : `${data.collectedTrend > 0 ? '+' : ''}${data.collectedTrend.toLocaleString('id-ID')}%`,
          up: (data.collectedTrend ?? 0) >= 0,
          icon: Coins,
          tone: 'bg-primary-50 text-primary-700',
        },
        {
          label: 'Menunggu Verifikasi',
          value: `${data.pendingCount} Transaksi`,
          trend: compactRupiah(data.pendingAmount),
          up: true,
          icon: Clock,
          tone: 'bg-amber-50 text-amber-700',
        },
        {
          label: 'Dana Disalurkan (8 Asnaf)',
          value: rp(data.distributed),
          trend: `${data.distributedPct.toLocaleString('id-ID')}% tersalur`,
          up: true,
          icon: HandCoins,
          tone: 'bg-emerald-50 text-emerald-700',
        },
        {
          label: `Rasio Hak Amil (Batas ${data.amilLimit.toLocaleString('id-ID')}%)`,
          value: `${data.amilRatio.toLocaleString('id-ID')}%`,
          trend: data.amilRatio <= data.amilLimit ? 'Aman Syariah' : 'Melebihi batas',
          up: false,
          icon: ShieldCheck,
          tone: data.amilRatio <= data.amilLimit ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700',
        },
      ]
    : [];

  return (
    <>
      <PageHeader
        icon={LayoutDashboard}
        label="Panel Admin Amil & Keuangan"
        title="Ringkasan Operasional ZISWAF"
        desc="Pantau arus penghimpunan dana, antrean verifikasi transfer, dan rasio penyaluran mustahik secara real-time."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <StateBox loading={loading} error={error} />
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <Reveal
                key={s.label}
                delay={i * 50}
                className="rounded-3xl border border-primary-900/10 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${s.tone}`}>
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-ivory px-2.5 py-1 text-xs font-semibold text-gray-700">
                    {s.up ? <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600" /> : <ArrowDownRight className="h-3.5 w-3.5 text-blue-600" />}
                    {s.trend}
                  </span>
                </div>
                <p className="mt-4 font-display text-2xl font-extrabold text-gray-900">{s.value}</p>
                <p className="mt-1 text-xs text-gray-500">{s.label}</p>
              </Reveal>
            ))}
          </div>

          {/* Aksi Cepat */}
          <div className="grid gap-3 sm:grid-cols-3">
            <a
              href="#/admin/verifikasi"
              className="flex items-center gap-3 rounded-2xl border border-primary-900/10 bg-white p-4 transition hover:border-primary-400 hover:shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Receipt className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-gray-900">Verifikasi Transaksi</p>
                <p className="text-xs text-gray-500">{data ? `${data.pendingCount} transaksi menunggu dicek` : 'Memuat...'}</p>
              </div>
            </a>
            <a
              href="#/admin/program"
              className="flex items-center gap-3 rounded-2xl border border-primary-900/10 bg-white p-4 transition hover:border-primary-400 hover:shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                <FolderKanban className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-gray-900">Kelola Program ZISWAF</p>
                <p className="text-xs text-gray-500">{data ? `${data.activeCampaigns} program aktif berjalan` : 'Memuat...'}</p>
              </div>
            </a>
            <a
              href="#/admin/laporan"
              className="flex items-center gap-3 rounded-2xl border border-primary-900/10 bg-white p-4 transition hover:border-primary-400 hover:shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <FileSpreadsheet className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-gray-900">Laporan PSAK 109</p>
                <p className="text-xs text-gray-500">Rekap neraca &amp; unduh CSV</p>
              </div>
            </a>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Komposisi Dana */}
            <Reveal className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
              <h2 className="font-display text-base font-bold text-gray-900">
                Serapan Dana per Pos Syariah
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Perbandingan dana terhimpun dan tersalurkan pada periode berjalan.
              </p>
              <div className="mt-5 space-y-5">
                {(data?.breakdown ?? []).map((f) => {
                  const pct = f.collected > 0 ? Math.min(100, Math.round((f.distributed / f.collected) * 100)) : 0;
                  return (
                    <div key={f.name}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-gray-800">{f.name}</span>
                        <span className="font-bold text-primary-700">{pct}% tersalur</span>
                      </div>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-ivory">
                        <div className="h-full rounded-full bg-primary-600" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="mt-1.5 flex justify-between text-xs text-gray-500">
                        <span>Tersalur: {rp(f.distributed)}</span>
                        <span>Terhimpun: {rp(f.collected)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {/* Antrean Verifikasi */}
            <Reveal delay={80} className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-gray-900">
                  Antrean Verifikasi Terbaru
                </h2>
                <a href="#/admin/verifikasi" className="text-xs font-semibold text-primary-700 hover:underline">
                  Lihat semua
                </a>
              </div>
              <div className="mt-4 divide-y divide-gray-100">
                {(data?.queue ?? []).length === 0 && !loading && (
                  <p className="py-6 text-center text-sm text-gray-500">Tidak ada transaksi menunggu verifikasi.</p>
                )}
                {(data?.queue ?? []).map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {q.donor} <span className="font-normal text-gray-400">· {q.code}</span>
                      </p>
                      <p className="text-xs text-gray-500">
                        {q.type} · {METHOD_LABEL[q.method] ?? q.method} · {timeAgo(q.created_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-sm font-bold text-primary-800">{rp(q.amount)}</p>
                      <a
                        href="#/admin/verifikasi"
                        className="text-xs font-semibold text-amber-700 hover:underline"
                      >
                        Periksa →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </Section>
    </>
  );
}