import { useEffect, useState } from 'react';
import {
  X, Check, Loader2, HeartHandshake, Banknote, QrCode, Wallet, ArrowLeft, ArrowRight,
  Copy, ShieldCheck, Sparkles, Mail,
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
const nominalPresets = [50000, 100000, 250000, 500000, 1000000];
const steps = ['Nominal', 'Data', 'Bayar'];

const EWALLET_NUMBER = '0898-7096-566';
const EWALLET_HOLDER = 'Yayasan Digital Madinah (GoPay / OVO / DANA / ShopeePay)';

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
  const [copiedKey, setCopiedKey] = useState<'code' | 'dest' | null>(null);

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
    setCopiedKey(null);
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

  const copyText = async (text: string, key: 'code' | 'dest') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      /* clipboard bisa diblokir; abaikan */
    }
  };

  const bankAccount = settings?.bank_account || '7189-2034-55 a.n. Yayasan Digital Madinah';
  const trimmedContact = contact.trim();
  const notifiedEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact)
    ? trimmedContact
    : user?.email ?? null;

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
            <div className="flex flex-col items-center px-6 py-8 text-center sm:px-8">
              <span className="relative flex h-16 w-16 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary-200/70 [animation-iteration-count:2]" />
                <span className="relative flex h-16 w-16 animate-pop items-center justify-center rounded-full bg-primary-600 shadow-lg shadow-primary-600/40">
                  <Check className="h-8 w-8 text-white" strokeWidth={3} />
                </span>
              </span>
              <h4 className="mt-5 animate-slide-up font-display text-2xl font-extrabold text-gray-900">
                Jazakumullah khairan!
              </h4>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-600">
                Donasi <strong className="text-gray-900">{formatRupiah(amount)}</strong> untuk{' '}
                {campaign ? campaign.title : `${fundType} umum`} telah tercatat dan menunggu verifikasi pembayaran.
              </p>

              {/* Kode Donasi */}
              <button
                type="button"
                onClick={() => copyText(code, 'code')}
                className="group mt-5 flex w-full items-center justify-between rounded-2xl border border-dashed border-primary-300 bg-primary-50 px-5 py-3.5 text-left transition hover:bg-primary-100"
              >
                <span>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-primary-700">Kode donasi Anda</span>
                  <span className="font-display text-xl font-extrabold tracking-widest text-primary-900">{code}</span>
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-primary-700">
                  {copiedKey === 'code' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedKey === 'code' ? 'Tersalin' : 'Salin'}
                </span>
              </button>

              {/* Kartu Tujuan Pembayaran Sesuai Metode */}
              <div className="mt-4 w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 text-left">
                {method === 'transfer' && (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Rekening Tujuan Transfer</p>
                      <p className="mt-1 font-display text-sm font-bold text-gray-900">{bankAccount}</p>
                      <p className="mt-1 text-xs text-gray-500">Cantumkan kode <strong>{code}</strong> pada berita transfer.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(bankAccount, 'dest')}
                      className="shrink-0 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-700"
                    >
                      {copiedKey === 'dest' ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                )}

                {method === 'ewallet' && (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Nomor E-Wallet Resmi</p>
                      <p className="mt-1 font-display text-base font-extrabold text-primary-800">{EWALLET_NUMBER}</p>
                      <p className="text-xs font-medium text-gray-700">{EWALLET_HOLDER}</p>
                      <p className="mt-1 text-xs text-gray-500">Cantumkan kode <strong>{code}</strong> pada catatan transfer.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(EWALLET_NUMBER, 'dest')}
                      className="shrink-0 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-700"
                    >
                      {copiedKey === 'dest' ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                )}

                {method === 'qris' && (
                  <div className="flex flex-col items-center text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">QRIS Resmi Digital Madinah</p>
                    <div className="mt-2.5 flex h-36 w-36 items-center justify-center rounded-2xl border border-gray-200 bg-white p-3 shadow-inner">
                      <svg viewBox="0 0 100 100" className="h-full w-full text-primary-950" aria-label="Kode QRIS Digital Madinah">
                        <rect x="6" y="6" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                        <rect x="14" y="14" width="12" height="12" rx="2" fill="currentColor" />
                        <rect x="66" y="6" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                        <rect x="74" y="14" width="12" height="12" rx="2" fill="currentColor" />
                        <rect x="6" y="66" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                        <rect x="14" y="74" width="12" height="12" rx="2" fill="currentColor" />
                        <path d="M44 10h8v8h-8zm0 16h14v8H44zm-34 18h16v8H10zm24 0h10v16H34zm18 0h14v8H52zm22 0h20v8H74zM44 68h10v26H44zm18-8h12v14H62zm18 14h14v20H80zM62 82h12v12H62z" fill="currentColor" />
                      </svg>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-gray-800">Yayasan Digital Madinah · NMID: ID1026000012345</p>
                    <p className="mt-0.5 text-[11px] text-gray-500">Pindai via m-Banking / E-Wallet &amp; tulis kode <strong>{code}</strong> di catatan.</p>
                  </div>
                )}
              </div>

              {notifiedEmail && (
                <div className="mt-3 flex w-full items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-left text-xs text-emerald-800">
                  <Mail className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Instruksi pembayaran telah dikirim ke <strong>{notifiedEmail}</strong>.
                  </span>
                </div>
              )}

              <ol className="mt-5 w-full space-y-2.5 text-left text-xs text-gray-600">
                {[
                  'Simpan kode donasi untuk konfirmasi pembayaran. Status dapat dipantau di Riwayat Donasi.',
                  'Setelah pembayaran diverifikasi Amil, kwitansi PDF resmi dapat diunduh di halaman Riwayat.',
                ].map((t, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-100 text-[11px] font-bold text-gold-700">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{t}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex w-full gap-3">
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