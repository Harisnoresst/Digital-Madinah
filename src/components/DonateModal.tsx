import { useEffect, useState } from 'react';
import {
  X, Check, Loader2, HeartHandshake, Banknote, QrCode, Wallet, ArrowLeft, ArrowRight,
  Copy, ShieldCheck, Sparkles,
} from 'lucide-react';
import { apiError, formatRupiah, submitDonation } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import MoneyInput from '@/ui/MoneyInput';

type Method = 'transfer' | 'qris' | 'ewallet';

const fundTypes = ['Zakat', 'Infak', 'Sedekah', 'Wakaf'];
const paymentMethods: { id: Method; label: string; desc: string; icon: typeof Banknote }[] = [
  { id: 'transfer', label: 'Transfer Bank', desc: 'BCA, Mandiri, BNI, BSI', icon: Banknote },
  { id: 'qris', label: 'QRIS', desc: 'Semua aplikasi pembayaran', icon: QrCode },
  { id: 'ewallet', label: 'E-Wallet', desc: 'GoPay, OVO, DANA, ShopeePay', icon: Wallet },
];
const payHints: Record<Method, string> = {
  transfer: 'Instruksi transfer dan nomor rekening resmi akan dikirim ke kontak Anda.',
  qris: 'Kode QRIS akan dikirim ke kontak Anda. Pindai dengan aplikasi pembayaran favorit.',
  ewallet: 'Tautan pembayaran e-wallet akan dikirim ke kontak Anda.',
};
const nominalPresets = [50000, 100000, 250000, 500000, 1000000];
const steps = ['Nominal', 'Data', 'Bayar'];

export default function DonateModal() {
  const { donate, closeDonate, reload, user, settings } = useApp();
  const campaign = donate?.campaign ?? null;

  const [step, setStep] = useState(0); // 0..2 form, 3 sukses
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [amount, setAmount] = useState(0);
  const [fundType, setFundType] = useState('Sedekah');
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [method, setMethod] = useState<Method>('transfer');
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!donate) return;
    setStep(0);
    setDir('fwd');
    setError(null);
    setSubmitting(false);
    setName(user?.name ?? '');
    setContact(user?.email ?? '');
    setAmount(donate.amount ?? 0);
    setMessage('');
    setAnonymous(Boolean(user?.anonymousDefault));
    setFundType(donate.fundType ?? donate.campaign?.category ?? 'Sedekah');
    setMethod('transfer');
    setCopied(false);
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeDonate();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- form hanya di-reset saat modal dibuka, bukan saat profil berubah
  }, [donate, closeDonate]);

  if (!donate) return null;

  const go = (n: number) => {
    setDir(n > step ? 'fwd' : 'back');
    setStep(n);
    setError(null);
  };

  const next = () => {
    if (step === 0 && amount < 10000) {
      setError('Nominal donasi minimal Rp 10.000');
      return;
    }
    go(step + 1);
  };

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const receipt = await submitDonation({
        campaign_id: campaign?.id,
        donor_name: name.trim() || undefined,
        donor_contact: contact.trim() || undefined,
        amount,
        fund_type: fundType,
        message: message.trim() || undefined,
        is_anonymous: anonymous,
        payment_method: method,
      });
      setCode(receipt.code);
      go(3);
      reload();
    } catch (err) {
      console.error('Gagal mengirim donasi:', err);
      setError(apiError(err, 'Gagal menyimpan donasi. Silakan coba lagi.'));
    } finally {
      setSubmitting(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard bisa diblokir; abaikan */
    }
  };

  const slide = dir === 'fwd' ? 'animate-[pageIn_0.35s_ease-out_both]' : 'animate-[fadeIn_0.35s_ease-out_both]';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-primary-950/60 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onClick={closeDonate}
      role="dialog"
      aria-modal="true"
      aria-label="Formulir donasi"
    >
      <div
        className="flex max-h-[94vh] w-full max-w-lg animate-slide-up flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:animate-scale-in sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="pattern-star relative shrink-0 bg-primary-950 px-6 pb-5 pt-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-300">
                {campaign ? campaign.category : 'Donasi Umum'}
              </p>
              <h3 className="mt-1 truncate font-display text-lg font-bold">
                {campaign ? campaign.title : 'Salurkan Kebaikan Anda'}
              </h3>
            </div>
            <button
              onClick={closeDonate}
              className="shrink-0 rounded-full bg-white/10 p-2 transition hover:rotate-90 hover:bg-white/20"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Stepper */}
          {step < 3 && (
            <ol className="mt-5 flex items-center">
              {steps.map((label, i) => {
                const done = i < step;
                const on = i === step;
                return (
                  <li key={label} className="flex flex-1 items-center last:flex-none">
                    <span className="flex items-center gap-2">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                          done
                            ? 'bg-gold-400 text-primary-950'
                            : on
                              ? 'scale-110 bg-white text-primary-900 ring-4 ring-white/20'
                              : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                      </span>
                      <span className={`text-xs font-semibold ${on || done ? 'text-white' : 'text-white/50'}`}>{label}</span>
                    </span>
                    {i < steps.length - 1 && (
                      <span className="mx-3 h-0.5 flex-1 overflow-hidden rounded bg-white/15">
                        <span
                          className="block h-full bg-gold-400 transition-all duration-500"
                          style={{ width: done ? '100%' : '0%' }}
                        />
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {step === 3 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center sm:px-8">
              <span className="relative flex h-20 w-20 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary-200/70 [animation-iteration-count:2]" />
                <span className="relative flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-primary-600 shadow-lg shadow-primary-600/40">
                  <Check className="h-10 w-10 text-white" strokeWidth={3} />
                </span>
              </span>
              <h4 className="mt-6 animate-slide-up font-display text-2xl font-extrabold text-gray-900">
                Jazakumullah khairan!
              </h4>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-600">
                Donasi <strong className="text-gray-900">{formatRupiah(amount)}</strong> untuk{' '}
                {campaign ? campaign.title : `${fundType} umum`} telah tercatat dan menunggu verifikasi pembayaran. Semoga menjadi amal yang mengalir.
              </p>

              <button
                onClick={copy}
                className="group mt-6 flex w-full items-center justify-between rounded-2xl border border-dashed border-primary-300 bg-primary-50 px-5 py-3.5 text-left transition hover:bg-primary-100"
              >
                <span>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-primary-700">Kode donasi Anda</span>
                  <span className="font-display text-xl font-extrabold tracking-widest text-primary-900">{code}</span>
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-primary-700">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Tersalin' : 'Salin'}
                </span>
              </button>

              <ol className="mt-6 w-full space-y-3 text-left text-sm text-gray-600">
                {[
                  method === 'transfer' && settings?.bank_account
                    ? `Transfer ke rekening resmi: ${settings.bank_account}. Cantumkan kode donasi pada berita transfer.`
                    : payHints[method],
                  'Simpan kode donasi untuk konfirmasi pembayaran. Status dapat dipantau di Riwayat Donasi.',
                  'Pantau penyaluran dana di halaman Transparansi.',
                ].map((t, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-100 text-xs font-bold text-gold-700">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{t}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex w-full gap-3">
                <a href="#/transparansi" onClick={closeDonate} className="btn-secondary flex-1">
                  Lihat Laporan
                </a>
                <button onClick={closeDonate} className="btn-primary flex-1">
                  Selesai
                </button>
              </div>
            </div>
          ) : (
            <div key={step} className={`space-y-5 p-6 ${slide}`}>
              {step === 0 && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">Berapa yang ingin Anda berikan?</label>
                    <MoneyInput value={amount} onChange={setAmount} placeholder="minimal 10.000" />
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {nominalPresets.map((n) => (
                        <button
                          key={n}
                          onClick={() => setAmount(n)}
                          className={`chip ${
                            amount === n
                              ? 'border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-600/25'
                              : 'border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-700'
                          }`}
                        >
                          {n >= 1_000_000 ? `${n / 1_000_000} jt` : `${n / 1000} rb`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">Jenis dana</label>
                    <div className="grid grid-cols-4 gap-2">
                      {fundTypes.map((t) => (
                        <button
                          key={t}
                          onClick={() => setFundType(t)}
                          className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
                            fundType === t
                              ? 'border-primary-600 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20'
                              : 'border-gray-200 text-gray-600 hover:border-primary-300'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <p className="text-sm text-gray-600">
                    Semua kolom opsional. Anda bisa berdonasi tanpa identitas sama sekali.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">Nama</label>
                      <input className="input-field" placeholder="Nama donatur" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">WA / email</label>
                      <input className="input-field" placeholder="Untuk konfirmasi" value={contact} onChange={(e) => setContact(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">Doa / pesan</label>
                    <textarea
                      className="input-field min-h-20 resize-none"
                      placeholder="Tuliskan doa Anda"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={anonymous}
                    onClick={() => setAnonymous((v) => !v)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl bg-gray-50 p-4 text-left transition hover:bg-gray-100"
                  >
                    <span className="text-sm text-gray-700">
                      Tampilkan sebagai <strong>Hamba Allah</strong>
                      <span className="block text-xs text-gray-500">Nama Anda disembunyikan dari publik</span>
                    </span>
                    <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${anonymous ? 'bg-primary-600' : 'bg-gray-300'}`}>
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${anonymous ? 'left-[22px]' : 'left-0.5'}`} />
                    </span>
                  </button>
                  <div className="flex items-start gap-2.5 rounded-xl bg-primary-50 p-3.5 text-xs leading-relaxed text-primary-800">
                    <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0" />
                    Data Anda hanya digunakan untuk konfirmasi donasi dan dilindungi sesuai komitmen privasi Digital Madinah.
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-800">Metode pembayaran</label>
                    <div className="space-y-2">
                      {paymentMethods.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setMethod(m.id)}
                          className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99] ${
                            method === m.id
                              ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-500/20'
                              : 'border-gray-200 hover:border-primary-300'
                          }`}
                        >
                          <span className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${method === m.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                            <m.icon className="h-5 w-5" />
                          </span>
                          <span className="flex-1">
                            <span className="block text-sm font-semibold text-gray-900">{m.label}</span>
                            <span className="block text-xs text-gray-500">{m.desc}</span>
                          </span>
                          <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all ${method === m.id ? 'border-primary-600 bg-primary-600' : 'border-gray-300'}`}>
                            {method === m.id && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-gray-50 p-4 text-sm">
                    <p className="mb-2 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-gray-500">
                      <Sparkles className="h-3.5 w-3.5 text-gold-500" /> Ringkasan
                    </p>
                    {[
                      ['Program', campaign ? campaign.title : 'Donasi umum'],
                      ['Jenis dana', fundType],
                      ['Donatur', anonymous ? 'Hamba Allah' : name.trim() || 'Hamba Allah'],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 py-1">
                        <span className="text-gray-500">{k}</span>
                        <span className="text-right font-medium text-gray-900">{v}</span>
                      </div>
                    ))}
                    <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-3">
                      <span className="font-semibold text-gray-700">Total</span>
                      <span className="font-display text-xl font-extrabold text-primary-700">{formatRupiah(amount)}</span>
                    </div>
                  </div>
                </>
              )}

              {error && (
                <p className="animate-scale-in rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>
              )}
            </div>
          )}
        </div>

        {/* Footer aksi */}
        {step < 3 && (
          <div className="flex shrink-0 items-center gap-3 border-t border-gray-100 bg-white p-4 sm:px-6">
            {step > 0 ? (
              <button onClick={() => go(step - 1)} className="btn-secondary !px-4" aria-label="Kembali">
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <span className="hidden items-center gap-1.5 text-xs text-gray-500 sm:flex">
                <ShieldCheck className="h-4 w-4 text-primary-600" /> Aman &amp; terenkripsi
              </span>
            )}
            {step < 2 ? (
              <button onClick={next} className="btn-primary group ml-auto flex-1 sm:flex-none sm:px-8">
                Lanjut
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            ) : (
              <button onClick={submit} disabled={submitting} className="btn-gold ml-auto flex-1 sm:flex-none sm:px-8">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Memproses...
                  </>
                ) : (
                  `Donasi ${formatRupiah(amount)}`
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
