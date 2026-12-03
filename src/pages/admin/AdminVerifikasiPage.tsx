import { useState } from 'react';
import { Receipt, Search, CheckCircle2, XCircle, Eye, Clock } from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import StateBox from '@/ui/StateBox';
import { adminApi, apiError, type AdminDonation, type DonationStatus } from '@/lib/api';
import { formatDateTime, METHOD_LABEL } from '@/lib/format';
import { useApi } from '@/hooks/useApi';

type TxStatus = DonationStatus;
type DonationTx = AdminDonation;

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function AdminVerifikasiPage() {
  const { data, setData, loading, error } = useApi(adminApi.donations);
  const items = data ?? [];
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<'all' | TxStatus>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<DonationTx | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filtered = items.filter((tx) => {
    const matchStatus = filter === 'all' || tx.status === filter;
    const q = query.toLowerCase();
    const matchQuery =
      !q ||
      tx.code.toLowerCase().includes(q) ||
      tx.donor_name.toLowerCase().includes(q) ||
      (tx.program ?? tx.fund_type).toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const updateStatus = async (id: number, status: 'confirmed' | 'rejected', note?: string) => {
    setBusy(true);
    setActionError(null);
    try {
      const updated = status === 'confirmed' ? await adminApi.verify(id, note) : await adminApi.reject(id, note);
      setData((prev) => (prev ?? []).map((t) => (t.id === id ? updated : t)));
      setSelected(null);
      setRejectReason('');
    } catch (err) {
      setActionError(apiError(err, 'Gagal memproses transaksi.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        icon={Receipt}
        label="Admin Keuangan"
        title="Verifikasi Transaksi & Mutasi"
        desc="Cocokkan bukti transfer donatur dengan mutasi bank sebelum menerbitkan kwitansi zakat dan memperbarui saldo program."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-5">
          {/* Filter & Search */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(['all', 'pending', 'confirmed', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilter(st)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    filter === st
                      ? 'bg-primary-700 text-white'
                      : 'border border-primary-900/10 bg-white text-gray-600 hover:bg-primary-50'
                  }`}
                >
                  {st === 'all' ? 'Semua' : st === 'pending' ? 'Menunggu' : st === 'confirmed' ? 'Terverifikasi' : 'Ditolak'}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari ID, donatur, atau program..."
                className="w-full rounded-2xl border border-primary-900/10 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <StateBox loading={loading} error={error} />
          {actionError && !selected && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</div>
          )}
          {/* Tabel */}
          <div className="overflow-x-auto rounded-3xl border border-primary-900/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-ivory/70 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Transaksi</th>
                  <th className="px-5 py-3.5">Donatur</th>
                  <th className="px-5 py-3.5">Program / Akad</th>
                  <th className="px-5 py-3.5">Nominal</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs font-bold text-gray-900">{tx.code}</p>
                      <p className="text-xs text-gray-500">{formatDateTime(tx.created_at)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">{tx.donor_name}</p>
                      {tx.is_anonymous && (
                        <span className="text-[11px] font-medium text-primary-700">
                          Tampil publik: Hamba Allah
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-md bg-primary-50 px-2 py-0.5 text-[11px] font-bold text-primary-700">
                        {tx.fund_type}
                      </span>
                      <p className="mt-1 text-xs text-gray-700">{tx.program ?? `${tx.fund_type} umum`}</p>
                      <p className="text-[11px] text-gray-400">{METHOD_LABEL[tx.payment_method] ?? tx.payment_method}</p>
                    </td>
                    <td className="px-5 py-4 font-display font-bold text-gray-900">
                      {rp(tx.amount)}
                    </td>
                    <td className="px-5 py-4">
                      {tx.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                          <Clock className="h-3.5 w-3.5" /> Menunggu
                        </span>
                      )}
                      {tx.status === 'confirmed' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Terverifikasi
                        </span>
                      )}
                      {tx.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                          <XCircle className="h-3.5 w-3.5" /> Ditolak
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => { setSelected(tx); setRejectReason(tx.note || ''); setActionError(null); }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-primary-900/10 bg-ivory px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-700"
                      >
                        <Eye className="h-3.5 w-3.5" /> Detail
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-500">
                      Tidak ada transaksi yang cocok dengan filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Section>

      {/* Modal Detail & Verifikasi */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-gray-900">
              Verifikasi {selected.code}
            </h3>
            <p className="mt-1 text-xs text-gray-500">{formatDateTime(selected.created_at)} · {METHOD_LABEL[selected.payment_method] ?? selected.payment_method}</p>

            <div className="mt-4 space-y-2 rounded-2xl bg-ivory p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Donatur</span>
                <span className="font-semibold text-gray-900">{selected.donor_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Program</span>
                <span className="font-semibold text-gray-900">{selected.program ?? `${selected.fund_type} umum`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Nominal</span>
                <span className="font-display font-extrabold text-primary-700">{rp(selected.amount)}</span>
              </div>
              {selected.donor_contact && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Kontak</span>
                  <span className="font-semibold text-gray-900">{selected.donor_contact}</span>
                </div>
              )}
              {selected.note && selected.status !== 'pending' && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Catatan</span>
                  <span className="text-right text-gray-900">{selected.note}</span>
                </div>
              )}
            </div>
            {actionError && (
              <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{actionError}</p>
            )}

            {selected.status === 'pending' && (
              <div className="mt-4">
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Catatan / Alasan Penolakan (opsional jika disetujui)
                </label>
                <input
                  type="text"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Contoh: Mutasi belum masuk rekening"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary-500"
                />
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Tutup
              </button>
              {selected.status === 'pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => updateStatus(selected.id, 'rejected', rejectReason || 'Bukti transfer tidak valid')}
                    disabled={busy}
                    className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(selected.id, 'confirmed', rejectReason || undefined)}
                    disabled={busy}
                    className="rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700"
                  >
                    Setujui &amp; Terbitkan Kwitansi
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}