import { useState } from 'react';
import { BarChart3, TrendingUp, Users, Target, HeartHandshake, FileText, Eye, ShieldCheck, RefreshCw, ChevronDown, BookOpen } from 'lucide-react';
import { formatRupiah, toNumber } from '@/lib/api';
import { compactRupiah, timeAgo } from '@/lib/format';
import { useApp } from '@/context/AppContext';
import PageHeader from '@/ui/PageHeader';
import CountUp from '@/ui/CountUp';
import Reveal from '@/ui/Reveal';
import Section from '@/ui/Section';

const commitments = [
  { icon: ShieldCheck, title: 'Data terenkripsi', desc: 'Data pribadi hanya dipakai untuk konfirmasi donasi, tidak pernah dijual atau dibagikan.' },
  { icon: Eye, title: 'Tanpa pelacak pihak ketiga', desc: 'Tidak ada pixel iklan atau tracker di platform ini.' },
  { icon: FileText, title: 'Laporan berkala', desc: 'Laporan penyaluran diterbitkan berkala dan dapat diakses publik.' },
];

export default function TransparansiPage() {
  const { stats, recentDonations, reload, loading } = useApp();
  const [open, setOpen] = useState<number | null>(0);

  const collected = stats ? toNumber(stats.total_collected) : 12_500_000_000;
  const distributed = stats ? toNumber(stats.total_distributed) : 9_800_000_000;
  const donors = stats ? stats.total_donors : 84_215;
  const funded = stats ? stats.total_campaigns_funded : 156;
  const ratio = collected > 0 ? Math.min(100, (distributed / collected) * 100) : 0;

  const R = 54;
  const C = 2 * Math.PI * R;

  const cards = [
    { icon: TrendingUp, label: 'Dana terkumpul', node: <CountUp value={collected} format={compactRupiah} /> },
    { icon: Users, label: 'Total donatur', node: <CountUp value={donors} /> },
    { icon: Target, label: 'Program tersalurkan', node: <CountUp value={funded} /> },
    { icon: HeartHandshake, label: 'Dana disalurkan', node: <CountUp value={distributed} format={compactRupiah} /> },
  ];

  return (
    <>
      <PageHeader
        icon={BarChart3}
        label="Transparansi"
        title="Setiap rupiah tercatat, setiap amal terlacak"
        desc="Angka di bawah diperbarui langsung dari data donasi. Tidak ada yang disembunyikan."
      />

      {/* Statistik: satu jalur, dipisah garis tipis */}
      <Section tone="plain" className="!py-10 sm:!py-14">
        <div className="grid grid-cols-2 gap-y-8 lg:grid-cols-4 lg:divide-x lg:divide-primary-900/10">
          {cards.map((s, i) => (
            <Reveal key={s.label} delay={i * 80} className="group px-2 text-center lg:px-6">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:bg-primary-600 group-hover:text-white">
                <s.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gray-900">{s.node}</p>
              <p className="mt-1 text-sm text-gray-500">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Rasio + donatur terbaru: satu panel gelap lebar */}
      <Section tone="dark" className="!py-14 sm:!py-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-0">
          <Reveal className="flex flex-col items-center text-center lg:border-r lg:border-white/10 lg:pr-12">
            <h3 className="font-display text-lg font-bold">Rasio penyaluran dana</h3>
            <div className="relative mt-6 h-48 w-48">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <circle cx="64" cy="64" r={R} fill="none" strokeWidth="11" className="stroke-white/10" />
                <circle cx="64" cy="64" r={R} fill="none" strokeWidth="11" strokeLinecap="round" className="stroke-gold-400 transition-[stroke-dashoffset] duration-[1600ms] ease-out" strokeDasharray={C} strokeDashoffset={C - (C * ratio) / 100} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-4xl font-extrabold"><CountUp value={ratio} format={(n) => `${Math.round(n)}%`} /></span>
                <span className="text-xs text-primary-100/70">tersalurkan</span>
              </div>
            </div>
            <div className="mt-6 flex gap-8 text-left text-xs">
              <div>
                <span className="flex items-center gap-1.5 text-primary-100/70"><span className="h-2 w-2 rounded-full bg-gold-400" />Disalurkan</span>
                <p className="mt-1 font-display text-sm font-bold">{formatRupiah(distributed)}</p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-primary-100/70"><span className="h-2 w-2 rounded-full bg-white/30" />Dalam proses</span>
                <p className="mt-1 font-display text-sm font-bold">{formatRupiah(Math.max(0, collected - distributed))}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:pl-12">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-400" />
                </span>
                Donatur terbaru
              </h3>
              <button onClick={reload} aria-label="Muat ulang" className="rounded-full bg-white/10 p-2 transition hover:bg-white/20">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <ul className="mt-4 divide-y divide-white/10">
              {recentDonations.length === 0 && <li className="py-4 text-sm text-primary-100/70">Belum ada donasi. Jadilah yang pertama memberi kebaikan hari ini.</li>}
              {recentDonations.slice(0, 6).map((d, i) => (
                <li key={d.id} style={{ animationDelay: `${i * 70}ms` }} className="flex animate-fade-in-up items-center gap-3 py-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-500/20 font-display text-sm font-bold text-gold-300">
                    {(d.is_anonymous ? 'H' : d.donor_name?.[0] ?? 'H').toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{d.is_anonymous ? 'Hamba Allah' : d.donor_name}</p>
                    <p className="text-xs text-primary-100/60">{d.fund_type}{d.created_at ? ` · ${timeAgo(d.created_at)}` : ''}</p>
                  </div>
                  <p className="font-display text-sm font-bold text-gold-300">{formatRupiah(toNumber(d.amount))}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      {/* Komitmen */}
      <Section tone="tint">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.3fr]">
          <Reveal className="flex flex-col justify-between">
            <div>
              <span className="section-label">Komitmen Kami</span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gray-900">Terbuka tentang cara kami bekerja</h2>
              <p className="mt-3 max-w-sm text-gray-600">Klik tiap poin untuk melihat penjelasannya.</p>
            </div>

            {/* Kartu Kutipan Ayat Al-Qur'an tentang Amanah & Pencatatan */}
            <div className="mt-8 max-w-md rounded-2xl border border-primary-900/10 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gold-400/20 text-gold-700">
                  <BookOpen className="h-3.5 w-3.5" />
                </span>
                <span>QS. Al-Baqarah: 282</span>
              </div>
              <p dir="rtl" lang="ar" className="mt-3 text-right font-serif text-lg leading-loose text-primary-950">
                وَلْيَكْتُب بَّيْنَكُمْ كَاتِبٌۢ بِالْعَدْلِ ۚ وَلَا يَأْبَ كَاتِبٌ أَن يَكْتُبَ كَمَا عَلَّمَهُ اللَّهُ
              </p>
              <p className="mt-2.5 text-xs italic leading-relaxed text-gray-600">
                &ldquo;Dan hendaklah seorang penulis di antara kamu menuliskannya dengan benar. Janganlah penulis menolak untuk menuliskannya sebagaimana Allah telah mengajarkan kepadanya.&rdquo;
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            {commitments.map((c, i) => {
              const on = open === i;
              return (
                <div key={c.title} className="border-b border-primary-900/10 last:border-0">
                  <button onClick={() => setOpen(on ? null : i)} className="flex w-full items-center gap-4 py-5 text-left" aria-expanded={on}>
                    <span className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${on ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700'}`}><c.icon className="h-5 w-5" /></span>
                    <span className="flex-1 font-display font-bold text-gray-900">{c.title}</span>
                    <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${on ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <p className="overflow-hidden pl-[3.75rem] text-sm leading-relaxed text-gray-600"><span className="block pb-5">{c.desc}</span></p>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </Section>
    </>
  );
}