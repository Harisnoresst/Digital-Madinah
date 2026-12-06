import { useState } from 'react';
import { ShieldCheck, Lock, EyeOff, Trash2, ServerCog, Check, X, ArrowRight, BookOpen } from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Reveal from '@/ui/Reveal';
import Section from '@/ui/Section';
import { useApp } from '@/context/AppContext';

const items = [
  { icon: Lock, title: 'Enkripsi data', desc: 'Data donasi dan identitas Anda dienkripsi saat tersimpan maupun saat dikirim.' },
  { icon: EyeOff, title: 'Tanpa pelacakan', desc: 'Tidak ada cookie iklan, pixel pihak ketiga, atau profil perilaku dari kunjungan Anda.' },
  { icon: Trash2, title: 'Hak untuk dilupakan', desc: 'Anda dapat meminta penghapusan data pribadi kapan saja, sesuai prinsip amanah.' },
  { icon: ServerCog, title: 'Minimalisasi data', desc: 'Kami hanya meminta data yang benar-benar diperlukan. Donasi pun bisa tanpa nama.' },
];

const dataRows = [
  { label: 'Nama donatur', stored: true, note: 'Opsional. Bisa disamarkan menjadi “Hamba Allah”.' },
  { label: 'Kontak WA / email', stored: true, note: 'Opsional. Hanya untuk konfirmasi donasi.' },
  { label: 'Nominal & jenis dana', stored: true, note: 'Diperlukan untuk laporan transparansi.' },
  { label: 'Doa / pesan', stored: true, note: 'Opsional dan tidak ditampilkan ke publik.' },
  { label: 'Lokasi & riwayat penelusuran', stored: false, note: 'Tidak dikumpulkan.' },
  { label: 'Cookie iklan / pixel pelacak', stored: false, note: 'Tidak digunakan.' },
  { label: 'Data dijual ke pihak ketiga', stored: false, note: 'Tidak pernah.' },
];

export default function PrivasiPage() {
  const { openDonate } = useApp();
  const [filter, setFilter] = useState<'semua' | 'simpan' | 'tidak'>('semua');
  const rows = dataRows.filter((r) => filter === 'semua' || (filter === 'simpan' ? r.stored : !r.stored));

  return (
    <>
      <PageHeader
        icon={ShieldCheck}
        label="Privasi Utama"
        title="Data Anda adalah amanah, bukan komoditas"
        desc="Sebagai platform ZISWAF digital, kami memperlakukan informasi Anda dengan perlindungan setinggi mungkin."
      />

      <Section tone="plain" className="!py-12 sm:!py-16">
        <div className="grid gap-x-12 gap-y-2 sm:grid-cols-2">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 80} className="group flex gap-4 border-b border-primary-900/10 py-6">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary-600 group-hover:text-white">
                <item.icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-gray-900">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Kartu Kutipan Ayat Al-Qur'an tentang Amanah */}
        <Reveal delay={200} className="mt-10">
          <div className="rounded-3xl border border-primary-900/10 bg-ivory p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-gold-400/20 text-gold-700">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span>Landasan Amanah · QS. An-Nisa: 58</span>
                </div>
                <p className="mt-3 text-sm italic leading-relaxed text-gray-700">
                  &ldquo;Sesungguhnya Allah menyuruh kamu menyampaikan amanat kepada yang berhak menerimanya, dan apabila kamu menetapkan hukum di antara manusia hendaklah kamu menetapkannya dengan adil.&rdquo;
                </p>
              </div>
              <p dir="rtl" lang="ar" className="text-right font-serif text-xl leading-loose text-primary-950 sm:text-2xl lg:max-w-md">
                إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا
              </p>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section tone="tint">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-label">Transparansi Data</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gray-900">Data apa yang kami simpan?</h2>
          </div>
          <div className="flex gap-1 rounded-full bg-primary-900/5 p-1">
            {([['semua', 'Semua'], ['simpan', 'Disimpan'], ['tidak', 'Tidak']] as const).map(([id, l]) => (
              <button key={id} onClick={() => setFilter(id)} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${filter === id ? 'bg-white text-primary-700 shadow' : 'text-gray-500 hover:text-gray-700'}`}>
                {l}
              </button>
            ))}
          </div>
        </Reveal>

        <ul key={filter} className="mt-8 divide-y divide-primary-900/10 border-y border-primary-900/10">
          {rows.map((r, i) => (
            <li key={r.label} style={{ animationDelay: `${i * 50}ms` }} className="flex animate-fade-in-up items-center gap-4 py-4">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${r.stored ? 'bg-gold-100 text-gold-700' : 'bg-primary-100 text-primary-700'}`}>
                {r.stored ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">{r.label}</p>
                <p className="text-xs text-gray-500">{r.note}</p>
              </div>
              <span className={`hidden rounded-full px-3 py-1 text-[11px] font-semibold sm:inline ${r.stored ? 'bg-gold-100 text-gold-700' : 'bg-primary-100 text-primary-700'}`}>{r.stored ? 'Disimpan' : 'Tidak'}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="dark" className="!py-12">
        <Reveal className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="font-display text-2xl font-extrabold">Siap berdonasi dengan tenang?</h3>
            <p className="mt-1 text-sm text-primary-100/80">Anda boleh berdonasi tanpa nama dan tanpa meninggalkan jejak.</p>
          </div>
          <button onClick={() => openDonate()} className="btn-gold group shrink-0">
            Mulai Donasi <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </Reveal>
      </Section>
    </>
  );
}