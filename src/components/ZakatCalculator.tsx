import { useMemo, useState } from 'react';
import { Calculator, Info } from 'lucide-react';
import { formatRupiah } from '@/lib/api';
import { useApp } from '@/context/AppContext';

const DEFAULT_NISAB = 85_000_000;

export default function ZakatCalculator() {
  const NISAB = useApp().settings?.nisab || DEFAULT_NISAB;
  const [income, setIncome] = useState('');
  const [otherIncome, setOtherIncome] = useState('');
  const [debts, setDebts] = useState('');

  const result = useMemo(() => {
    const inc = Number(income) || 0;
    const other = Number(otherIncome) || 0;
    const debt = Number(debts) || 0;
    const total = inc * 12 + other - debt;
    if (total <= 0) return null;
    const zakat = total * 0.025;
    return {
      net: total,
      zakat,
      wajib: total >= NISAB,
    };
  }, [income, otherIncome, debts, NISAB]);

  const presets = [5000000, 10000000, 20000000];

  return (
    <section id="kalkulator" className="bg-gray-50 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <span className="section-label">Kalkulator Zakat</span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Hitung Zakat Penghasilan Anda
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              Zakat penghasilan sebesar <strong>2,5%</strong> dari total penghasilan bersih
              setahun, jika telah mencapai nishab setara 85 gram emas
              (sekitar {formatRupiah(NISAB)} per tahun).
            </p>

            <div className="mt-8 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Penghasilan bulanan (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  className="input-field"
                  placeholder="misal 8.000.000"
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {presets.map((p) => (
                    <button
                      key={p}
                      onClick={() => setIncome(String(p))}
                      className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 transition hover:border-primary-300 hover:text-primary-700"
                    >
                      {p / 1_000_000} jt
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Penghasilan lain / bonus setahun (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  className="input-field"
                  placeholder="opsional"
                  value={otherIncome}
                  onChange={(e) => setOtherIncome(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Hutang cicilan setahun (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  className="input-field"
                  placeholder="opsional"
                  value={debts}
                  onChange={(e) => setDebts(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="pattern-star rounded-3xl bg-primary-950 p-8 text-white sm:p-10 lg:mt-11">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500/20 text-gold-300">
                <Calculator className="h-5 w-5" />
              </span>
              <h3 className="font-display text-xl font-bold">Hasil Perhitungan</h3>
            </div>

            {result ? (
              <div className="mt-8 space-y-5">
                <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                  <p className="text-sm text-primary-100/80">Penghasilan bersih setahun</p>
                  <p className="mt-1 font-display text-2xl font-bold">
                    {formatRupiah(result.net)}
                  </p>
                </div>

                <div
                  className={`rounded-2xl p-6 ring-1 ${
                    result.wajib
                      ? 'bg-gold-500/15 ring-gold-500/30'
                      : 'bg-white/5 ring-white/10'
                  }`}
                >
                  <p className="text-sm text-primary-100/80">
                    {result.wajib ? 'Zakat yang wajib Anda tunaikan' : 'Status kewajiban zakat'}
                  </p>
                  {result.wajib ? (
                    <p className="mt-1 font-display text-3xl font-extrabold text-gold-300">
                      {formatRupiah(result.zakat)}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-primary-100/90">
                      Penghasilan bersih Anda belum mencapai nishab, sehingga zakat belum wajib.
                      Anda tetap dapat menyedekahi sebagian hartanya.
                    </p>
                  )}
                </div>

                {result.wajib && (
                  <a
                    href="#program"
                    className="btn-primary w-full bg-gold-500 !text-primary-950 hover:bg-gold-400"
                  >
                Tunaikan Zakat Anda
                  </a>
                )}
              </div>
            ) : (
              <div className="mt-8 flex items-start gap-3 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                <p className="text-sm leading-relaxed text-primary-100/85">
                  Masukkan penghasilan bulanan Anda pada kolom di sebelah kiri untuk melihat
                  perhitungan zakat.
                </p>
              </div>
            )}

            <p className="mt-6 text-xs leading-relaxed text-primary-100/60">
              Perhitungan bersifat estimasi. Untuk kasus khusus (harta produktif, emas, niaga),
              silakan konsultasi dengan amil atau ulama setempat.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
