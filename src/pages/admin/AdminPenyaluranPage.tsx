import { useState, type FormEvent } from 'react';
import { HandCoins, Plus, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import StateBox from '@/ui/StateBox';
import { adminApi, apiError, ASNAF_LIST, type Asnaf, type FundType } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { useApi } from '@/hooks/useApi';

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const FUND_TYPES: FundType[] = ['Zakat', 'Infak', 'Sedekah', 'Wakaf'];

export default function AdminPenyaluranPage() {
  const { data, setData, loading, error } = useApi(adminApi.disbursements);
  const { data: campaigns } = useApi(adminApi.campaigns);
  const list = data ?? [];
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [form, setForm] = useState({
    recipient: '',
    asnaf: 'Miskin' as Asnaf,
    fund_type: 'Zakat' as FundType,
    campaign_id: '',
    amount: '',
    region: '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.recipient.trim() || !Number(form.amount)) return;
    setSaving(true);
    setActionError(null);
    try {
      const campaign = (campaigns ?? []).find((c) => String(c.id) === form.campaign_id);
      const created = await adminApi.createDisbursement({
        recipient: form.recipient.trim(),
        asnaf: form.asnaf,
        fund_type: form.fund_type,
        campaign_id: campaign?.id,
        program: campaign?.title,
        amount: Number(form.amount),
        region: form.region.trim() || undefined,
      });
      setData((prev) => [created, ...(prev ?? [])]);
      setForm((f) => ({ ...f, recipient: '', amount: '', region: '', campaign_id: '' }));
    } catch (err) {
      setActionError(apiError(err, 'Gagal mencatat penyaluran.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        icon={HandCoins}
        label="Admin Amil"
        title="Penyaluran Dana & Mustahik (8 Asnaf)"
        desc="Catat penyaluran dana ZISWAF ke mustahik terverifikasi agar laporan transparansi publik selalu mutakhir."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <form
            onSubmit={handleSubmit}
            className="grid gap-4 rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
          >
            <input
              type="text"
              required
              placeholder="Penerima / Lembaga"
              value={form.recipient}
              onChange={(e) => setForm((f) => ({ ...f, recipient: e.target.value }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
            />
            <select
              value={form.asnaf}
              onChange={(e) => setForm((f) => ({ ...f, asnaf: e.target.value as Asnaf }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
            >
              {ASNAF_LIST.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <select
              value={form.fund_type}
              onChange={(e) => setForm((f) => ({ ...f, fund_type: e.target.value as FundType }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
              aria-label="Sumber dana"
            >
              {FUND_TYPES.map((t) => (
                <option key={t} value={t}>Dana {t}</option>
              ))}
            </select>
            <input
              type="number"
              required
              min={50000}
              placeholder="Nominal (Rp)"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
            />
            <input
              type="text"
              placeholder="Wilayah penyaluran"
              value={form.region}
              onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
            />
            <select
              value={form.campaign_id}
              onChange={(e) => setForm((f) => ({ ...f, campaign_id: e.target.value }))}
              className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500 sm:col-span-2 lg:col-span-3"
              aria-label="Program terkait"
            >
              <option value="">Program: umum (tidak spesifik)</option>
              {(campaigns ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary inline-flex items-center justify-center gap-1.5 !rounded-2xl disabled:opacity-60 sm:col-span-2 lg:col-span-3"
            >
              <Plus className="h-4 w-4" /> {saving ? 'Menyimpan...' : 'Catat Salur'}
            </button>
          </form>

          <StateBox loading={loading} error={error} />
          {actionError && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</div>
          )}

          <div className="overflow-x-auto rounded-3xl border border-primary-900/10 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-ivory/70 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">No. Berita Acara</th>
                  <th className="px-5 py-3.5">Mustahik / Penerima</th>
                  <th className="px-5 py-3.5">Kategori Asnaf</th>
                  <th className="px-5 py-3.5">Wilayah</th>
                  <th className="px-5 py-3.5 text-right">Dana Tersalur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {list.map((d) => (
                  <tr key={d.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs font-bold text-gray-900">{d.code}</p>
                      <p className="text-xs text-gray-500">{formatDate(d.date)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">{d.recipient}</p>
                      <p className="text-xs text-gray-500">{d.program ?? `Dana ${d.fund_type}`}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {d.asnaf}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-600">{d.region}</td>
                    <td className="px-5 py-4 text-right font-display font-bold text-emerald-700">
                      {rp(d.amount)}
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