<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class DonationPendingMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $donorName,
        public string $programTitle,
        public int|float $amount,
        public string $referenceCode,
        public string $paymentMethod, // 'transfer', 'qris', atau 'ewallet'
        public string $bankAccount = '7189-2034-55 a.n. Yayasan Digital Madinah',
        public string $historyUrl = 'http://localhost:5173/#/riwayat',
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Menunggu Pembayaran Donasi ({$this->referenceCode}) — Digital Madinah",
        );
    }

    public function content(): Content
    {
        $safeName = e($this->donorName ?: 'Sahabat Dermawan');
        $safeProgram = e($this->programTitle);
        $safeCode = e($this->referenceCode);
        $safeAmount = 'Rp ' . number_format((float) $this->amount, 0, ',', '.');
        $safeBank = e($this->bankAccount);
        $safeUrl = e($this->historyUrl);

        $qrPayload = urlencode("00020101021126570014ID.CO.QRIS.WWW01189360000000000123450215ID10260000123455204839853033605802ID5921YAYASAN DIGITAL MADINAH6007BANDUNG62130109{$this->referenceCode}");
        $qrImageUrl = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data={$qrPayload}";

        $methodLabel = match ($this->paymentMethod) {
            'qris' => 'QRIS (Semua Aplikasi Pembayaran)',
            'ewallet' => 'E-Wallet (GoPay / OVO / DANA / ShopeePay)',
            default => 'Transfer Bank',
        };

        $instructionHtml = match ($this->paymentMethod) {
            'qris' => <<<HTML
              <p style="margin:0 0 8px 0; font-size:13px; font-weight:700; color:#064e3b;">Instruksi Pembayaran QRIS:</p>
              <p style="margin:0 0 12px 0; font-size:13px; line-height:1.6; color:#374151;">
                Silakan pindai kode <strong>QRIS Resmi Yayasan Digital Madinah</strong> melalui aplikasi m-Banking atau e-Wallet pilihan Anda sebesar <strong>{$safeAmount}</strong>:
              </p>
              <div style="text-align:center; background-color:#ffffff; border:1px solid #d1fae5; border-radius:12px; padding:16px; margin:10px 0;">
                <img src="{$qrImageUrl}" alt="QRIS Yayasan Digital Madinah" width="170" height="170" style="display:inline-block; border-radius:8px; border:1px solid #e5e7eb;" />
                <div style="margin-top:8px; font-size:12px; font-weight:700; color:#064e3b;">YAYASAN DIGITAL MADINAH</div>
                <div style="font-size:11px; color:#6b7280;">NMID: ID1026000012345</div>
              </div>
              <p style="margin:8px 0 0 0; font-size:12px; color:#065f46;">
                Cantumkan kode referensi <strong>{$safeCode}</strong> pada catatan pembayaran.
              </p>
            HTML,
            'ewallet' => <<<HTML
              <p style="margin:0 0 8px 0; font-size:13px; font-weight:700; color:#064e3b;">Instruksi Pembayaran E-Wallet:</p>
              <p style="margin:0 0 6px 0; font-size:13px; line-height:1.6; color:#374151;">
                Silakan kirim dana sebesar <strong>{$safeAmount}</strong> ke nomor E-Wallet resmi <strong>Yayasan Digital Madinah</strong>:
              </p>
              <div style="background-color:#ffffff; border:1px dashed #10b981; border-radius:8px; padding:10px 14px; margin:8px 0; font-size:13px; color:#064e3b;">
                <strong>GoPay / OVO / DANA / ShopeePay:</strong> 0812-3456-7890 (a.n. Yayasan Digital Madinah)
              </div>
              <p style="margin:0; font-size:12px; color:#065f46;">
                Cantumkan kode referensi <strong>{$safeCode}</strong> pada catatan transfer.
              </p>
            HTML,
            default => <<<HTML
              <p style="margin:0 0 8px 0; font-size:13px; font-weight:700; color:#064e3b;">Instruksi Transfer Bank:</p>
              <p style="margin:0 0 6px 0; font-size:13px; line-height:1.6; color:#374151;">
                Silakan transfer tepat sebesar <strong>{$safeAmount}</strong> ke rekening resmi berikut:
              </p>
              <div style="background-color:#ffffff; border:1px dashed #10b981; border-radius:8px; padding:10px 14px; margin:8px 0; font-size:13px; font-weight:700; color:#064e3b;">
                {$safeBank}
              </div>
              <p style="margin:0; font-size:12px; color:#065f46;">
                Cantumkan kode referensi <strong>{$safeCode}</strong> pada berita transfer agar mempercepat verifikasi Amil.
              </p>
            HTML,
        };

        $html = <<<HTML
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Instruksi Pembayaran Donasi — Digital Madinah</title>
</head>
<body style="margin:0; padding:0; background-color:#f3f7f4; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f3f7f4; padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px; background-color:#ffffff; border-radius:20px; overflow:hidden; border:1px solid #e2ede7; box-shadow:0 10px 25px rgba(6,78,59,0.08);">
          <tr>
            <td align="center" style="background:linear-gradient(135deg, #064e3b 0%, #047857 100%); padding:28px 24px;">
              <div style="font-size:22px; font-weight:800; letter-spacing:-0.5px; color:#ffffff;">
                Digital <span style="color:#fcd34d;">Madinah</span>
              </div>
              <div style="margin-top:6px; font-size:12px; color:#a7f3d0; letter-spacing:0.5px;">
                PLATFORM ZISWAF AMANAH &amp; TRANSPARAN
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 32px 24px 32px;">
              <div style="margin-bottom:14px;">
                <span style="display:inline-block; background-color:#fef3c7; color:#92400e; font-size:11px; font-weight:800; padding:5px 12px; border-radius:999px; letter-spacing:0.4px;">
                  MENUNGGU PEMBAYARAN
                </span>
              </div>

              <h1 style="margin:0 0 14px 0; font-size:20px; font-weight:700; color:#064e3b;">
                Rincian &amp; Instruksi Pembayaran Donasi
              </h1>
              <p style="margin:0 0 12px 0; font-size:14px; line-height:1.6; color:#374151;">
                Assalamu'alaikum <strong>{$safeName}</strong>,
              </p>
              <p style="margin:0 0 20px 0; font-size:14px; line-height:1.6; color:#4b5563;">
                Terima kasih telah berniat menunaikan kebaikan melalui <strong>Digital Madinah</strong>. Berikut rincian transaksi Anda:
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8faf9; border:1px solid #e5e7eb; border-radius:12px; padding:16px; margin-bottom:20px;">
                <tr>
                  <td style="padding:6px 0; font-size:12px; color:#6b7280;">Kode Donasi</td>
                  <td align="right" style="padding:6px 0; font-size:13px; font-weight:700; color:#111827;">{$safeCode}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; font-size:12px; color:#6b7280; border-top:1px solid #e5e7eb;">Program</td>
                  <td align="right" style="padding:6px 0; font-size:13px; font-weight:700; color:#064e3b; border-top:1px solid #e5e7eb;">{$safeProgram}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; font-size:12px; color:#6b7280; border-top:1px solid #e5e7eb;">Metode</td>
                  <td align="right" style="padding:6px 0; font-size:13px; font-weight:600; color:#374151; border-top:1px solid #e5e7eb;">{$methodLabel}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; font-size:12px; color:#6b7280; border-top:1px solid #e5e7eb;">Total Tagihan</td>
                  <td align="right" style="padding:6px 0; font-size:15px; font-weight:800; color:#047857; border-top:1px solid #e5e7eb;">{$safeAmount}</td>
                </tr>
              </table>

              <div style="background-color:#f0fdf4; border-left:4px solid #10b981; padding:14px 16px; border-radius:8px; margin-bottom:20px;">
                {$instructionHtml}
              </div>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0 8px 0;">
                <tr>
                  <td align="center">
                    <a href="{$safeUrl}"
                       target="_blank"
                       style="display:inline-block; background-color:#f59e0b; color:#064e3b; font-size:14px; font-weight:800; text-decoration:none; padding:13px 28px; border-radius:12px;">
                      Pantau Status Donasi
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="background-color:#f8faf9; padding:18px 24px; border-top:1px solid #e5e7eb;">
              <p style="margin:0; font-size:12px; color:#6b7280;">
                Setelah Anda melakukan pembayaran, tim Amil kami akan memverifikasi transaksi dan mengirimkan bukti kwitansi resmi ke email ini.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;

        return new Content(htmlString: $html);
    }
}