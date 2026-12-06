<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class DonationStatusMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $donorName,
        public string $programTitle,
        public int|float $amount,
        public string $referenceCode,
        public string $status, // 'verified' atau 'rejected'
        public ?string $reason = null,
        public string $historyUrl = 'http://localhost:5173/#/riwayat',
    ) {}

    public function envelope(): Envelope
    {
        $subject = $this->status === 'verified'
            ? "Donasi Terverifikasi ({$this->referenceCode}) — Digital Madinah"
            : "Informasi Verifikasi Donasi ({$this->referenceCode}) — Digital Madinah";

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        $isVerified = $this->status === 'verified';

        $safeName = e($this->donorName ?: 'Sahabat Dermawan');
        $safeProgram = e($this->programTitle);
        $safeCode = e($this->referenceCode);
        $safeAmount = 'Rp ' . number_format((float) $this->amount, 0, ',', '.');
        $safeReason = e($this->reason ?: 'Bukti transfer tidak terbaca atau nominal tidak sesuai.');
        $safeUrl = e($this->historyUrl);

        $badgeBg = $isVerified ? '#d1fae5' : '#fee2e2';
        $badgeColor = $isVerified ? '#065f46' : '#991b1b';
        $badgeText = $isVerified ? 'DONASI TERVERIFIKASI' : 'VERIFIKASI DITOLAK';

        $heading = $isVerified
            ? 'Jazakallahu Khairan, Amanah Anda Telah Diterima'
            : 'Mohon Maaf, Donasi Belum Dapat Diverifikasi';

        $intro = $isVerified
            ? 'Alhamdulillah, pembayaran donasi Anda telah diverifikasi oleh tim Amil Digital Madinah dan tercatat dalam sistem transparansi kami.'
            : 'Tim Amil kami telah memeriksa transaksi Anda, namun transaksi tersebut belum dapat kami verifikasi dengan keterangan berikut:';

        $extraBox = $isVerified
            ? <<<HTML
              <div style="background-color:#f0fdf4; border-left:4px solid #10b981; padding:12px 16px; border-radius:8px; margin-bottom:20px;">
                <p style="margin:0; font-size:12px; line-height:1.6; color:#065f46;">
                  <strong>Doa untuk Donatur:</strong> Semoga Allah membalas kebaikan Anda dengan keberkahan harta, kesehatan, dan pahala yang terus mengalir.
                </p>
              </div>
            HTML
            : <<<HTML
              <div style="background-color:#fef2f2; border-left:4px solid #ef4444; padding:12px 16px; border-radius:8px; margin-bottom:20px;">
                <p style="margin:0; font-size:12px; line-height:1.6; color:#991b1b;">
                  <strong>Alasan Penolakan:</strong> {$safeReason}
                </p>
              </div>
            HTML;

        $buttonLabel = $isVerified ? 'Lihat Riwayat & Bukti Donasi' : 'Periksa Riwayat Transaksi';

        $html = <<<HTML
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Status Donasi — Digital Madinah</title>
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
                <span style="display:inline-block; background-color:{$badgeBg}; color:{$badgeColor}; font-size:11px; font-weight:800; padding:5px 12px; border-radius:999px; letter-spacing:0.4px;">
                  {$badgeText}
                </span>
              </div>

              <h1 style="margin:0 0 14px 0; font-size:20px; font-weight:700; color:#064e3b;">
                {$heading}
              </h1>
              <p style="margin:0 0 12px 0; font-size:14px; line-height:1.6; color:#374151;">
                Assalamu'alaikum <strong>{$safeName}</strong>,
              </p>
              <p style="margin:0 0 20px 0; font-size:14px; line-height:1.6; color:#4b5563;">
                {$intro}
              </p>

              <!-- Tabel Rincian Transaksi -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8faf9; border:1px solid #e5e7eb; border-radius:12px; padding:16px; margin-bottom:20px;">
                <tr>
                  <td style="padding:6px 0; font-size:12px; color:#6b7280;">Kode Transaksi</td>
                  <td align="right" style="padding:6px 0; font-size:13px; font-weight:700; color:#111827;">{$safeCode}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; font-size:12px; color:#6b7280; border-top:1px solid #e5e7eb;">Program</td>
                  <td align="right" style="padding:6px 0; font-size:13px; font-weight:700; color:#064e3b; border-top:1px solid #e5e7eb;">{$safeProgram}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; font-size:12px; color:#6b7280; border-top:1px solid #e5e7eb;">Nominal Donasi</td>
                  <td align="right" style="padding:6px 0; font-size:15px; font-weight:800; color:#047857; border-top:1px solid #e5e7eb;">{$safeAmount}</td>
                </tr>
              </table>

              {$extraBox}

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0 8px 0;">
                <tr>
                  <td align="center">
                    <a href="{$safeUrl}"
                       target="_blank"
                       style="display:inline-block; background-color:#f59e0b; color:#064e3b; font-size:14px; font-weight:800; text-decoration:none; padding:13px 28px; border-radius:12px;">
                      {$buttonLabel}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="background-color:#f8faf9; padding:18px 24px; border-top:1px solid #e5e7eb;">
              <p style="margin:0; font-size:12px; color:#6b7280;">
                Wassalamu'alaikum,<br>
                <strong style="color:#064e3b;">Tim Amil Digital Madinah</strong>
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