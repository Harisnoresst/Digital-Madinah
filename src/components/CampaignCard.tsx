import { useState } from 'react';
import { HeartHandshake, HandCoins, Home, GraduationCap, Users, ArrowRight, CalendarClock, CheckCircle2 } from 'lucide-react';
import type { Campaign } from '@/lib/api';
import { formatRupiah, storageUrl, toNumber } from '@/lib/api';
import { useInView } from '@/hooks/useInView';
import { useApp } from '@/context/AppContext';

const categoryIcon: Record<string, typeof HeartHandshake> = {
  Zakat: HeartHandshake,
  Infak: GraduationCap,
  Sedekah: HandCoins,
  Wakaf: Home,
};

const categoryGradient: Record<string, string> = {
  Zakat: 'from-primary-700 to-primary-950',
  Wakaf: 'from-gold-500 to-gold-700',
  Infak: 'from-teal-600 to-primary-900',
  Sedekah: 'from-emerald-600 to-primary-900',
};

const quick = [25000, 50000, 100000];

function daysLeft(deadline: string | null): number | null {
  if (!deadline) return null;
  const d = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86_400_000);
  return d;
}

export default function CampaignCard({ campaign: c, index = 0 }: { campaign: Campaign; index?: number }) {
  const { openDonate } = useApp();
  const { ref, inView } = useInView<HTMLElement>(0.2);
  const [picked, setPicked] = useState<number | null>(null);

  const pct = Math.min(100, Math.round((toNumber(c.collected_amount) / toNumber(c.target_amount)) * 100) || 0);
  const Icon = categoryIcon[c.category] ?? GraduationCap;
  const done = pct >= 100;
  const left = daysLeft(c.deadline);

  return (
    <article
      ref={ref}
      style={{ transitionDelay: `${Math.min(index, 5) * 70}ms` }}
      className={`group card flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary-900/10 ${inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
    >
      <div className={`pattern-star relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${categoryGradient[c.category] ?? categoryGradient.Infak}`}>
        {c.image_url ? (
          <>
            <img
              src={storageUrl(c.image_url)}
              alt={c.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
          </>
        ) : (
          <>
            <span className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150" />
            <Icon className="relative h-11 w-11 text-white/90 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-125" />
          </>
        )}
        <span className="absolute left-3.5 top-3.5 rounded-full bg-black/35 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {c.category}
        </span>
        {done && (
          <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-1 text-[11px] font-bold text-primary-950">
            <CheckCircle2 className="h-3 w-3" /> Tercapai
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-bold leading-snug text-gray-900">{c.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-gray-600">{c.description}</p>

        <div className="mt-4">
          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full transition-[width] duration-[1400ms] ease-out ${done ? 'bg-gold-500' : 'bg-gradient-to-r from-primary-500 to-primary-400'
                }`}
              style={{ width: inView ? `${pct}%` : '0%', transitionDelay: '250ms' }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="font-bold text-primary-700">{formatRupiah(c.collected_amount)}</span>
            <span className="font-semibold text-gray-500">{pct}%</span>
          </div>
          <div className="mt-1.5 flex items-center gap-3 text-[11px] text-gray-500">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {c.donor_count.toLocaleString('id-ID')} donatur
            </span>
            {left !== null && !done && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="h-3.5 w-3.5" /> {left > 0 ? `${left} hari lagi` : 'Berakhir'}
              </span>
            )}
          </div>
        </div>

        {/* Donasi cepat */}
        {!done && (
          <div className="mt-4 flex gap-1.5">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => setPicked(picked === q ? null : q)}
                className={`chip flex-1 ${picked === q
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-700'
                  }`}
              >
                {q / 1000}rb
              </button>
            ))}
          </div>
        )}

        <button
          onClick={() => openDonate({ campaign: c, amount: picked ?? undefined, fundType: c.category })}
          className="btn-primary group/btn mt-3 w-full !py-2.5"
        >
          {done ? 'Tetap Berdonasi' : picked ? `Donasi ${formatRupiah(picked)}` : 'Donasi Sekarang'}
          <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
        </button>
      </div>
    </article>
  );
}
