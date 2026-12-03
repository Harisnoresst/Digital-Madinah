import { HeartHandshake, HandCoins, Home, GraduationCap, Users, ArrowRight } from 'lucide-react';
import type { Campaign } from '@/lib/api';
import { formatRupiah, toNumber } from '@/lib/api';

const categoryIcon: Record<string, typeof HeartHandshake> = {
  Zakat: HeartHandshake,
  Infak: HandCoins,
  Sedekah: HandCoins,
  Wakaf: Home,
};

const categoryStyle: Record<string, string> = {
  Zakat: 'bg-primary-100 text-primary-800',
  Infak: 'bg-gold-100 text-gold-700',
  Sedekah: 'bg-emerald-50 text-emerald-700',
  Wakaf: 'bg-amber-50 text-amber-700',
};

interface CampaignsProps {
  campaigns: Campaign[];
  loading: boolean;
  onDonate: (campaign: Campaign) => void;
}

export default function Campaigns({ campaigns, loading, onDonate }: CampaignsProps) {
  return (
    <section id="program" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <span className="section-label">Program Pilihan</span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Saluran Kebaikan Anda
          </h2>
          <p className="mt-3 max-w-xl text-gray-600">
            Pilih program yang paling dekat dengan hati Anda. Setiap rupiah tercatat dan
            dilaporkan secara terbuka.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-3xl bg-gray-100" />
          ))}
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => {
            const pct = Math.min(
              100,
              Math.round((toNumber(c.collected_amount) / toNumber(c.target_amount)) * 100) || 0,
            );
            const Icon = categoryIcon[c.category] ?? GraduationCap;
            const closed = pct >= 100;
            return (
              <article
                key={c.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-900/10"
              >
                <div
                  className={`pattern-star relative flex h-40 items-center justify-center ${
                    c.category === 'Zakat'
                      ? 'bg-gradient-to-br from-primary-700 to-primary-950'
                      : c.category === 'Wakaf'
                        ? 'bg-gradient-to-br from-gold-500 to-gold-700'
                        : 'bg-gradient-to-br from-emerald-600 to-primary-900'
                  }`}
                >
                  <Icon className="h-12 w-12 text-white/90 transition-transform duration-300 group-hover:scale-110" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {c.category}
                  </span>
                  {closed && (
                    <span className="absolute right-4 top-4 rounded-full bg-gold-400 px-3 py-1 text-xs font-bold text-primary-950">
                      Tercapai
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-lg font-bold text-gray-900">{c.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-600">
                    {c.description}
                  </p>

                  <div className="mt-4">
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          closed ? 'bg-gold-500' : 'bg-primary-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-primary-700">
                        {formatRupiah(c.collected_amount)}
                      </span>
                      <span className="text-gray-500">{pct}% dari target</span>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                      <Users className="h-3.5 w-3.5" />
                      {c.donor_count.toLocaleString('id-ID')} donatur
                    </div>
                  </div>

                  <button
                    onClick={() => onDonate(c)}
                    className="btn-primary mt-5 w-full group/btn"
                  >
                    Donasi Sekarang
                    <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
