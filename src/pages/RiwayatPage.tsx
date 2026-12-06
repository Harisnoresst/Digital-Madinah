import { useEffect, useMemo, useState } from 'react';
import {
  History,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  EyeOff,
  Receipt,
  ArrowUpRight,
  HeartHandshake,
  Calendar,
  X,
  Sparkles,
  FileDown,
  MessageCircle,
} from 'lucide-react';
import { apiError, fetchMyDonations, formatRupiah, type MyDonation } from '@/lib/api';
import { formatDateTime, METHOD_LABEL } from '@/lib/format';
import { useApp } from '@/context/AppContext';
import { printDonationReceipt } from '@/lib/receiptPdf';
import PageHeader from '@/ui/PageHeader';
import CountUp from '@/ui/CountUp';
import Reveal from '@/ui/Reveal';
import Section from '@/ui/Section';

type FundType = 'Zakat' | 'Infak' | 'Sedekah' | 'Wakaf';
type TxStatus = 'Berhasil' | 'Menunggu' | 'Ditolak';

interface DonationRecord {
  id: string;
  program: string;
  fundType: FundType;
  amount: number;
  date: string;
  method: string;
  status: TxStatus;
  anonymous: boolean;
  doa?: string;
  raw: MyDonation;
}

const STATUS_LABEL: Record<MyDonation['status'], TxStatus> = {
  confirmed: 'Berhasil',
  pending: 'Menunggu',
  rejected: 'Ditolak',
};

const AMIL_WA_NUMBER = '628987096566';

function buildAmilConfirmUrl(record: DonationRecord): string {
  const text = `Assalamu'alaikum Amil Digital Madinah, saya ingin mengonfirmasi ulang pembayaran donasi dengan kode *${record.id}* (${record.program}) sebesar *${formatRupiah(record.amount)}* yang berstatus Ditolak. Berikut saya lampirkan bukti transfernya.`;
  return `https://wa.me/${AMIL_WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

function toRecord(d: MyDonation): DonationRecord {
  return {
    id: d.code,
    program: d.program ?? `${d.fund_type} umum`,
    fundType: d.fund_type,
    amount: d.amount,
    date: formatDateTime(d.created_at),
    method: METHOD_LABEL[d.payment_method] ?? d.payment_method,
    status: STATUS_LABEL[d.status],
    anonymous: d.is_anonymous,
    doa: d.message ?? undefined,
    raw: d,
  };
}

const CATEGORIES: ('Semua' | FundType)[] = ['Semua', 'Zakat', 'Infak', 'Sedekah', 'Wakaf'];

export default function RiwayatPage() {
  const { openDonate, user } = useApp();

  const [category, setCategory] = useState<'Semua' | FundType>('Semua');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<DonationRecord | null>(null);

  const [records, setRecords] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchMyDonations()
      .then((rows) => alive && setRecords(rows.map(toRecord)))
      .catch((err) => alive && setLoadError(apiError(err, 'Gagal memuat riwayat donasi.')))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return records.filter((item) => {
      const matchCat = category === 'Semua' || item.fundType === category;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.program.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.fundType.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [records, category, query]);

  const stats = useMemo(() => {
    const success = records.filter((r) => r.status === 'Berhasil');
    const totalAmount = success.reduce((acc, cur) => acc + cur.amount, 0);
    const zakatWakaf = success
      .filter((r) => r.fundType === 'Zakat' || r.fundType === 'Wakaf')
      .reduce((acc, cur) => acc + cur.amount, 0);
    return {
      totalAmount,
      count: success.length,
      zakatWakaf,
    };
  }, [records]);

  const statusBadge = (status: TxStatus) => {
    if (status === 'Berhasil') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 ring-1 ring-primary-600/15">
          <CheckCircle2 className="h-3.5 w-3.5" /> Berhasil
        </span>
      );
    }
    if (status === 'Menunggu') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-500/20">
          <Clock className="h-3.5 w-3.5" /> Menunggu
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-500/20">
        <XCircle className="h-3.5 w-3.5" /> Ditolak
      </span>
    );
  };

  return (
    <>
      <PageHeader
        icon={History}
        label="Riwayat Donasi"
        title="Jejak kebaikan & amanah Anda"
        desc="Pantau seluruh catatan zakat, infak, sedekah, dan wakaf beserta kwitansi digital terenkripsi."
      />

      <Section tone="plain" className="!py-10 sm:!py-12">
        {/* Ringkasan Statistik Donatur */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Reveal className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Total Kebaikan Tersalurkan
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <HeartHandshake className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
              <CountUp value={stats.totalAmount} format={(n) => formatRupiah(n)} />
            </p>
            <p className="mt-1 text-xs text-gray-500">Akumulasi donasi berstatus berhasil</p>
          </Reveal>

          <Reveal delay={80} className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Zakat &amp; Wakaf
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400/20 text-amber-700">
                <Sparkles className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
              <CountUp value={stats.zakatWakaf} format={(n) => formatRupiah(n)} />
            </p>
            <p className="mt-1 text-xs text-gray-500">Tercatat rapi untuk laporan tahunan</p>
          </Reveal>

          <Reveal delay={160} className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Transaksi Selesai
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
              <CountUp value={stats.count} /> <span className="text-base font-bold text-gray-500">Kali</span>
            </p>
            <p className="mt-1 text-xs text-gray-500">Seluruh bukti transaksi terlindungi</p>
          </Reveal>
        </div>

        {/* Kartu Ayat Pengingat ZISWAF */}
        <Reveal delay={200} className="mt-6 rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5 text-center sm:max-w-lg sm:text-left">
              <span className="inline-flex items-center rounded-full bg-primary-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary-700">
                QS. Saba&rsquo; : 39
              </span>
              <p className="text-sm leading-relaxed text-gray-600">
                Katakanlah, sesungguhnya Tuhanku melapangkan rezeki bagi siapa yang Dia kehendaki di antara hamba-Nya dan membatasinya bagi siapa yang Dia kehendaki. Apa pun yang kamu infakkan, niscaya Dia akan menggantinya, dan Dialah sebaik-baik pemberi rezeki.
              </p>
            </div>

            <p
              dir="rtl"
              lang="ar"
              className="text-center font-serif text-xl leading-[2.2] text-primary-900 sm:max-w-md sm:text-right sm:text-2xl"
            >
              قُلْ إِنَّ رَبِّي يَبْسُطُ الرِّزْقَ لِمَن يَشَاءُ مِنْ عِبَادِهِ وَيَقْدِرُ لَهُ ۚ وَمَا أَنفَقْتُم مِّن شَيْءٍ فَهُوَ يُخْلِفُهُ ۖ وَهُوَ خَيْرُ الرَّازِقِينَ
            </p>
          </div>
        </Reveal>

        {/* Filter Kategori & Pencarian */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-primary-900/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`chip ${
                  category === cat
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-primary-900/10 bg-ivory text-gray-600 hover:border-primary-300 hover:text-primary-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari program atau ID..."
              className="w-full rounded-2xl border border-primary-900/10 bg-ivory py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10"
            />
          </div>
        </div>

        {/* Daftar Riwayat Transaksi */}
        <div className="mt-6 space-y-3.5">
          {loading && (
            <div className="rounded-3xl border border-primary-900/10 bg-white p-10 text-center text-sm text-gray-500">
              Memuat riwayat donasi...
            </div>
          )}

          {loadError && (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
              {loadError}
            </div>
          )}

          {!loading && !loadError && filtered.length > 0 ? (
            filtered.map((item, idx) => (
              <Reveal
                key={item.id}
                delay={idx * 45}
                className="group rounded-3xl border border-primary-900/10 bg-white p-5 shadow-sm transition-all hover:border-primary-300 hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-primary-950 px-3 py-0.5 text-[11px] font-bold text-gold-300">
                        {item.fundType}
                      </span>
                      {statusBadge(item.status)}
                      {item.anonymous && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-[11px] font-medium text-gray-600">
                          <EyeOff className="h-3 w-3 text-gray-500" /> Hamba Allah
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-base font-bold text-gray-900 sm:text-lg">
                      {item.program}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-gray-400" /> {item.date}
                      </span>
                      <span>ID: {item.id}</span>
                      <span>Via {item.method}</span>
                    </div>

                    {item.doa && (
                      <p className="pt-1 text-xs italic text-gray-500">
                        &ldquo;{item.doa}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    <p className="font-display text-xl font-extrabold text-primary-700">
                      {formatRupiah(item.amount)}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.status === 'Berhasil' && (
                        <button
                          type="button"
                          onClick={() => printDonationReceipt(item.raw, user?.name)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-primary-600/20 bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700 transition hover:bg-primary-100"
                        >
                          <FileDown className="h-3.5 w-3.5" /> PDF
                        </button>
                      )}

                      {item.status === 'Ditolak' && (
                        <a
                          href={buildAmilConfirmUrl(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> Konfirmasi Amil
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-primary-900/15 bg-ivory px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700"
                      >
                        <Receipt className="h-3.5 w-3.5" /> Bukti
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openDonate({ amount: item.amount, fundType: item.fundType })
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-primary-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-700"
                      >
                        Donasi Lagi <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))
          ) : (
            !loading &&
            !loadError && (
              <div className="rounded-3xl border border-primary-900/10 bg-white p-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
                  <History className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-gray-900">
                  Tidak ada riwayat ditemukan
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                  Coba ubah filter kategori atau kata kunci pencarian, atau mulai tunaikan kebaikan pertama Anda.
                </p>
                <button
                  type="button"
                  onClick={() => openDonate()}
                  className="btn-primary mt-5"
                >
                  Tunaikan Donasi Sekarang
                </button>
              </div>
            )
          )}
        </div>
      </Section>

      {/* Modal Bukti Transaksi / Kwitansi Digital */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="animate-fade-in relative w-full max-w-md overflow-hidden rounded-3xl border border-primary-900/10 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pattern-star bg-primary-950 p-6 text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Bukti Amanah Digital
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full bg-white/10 p-1.5 text-white/80 hover:bg-white/20 hover:text-white"
                  aria-label="Tutup"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-4 text-xs text-primary-100/75">Nominal Donasi</p>
              <p className="mt-0.5 font-display text-3xl font-extrabold text-gold-300">
                {formatRupiah(selected.amount)}
              </p>
            </div>

            <div className="space-y-3 p-6 text-sm">
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-2.5">
                <span className="text-gray-500">ID Transaksi</span>
                <span className="font-mono font-semibold text-gray-900">{selected.id}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-2.5">
                <span className="text-gray-500">Program</span>
                <span className="text-right font-semibold text-gray-900">{selected.program}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-2.5">
                <span className="text-gray-500">Jenis Dana</span>
                <span className="font-semibold text-primary-700">{selected.fundType}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-2.5">
                <span className="text-gray-500">Waktu</span>
                <span className="text-gray-900">{selected.date}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-gray-100 pb-2.5">
                <span className="text-gray-500">Identitas Publik</span>
                <span className="font-medium text-gray-900">
                  {selected.anonymous ? 'Hamba Allah (Anonim)' : 'Nama Terdaftar'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-gray-500">Status</span>
                {statusBadge(selected.status)}
              </div>

              <div className="mt-4 flex gap-2">
                {selected.status === 'Berhasil' && (
                  <button
                    type="button"
                    onClick={() => printDonationReceipt(selected.raw, user?.name)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-primary-600/20 bg-primary-50 px-4 py-3 text-sm font-semibold text-primary-700 transition hover:bg-primary-100"
                  >
                    <FileDown className="h-4 w-4" /> Unduh PDF
                  </button>
                )}

                {selected.status === 'Ditolak' && (
                  <a
                    href={buildAmilConfirmUrl(selected)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
                  >
                    <MessageCircle className="h-4 w-4" /> Konfirmasi Amil
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="btn-primary flex-1 justify-center !rounded-2xl"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}