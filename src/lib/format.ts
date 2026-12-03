export function compactRupiah(n: number): string {
  const f = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  if (n >= 1_000_000_000_000) return `Rp ${f(n / 1_000_000_000_000)} T`;
  if (n >= 1_000_000_000) return `Rp ${f(n / 1_000_000_000)} M`;
  if (n >= 1_000_000) return `Rp ${f(n / 1_000_000)} jt`;
  return `Rp ${Math.round(n).toLocaleString('id-ID')}`;
}

export function timeAgo(iso?: string): string {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'baru saja';
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return `${Math.floor(s / 86400)} hari lalu`;
}

const TZ = 'Asia/Jakarta';

/** "02 Des 2026, 14:20 WIB" */
export function formatDateTime(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  const date = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', timeZone: TZ });
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).replace('.', ':');
  return `${date}, ${time} WIB`;
}

/** "02 Des 2026" */
export function formatDate(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', timeZone: TZ });
}

export const METHOD_LABEL: Record<string, string> = {
  transfer: 'Transfer Bank',
  qris: 'QRIS',
  ewallet: 'E-Wallet',
};
