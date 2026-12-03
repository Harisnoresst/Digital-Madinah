import { useEffect, useState, type FormEvent } from 'react';
import { Sliders, Save, CheckCircle2, Building2, ShieldCheck } from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import StateBox from '@/ui/StateBox';
import { useApp } from '@/context/AppContext';
import { apiError, superadminApi } from '@/lib/api';
import { useApi } from '@/hooks/useApi';

interface Cfg {
  orgName: string;
  goldPricePerGram: number;
  maxAmilPercent: number;
  bsiAccount: string;
  retentionMonths: number;
  autoAnonymizePublic: boolean;
  maintenanceMode: boolean;
}

export default function SuperadminPengaturanPage() {
  const { data, loading, error } = useApi(superadminApi.settings);
  const { reload: reloadPublic } = useApp();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cfg, setCfg] = useState<Cfg>({
    orgName: '',
    goldPricePerGram: 0,
    maxAmilPercent: 12.5,
    bsiAccount: '',
    retentionMonths: 60,
    autoAnonymizePublic: true,
    maintenanceMode: false,
  });

  useEffect(() => {
    if (!data) return;
    setCfg({
      orgName: data.org_name,
      goldPricePerGram: data.gold_price_per_gram,
      maxAmilPercent: data.max_amil_percent,
      bsiAccount: data.bank_account,
      retentionMonths: data.retention_months,
      autoAnonymizePublic: data.auto_anonymize_public,
      maintenanceMode: data.maintenance_mode,
    });
  }, [data]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await superadminApi.saveSettings({
        org_name: cfg.orgName,
        gold_price_per_gram: cfg.goldPricePerGram,
        max_amil_percent: cfg.maxAmilPercent,
        bank_account: cfg.bsiAccount,
        retention_months: cfg.retentionMonths,
        auto_anonymize_public: cfg.autoAnonymizePublic,
        maintenance_mode: cfg.maintenanceMode,
      });
      void reloadPublic(); // nisab & rekening di halaman publik ikut diperbarui
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setSaveError(apiError(err, 'Gagal menyimpan konfigurasi.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        icon={Sliders}
        label="Superadmin"
        title="Pengaturan Sistem & Syariah"
        desc="Atur parameter kalkulator zakat, batas persentase hak amil, rekening penghimpunan resmi, dan kebijakan retensi privasi."
      />

      <Section tone="plain" className="!py-10">
        <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6">
          <StateBox loading={loading} error={error} />
          {saveError && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{saveError}</div>
          )}
          {saved && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> Konfigurasi sistem berhasil disimpan.
            </div>
          )}

          {/* Lembaga & Parameter Syariah */}
          <div className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-gray-900">
              <Building2 className="h-4 w-4 text-primary-600" /> Parameter Lembaga &amp; ZISWAF
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">Nama Lembaga</label>
                <input
                  type="text"
                  value={cfg.orgName}
                  onChange={(e) => setCfg((c) => ({ ...c, orgName: e.target.value }))}
                  className="w-full rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Harga Emas Acuan Nisab (Rp/gram)
                </label>
                <input
                  type="number"
                  value={cfg.goldPricePerGram}
                  onChange={(e) => setCfg((c) => ({ ...c, goldPricePerGram: Number(e.target.value) }))}
                  className="w-full rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
                />
                <p className="mt-1 text-[11px] text-gray-500">
                  Nisab 85 gr emas: Rp {(cfg.goldPricePerGram * 85).toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Batas Maksimal Hak Amil (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  max={12.5}
                  min={0}
                  value={cfg.maxAmilPercent}
                  onChange={(e) => setCfg((c) => ({ ...c, maxAmilPercent: Number(e.target.value) }))}
                  className="w-full rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Rekening Utama Penghimpunan
                </label>
                <input
                  type="text"
                  value={cfg.bsiAccount}
                  onChange={(e) => setCfg((c) => ({ ...c, bsiAccount: e.target.value }))}
                  className="w-full rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Privasi & Keamanan */}
          <div className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-gray-900">
              <ShieldCheck className="h-4 w-4 text-primary-600" /> Privasi Data &amp; Operasional
            </h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Masa Retensi Data Pribadi (Bulan)
                </label>
                <input
                  type="number"
                  min={12}
                  max={120}
                  value={cfg.retentionMonths}
                  onChange={(e) => setCfg((c) => ({ ...c, retentionMonths: Number(e.target.value) }))}
                  className="w-40 rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-ivory p-4">
                <input
                  type="checkbox"
                  checked={cfg.autoAnonymizePublic}
                  onChange={(e) => setCfg((c) => ({ ...c, autoAnonymizePublic: e.target.checked }))}
                  className="h-4 w-4 accent-primary-600"
                />
                <span className="text-sm font-medium text-gray-800">
                  Anonimkan nama donatur secara default pada papan transparansi publik
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-amber-50/70 p-4">
                <input
                  type="checkbox"
                  checked={cfg.maintenanceMode}
                  onChange={(e) => setCfg((c) => ({ ...c, maintenanceMode: e.target.checked }))}
                  className="h-4 w-4 accent-amber-600"
                />
                <span className="text-sm font-medium text-amber-900">
                  Aktifkan Mode Pemeliharaan (tutup sementara akses donatur saat audit tutup buku)
                </span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving || loading || !data} className="btn-primary inline-flex items-center gap-2 !rounded-2xl disabled:opacity-60">
              <Save className="h-4 w-4" /> {saving ? 'Menyimpan...' : 'Simpan Konfigurasi'}
            </button>
          </div>
        </form>
      </Section>
    </>
  );
}