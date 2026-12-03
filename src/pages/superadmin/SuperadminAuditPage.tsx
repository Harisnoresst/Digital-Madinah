import { useState } from 'react';
import { ShieldAlert, CheckCircle2, Search } from 'lucide-react';
import PageHeader from '@/ui/PageHeader';
import Section from '@/ui/Section';
import StateBox from '@/ui/StateBox';
import { apiError, superadminApi } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { useApi } from '@/hooks/useApi';

const PRIVACY_LABEL = { export: 'Ekspor Data Pribadi', delete: 'Anonimisasi & Hapus Akun' } as const;

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SuperadminAuditPage() {
  const [query, setQuery] = useState('');
  const logs = useApi(() => superadminApi.auditLogs());
  const reqs = useApi(superadminApi.privacyRequests);
  const [actionError, setActionError] = useState<string | null>(null);
  const AUDIT_LOGS = logs.data ?? [];
  const privacyReqs = reqs.data ?? [];

  const filteredLogs = AUDIT_LOGS.filter((l) => {
    const q = query.toLowerCase();
    return !q || l.actor.toLowerCase().includes(q) || l.detail.toLowerCase().includes(q) || l.module.toLowerCase().includes(q);
  });

  const completeRequest = async (id: number, code: string) => {
    setActionError(null);
    try {
      const res = await superadminApi.completePrivacy(id);
      reqs.setData((prev) => (prev ?? []).map((r) => (r.id === id ? res.request : r)));
      if (res.export) downloadJson(`${code}-ekspor-data.json`, res.export);
      logs.reload();
    } catch (err) {
      setActionError(apiError(err, 'Gagal memproses permintaan.'));
    }
  };

  return (
    <>
      <PageHeader
        icon={ShieldAlert}
        label="Superadmin"
        title="Audit Log & Kepatuhan Privasi"
        desc="Pantau seluruh tindakan krusial staf dan selesaikan permintaan hak subjek data donatur sesuai standar UU PDP."
      />

      <Section tone="plain" className="!py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Permintaan UU PDP */}
          <div className="rounded-3xl border border-primary-900/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-base font-bold text-gray-900">
              Antrean Permintaan Privasi Donatur (UU PDP)
            </h2>
            <StateBox loading={reqs.loading} error={reqs.error} />
            {actionError && (
              <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{actionError}</p>
            )}
            <div className="mt-4 divide-y divide-gray-100">
              {privacyReqs.length === 0 && !reqs.loading && (
                <p className="py-4 text-sm text-gray-500">Tidak ada permintaan privasi.</p>
              )}
              {privacyReqs.map((req) => (
                <div key={req.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {PRIVACY_LABEL[req.type]} <span className="font-mono text-xs font-normal text-gray-400">· {req.code}</span>
                    </p>
                    <p className="text-xs text-gray-500">{req.user} · Diajukan {formatDateTime(req.requestedAt)}</p>
                  </div>
                  {req.done ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Diproses
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => completeRequest(req.id, req.code)}
                      className="rounded-xl bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700"
                    >
                      {req.type === 'export' ? 'Proses & Unduh Data' : 'Anonimkan Akun'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Audit Log */}
          <div className="space-y-3">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari aktor, modul, atau aktivitas..."
                className="w-full rounded-2xl border border-primary-900/10 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <StateBox loading={logs.loading} error={logs.error} />
            <div className="overflow-x-auto rounded-3xl border border-primary-900/10 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 bg-ivory/70 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Waktu</th>
                    <th className="px-5 py-3.5">Aktor</th>
                    <th className="px-5 py-3.5">Modul</th>
                    <th className="px-5 py-3.5">Detail Aktivitas</th>
                    <th className="px-5 py-3.5">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredLogs.map((l) => (
                    <tr key={l.id} className="hover:bg-ivory/40">
                      <td className="px-5 py-4 text-xs text-gray-500">{formatDateTime(l.timestamp)}</td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">{l.actor}</p>
                        <p className="text-[11px] uppercase text-gray-400">{l.role}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">
                          {l.module}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-700">{l.detail}</td>
                      <td className="px-5 py-4 font-mono text-xs text-gray-400">{l.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}