<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ResetPasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $name,
        public string $resetLink,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Pemulihan Kata Sandi — Digital Madinah',
        );
    }

    public function content(): Content
    {
        $safeName = e($this->name);
        $safeLink = e($this->resetLink);

        $html = <<<HTML
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pemulihan Kata Sandi — Digital Madinah</title>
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
              <h1 style="margin:0 0 14px 0; font-size:20px; font-weight:700; color:#064e3b;">
                Pemulihan Kata Sandi Akun
              </h1>
              <p style="margin:0 0 14px 0; font-size:14px; line-height:1.6; color:#374151;">
                Assalamu'alaikum <strong>{$safeName}</strong>,
              </p>
              <p style="margin:0 0 22px 0; font-size:14px; line-height:1.6; color:#4b5563;">
                Kami menerima permintaan untuk mengatur ulang kata sandi akun Digital Madinah Anda. Klik tombol di bawah ini untuk membuat kata sandi baru:
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;">
                <tr>
                  <td align="center">
                    <a href="{$safeLink}"
                       target="_blank"
                       style="display:inline-block; background-color:#f59e0b; color:#064e3b; font-size:14px; font-weight:800; text-decoration:none; padding:14px 30px; border-radius:12px;">
                      Atur Ulang Kata Sandi
                    </a>
                  </td>
                </tr>
              </table>
              <div style="background-color:#f8faf9; border-left:4px solid #10b981; padding:12px 16px; border-radius:8px; margin-bottom:20px;">
                <p style="margin:0; font-size:12px; line-height:1.5; color:#374151;">
                  <strong>Catatan Keamanan:</strong> Tautan ini hanya berlaku selama <strong>30 menit</strong>. Jika Anda tidak merasa meminta pengaturan ulang kata sandi, silakan abaikan email ini.
                </p>
              </div>
              <p style="margin:0 0 6px 0; font-size:12px; color:#6b7280;">
                Jika tombol di atas tidak berfungsi, salin dan tempel tautan berikut ke browser Anda:
              </p>
              <p style="margin:0; font-size:11px; line-height:1.5; word-break:break-all; color:#047857;">
                <a href="{$safeLink}" style="color:#047857; text-decoration:underline;">{$safeLink}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td align="center" style="background-color:#f8faf9; padding:18px 24px; border-top:1px solid #e5e7eb;">
              <p style="margin:0; font-size:12px; color:#6b7280;">
                Wassalamu'alaikum,<br>
                <strong style="color:#064e3b;">Tim Digital Madinah</strong>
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

        return new Content(
            htmlString: $html,
        );
    }
}