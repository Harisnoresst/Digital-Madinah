import { useState, type FormEvent } from 'react';
import { FolderKanban, ImagePlus, Plus } from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import StateBox from '@/ui/StateBox';
import { adminApi, apiError, storageUrl, toNumber, type FundType } from '@/lib/api';
import { useApi } from '@/hooks/useApi';

const rp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export default function AdminProgramPage() {
  const { data, setData, loading, error } = useApi(adminApi.campaigns);
  const programs = data ?? [];
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', category: 'Infak' as FundType, target: '', description: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleImageChange = (file: File | null) => {
    setImageFile(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !Number(form.target)) return;
    setSaving(true);
    setActionError(null);
    try {
      const created = await adminApi.createCampaign({
        title: form.title.trim(),
        category: form.category,
        target_amount: Number(form.target),
        description: form.description.trim() || undefined,
        image: imageFile,
      });
      setData((prev) => [created, ...(prev ?? [])]);
      setForm({ title: '', category: 'Infak', target: '', description: '' });
      handleImageChange(null);
      setShowForm(false);
    } catch (err) {
      setActionError(apiError(err, 'Gagal menyimpan program.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id: number, active: boolean) => {
    setActionError(null);
    try {
      const updated = await adminApi.updateCampaign(id, { is_active: !active });
      setData((prev) => (prev ?? []).map((p) => (p.id === id ? updated : p)));
    } catch (err) {
      setActionError(apiError(err, 'Gagal mengubah status program.'));
    }
  };

  return (
    <>
      <PageHeader
        icon={FolderKanban}
        label="Admin Amil"
        title="Kelola Program ZISWAF"
        desc="Buat program penghimpunan baru, tetapkan akad dana syariah, dan kendalikan status publikasi program."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="btn-primary inline-flex items-center gap-2 !rounded-2xl"
            >
              <Plus className="h-4 w-4" /> Tambah Program
            </button>
          </div>

          <StateBox loading={loading} error={error} />
          {actionError && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</div>
          )}

          {showForm && (
            <form
              onSubmit={handleCreate}
              className="grid gap-4 rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm sm:grid-cols-3"
            >
              <div className="sm:col-span-3">
                <h3 className="font-display text-base font-bold text-gray-900">Program ZISWAF Baru</h3>
              </div>
              <input
                type="text"
                required
                placeholder="Nama program"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
              />
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as FundType }))}
                className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="Zakat">Zakat</option>
                <option value="Infak">Infak</option>
                <option value="Sedekah">Sedekah</option>
                <option value="Wakaf">Wakaf</option>
              </select>
              <input
                type="number"
                required
                min={100000}
                placeholder="Target dana (Rp)"
                value={form.target}
                onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))}
                className="rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500"
              />
              <textarea
                placeholder="Deskripsi singkat program (opsional)"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="min-h-20 resize-none rounded-2xl border border-gray-200 bg-ivory px-4 py-2.5 text-sm outline-none focus:border-primary-500 sm:col-span-3"
              />

              {/* Input Upload Gambar Program */}
              <div className="sm:col-span-3">
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-primary-900/20 bg-ivory px-4 py-3 text-sm text-gray-600 transition hover:border-primary-500">
                  <ImagePlus className="h-5 w-5 text-primary-600" />
                  <span className="flex-1 truncate">
                    {imageFile ? imageFile.name : 'Unggah foto dokumentasi program (JPG/PNG/WEBP, maks. 2MB)'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleImageChange(e.target.files?.[0] ?? null)}
                    className="hidden"
                  />
                </label>
                {preview && (
                  <img
                    src={preview}
                    alt="Preview program"
                    className="mt-3 h-36 w-full rounded-2xl object-cover sm:w-64"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600"
                >
                  Batal
                </button>
                <button type="submit" disabled={saving} className="btn-primary !rounded-xl !px-5 !py-2 text-xs disabled:opacity-60">
                  {saving ? 'Menyimpan...' : 'Simpan Program'}
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-5 md:grid-cols-3">
            {programs.map((p) => {
              const target = toNumber(p.target_amount);
              const collected = toNumber(p.collected_amount);
              const pct = target > 0 ? Math.min(100, Math.round((collected / target) * 100)) : 0;
              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-primary-900/10 bg-white shadow-sm"
                >
                  <div>
                    {p.image_url && (
                      <img src={storageUrl(p.image_url)} alt={p.title} className="h-36 w-full object-cover" />
                    )}
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">
                          {p.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                            }`}
                        >
                          {p.is_active ? 'Aktif' : 'Selesai'}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold text-gray-900">{p.title}</h3>
                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-ivory">
                        <div className="h-full rounded-full bg-primary-600" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="mt-2 flex justify-between text-xs text-gray-500">
                        <span className="font-bold text-gray-800">{rp(collected)}</span>
                        <span>Target {rp(target)} ({pct}%)</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={() => toggleStatus(p.id, p.is_active)}
                      className="w-full rounded-xl border border-primary-900/10 bg-ivory py-2 text-xs font-semibold text-gray-700 transition hover:bg-primary-50 hover:text-primary-700"
                    >
                      {p.is_active ? 'Tandai Selesai' : 'Aktifkan Kembali'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Section>
    </>
  );
}