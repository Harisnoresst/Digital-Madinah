import { useMemo, useState } from 'react';
import {
  Calculator, Info, Wallet, Gem, CheckCircle2, CircleAlert, ArrowRight, Percent, CalendarClock, Scale, BookOpen,
} from 'lucide-react';
import { formatRupiah } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import PageHeader from '@/ui/PageHeader';
import MoneyInput from '@/ui/MoneyInput';
import CountUp from '@/ui/CountUp';
import Reveal from '@/ui/Reveal';
import Section from '@/ui/Section';

const DEFAULT_NISAB = 85_000_000; // cadangan bila pengaturan server belum termuat
const DEFAULT_GOLD_PRICE = 1_000_000;
const RATE = 0.025;

type Mode = 'penghasilan' | 'harta';

const facts = [
  { icon: Percent, t: 'Tarif 2,5%', d: 'Dihitung dari penghasilan atau harta bersih setelah dikurangi hutang jatuh tempo.' },
  { icon: Scale, t: 'Nishab 85 gram emas', d: 'Zakat wajib bila total bersih mencapai nishab sesuai harga emas acuan terkini.' },
  { icon: CalendarClock, t: 'Haul satu tahun', d: 'Zakat harta wajib setelah dimiliki penuh selama satu tahun hijriah.' },
];

export default function ZakatPage() {
  const app = useApp();
  const { openDonate } = app;
  // Nishab = 85 gram emas x harga acuan yang diatur Superadmin
  const NISAB = app.settings?.nisab || DEFAULT_NISAB;
  const goldPrice = app.settings?.gold_price_per_gram || DEFAULT_GOLD_PRICE;

  const [mode, setMode] = useState<Mode>('penghasilan');
  const [income, setIncome] = useState(0);
  const [other, setOther] = useState(0);
  const [wealth, setWealth] = useState(0);
  const [debts, setDebts] = useState(0);
  const [monthly, setMonthly] = useState(false);

  const isLoggedIn = app.isAuthenticated;

  const result = useMemo(() => {
    const net = mode === 'penghasilan' ? income * 12 + other - debts : wealth - debts;
    if (net <= 0) return null;
    return { net, zakat: Math.round(net * RATE), wajib: net >= NISAB, pct: Math.min(100, (net / NISAB) * 100) };
  }, [mode, income, other, wealth, debts, NISAB]);

  const isMonthly = mode === 'penghasilan' && monthly;
  const payAmount = result ? (isMonthly ? Math.round(result.zakat / 12) : result.zakat) : 0;

  const handleDonateZakat = (payload: { amount?: number; fundType: string }) => {
    if (!isLoggedIn) {
      window.location.hash = '#/login';
      return;
    }
    openDonate(payload);
  };

  return (
    <>
      <PageHeader
        icon={Calculator}
        label="Kalkulator Zakat"
        title="Hitung zakat Anda, tunaikan seketika"
        desc="Isi data, lihat hasil langsung berubah, lalu tunaikan dengan satu klik tanpa mengetik ulang nominal."
      />

      {/* Dua kartu melengkung berjarak agar rapi & tidak tabrakan dengan header */}
      <div className="bg-ivory py-10 sm:py-14">
        <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
          {/* Kartu Kiri: Form Data Anda */}
          <div className="relative overflow-hidden rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 lg:p-10">
            <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 animate-blob rounded-full bg-gold-200/35 blur-3xl" />
            <div className="relative">
              <Reveal>
                <h2 className="font-display text-2xl font-extrabold text-gray-900">Data Anda</h2>

                <div className="relative mt-5 grid grid-cols-2 rounded-full border border-primary-900/5 bg-ivory p-1">
                  <span
                    className="absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)]"
                    style={{ transform: mode === 'penghasilan' ? 'translateX(0)' : 'translateX(100%)' }}
                  />
                  {([['penghasilan', 'Penghasilan', Wallet], ['harta', 'Emas & Tabungan', Gem]] as const).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMode(id)}
                      className={`relative flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-colors ${
                        mode === id ? 'text-primary-700' : 'text-gray-500'
                      }`}
                    >
                      <Icon className="h-4 w-4" /> {label}
                    </button>
                  ))}
                </div>

                <div key={mode} className="mt-8 animate-fade-in space-y-6">
                  {mode === 'penghasilan' ? (
                    <>
                      <div>
                        <div className="mb-1.5 flex items-baseline justify-between">
                          <label className="text-sm font-medium text-gray-700">Penghasilan bulanan</label>
                          <span className="text-xs text-gray-400">x 12 bulan</span>
                        </div>
                        <MoneyInput value={income} onChange={setIncome} placeholder="misal 8.000.000" />
                        <input
                          type="range"
                          min={0}
                          max={50_000_000}
                          step={500_000}
                          value={income}
                          onChange={(e) => setIncome(Number(e.target.value))}
                          className="mt-3 w-full accent-primary-600"
                          aria-label="Geser penghasilan bulanan"
                        />
                        <div className="mt-1 flex flex-wrap gap-2">
                          {[5, 10, 20].map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setIncome(p * 1_000_000)}
                              className={`chip ${
                                income === p * 1_000_000
                                  ? 'border-primary-600 bg-primary-600 text-white'
                                  : 'border-primary-900/10 bg-ivory text-gray-600 hover:border-primary-300 hover:text-primary-700'
                              }`}
                            >
                              {p} jt
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">Penghasilan lain / bonus setahun</label>
                        <MoneyInput value={other} onChange={setOther} placeholder="opsional" />
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">Total emas, tabungan &amp; investasi</label>
                      <MoneyInput value={wealth} onChange={setWealth} placeholder="misal 120.000.000" />
                      <p className="mt-2 text-xs text-gray-500">Wajib bila telah dimiliki setahun (haul) dan mencapai nishab.</p>
                    </div>
                  )}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">Hutang jatuh tempo / cicilan setahun</label>
                    <MoneyInput value={debts} onChange={setDebts} placeholder="opsional" />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Kartu Kanan: Hasil Perhitungan */}
          <div className="pattern-star relative overflow-hidden rounded-3xl border border-primary-800/50 bg-primary-950 p-6 text-white shadow-xl shadow-primary-950/15 sm:p-8 lg:sticky lg:top-24 lg:col-span-5 lg:p-10">
            <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 animate-blob rounded-full bg-primary-600/30 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold-500/20 text-gold-300 ring-1 ring-gold-400/20">
                  <Calculator className="h-5 w-5" />
                </span>
                <h3 className="font-display text-xl font-bold">Hasil Perhitungan</h3>
              </div>

              {result ? (
                <div className="mt-8 animate-fade-in">
                  <p className="text-xs text-primary-100/75">{mode === 'penghasilan' ? 'Penghasilan bersih setahun' : 'Harta bersih'}</p>
                  <p className="mt-1 font-display text-3xl font-extrabold">
                    <CountUp value={result.net} format={(n) => formatRupiah(n)} />
                  </p>
                  <div className="mt-4">
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${result.wajib ? 'bg-gold-400' : 'bg-primary-400'}`}
                        style={{ width: `${result.pct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] text-primary-100/60">
                      <span>{Math.round(result.pct)}% dari nishab</span>
                      <span>Nishab {formatRupiah(NISAB)}</span>
                    </div>
                  </div>

                  <div className="mt-7 border-t border-white/10 pt-7">
                    <p className="flex items-center gap-1.5 text-xs text-primary-100/80">
                      {result.wajib ? <CheckCircle2 className="h-4 w-4 text-gold-300" /> : <CircleAlert className="h-4 w-4" />}
                      {result.wajib ? 'Zakat yang wajib ditunaikan (2,5%)' : 'Status kewajiban zakat'}
                    </p>
                    {result.wajib ? (
                      <>
                        <p className="mt-1 font-display text-4xl font-extrabold text-gold-300">
                          <CountUp value={payAmount} format={(n) => formatRupiah(n)} />
                        </p>
                        {mode === 'penghasilan' && (
                          <div className="mt-4 inline-flex rounded-full bg-black/25 p-1 text-xs font-semibold">
                            {[[false, 'Sekaligus'], [true, 'Per bulan']].map(([v, l]) => (
                              <button
                                key={String(l)}
                                type="button"
                                onClick={() => setMonthly(v as boolean)}
                                className={`rounded-full px-4 py-1.5 transition-all ${
                                  monthly === v ? 'bg-gold-400 text-primary-950' : 'text-white/70'
                                }`}
                              >
                                {l as string}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="mt-2 text-sm leading-relaxed text-primary-100/90">
                        Belum mencapai nishab, sehingga zakat belum wajib. Anda tetap dapat bersedekah sesuai kemampuan.
                      </p>
                    )}
                  </div>

                  {result.wajib ? (
                    <button
                      type="button"
                      onClick={() => handleDonateZakat({ amount: payAmount, fundType: 'Zakat' })}
                      className="btn-gold group mt-7 w-full"
                    >
                      Tunaikan {formatRupiah(payAmount)} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDonateZakat({ fundType: 'Sedekah' })}
                      className="btn-ghost-light mt-7 w-full"
                    >
                      Bersedekah saja
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                  <p className="text-sm leading-relaxed text-primary-100/85">
                    Isi {mode === 'penghasilan' ? 'penghasilan bulanan' : 'total harta'} di samping. Hasil dihitung otomatis saat Anda mengetik.
                  </p>
                </div>
              )}

              {/* Kutipan Ayat Al-Qur'an tentang Zakat */}
              <div className="mt-7 rounded-2xl border border-gold-400/20 bg-white/5 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-300">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>QS. At-Taubah: 103</span>
                </div>
                <p dir="rtl" lang="ar" className="mt-2 text-right font-serif text-base leading-loose text-white/95">
                   خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَّهُمْ ۗ وَاللَّهُ سَمِيعٌ عَلِيمٌ
                </p>
                <p className="mt-2 text-xs italic leading-relaxed text-primary-100/85">
                  &ldquo;Ambillah zakat dari harta mereka (guna) menyucikan dan membersihkan mereka, dan doakanlah mereka karena sesungguhnya doamu adalah ketenteraman bagi mereka. Allah Maha Mendengar lagi Maha Mengetahui.&rdquo;
                </p>
              </div>

              <p className="mt-6 border-t border-white/10 pt-5 text-[11px] leading-relaxed text-primary-100/55">
                Perhitungan bersifat estimasi (nishab 85 gram dengan acuan emas {formatRupiah(goldPrice)}/gram). Untuk kasus khusus, konsultasikan dengan amil atau ulama setempat.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Section tone="plain" className="!pt-4 !pb-16">
        <div className="grid gap-5 sm:grid-cols-3">
          {facts.map((f, i) => (
            <Reveal
              key={f.t}
              delay={i * 90}
              className="flex gap-4 rounded-2xl border border-primary-900/10 bg-white p-5 shadow-sm"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display font-bold text-gray-900">{f.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}