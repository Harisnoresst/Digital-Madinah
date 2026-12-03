import { useMemo, useState } from 'react';
import { HandHeart, Search, RefreshCw, SearchX, AlertTriangle, Heart } from 'lucide-react';
import { toNumber } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import Reveal from '@/ui/Reveal';
import CampaignCard from '@/components/CampaignCard';

const categories = ['Semua', 'Zakat', 'Infak', 'Sedekah', 'Wakaf'] as const;
type Sort = 'terbaru' | 'progres' | 'populer';

export default function ProgramPage() {
  const { campaigns, loading, error, reload, openDonate } = useApp();
  const [cat, setCat] = useState<(typeof categories)[number]>('Semua');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('terbaru');

  const counts = useMemo(() => {
    const m: Record<string, number> = { Semua: campaigns.length };
    campaigns.forEach((c) => (m[c.category] = (m[c.category] ?? 0) + 1));
    return m;
  }, [campaigns]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pct = (c: (typeof campaigns)[number]) => toNumber(c.collected_amount) / (toNumber(c.target_amount) || 1);
    return campaigns
      .filter((c) => (cat === 'Semua' || c.category === cat) && (!q || `${c.title} ${c.description}`.toLowerCase().includes(q)))
      .sort((a, b) => (sort === 'progres' ? pct(b) - pct(a) : sort === 'populer' ? b.donor_count - a.donor_count : 0));
  }, [campaigns, cat, query, sort]);

  return (
    <>
      <PageHeader
        icon={HandHeart}
        label="Program Donasi"
        title="Pilih saluran kebaikan Anda"
        desc="Setiap rupiah tercatat dan dilaporkan secara terbuka. Temukan program yang paling dekat dengan hati Anda."
      />

      {/* Toolbar */}
      <div className="sticky top-14 z-20 border-b border-primary-900/5 bg-ivory/90 backdrop-blur-md md:top-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:pb-0">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`chip flex shrink-0 items-center gap-1.5 !px-4 !py-2 ${
                cat === c
                  ? 'border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/25'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-primary-300 hover:text-primary-700'
              }`}
            >
              {c}
              <span className={`rounded-full px-1.5 text-[10px] ${cat === c ? 'bg-white/20' : 'bg-gray-100'}`}>{counts[c] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 lg:w-64 lg:flex-none">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              className="input-field !rounded-full !py-2.5 !pl-10"
              placeholder="Cari program..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="input-field !w-auto !rounded-full !py-2.5 pr-8"
            aria-label="Urutkan"
          >
            <option value="terbaru">Terbaru</option>
            <option value="progres">Progres tertinggi</option>
            <option value="populer">Paling banyak donatur</option>
          </select>
        </div>
      </div>
      </div>

      <Section tone="plain" className="!pt-8 sm:!pt-10">
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> {error}</span>
          <button onClick={reload} className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold hover:bg-amber-200">
            <RefreshCw className="h-3.5 w-3.5" /> Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-80 rounded-3xl" />)}
        </div>
      ) : list.length === 0 ? (
        <div className="animate-scale-in rounded-3xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <SearchX className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 font-display font-bold text-gray-800">Program tidak ditemukan</p>
          <p className="mt-1 text-sm text-gray-500">Coba kata kunci lain atau ganti kategori.</p>
          <button onClick={() => { setQuery(''); setCat('Semua'); }} className="btn-secondary mt-5 !py-2">Reset filter</button>
        </div>
      ) : (
        <div key={`${cat}-${sort}`} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c, i) => <CampaignCard key={c.id} campaign={c} index={i} />)}
        </div>
      )}
      </Section>

      <Section tone="dark" className="!py-12">
        <Reveal className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="font-display text-2xl font-extrabold">Belum menemukan yang cocok?</h3>
            <p className="mt-1 text-sm text-primary-100/80">Berdonasi umum, kami salurkan ke program yang paling membutuhkan.</p>
          </div>
          <button onClick={() => openDonate()} className="btn-gold group shrink-0">
            <Heart className="h-4 w-4" /> Donasi Umum
          </button>
        </Reveal>
      </Section>
    </>
  );
}
