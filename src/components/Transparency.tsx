import { ShieldCheck, FileText, Eye, TrendingUp, Users, Target, HeartHandshake } from 'lucide-react';
import type { Donation, TransparencyStats } from '@/lib/api';
import { formatRupiah, toNumber } from '@/lib/api';

interface TransparencyProps {
  stats: TransparencyStats | null;
  recentDonations: Donation[];
}

export default function Transparency({ stats, recentDonations }: TransparencyProps) {
  return (
    <section id="transparansi" className="pattern-star bg-primary-950 py-20 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold-200">
            <ShieldCheck className="h-3.5 w-3.5" /> Transparansi
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Setiap Rupiah Tercatat, Setiap Amal Terlacak
          </h2>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: TrendingUp, label: 'Total Dana Terkumpul', value: stats ? formatRupiah(toNumber(stats.total_collected)) : 'Rp 12,5 M' },
            { icon: Users, label: 'Total Donatur', value: stats ? `${stats.total_donors.toLocaleString('id-ID')}` : '84.215' },
            { icon: Target, label: 'Program Tersalurkan', value: stats ? String(stats.total_campaigns_funded) : '156' },
            { icon: HeartHandshake, label: 'Total Disalurkan', value: stats ? formatRupiah(stats.total_distributed) : 'Rp 9,8 M' },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-colors hover:bg-white/10">
              <s.icon className="h-6 w-6 text-gold-300" />
              <p className="mt-4 font-display text-xl font-bold sm:text-2xl">{s.value}</p>
              <p className="mt-1 text-sm text-primary-100/75">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <FileText className="h-5 w-5 text-gold-300" />
              Donatur Terbaru
            </h3>
            <ul className="mt-5 space-y-3">
              {recentDonations.length === 0 && (
                <li className="rounded-xl bg-primary-900/60 p-4 text-sm text-primary-100/70">
                  Belum ada donasi. Jadilah yang pertama memberi kebaikan hari ini.
                </li>
              )}
              {recentDonations.slice(0, 6).map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between rounded-xl bg-primary-900/60 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {d.is_anonymous ? 'Hamba Allah' : d.donor_name}
                    </p>
                    <p className="text-xs text-primary-100/60">{d.fund_type}</p>
                  </div>
                  <p className="font-display text-sm font-bold text-gold-300">
                    {formatRupiah(toNumber(d.amount))}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <Eye className="h-5 w-5 text-gold-300" />
              Komitmen Privasi Kami
            </h3>
            <ul className="mt-5 space-y-4 text-sm leading-relaxed text-primary-100/85">
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                Data pribadi Anda dienkripsi dan hanya digunakan untuk konfirmasi donasi —
                tidak pernah dijual atau dibagikan.
              </li>
              <li className="flex gap-3">
                <Eye className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                Tanpa pelacakan pihak ketiga. Kami tidak memasang pixel iklan atau tracker
                pada platform ini.
              </li>
              <li className="flex gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                Laporan penyaluran dana diterbitkan berkala dan dapat diakses publik melalui
                laporan tahunan.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
