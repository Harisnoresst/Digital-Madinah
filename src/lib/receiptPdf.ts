import { formatDateTime, METHOD_LABEL } from '@/lib/format';

export interface ReceiptDonation {
  code: string;
  created_at?: string;
  verified_at?: string | null;
  donor_name?: string;
  is_anonymous?: boolean;
  fund_type: string;
  program?: string | null;
  payment_method: string;
  amount: number;
  status: string;
  message?: string | null;
}

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function printDonationReceipt(tx: ReceiptDonation, fallbackDonorName?: string) {
  const rawDonor = tx.donor_name || fallbackDonorName || 'Sahabat Dermawan';
  const donorDisplay = tx.is_anonymous ? 'Hamba Allah' : escapeHtml(rawDonor);
  const programDisplay = escapeHtml(tx.program ?? `${tx.fund_type} Umum`);
  const fundTypeDisplay = escapeHtml(tx.fund_type.toUpperCase());
  const methodDisplay = escapeHtml(METHOD_LABEL[tx.payment_method] ?? tx.payment_method);
  const dateDisplay = escapeHtml(tx.created_at ? formatDateTime(tx.created_at) : '-');
  const codeDisplay = escapeHtml(tx.code);
  const amountDisplay = escapeHtml(formatRupiah(tx.amount));
  const messageRow = tx.message
    ? `<tr>
        <td class="label">Doa / Keterangan</td>
        <td class="val" style="font-weight:500; font-style:italic;">"${escapeHtml(tx.message)}"</td>
      </tr>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Kwitansi_${codeDisplay}_DigitalMadinah</title>
  <style>
    @page { size: A4 portrait; margin: 16mm; }
    * { box-sizing: border-box; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { margin: 0; padding: 24px; background: #f3f7f4; color: #1f2937; }
    .sheet {
      max-width: 720px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #d1e3d8;
      border-radius: 16px;
      overflow: hidden;
    }
    .header {
      background: #064e3b;
      color: #ffffff;
      padding: 24px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand { font-size: 22px; font-weight: 800; letter-spacing: -0.4px; }
    .brand span { color: #fcd34d; }
    .sub { font-size: 11px; color: #a7f3d0; margin-top: 4px; letter-spacing: 0.6px; }
    .doc-title { text-align: right; }
    .doc-title h2 { margin: 0; font-size: 16px; letter-spacing: 0.5px; }
    .doc-title p { margin: 4px 0 0; font-size: 12px; color: #d1fae5; font-family: monospace; }
    .body { padding: 28px 32px; }
    .badge {
      display: inline-block;
      background: #d1fae5;
      color: #065f46;
      font-size: 11px;
      font-weight: 800;
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 18px;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    td { padding: 11px 0; border-bottom: 1px solid #eef2f0; font-size: 13px; }
    td.label { color: #6b7280; width: 38%; }
    td.val { font-weight: 600; color: #111827; text-align: right; }
    .amount-box {
      margin-top: 20px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .amount-box span { font-size: 13px; font-weight: 600; color: #065f46; }
    .amount-box strong { font-size: 22px; font-weight: 800; color: #047857; }
    .doa {
      margin-top: 20px;
      padding: 14px 16px;
      background: #f8faf9;
      border-left: 4px solid #10b981;
      border-radius: 8px;
      font-size: 12px;
      line-height: 1.6;
      color: #374151;
    }
    .footer {
      margin-top: 28px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 12px;
      color: #6b7280;
    }
    .stamp {
      border: 2px solid #047857;
      color: #047857;
      font-weight: 800;
      font-size: 11px;
      padding: 8px 14px;
      border-radius: 8px;
      text-align: center;
      letter-spacing: 0.6px;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: none; border-radius: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">Digital <span>Madinah</span></div>
        <div class="sub">PLATFORM ZISWAF AMANAH &amp; TRANSPARAN</div>
      </div>
      <div class="doc-title">
        <h2>BUKTI SETORAN ZISWAF</h2>
        <p>${codeDisplay}</p>
      </div>
    </div>

    <div class="body">
      <div class="badge">PEMBAYARAN TERVERIFIKASI</div>

      <table>
        <tr>
          <td class="label">Nomor Transaksi</td>
          <td class="val" style="font-family:monospace;">${codeDisplay}</td>
        </tr>
        <tr>
          <td class="label">Tanggal Transaksi</td>
          <td class="val">${dateDisplay}</td>
        </tr>
        <tr>
          <td class="label">Nama Muzakki / Donatur</td>
          <td class="val">${donorDisplay}</td>
        </tr>
        <tr>
          <td class="label">Jenis Akad / Dana</td>
          <td class="val">${fundTypeDisplay}</td>
        </tr>
        <tr>
          <td class="label">Program Penyaluran</td>
          <td class="val">${programDisplay}</td>
        </tr>
        <tr>
          <td class="label">Metode Pembayaran</td>
          <td class="val">${methodDisplay}</td>
        </tr>
        ${messageRow}
      </table>

      <div class="amount-box">
        <span>Total Donasi Diterima</span>
        <strong>${amountDisplay}</strong>
      </div>

      <div class="doa">
        <strong>Doa Penerimaan ZISWAF:</strong><br/>
        <em>"Ajarakallahu fima a'thaita, wa baraka fima abqaita, wa ja'alahu laka thahuran."</em><br/>
        Semoga Allah memberikan pahala atas apa yang telah Anda berikan, memberkahi harta yang masih tersisa, dan menjadikannya pembersih jiwa serta harta bagi Anda.
      </div>

      <div class="footer">
        <div>
          Dokumen ini diterbitkan secara elektronik oleh sistem<br/>
          <strong>Digital Madinah</strong> dan sah tanpa tanda tangan basah.
        </div>
        <div class="stamp">
          SAH &amp; TERVERIFIKASI<br/>
          <span style="font-size:10px; font-weight:600;">AMIL DIGITAL MADINAH</span>
        </div>
      </div>
    </div>
  </div>
  <script>
    window.onload = function () {
      window.focus();
      window.print();
    };
  </script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=840,height=900');
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}









