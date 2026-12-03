import { useState } from 'react';
import { FileSpreadsheet, Download } from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import StateBox from '@/ui/StateBox';
import { adminApi } from '@/lib/api';
import { useApi } from '@/hooks/useApi';

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function AdminLaporanPage() {
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const { data, loading, error } = useApi(() => adminApi.report(period), [period]);
  const LEDGER = data?.rows ?? [];

  const exportCsv = () => {
    const header = 'Pos Dana,Saldo Awal,Penerimaan,Penyaluran,Hak Amil,Saldo Akhir\n';
    const rows = LEDGER.map((r) => {
      const closing = r.opening + r.inflow - r.outflow - r.amilShare;
      return `${r.fund},${r.opening},${r.inflow},${r.outflow},${r.amilShare},${closing}`;
    }).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-psak109-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        icon={FileSpreadsheet}
        label="Admin Keuangan"
        title="Laporan Perubahan Dana (PSAK 109)"
        desc="Rekapitulasi saldo awal, penerimaan, penyaluran, hak amil, dan saldo akhir per jenis dana syariah."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-600">Periode:</label>
              <input
                type="month"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="rounded-xl border border-primary-900/10 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <button
              type="button"
              onClick={exportCsv}
              disabled={LEDGER.length === 0}
              className="btn-primary inline-flex items-center gap-2 !rounded-2xl"
            >
              <Download className="h-4 w-4" /> Ekspor CSV
            </button>
          </div>

          <StateBox loading={loading} error={error} />
          <div className="overflow-x-auto rounded-3xl border border-primary-900/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-ivory/70 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Pos Dana</th>
                  <th className="px-5 py-3.5 text-right">Saldo Awal</th>
                  <th className="px-5 py-3.5 text-right">Penerimaan</th>
                  <th className="px-5 py-3.5 text-right">Penyaluran</th>
                  <th className="px-5 py-3.5 text-right">Hak Amil</th>
                  <th className="px-5 py-3.5 text-right">Saldo Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {LEDGER.map((r) => {
                  const closing = r.opening + r.inflow - r.outflow - r.amilShare;
                  return (
                    <tr key={r.fund} className="hover:bg-ivory/40">
                      <td className="px-5 py-4 font-semibold text-gray-900">{r.fund}</td>
                      <td className="px-5 py-4 text-right text-gray-600">{rp(r.opening)}</td>
                      <td className="px-5 py-4 text-right font-semibold text-emerald-700">{rp(r.inflow)}</td>
                      <td className="px-5 py-4 text-right text-amber-700">{rp(r.outflow)}</td>
                      <td className="px-5 py-4 text-right text-gray-600">{rp(r.amilShare)}</td>
                      <td className="px-5 py-4 text-right font-display font-bold text-primary-900">{rp(closing)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Section>
    </>
  );
}